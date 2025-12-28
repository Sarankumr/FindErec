import Contacts, { Contact } from 'react-native-contacts';
import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import { RootState, store } from '../../../store/store';
import {
  setCheckContactNumberList,
  setFindContactIsUpdate,
} from '../../../store/authSlice';
import { ContactEntry, ContactChange, removeCountryCode } from '../data-type';
import DeviceInfo from 'react-native-device-info';
import { CONTACT_CACHE_KEY } from '../contact-list';
import { MMkvstorage } from '../../../..';
import { PhoneNumberUtil, PhoneNumberFormat } from 'google-libphonenumber';
import CrashlyticsService from '../../../firebase-analytics/crash-analytics';
import AnalyticsService from '../../../firebase-analytics/analytics';


export const STORE_SELETCTED_CONTACTS = 'selected-contacts';

export const clearNumber = (num?: string | null): string =>
  (num ?? '').replace(/[+\-\s()]/g, '');

export const normalizeString = (str?: string): string =>
  typeof str === 'string' ? str.trim().toLowerCase().replace(/\s+/g, ' ') : '';

/**
 * Handle contact permission requests for Android and iOS
 */
export const requestContactsPermission = async (): Promise<boolean> => {
  try {
    CrashlyticsService.log('Requesting contacts permission');

    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        {
          title: 'Contacts Permission',
          message: 'This app needs access to your contacts to function properly.',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        }
      );

      const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;

      await AnalyticsService.logEvent('contacts_permission_request', {
        platform: 'android',
        result: isGranted ? 'granted' : 'denied',
      });

      CrashlyticsService.log(`Android contacts permission: ${isGranted ? 'granted' : 'denied'}`);

      return isGranted;
    } else {
      // First, check current permission status on iOS
      const currentStatus = await Contacts.checkPermission();
      if (currentStatus === 'authorized') {
        CrashlyticsService.log('iOS: Contacts permission already granted');
        return true;
      }

      if (currentStatus === 'denied' || currentStatus === 'restricted') {
        CrashlyticsService.log(`iOS: Contacts permission ${currentStatus}`);
        await AnalyticsService.logEvent('contacts_permission_request', {
          platform: 'ios',
          result: currentStatus,
        });
        return false;
      }

      // Request permission if status is undefined or not yet requested
      const status = await Contacts.requestPermission();

      await AnalyticsService.logEvent('contacts_permission_request', {
        platform: 'ios',
        result: status,
      });

      CrashlyticsService.log(`iOS: Contacts permission ${status}`);

      return status === 'authorized';
    }
  } catch (error) {
    CrashlyticsService.recordError(error as Error, 'requestContactsPermission error');
    await AnalyticsService.logError('contacts_permission_error', {
      error: (error as Error).message,
      platform: Platform.OS,
    });
    return false;
  }
};

export const fetchMobileContacts = async (): Promise<{ contacts: Contact[]; error?: string }> => {
  const timeLog = Date.now();
  CrashlyticsService.log('🔄 fetchMobileContacts: contacts start');

  try {
    // 1️⃣ Ask for permission (minimal branching)
    let permissionGranted = false;
    if (Platform.OS === 'android') {
      permissionGranted =
        (await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          {
            title: 'Contacts Permission',
            message: 'This app needs access to your contacts to function properly.',
            buttonPositive: 'OK',
          }
        )) === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      permissionGranted = (await Contacts.requestPermission()) === 'authorized';
    }

    if (!permissionGranted) {
      CrashlyticsService.log('Contacts permission denied');
      await AnalyticsService.logEvent('fetch_contacts_failed', { reason: 'permission_denied' });
      return { contacts: [], error: 'Permission denied' };
    }

    // 2️⃣ Get contacts once
    const contacts = await Contacts.getAllWithoutPhotos();
    CrashlyticsService.log(`Fetched ${contacts.length} contacts from device`);

    // 3️⃣ Filter + Prepare full name + Split into alpha / others
    const alphaContacts: Contact[] = [];
    const otherContacts: Contact[] = [];

    for (const c of contacts) {
      if (!c?.recordID || !c.phoneNumbers?.length) continue;

      // ✅ Build full name once
      const fullName = [c.givenName, c.middleName, c.familyName]
        .filter(Boolean)
        .join(' ')
        .trim();

      const finalName = fullName || c.displayName || '';

      if (!finalName) continue;

      const preparedContact = {
        ...c,
        fullName: finalName, // store ready-to-use full name
      };

      if (/^[a-zA-Z]/.test(finalName)) {
        alphaContacts.push(preparedContact);
      } else {
        otherContacts.push(preparedContact);
      }
    }

    // 4️⃣ Sort each group by full name
    const sortByFullName = (a: Contact, b: Contact) =>
      a.fullName.localeCompare(b.fullName);

    alphaContacts.sort(sortByFullName);
    otherContacts.sort(sortByFullName);

    // 5️⃣ Merge & remove duplicates by lowercase full name
    const uniqueContactsMap = new Map();
    const uniqueContacts: Contact[] = [];

    for (const contact of [...alphaContacts, ...otherContacts]) {
      const nameKey = contact.fullName.toLowerCase();
      if (!uniqueContactsMap.has(nameKey)) {
        uniqueContactsMap.set(nameKey, true);
        uniqueContacts.push(contact);
      }
    }

    // 6️⃣ Cache & return
    const duration = Date.now() - timeLog;
    CrashlyticsService.log(`✅ fetchMobileContacts: done in ${duration}ms, ${uniqueContacts.length} unique contacts`);

    await AnalyticsService.logEvent('contacts_fetched', {
      total_contacts: contacts.length,
      unique_contacts: uniqueContacts.length,
      duration_ms: duration,
    });

    await MMkvstorage.setStringAsync(
      CONTACT_CACHE_KEY,
      JSON.stringify({ contacts: uniqueContacts, timestamp: Date.now() })
    );

    return { contacts: uniqueContacts };
  } catch (error) {
    CrashlyticsService.recordError(error as Error, 'fetchMobileContacts error');
    await AnalyticsService.logError('fetch_contacts_error', {
      error: (error as Error).message,
      duration_ms: Date.now() - timeLog,
    });
    return { contacts: [], error: 'Failed to fetch contacts' };
  }
};

export const buildContactChangeList = (
  contactList: Contact[],
  checkContactNumberList: ContactEntry[],
  triggerModal?: (contactData: ContactChange) => void
): { data: ContactChange[]; status: boolean; loading: boolean } => {
  try {
    CrashlyticsService.log('Building contact change list');

    const contactChangeMap = new Map();
    let status = false;

    if (!Array.isArray(contactList) || !Array.isArray(checkContactNumberList)) {
      CrashlyticsService.log('Invalid contact list or check list');
      return { data: [], status: false, loading: false };
    }

    // ✅ De-duplicate check entries
    const uniqueCheckEntries = Array.from(
      new Map(checkContactNumberList.map(item => [item.id, item])).values()
    );

    // ✅ Create fast lookup maps (direct phone & name mapping, no normalization)
    const recordIdMap = new Map();
    const numberMap = new Map();
    const nameMap = new Map();

    for (const contact of contactList) {
      const recordID = contact.recordID;
      const fullName = contact.fullName || contact.displayName || '';
      // take first available number
      const firstPhone = contact.phoneNumbers?.[0]?.number || null;

      if (recordID) recordIdMap.set(recordID, contact);
      if (firstPhone) numberMap.set(firstPhone, contact);
      if (fullName) nameMap.set(fullName.toLowerCase(), contact);
    }

    for (const item of uniqueCheckEntries) {
      const oldName = item.contactName?.trim();
      const oldNumber = removePlusAndSpecialChars(item.number?.trim());
      const id = item.id;

      if (!oldName || !oldNumber || !id) continue;

      // direct lookup
      let matchedContact: Contact | undefined =
        item.selectedContact?.recordID
          ? recordIdMap.get(item.selectedContact.recordID)
          : numberMap.get(oldNumber) || nameMap.get(oldName.toLowerCase());

      let contactChange: ContactChange | null = null;

      if (!matchedContact || !matchedContact.phoneNumbers?.length) {
        // no match found
        contactChange = {
          memberType: item.title,
          contactType: item.numberType === 'primary' ? 'Primary' : 'Secondary',
          label: item.label,
          oldName,
          oldNumber,
          newName: null,
          newNumber: null,
          id,
          fullName: null,
          otherData: item,
          emergencyContactLabel: item.emergencyContactLabel,
          updateNewContactDetails: null,
          actionType: item.type,
          selectedCountyDetails: item?.selectedCountyDetails,
        };

        CrashlyticsService.log(`Contact not found for ${oldName} (${oldNumber})`);
      } else {
        const cleanNumber = matchedContact.phoneNumbers[0]?.number || '';
        const newNumberRaw = removePlusAndSpecialChars(cleanNumber);

        // ✅ Direct comparison (no normalization)
        if (newNumberRaw === oldNumber) continue;

        contactChange = {
          memberType: item.title,
          contactType: item.numberType === 'primary' ? 'Primary' : 'Secondary',
          label: item.label,
          oldName,
          oldNumber,
          fullName:
            matchedContact.fullName ??
            matchedContact.displayName ??
            `${matchedContact?.givenName ?? ''} ${matchedContact?.familyName ?? ''}`.trim() ??
            null,
          newName:
            matchedContact.fullName ??
            matchedContact.displayName ??
            `${matchedContact?.givenName ?? ''} ${matchedContact?.familyName ?? ''}`.trim() ??
            null,
          newNumber: newNumberRaw,
          id,
          otherData: item,
          emergencyContactLabel: item.emergencyContactLabel,
          updateNewContactDetails: {
            ...matchedContact,
            selectedCountyDetails: item?.selectedCountyDetails,
          },
          actionType: item.type,
          selectedCountyDetails: item?.selectedCountyDetails,
        };
        CrashlyticsService.log(`Contact change detected: ${oldName} -> ${contactChange.newName}, ${oldNumber} -> ${newNumberRaw}`);
      }

      if (contactChange) {
        contactChangeMap.set(contactChange.id, contactChange);
        if (triggerModal) triggerModal(contactChange);
        status = true;
      }
    }

    const changeCount = Array.from(contactChangeMap.values()).length;
    CrashlyticsService.log(`Contact change list built: ${changeCount} changes`);
    CrashlyticsService.log(`Contact Matched List: ${contactChangeMap}`);
    AnalyticsService.logEvent('contact_matched_list', { matched_contact: contactChangeMap });
    AnalyticsService.logEvent('contact_changes_detected', {
      change_count: changeCount,
      has_changes: status,
    });

    return { data: Array.from(contactChangeMap.values()), status, loading: false };
  } catch (error) {
    CrashlyticsService.recordError(error as Error, 'buildContactChangeList error');
    AnalyticsService.logError('build_contact_change_list_error', {
      error: (error as Error).message
    });
    return { data: [], status: false, loading: false };
  }
};

export const updateContactNumber = async ({
  id,
  number,
  otherContactData,
  emergencyContactType,
  emergencyContactData,
  otherData,
  selectedContact
}: {
  id: string;
  number: string | null;
  otherContactData: Contact;
  emergencyContactType?: 'member' | 'coMember';
  emergencyContactData?: any;
  otherData?: any;
  selectedContact?: Contact;
}) => {
  try {
    CrashlyticsService.log(`Updating contact number for ${id}`);

    const state = store.getState();
    const contactList = state.auth.checkContactNumberList || [];
    const normalizedNumber = clearNumber(number);

    if (!normalizedNumber || normalizedNumber.length < 10) {
      CrashlyticsService.log(`Invalid number for ${id}: ${number}`);
      await AnalyticsService.logEvent('update_contact_failed', {
        reason: 'invalid_number',
        id,
        number_length: normalizedNumber.length,
      });
      return;
    }

    const updatedEntry: ContactEntry = {
      id,
      label: id.split('_').pop() ?? 'mobile',
      number: normalizedNumber,
      contactName: otherContactData.displayName || otherContactData.givenName || 'Unknown',
      otherContact: otherContactData.phoneNumbers
        .filter((p) => clearNumber(p.number) !== normalizedNumber)
        .map((p) => ({ label: p.label, number: p.number })),
      type: id.includes('comember') ? 'comember' : id.includes('emergency') ? 'emergency' : 'member',
      title: id.includes('comember') ? 'Co-Member' : id.includes('emergency') ? 'Emergency Contact' : 'Member',
      numberType: id.includes('primary') ? 'primary' : 'secondary',
      emergencyContactLabel: id.includes('mobile') ? 'mobile' : id.includes('work') ? 'work' : 'home',
      emergencyContactType: emergencyContactType ?? null,
      emergencyContactData: emergencyContactData ?? null,
      otherData,
      selectedContact,
      selectedCountyDetails: selectedContact?.selectedCountyDetails,
      countryDetails: otherContactData?.countyDetails
    };

    const updatedList = [...contactList];
    const existingIndex = updatedList.findIndex((c) => c.id === id);

    if (existingIndex >= 0) {
      updatedList[existingIndex] = updatedEntry;

      CrashlyticsService.log(`Updated existing contact entry for ${id}`);
    } else {
      updatedList.push(updatedEntry);
      CrashlyticsService.log(`Added new contact entry for ${id}`);
    }

    store.dispatch(setCheckContactNumberList(updatedList));
    store.dispatch(setFindContactIsUpdate(updatedList));
    MMkvstorage.setStringAsync(STORE_SELETCTED_CONTACTS, JSON.stringify(updatedList));
    await AnalyticsService.logEvent('contact_number_updated', {
      id,
      contact_type: updatedEntry.type,
      number_type: updatedEntry.numberType,
      is_new: existingIndex < 0,
    });
    await AnalyticsService.logEvent('selected_contact', updatedList);
    CrashlyticsService.log(`Selected Contact:- ${updatedList}`);
    return updatedList;
  } catch (error) {
    await AnalyticsService.logError('update_contact_number_error', {
      error: (error as Error).message,
      id,
    });
  }
};

/** Reset a contact number (used for clearing entry) */
export const resetContactNumber = ({ id }: { id: string }) => {
  try {
    CrashlyticsService.log(`Resetting contact number for ${id}`);

    const state = store.getState();
    const contactList = [...(state.auth.checkContactNumberList || [])];
    const updated = contactList.filter((c) => c.id !== id);

    store.dispatch(setCheckContactNumberList(updated));
    store.dispatch(setFindContactIsUpdate(updated));
    MMkvstorage.setStringAsync(STORE_SELETCTED_CONTACTS, JSON.stringify(updated));

    AnalyticsService.logEvent('contact_number_reset', { id });

    return updated;
  } catch (error) {
    CrashlyticsService.recordError(error as Error, `resetContactNumber error for ${id}`);
    AnalyticsService.logError('reset_contact_number_error', {
      error: (error as Error).message,
      id,
    });
    return [];
  }
};

/** Utility to auto-select contact and update entry */
export const selectContact = async (
  selectedContact: Contact & { countyDetails?: any },
  id: string,
  emergencyContactType?: 'member' | 'coMember',
  emergencyContactData?: any,
  otherData?: any
) => {
  try {
    CrashlyticsService.log(`Selecting contact for ${id}`);

    const selectedPhone = selectedContact?.phoneNumbers?.[0]?.number;

    if (!selectedPhone) {
      CrashlyticsService.log(`No phone number for selected contact ${id}`);
      await AnalyticsService.logEvent('select_contact_failed', {
        reason: 'no_phone_number',
        id,
      });
      return null;
    }

    const updatedList = await updateContactNumber({
      id,
      number: selectedPhone,
      otherContactData: selectedContact,
      emergencyContactType,
      emergencyContactData,
      otherData,
      selectedContact
    });

    await AnalyticsService.logEvent('contact_selected', { id });

    return updatedList;
  } catch (error) {
    CrashlyticsService.recordError(error as Error, `selectContact error for ${id}`);
    await AnalyticsService.logError('select_contact_error', {
      error: (error as Error).message,
      id,
    });
    return null;
  }
};

/** Optional: Get mobile contact by number */
export const findContactByNumber = (number: string): Contact | null => {
  const state = store.getState();
  const { contactList } = state.auth;
  const normalized = clearNumber(number);

  const contact = contactList.find((c) =>
    c.phoneNumbers.some((p) => clearNumber(p.number) === normalized)
  );

  return contact || null;
};

export const hasRealContactChanges = (contactChanges: ContactChange[]) => {
  return contactChanges.some(
    (change) =>
      (change.oldName || '').trim().toLowerCase() !== (change.newName || '').trim().toLowerCase() ||
      clearNumber(change.oldNumber) !== clearNumber(change.newNumber)
  );
};

// Utility function to resolve which field to assign formatted number
export const getFormattedNumberField = (label: string) => {
  return {
    primary:
      label === 'home'
        ? 'primary_phone'
        : label === 'mobile'
          ? 'primary_phone_mobile'
          : 'primary_number_work',
    secondary:
      label === 'home'
        ? 'secondary_phone'
        : label === 'mobile'
          ? 'secondary_phone_mobile'
          : 'secondary_number_work',
  };
};

export const removeComemberContactNumber = async () => {
  try {
    CrashlyticsService.log('Removing co-member contact numbers');

    const state = store.getState();
    const contactList = state?.auth?.checkContactNumberList ?? [];

    // Define the exact contact IDs to be removed
    const contactIdsToRemove = [
      'comember_primary_home',
      'comember_primary_mobile',
      'comember_primary_work',
      'comember_secondary_home',
      'comember_secondary_mobile',
      'comember_secondary_work',
    ];

    const filteredContactList = contactList.filter(
      (item) => !contactIdsToRemove.includes(item.id)
    );

    const removedCount = contactList.length - filteredContactList.length;
    CrashlyticsService.log(`Removed ${removedCount} co-member contacts`);

    store.dispatch(setCheckContactNumberList(filteredContactList));
    store.dispatch(setFindContactIsUpdate(filteredContactList));
    MMkvstorage.setStringAsync(STORE_SELETCTED_CONTACTS, JSON.stringify(filteredContactList));

    await AnalyticsService.logEvent('comember_contacts_removed', {
      removed_count: removedCount,
      current_contact: filteredContactList,
    });

    return filteredContactList;
  } catch (error) {
    CrashlyticsService.recordError(error as Error, 'removeComemberContactNumber error');
    await AnalyticsService.logError('remove_comember_contacts_error', {
      error: (error as Error).message
    });
    return false;
  }
};

export const getMyDeviceInfo = async () => {
  const deviceId = DeviceInfo.getDeviceId();
  const uniqueId = DeviceInfo.getUniqueId();
  const systemName = DeviceInfo.getSystemName(); // iOS or Android
  const systemVersion = DeviceInfo.getSystemVersion();
  const model = DeviceInfo.getModel();
  const brand = DeviceInfo.getBrand();
  const manufacturer = await DeviceInfo.getManufacturer();
  const deviceName = await DeviceInfo.getDeviceName();
  const appName = DeviceInfo.getApplicationName();
  const buildNumber = DeviceInfo.getBuildNumber(); // string
  const bundleId = DeviceInfo.getBundleId();
  const version = DeviceInfo.getVersion(); // app version
  const readableVersion = DeviceInfo.getReadableVersion();
  const isEmulator = await DeviceInfo.isEmulator();
  const isTablet = DeviceInfo.isTablet();
  const baseOs = Platform.OS === 'android' ? await DeviceInfo.getBaseOs() : null;
  const securityPatch = Platform.OS === 'android' ? await DeviceInfo.getSecurityPatch() : null;

  return {
    platform: Platform.OS,
    deviceId,
    uniqueId,
    systemName,
    systemVersion,
    model,
    brand,
    manufacturer,
    deviceName,
    appName,
    buildNumber,
    bundleId,
    version,
    readableVersion,
    isEmulator,
    isTablet,
    baseOs,
    securityPatch,
  };
};

const phoneUtil = PhoneNumberUtil.getInstance();

export const formatUpdateContactNumber = (
  num: string,
  countryCode: string,
  withCountryCode: boolean = true
): string => {
  try {
    const number = phoneUtil.parseAndKeepRawInput(num, countryCode);
    return withCountryCode
      ? phoneUtil.format(number, PhoneNumberFormat.INTERNATIONAL) // e.g. +91 98765 43210
      : phoneUtil.format(number, PhoneNumberFormat.NATIONAL); // e.g. 09876 543210
  } catch (e) {
    console.log(`Phone formatting failed for ${num} (${countryCode}): ${(e as Error).message}`);
    return num;
  }
};

export const removePlusAndSpecialChars = (input: string) => {
  if (!input) return '';
  // Remove '+' and any non-digit characters from input
  return input.replace(/[^\d]/g, '');
};

export const formatPhoneNumberByCountry = (number: string, countryCode?: string, withCountryCode: boolean = true) => {
  if (!number) return '';
  // You can add country-specific formatting here
  // Example: for US, 1234567890 → (123) 456-7890
  return formatUpdateContactNumber(number, countryCode, withCountryCode);
};



export const removeCountyCodeFromNumnber = ({ number = '', countyCode = '' }: removeCountryCode) => {
  if (!number) return '';
  // Remove '+' and any non-digit characters from input
  const removePluse = number.replace(/[^\d]/g, '');
  
}