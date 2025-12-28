import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'react-native';
import { Dimensions, PixelRatio } from 'react-native';
import { store, persistor } from '../store/store';
import { logoutState, setAppUserCredentials, setCheckContactNumberList, setFindContactIsUpdate, setRecentContacts, setUserDetails } from '../store/authSlice';
import StorageService from './storageService';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../store/MemberPreRegSlice';
import { setGroupDashboard } from '../store/group-user-slice';
import { STORE_SELETCTED_CONTACTS } from '../screens/contact/contact-utils/contact-utils';
import { MMkvstorage } from '../..';
import * as Yup from 'yup';
import parsePhoneNumberFromString from 'libphonenumber-js';
import { ContactChange } from '../screens/contact/data-type';



export const normalizePhoneNumber = (value: string | undefined) => {
  if (!value) return '';
  let cleanedNumber = value.replace(/\D/g, '');
  if (cleanedNumber.length > 10) {
    cleanedNumber = cleanedNumber.slice(-10);
  }
  return cleanedNumber;
};


export const formatEnteredPhoneNumber = (input: string) => {
  // Remove all non-numeric characters
  const cleaned = normalizePhoneNumber(input);
  // Format: XXX-XXX-XXXX
  if (cleaned.length <= 3) {
    return cleaned;
  } else if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
  } else {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  }
};


export const checkAndRemoveSpecialCaracter = (input: string, countryCode: string) => {
  if (!input) return { cleanedNumber: '', countryCode: '', localNumber: '' };

  // Clean all non-digits
  const digitsOnly = input.replace(/\D/g, '');

  // Normalize country code (strip '+')
  const normalizedCountryCode = (countryCode || '').replace(/\D/g, '');

  // Remove country code prefix if present
  let localNumber = digitsOnly;
  if (normalizedCountryCode && digitsOnly.startsWith(normalizedCountryCode)) {
    localNumber = digitsOnly.slice(normalizedCountryCode.length);
  }

  return {
    cleanedNumber: localNumber,
    countryCode: normalizedCountryCode,
    localNumber,
  };
};



const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Based on iPhone 11 Pro's scale
const scale = SCREEN_WIDTH / 375;

export const normalize = (size) => {
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

export const statusBarHeight = StatusBar.currentHeight;


// responsive font size

const { width, height } = Dimensions.get('window');
const guidelineBaseWidth = 375; // iPhone 11 base

export const scaleFont = (size: number) => {
  const scale = width / guidelineBaseWidth;
  return Math.round(PixelRatio.roundToNearestPixel(size * scale));
};



/**
 * Parses a pipe-separated string into an array of values.
 * @param input - A string with values separated by '|'.
 * @param asNumber - If true, converts each value to a number.
 * @returns Array of strings or numbers.
 */
export function parsePipeSeparatedValues(input: string, asNumber: boolean = false): (string | number)[] {
  if (typeof input !== 'string') return [];
  const values = input.split('|');
  return asNumber ? values.map(Number) : values;
}




export const getLast7DaysRange = () => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };
};

export const formatCurrency = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '$0.00';

  return '$' + num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

interface ClearStorageProps {
  // onClearStorageValues?: () => void;
}

export const clearStorage = async () => {
  try {
    // Remove AsyncStorage session keys
    // clear remaining AsyncStorage (keeps explicit removals above but ensures no stray keys)
    await StorageService.removeUserId();
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('lastNotificationData');
    await MMkvstorage.removeItem(STORE_SELETCTED_CONTACTS);
    store.dispatch(setGroupDashboard(undefined));
    store.dispatch(setRecentContacts(null));
    store.dispatch(setMemberDashboardDetails(undefined));
    // store.dispatch(setAppUserCredentials({ email: '', password: '', isRemembered: false, attemptCounter: 0 }));
  } catch (error) {
    console.error('clearStorage failed:', error);
  }
};


// export const phoneValidation = (contactField: string, countryField: string) =>
//   Yup.string()
//     .nullable()
//     .test(`${contactField}-valid`, 'Invalid phone number', function (value) {
//       const { parent } = this;
//       const country = parent[countryField]; // Example: "AE", "SG", "IN"

//       if (!value) return true; // allow empty → required handled elsewhere
//       if (!country) {
//         return this.createError({
//           path: countryField,
//           message: 'Country is required when contact number is provided',
//         });
//       }

//       try {
//         const phoneNumber = parsePhoneNumberFromString(value, country);

//         if (!phoneNumber) {
//           return this.createError({
//             path: contactField,
//             message: `Invalid phone format for ${country}`,
//           });
//         }

//         if (!phoneNumber.isValid()) {
//           return this.createError({
//             path: contactField,
//             message: `Invalid phone number for ${country}`,
//           });
//         }

//         // ✅ Optional strict rule: enforce starting with correct dial code
//         if (!value.startsWith(`+${phoneNumber.countryCallingCode}`)) {
//           return this.createError({
//             path: contactField,
//             message: `Number must start with +${phoneNumber.countryCallingCode} (${country})`,
//           });
//         }

//         return true;
//       } catch (e) {
//         return this.createError({
//           path: contactField,
//           message: `Invalid number for ${country}`,
//         });
//       }
//     });



export const phoneByCountry = (fieldName: string, countryField: string) =>
  Yup.string()
    .nullable()
    .test('valid-phone', 'Invalid phone number', function (value) {
      if (!value) return true; // allow empty (will handle "at least one" separately)

      const countryCode = this.parent[countryField]; // e.g. homeCountry
      if (!countryCode) return false; // must have country selected

      try {
        const phoneNumber = parsePhoneNumberFromString(value, countryCode);
        return phoneNumber?.isValid() || false;
      } catch {
        return false;
      }
    });



export const findCountryCodeForContact = (data, memberInfo, coMemberInfo, emgContactInfo) => {
  let country = '';
  let dialCode = '';

  if (data.memberType === 'Member') {
    if (data.contactType === 'Primary') {
      if (data.label === 'home') {
        country = memberInfo?.phone_home_country || '';
        dialCode = memberInfo?.phone_home_dial_code || '';
      }
      else if (data.label === 'mobile') {
        country = memberInfo?.phone_mobile_country || '';
        dialCode = memberInfo?.phone_mobile_dial_code || '';
      }
      else if (data.label === 'work') {
        country = memberInfo?.phone_work_country || '';
        dialCode = memberInfo?.phone_work_dial_code || '';
      }
    } else {
      if (data.label === 'home') {
        country = memberInfo?.secondary_home_country || '';
        dialCode = memberInfo?.secondary_home_dial_code || '';
      }
      else if (data.label === 'mobile') {
        country = memberInfo?.secondary_mobile_country || '';
        dialCode = memberInfo?.secondary_mobile_dial_code || '';
      }
      else if (data.label === 'work') {
        country = memberInfo?.secondary_work_country || '';
        dialCode = memberInfo?.secondary_work_dial_code || '';
      }
    }
  } else if (data.memberType === 'Co-Member') {
    if (data.contactType === 'Primary') {
      if (data.label === 'home') {
        country = coMemberInfo?.phone_home_country || '';
        dialCode = coMemberInfo?.phone_home_dial_code || '';
      }
      else if (data.label === 'mobile') {
        country = coMemberInfo?.phone_mobile_country || '';
        dialCode = coMemberInfo?.phone_mobile_dial_code || '';
      }
      else if (data.label === 'work') {
        country = coMemberInfo?.phone_work_country || '';
        dialCode = coMemberInfo?.phone_work_dial_code || '';
      }
    } else {
      if (data.label === 'home') {
        country = coMemberInfo?.secondary_home_country || '';
        dialCode = coMemberInfo?.secondary_home_dial_code || '';
      }
      else if (data.label === 'mobile') {
        country = coMemberInfo?.secondary_mobile_country || '';
        dialCode = coMemberInfo?.secondary_mobile_dial_code || '';
      }
      else if (data.label === 'work') {
        country = coMemberInfo?.secondary_work_country || '';
        dialCode = coMemberInfo?.secondary_work_dial_code || '';
      }
    }
  } else if (data.memberType === 'Emergency Contact') {
    // Use emergency label to find the correct country/dial code
    const emergencyLabel = data.otherData?.emergencyContactLabel;
    if (emergencyLabel === 'home') {
      country = emgContactInfo?.primary_phone_country || '';
      dialCode = emgContactInfo?.primary_phone_dialcode || '';
    }
    else if (emergencyLabel === 'mobile') {
      country = emgContactInfo?.primary_phone_mobile_country || '';
      dialCode = emgContactInfo?.primary_phone_mobile_dialcode || '';
    }
    else if (emergencyLabel === 'work') {
      country = emgContactInfo?.primary_number_work_country || '';
      dialCode = emgContactInfo?.primary_number_work_dialcode || '';
    }
  }

  return { country, dialCode };
};




export function isValidValue(value: any): boolean {
  if (value === undefined || value === null) {
    return false;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return false;
  }

  if (Array.isArray(value) && value.length === 0) {
    return false;
  }

  if (typeof value === 'object' && Object.keys(value).length === 0) {
    return false;
  }

  return true;
}


export const getPreviousScreen = (currentScreen: string) => {
  const reverseMap = {
    'coMember': 'member',
    'childMember': 'co-member',
    'emergencyContact': 'child',
    'specialAlert': 'contacts',
    'displaySetting': 'alerts',
    'groupEmployer': 'settings',
    'infoSharing': 'groups',
    'accountSummary': 'sharing',
    'paymentScreen': 'account'
  };

  return reverseMap[currentScreen] || 'Home';
};