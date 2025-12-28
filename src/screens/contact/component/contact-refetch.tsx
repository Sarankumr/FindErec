import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Alert, Dimensions, FlatList, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Icon } from 'react-native-elements';
import CustomBottomSheet from '../../../components/CustomSheet';
import { buildContactChangeList, clearNumber, getFormattedNumberField, selectContact } from '../contact-utils/contact-utils';
import { colors } from '../../../themes/theme';
import { RootState } from '../../../store/store';
import { checkAndRemoveSpecialCaracter, findCountryCodeForContact, formatEnteredPhoneNumber } from '../../../utils/utils';
import { useMemberEnrollmentMutation, usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import { useCoMemberEnrollmentMutation } from '../../../api/endpoints/coMemberEnrollmentApi';
import LottieView from 'lottie-react-native';
import { IMAGES } from '../../../assets';
import StorageService from '../../../utils/storageService';
import { setCheckContactNumberList, setContactModalVisible, setFindContactIsUpdate } from '../../../store/authSlice';
import { useMemberEmergencyContactMutation } from '../../../api/endpoints/memberEmergencyContactApi';
import { useCoMemberEmergencyContactMutation } from '../../../api/endpoints/coMemberEmergencyContactApi';
import moment from 'moment';
import { useUpdateFinishedAccountSummaryMutation } from '../../../api/endpoints/accountSummaryApi';
import { Contact } from 'react-native-contacts/type';
import HeaderRightLogoComponent from '../../../components/HeaderRightLogoComponent';
import { UpdateContactIdType } from '../data-type';
import ContactRefetchCard from './contact-refetch-card';
import { CoMemberApiBody, EmergencyApiBody, MemberApiBody } from '../../../store/data-type';
import ToastComponent from '../../../components/toast/ToastComponent';

interface ContactChange {
  memberType: 'Member' | 'Co-Member' | 'Emergency Contact';
  contactType: 'Primary' | 'Secondary';
  label: 'home' | 'mobile' | 'work';
  oldName: string;
  oldNumber: string;
  newName: string | null;
  newNumber: string | null;
  id: UpdateContactIdType;
  updateNewContactDetails: Contact[] | null;
  otherData: {
    selectedContact: any;
    id: string;
    label: 'home' | 'mobile' | 'work';
    number: string;
    otherContact: Array<unknown>;
    contactName: string;
    type: 'member' | 'comember';
    title: 'Member' | 'CoMember' | 'Emergency Contact';
    numberType: 'primary' | 'secondary';
    emergencyContactType?: 'member' | 'coMember';
    emergencyContactLabel?: 'home' | 'mobile' | 'work';
    emergencyContactData?: any;
  };
}

export interface updateNewContactNumberProps {
  id: UpdateContactIdType;
  contactDetails: Contact[] | null | undefined;
  toastMessage?: string;
  emergencyContactType?: 'member' | 'coMember';
  emergencyContactData?: any;
  otherData?: any;
}

export interface handleApiResponseProps {
  response: any;
  otherData?: any;
  id?: UpdateContactIdType;
  updateNewContactDetails?: Contact[] | null;
  toastMessage?: string;
  contactChangesLength: number;
  onRequestCloseCallback: () => void;
  updatetedEmergencyContactData?: any;
  emergencyContactType?: 'member' | 'coMember';
}

export interface ContactRefetchModalProps {
  userId: number;
  refetch: () => void;
  isVisible: boolean;
  onRequestClose: (contactChanges: ContactChange[]) => void;
  isRefresh?: boolean;
  contactChanges?: ContactChange[];
}

interface OnToastActionStatusProps {
  message: string;
  type: 'success' | 'error';
}

const ContactRefetchModal = ({
  userId,
  refetch,
  isVisible = false,
  isRefresh = false,
  contactChanges = [],
  onRequestClose = () => { },
}: ContactRefetchModalProps) => {


  const dispatch = useDispatch();

  const { contactList, checkContactNumberList } = useSelector((state: RootState) => state.auth);
  const { memberInfo = null, coMemberData = null } = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails) ?? {};
  const coMemberUserDetails = useSelector((state: RootState) => state.memberForm.coMemberUserDetails) ?? {};
  const { getMemberEmergencyContact } = useSelector((state: RootState) => state.memberForm) ?? {};
  const accountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const emergencyContactDetails = useSelector((state: RootState) => state.memberForm.getMemberEmergencyContact);

  const [loading, setLoading] = useState(true);
  const [onGetMobileContactsData, setOnGetMobileContactsData] = useState<ContactChange[]>([]);
  const [onListIndex, setOnListIndex] = useState<{ index: number | null; buttonType: string }>({ index: null, buttonType: '' });
  const [completedUpdates, setCompletedUpdates] = useState<Set<string>>(new Set());
  const [totalExpectedUpdates, setTotalExpectedUpdates] = useState<number>(0);
  const [updateEmgContactApiBoday, setUpdateEmgContactApiBoday] = useState<any>(null);
  const [updateCoMemberApiBoday, setUpdateCoMemberApiBoday] = useState<any>(null);
  const [updateMemberApiBoday, setUpdateMemberApiBoday] = useState<any>(null);
  const [memberEmergencyContactApiBody, setMemberEmergencyContactApiBody] = useState<any>(null);
  const [coMemberEmergencyContactApiBody, setCoMemberEmergencyContactApiBody] = useState<any>(null);
  const [onToastAction, setOnToastAction] = useState<any>({
    message: '',
    type: '',
    bgColor: '',
    isVisible: false,
  });

  // React Query hooks
  const [memberEmergencyContact, { isLoading: memberEmergencyContactLoading }] = useMemberEmergencyContactMutation();
  const [coMemberEmergencyContact, { isLoading: coMemberEmergencyContactLoading }] = useCoMemberEmergencyContactMutation();
  const [memberEnrollment, { isLoading: memberEnrolLoading }] = useMemberEnrollmentMutation();
  const [coMemberEnrollment, { isLoading: coMemberEnrolLoading }] = useCoMemberEnrollmentMutation();
  const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
  const [updateFinishedAccountSummary, { isLoading: addAccountSummaryLoading }] = useUpdateFinishedAccountSummaryMutation();

  const isActualChange = async (change: ContactChange) => {
    // const nameChanged = (change.oldName || '').trim().toLowerCase() !== (change.newName || '').trim().toLowerCase();
    // const numberChanged = clearNumber(change.oldNumber) !== clearNumber(change.newNumber || '');
    return change;
  };

  const memoizedBuildContactChangeList = useCallback(() => {
    const runBuild = async () => {
      const checkMobileContacts = accountSummaryResponse?.memberInfo?.mobile_contacts;
      let parsedMobileContacts: any[] = [];

      try {
        parsedMobileContacts = JSON.parse(checkMobileContacts ?? '[]');
      } catch (e) {
        parsedMobileContacts = [];
      }

      if (!Array.isArray(contactList) || !Array.isArray(parsedMobileContacts)) {
        setOnGetMobileContactsData([]);
        setLoading(false);
        setTotalExpectedUpdates(0);
        return;
      }

      const triggerModal = async () => {
        setLoading(true);
        // await getContacts();
      };

      const { data, status: buildStatus, loading: apiLoading } = await buildContactChangeList(
        contactList,
        parsedMobileContacts,
      );

      const filteredChanges = (data ?? []).filter(isActualChange);
      setOnGetMobileContactsData(filteredChanges);
      setTotalExpectedUpdates(filteredChanges.length);
      setTimeout(() => { setLoading(apiLoading); }, 300);
      setUpdateMemberApiBoday(undefined);
      setUpdateCoMemberApiBoday(undefined);
      setUpdateEmgContactApiBoday(undefined);
      setCoMemberEmergencyContactApiBody(undefined);
      setMemberEmergencyContactApiBody(undefined);
    };

    runBuild();
  }, [contactList, accountSummaryResponse, isVisible]);


  useEffect(() => {
    if (!isVisible) {
      setOnGetMobileContactsData([]);
      setLoading(false);
      setCompletedUpdates(new Set());
      setTotalExpectedUpdates(0);
      return;
    }

    memoizedBuildContactChangeList();
  }, [isVisible, memoizedBuildContactChangeList, contactChanges]);


  useEffect(() => {
    if (totalExpectedUpdates > 0 && completedUpdates.size === totalExpectedUpdates) {
      setLoading(true);
      const timeout = setTimeout(() => {
        dispatch(setContactModalVisible(false));
        onRequestClose?.(onGetMobileContactsData);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [completedUpdates, totalExpectedUpdates, onGetMobileContactsData, dispatch, onRequestClose]);


  const markAsCompleted = (id: string) => {
    setCompletedUpdates((prev) => {
      if (prev.has(id)) {
        return prev;
      }
      const newSet = new Set(prev);
      newSet.add(id);
      return newSet;
    });
  };

  const handleApiResponse = async ({
    response,
    id,
    updateNewContactDetails,
    toastMessage,
    contactChangesLength,
    emergencyContactType,
    updatetedEmergencyContactData,
    onRequestCloseCallback,
  }: handleApiResponseProps) => {

    if (response?.status === 'success') {
      if (id && updateNewContactDetails) {
        await updateUserContactDetails({
          id,
          toastMessage: response.message,
          contactDetails: updateNewContactDetails,
          emergencyContactType,
          emergencyContactData: response?.data?.addedContact,
          otherData: updatetedEmergencyContactData,
        });
      } else {
        onToastActionStatus({ message: response.message ?? response?.errors[0] ?? 'Contact Update Cancelled, please try again later', type: 'error' });
        setOnListIndex({ index: null, buttonType: '' });
        markAsCompleted(id!);
      }
    } else {
      onToastActionStatus({ message: response?.message ?? 'API call failed', type: 'error' });
      setOnListIndex({ index: null, buttonType: '' });
      markAsCompleted(id!);
    }
  };


  const updateMemberTypeContactNumberApiCall = async (data: ContactChange, index: number) => {
    setOnListIndex({ index, buttonType: 'update' });

    try {
      const emgType = data.otherData?.emergencyContactData?.type;
      const findEngContId = data.otherData?.emergencyContactData?.contact_id;
      const selectedCountyCode = data?.otherData?.selectedContact?.selectedCountyDetails?.idd?.root ?? data?.selectedCountyDetails?.idd?.root ?? data?.otherData?.countryDetails?.idd?.root;

      let filterEmgencyContact = emgType === 'member'
        ? emergencyContactDetails?.data?.memberContacts.filter(mfil => mfil.contact_id === findEngContId)
        : emergencyContactDetails?.data?.coMemberContacts.filter(mfil => mfil.contact_id === findEngContId);

      const { country, dialCode } = await findCountryCodeForContact(data, memberInfo, coMemberData, filterEmgencyContact[0]);
      const { cleanedNumber: formattedNumber } = checkAndRemoveSpecialCaracter(String(data?.newNumber), selectedCountyCode);
      const storedUserId = await StorageService.getUserId();

      const findEngContactType = data.otherData?.emergencyContactType ?? data.otherData?.emergencyContactData?.type ?? 'member';

      const localStoredMemberApiBody: MemberApiBody = updateMemberApiBoday ?? {};
      const localStoredCoMemberApiBody: CoMemberApiBody = updateCoMemberApiBoday ?? {};
      const localStoredEmergencyApiBody: EmergencyApiBody = findEngContactType === 'member'
        ? memberEmergencyContactApiBody ?? {}
        : coMemberEmergencyContactApiBody ?? {};

      // MEMBER
      if (data.memberType === 'Member' && !data?.id.includes('emergency')) {
        const memberApiBody: MemberApiBody = {
          userId: storedUserId ?? '',
          firstName: localStoredMemberApiBody.firstName ?? memberInfo?.first_name ?? '',
          lastName: localStoredMemberApiBody.lastName ?? memberInfo?.last_name ?? '',
          gender:
            localStoredMemberApiBody.gender ??
            (memberInfo?.gender ? memberInfo.gender.charAt(0).toLowerCase() + memberInfo.gender.slice(1) : 'male'),
          dob: localStoredMemberApiBody.dob ?? memberInfo?.birthday ?? '',
          member_can_pick_children:
            localStoredMemberApiBody.member_can_pick_children ?? memberInfo?.member_can_pick_children ?? false,
          address_line1: localStoredMemberApiBody.address_line1 ?? memberInfo?.primary_address_line_1 ?? '',
          address_line2: localStoredMemberApiBody.address_line2 ?? memberInfo?.primary_address_line_2 ?? '',
          email: localStoredMemberApiBody.email ?? memberInfo?.email ?? '',
          secondary_address_1: localStoredMemberApiBody.secondary_address_1 ?? memberInfo?.secondary_address_line_1 ?? '',
          primary_phone: localStoredMemberApiBody.primary_phone ?? memberInfo?.primary_phone_home ?? '',
          primary_phone_mobile: localStoredMemberApiBody.primary_phone_mobile ?? memberInfo?.primary_phone_mobile ?? '',
          primary_number_work: localStoredMemberApiBody.primary_number_work ?? memberInfo?.primary_phone_work ?? '',
          secondary_phone: localStoredMemberApiBody.secondary_phone ?? memberInfo?.secondary_phone_home ?? '',
          secondary_phone_mobile: localStoredMemberApiBody.secondary_phone_mobile ?? memberInfo?.secondary_phone_mobile ?? '',
          secondary_number_work: localStoredMemberApiBody.secondary_number_work ?? memberInfo?.secondary_phone_work ?? '',
          primary_state_name: localStoredMemberApiBody.primary_state_name ?? memberInfo?.primary_state_name ?? '',
          primary_state: localStoredMemberApiBody.primary_state ?? memberInfo?.primary_state_code ?? '',
          secondary_state: localStoredMemberApiBody.secondary_state ?? memberInfo?.secondary_state_code ?? '',
          secondary_city: localStoredMemberApiBody.secondary_city ?? memberInfo?.secondary_city ?? '',
          city: localStoredMemberApiBody.city ?? memberInfo?.primary_city ?? '',
          zip_code: localStoredMemberApiBody.zip_code ?? memberInfo?.primary_zip?.split('-')[0] ?? '',
          zip_code_secondary: localStoredMemberApiBody.zip_code_secondary ?? memberInfo?.secondary_zip?.split('-')[1] ?? '',
          confirm_password: localStoredMemberApiBody.confirm_password ?? '',
          access_code: localStoredMemberApiBody.access_code ?? memberInfo?.security_code ?? '',
          primary_phone_country: localStoredMemberApiBody?.phone_home_country ?? memberInfo?.phone_home_country ?? '',
          primary_phone_dialcode: localStoredMemberApiBody?.phone_home_dial_code ?? memberInfo?.phone_home_dial_code ?? '',
          primary_phone_mobile_country: localStoredMemberApiBody?.phone_mobile_country ?? memberInfo?.phone_mobile_country ?? '',
          primary_phone_mobile_dialcode: localStoredMemberApiBody?.phone_mobile_dial_code ?? memberInfo?.phone_mobile_dial_code ?? '',
          primary_number_work_country: localStoredMemberApiBody?.phone_work_country ?? memberInfo?.phone_work_country ?? '',
          primary_number_work_dialcode: localStoredMemberApiBody?.phone_work_dial_code ?? memberInfo?.phone_work_dial_code ?? '',
          secondary_phone_country: localStoredMemberApiBody?.secondary_home_country ?? memberInfo?.secondary_home_country ?? '',
          secondary_phone_dialcode: localStoredMemberApiBody?.secondary_home_dial_code ?? memberInfo?.secondary_home_dial_code ?? '',
          secondary_phone_mobile_country: localStoredMemberApiBody?.secondary_mobile_country ?? memberInfo?.secondary_mobile_country ?? '',
          secondary_phone_mobile_dialcode: localStoredMemberApiBody?.secondary_mobile_dial_code ?? memberInfo?.secondary_mobile_dial_code ?? '',
          secondary_number_work_country: localStoredMemberApiBody?.secondary_work_country ?? memberInfo?.secondary_work_country ?? '',
          secondary_number_work_dialcode: localStoredMemberApiBody?.secondary_work_dial_code ?? memberInfo?.secondary_work_dial_code ?? '',
        };

        if (data.contactType === 'Primary') {
          if (data.label === 'home') memberApiBody.primary_phone = formattedNumber;
          else if (data.label === 'mobile') memberApiBody.primary_phone_mobile = formattedNumber;
          else if (data.label === 'work') memberApiBody.primary_number_work = formattedNumber;
        } else {
          if (data.label === 'home') memberApiBody.secondary_phone = formattedNumber;
          else if (data.label === 'mobile') memberApiBody.secondary_phone_mobile = formattedNumber;
          else if (data.label === 'work') memberApiBody.secondary_number_work = formattedNumber;
        }

        setUpdateMemberApiBoday(memberApiBody);

        const memberResponse = await memberEnrollment(memberApiBody).unwrap();
        if (memberResponse.status === 'success') {
          await handleApiResponse({
            response: memberResponse,
            id: data.id,
            updateNewContactDetails: data.updateNewContactDetails,
            toastMessage: memberResponse.message,
            contactChangesLength: onGetMobileContactsData.length,
            onRequestCloseCallback: () => { },
          });
        } else {
          onToastActionStatus({ message: memberResponse.message, type: 'error' });
        }
        return;
      }

      // CO-MEMBER
      if (data.memberType === 'Co-Member' && !data?.id.includes('emergency')) {
        const coMemberApiBody: CoMemberApiBody = {
          userId: storedUserId,
          firstName: localStoredCoMemberApiBody.firstName ?? coMemberData?.first_name ?? '',
          lastName: localStoredCoMemberApiBody.lastName ?? coMemberData?.last_name ?? '',
          gender: localStoredCoMemberApiBody.gender ?? coMemberData?.gender ?? 'Male',
          dob: localStoredCoMemberApiBody.dob ?? coMemberData?.birthday ?? '',
          age: localStoredCoMemberApiBody.age ?? coMemberData?.age ?? '',
          co_member_can_pick_children:
            localStoredCoMemberApiBody.co_member_can_pick_children ?? memberInfo?.co_member_can_pick_children ?? false,
          co_member_relationship: localStoredCoMemberApiBody.co_member_relationship ?? memberInfo?.member_rel_co ?? '',
          member_relationship: localStoredCoMemberApiBody.member_relationship ?? memberInfo?.co_member_rel ?? '',
          email: localStoredCoMemberApiBody.email ?? coMemberData?.email ?? '',
          enable_access_comember:
            localStoredCoMemberApiBody.enable_access_comember ?? (coMemberData?.login_access ? 'on' : '0'),
          password: '',
          primary_address_1: localStoredCoMemberApiBody.primary_address_1 ?? coMemberData?.primary_address_line_1 ?? '',
          primary_address_2: localStoredCoMemberApiBody.primary_address_2 ?? coMemberData?.primary_address_line_2 ?? '',
          primary_state: localStoredCoMemberApiBody.primary_state ?? coMemberData?.primary_state_code ?? '',
          primary_city: localStoredCoMemberApiBody.primary_city ?? coMemberData?.primary_city ?? '',
          primary_zip_1: localStoredCoMemberApiBody.primary_zip_1 ?? coMemberData?.primary_zip?.split('-')[0] ?? '',
          primary_zip_2: localStoredCoMemberApiBody.primary_zip_2 ?? coMemberData?.primary_zip?.split('-')[1] ?? '',
          same_as_primary: localStoredCoMemberApiBody.same_as_primary ?? coMemberData?.same_as_member === '1',
          secondary_address_1: localStoredCoMemberApiBody.secondary_address_1 ?? coMemberData?.secondary_address_line_1 ?? '',
          secondary_address_2: localStoredCoMemberApiBody.secondary_address_2 ?? coMemberData?.secondary_address_line_2 ?? '',
          secondary_state: localStoredCoMemberApiBody.secondary_state ?? coMemberData?.secondary_state_code ?? '',
          secondary_city: localStoredCoMemberApiBody.secondary_city ?? coMemberData?.secondary_city ?? '',
          secondary_zip_1: localStoredCoMemberApiBody.secondary_zip_1 ?? coMemberData?.secondary_zip?.split('-')[0] ?? '',
          secondary_zip_2: localStoredCoMemberApiBody.secondary_zip_2 ?? coMemberData?.secondary_zip?.split('-')[1] ?? '',
          same_as_secondary: localStoredCoMemberApiBody.same_as_secondary ?? coMemberData?.same_as_member_secondary === '1',
          primary_number_home: localStoredCoMemberApiBody.primary_number_home ?? coMemberData?.primary_phone_home ?? '',
          primary_number_mobile: localStoredCoMemberApiBody.primary_number_mobile ?? coMemberData?.primary_phone_mobile ?? '',
          primary_number_work: localStoredCoMemberApiBody.primary_number_work ?? coMemberData?.primary_phone_work ?? '',
          secondary_number_home: localStoredCoMemberApiBody.secondary_number_home ?? coMemberData?.secondary_phone_home ?? '',
          secondary_number_mobile: localStoredCoMemberApiBody.secondary_number_mobile ?? coMemberData?.secondary_phone_mobile ?? '',
          secondary_number_work: localStoredCoMemberApiBody.secondary_number_work ?? coMemberData?.secondary_phone_work ?? '',

          //county code --- 
          primary_number_home_country: localStoredCoMemberApiBody?.primary_number_home_country ?? coMemberData?.phone_home_country ?? '',
          primary_number_home_dialcode: localStoredCoMemberApiBody?.primary_number_home_dialcode ?? coMemberData?.phone_home_dial_code ?? '',
          primary_number_mobile_country: localStoredCoMemberApiBody?.primary_number_mobile_country ?? coMemberData?.phone_mobile_country ?? '',
          primary_number_mobile_dialcode: localStoredCoMemberApiBody?.primary_number_mobile_dialcode ?? coMemberData?.phone_mobile_dial_code ?? '',
          primary_number_work_country: localStoredCoMemberApiBody?.primary_number_work_country ?? coMemberData?.phone_work_country ?? '',
          primary_number_work_dialcode: localStoredCoMemberApiBody?.primary_number_work_dialcode ?? coMemberData?.phone_work_dial_code ?? '',
          // ---
          secondary_number_home_country: localStoredCoMemberApiBody?.secondary_number_home_country ?? coMemberData?.secondary_home_dial_code ?? '',
          secondary_number_home_dialcode: localStoredCoMemberApiBody?.secondary_number_home_dialcode ?? coMemberData?.secondary_mobile_country ?? '',
          secondary_phone_mobile_country: localStoredCoMemberApiBody?.secondary_phone_mobile_country ?? coMemberData?.secondary_mobile_country ?? '',
          secondary_phone_mobile_dialcode: localStoredCoMemberApiBody?.secondary_phone_mobile_dialcode ?? coMemberData?.secondary_mobile_dial_code ?? '',
          secondary_number_work_country: localStoredCoMemberApiBody?.secondary_work_country ?? coMemberData?.secondary_work_country ?? '',
          secondary_number_work_dialcode: localStoredCoMemberApiBody?.secondary_number_work_dialcode ?? coMemberData?.secondary_work_dial_code ?? '',
          // ---
        };

        // console.log('@@@@ coMemberApiBody ====>>>>', coMemberApiBody, coMemberData);
        if (data.contactType === 'Primary') {
          if (data.label === 'home') coMemberApiBody.primary_number_home = formattedNumber;
          else if (data.label === 'mobile') coMemberApiBody.primary_number_mobile = formattedNumber;
          else if (data.label === 'work') coMemberApiBody.primary_number_work = formattedNumber;
        } else {
          if (data.label === 'home') coMemberApiBody.secondary_number_home = formattedNumber;
          else if (data.label === 'mobile') coMemberApiBody.secondary_number_mobile = formattedNumber;
          else if (data.label === 'work') coMemberApiBody.secondary_number_work = formattedNumber;
        }

        setUpdateCoMemberApiBoday(coMemberApiBody);
        // console.log('@@@@ coMemberApiBody ====>>>>', coMemberApiBody);
        const coMemberResponse = await coMemberEnrollment(coMemberApiBody).unwrap();
        if (coMemberResponse.status === 'success') {
          await handleApiResponse({
            response: coMemberResponse,
            id: data.id,
            updateNewContactDetails: data.updateNewContactDetails,
            toastMessage: coMemberResponse.message,
            contactChangesLength: onGetMobileContactsData.length,
            onRequestCloseCallback: () => { },
          });
        } else {
          onToastActionStatus({ message: coMemberResponse.message, type: 'error' });
        }
        return;
      }

      // EMERGENCY CONTACT
      if (data.memberType === 'Emergency Contact' && data?.id.includes('emergency')) {
        const emergencyContactId = data.otherData?.emergencyContactData?.contact_id;
        const emergencyLabel = data.otherData?.emergencyContactLabel;
        const contactType = findEngContactType;
        const contactData = data.otherData?.emergencyContactData;

        if (!contactData) {
          onToastActionStatus({ message: 'No matching emergency contact found', type: 'error' });
          markAsCompleted(data.id);
          return;
        }

        const emergencyApiBody: EmergencyApiBody = {
          userId: storedUserId,
          firstName: localStoredEmergencyApiBody.firstName ?? contactData.first_name ?? '',
          lastName: localStoredEmergencyApiBody.lastName ?? contactData.last_name ?? '',
          dateOfBirth: localStoredEmergencyApiBody.dateOfBirth ?? moment(contactData.birthday).format('YYYY-MM-DD'),
          auth: localStoredEmergencyApiBody.auth ?? contactData.authorized_to_pick_up ?? '',
          relation: localStoredEmergencyApiBody.relation ?? contactData.relationship ?? '',
          primary_phone: localStoredEmergencyApiBody.primary_phone ?? contactData.phone_home ?? '',
          primary_phone_mobile: localStoredEmergencyApiBody.primary_phone_mobile ?? contactData.phone_cell ?? '',
          primary_number_work: localStoredEmergencyApiBody.primary_number_work ?? contactData.phone_work ?? '',
          memberType: contactType === 'member' ? 'member' : 'comember',
          primary_phone_country: localStoredEmergencyApiBody.primary_phone_country ?? contactData.phone_country ?? '',
          primary_phone_dialcode: localStoredEmergencyApiBody.primary_phone_dialcode ?? contactData.phone_dial_code ?? '',
          primary_phone_mobile_country: localStoredEmergencyApiBody.primary_phone_mobile_country ?? contactData.phone_mobile_country ?? '',
          primary_phone_mobile_dialcode: localStoredEmergencyApiBody.primary_phone_mobile_dialcode ?? contactData.phone_mobile_dial_code ?? '',
          primary_number_work_country: localStoredEmergencyApiBody.primary_number_work_country ?? contactData.phone_work_country ?? '',
          primary_number_work_dialcode: localStoredEmergencyApiBody.primary_number_work_dialcode ?? contactData.primary_number_work_dialcode ?? '',
          child_relations: localStoredEmergencyApiBody.child_relations ?? contactData.child_emergency_contacts?.map((child: any) => ({
            child_id: child.child_id,
            is_emergency: child.is_emergency_contact === '1' ? '1' : '0',
            can_pickup: child.authorized_to_pick_up === '1' ? '1' : '0',
            relationship: child.relationship ?? '',
          })),
          ...(emergencyContactId ? { editContactId: emergencyContactId } : {}),
        };

        if (emergencyLabel === 'home') {
          emergencyApiBody.primary_phone = formattedNumber;
        } else if (emergencyLabel === 'mobile') {
          emergencyApiBody.primary_phone_mobile = formattedNumber;
        } else if (emergencyLabel === 'work') {
          emergencyApiBody.primary_number_work = formattedNumber;
        }

        if (contactType === 'member') {
          setMemberEmergencyContactApiBody(emergencyApiBody);
        } else {
          setCoMemberEmergencyContactApiBody(emergencyApiBody);
        }
        // console.log('emergencyApiBody ===>>>>', emergencyApiBody, formattedNumber, selectedCountyCode);
        const emergencyContactResponse = contactType === 'member'
          ? await memberEmergencyContact(emergencyApiBody).unwrap()
          : await coMemberEmergencyContact(emergencyApiBody).unwrap();

        if (emergencyContactResponse.status === 'success') {
          await handleApiResponse({
            response: emergencyContactResponse,
            id: data.id,
            updateNewContactDetails: data.updateNewContactDetails,
            toastMessage: emergencyContactResponse.message,
            contactChangesLength: onGetMobileContactsData.length,
            onRequestCloseCallback: () => { },
            emergencyContactType: contactType,
            updatetedEmergencyContactData: emergencyContactResponse?.data?.addedContact,
          });
        } else {
          onToastActionStatus({ message: emergencyContactResponse.message, type: 'error' });
        }
        return;
      }
    } catch (error) {
      console.error('updateMemberTypeContactNumberApiCall error:', error);
      onToastActionStatus({ message: 'An error occurred while updating the contact number', type: 'error' });
    } finally {
      setOnListIndex({ index: null, buttonType: '' });
      setLoading(false);
    }
  };





  const clearData = async (id: UpdateContactIdType, index: number) => {
    setOnListIndex({ index, buttonType: 'cancel' });
    const storedUserId = await StorageService.getUserId();

    try {
      const filterValues = await resetContactNumber({ id });
      const addContactResponse = await addContact({ userId: storedUserId, apibody: { mobile_contacts: JSON.stringify(filterValues) } }).unwrap();
      if (addContactResponse.status === 'success') {
        setOnGetMobileContactsData((prev) => prev.filter((change) => change.id !== id));
        dispatch(setCheckContactNumberList(filterValues));
        dispatch(setFindContactIsUpdate(filterValues));
        markAsCompleted(id);
        onToastActionStatus({ message: 'Contact Update Cancelled', type: 'success' });
      } else {
        onToastActionStatus({ message: addContactResponse.message ?? 'Cancel Contact Update failed', type: 'error' });
        // markAsCompleted(id);
      }
    } catch (error) {
      onToastActionStatus({ message: 'An error occurred while cancelling the contact update', type: 'error' });
      // markAsCompleted(id);
    } finally {
      setOnListIndex({ index: null, buttonType: '' });
      setLoading(false);
    }
  };

  const resetContactNumber = async ({ id }: { id: UpdateContactIdType }) => {
    try {
      if (!id) {
        return checkContactNumberList;
      }
      const updatedContacts = checkContactNumberList.filter(c => c.id !== id);
      // console.log('resetContactNumber: updatedContacts', updatedContacts);
      return updatedContacts;
    } catch (error) {
      // console.error('resetContactNumber: Error:', { id, error });
      onToastActionStatus({ message: 'An error occurred while resetting the contact number', type: 'error' });
      return checkContactNumberList;
    }
  };

  const updateUserContactDetails = async ({
    id,
    contactDetails,
    toastMessage,
    emergencyContactType,
    emergencyContactData,
    otherData,
  }: updateNewContactNumberProps) => {

    try {
      if (!contactDetails) {
        onToastActionStatus({ message: 'Invalid contact details', type: 'error' });
        markAsCompleted(id);
        return;
      };
      // console.log('updateMemberTypeContactNumberApiCall: contactDetails', { contactDetails, id, emergencyContactType, emergencyContactData, otherData });

      const storedUserId = await StorageService.getUserId();
      const selectedContactResult = await selectContact(contactDetails, id, emergencyContactType, emergencyContactData, otherData);
      const addContactResponse = await addContact({ userId: storedUserId, apibody: { mobile_contacts: JSON.stringify(selectedContactResult) } }).unwrap();
      if (addContactResponse.status === 'success') {
        await updateAndResetContactNumber({ id });
        dispatch(setCheckContactNumberList(selectedContactResult));
        dispatch(setFindContactIsUpdate(selectedContactResult));
        markAsCompleted(id);
        onToastActionStatus({ message: toastMessage || 'Contact Updated Successfully', type: 'success' });
      } else {
        markAsCompleted(id);
        onToastActionStatus({ message: addContactResponse.message ?? 'Contact Update Failed, please try again', type: 'error' });
      };
    } catch (addErr: any) {
      onToastActionStatus({ message: addErr.message ?? 'Update Contact failed, please try again', type: 'error' });
      markAsCompleted(id);
    } finally {
      setOnListIndex({ index: null, buttonType: '' });
      setLoading(false);
    }
  };

  const clearMobileNumberFormDB = async (contactId?: number) => {
    // console.log('clearMobileNumberFormDB: Clearing mobile numbers:', { contactId });
    const storedUserId = await StorageService.getUserId();
    const addContactResponse = await addContact({
      userId: storedUserId,
      apibody: { mobile_contacts: JSON.stringify([]) },
    }).unwrap();
    // console.log('clearMobileNumberFormDB: Add contact response:', addContactResponse);
    if (addContactResponse.status === 'success') {
      dispatch(setCheckContactNumberList([]));
      dispatch(setFindContactIsUpdate([]));
    }
  };



  const updateAndResetContactNumber = async ({ id }: { id: UpdateContactIdType }) => {
    const contactList = onGetMobileContactsData;
    try {
      const updatedContacts = contactList.filter((contact) => contact.id !== id);
      setOnGetMobileContactsData(updatedContacts);
    } catch (error) {
      const resetContactList = contactList.filter(c => c.id === id);
      setOnGetMobileContactsData(resetContactList);
      console.error('updateAndResetContactNumber: Error:', { id, error });
    }
  };




  const onToastActionStatus = useCallback(({ message, type }: OnToastActionStatusProps) => {
    const bgColor = type === 'success' ? '#14AE5C' : 'red';
    setOnToastAction({ message, bgColor, isVisible: true, type });
    setTimeout(() => {
      setOnToastAction({ message: '', bgColor: '', isVisible: false, type: '' });
    }, 3000);
  }, [onToastAction, setOnToastAction]);




  const isLoading = useMemo(() => {
    return (loading || addAccountSummaryLoading || memberEnrolLoading || coMemberEnrolLoading || addContactLoading || memberEmergencyContactLoading || coMemberEmergencyContactLoading);
  }, [loading, addAccountSummaryLoading, memberEnrolLoading, coMemberEnrolLoading, addContactLoading, memberEmergencyContactLoading, coMemberEmergencyContactLoading]);



  const _renderContactList = useCallback((item: ContactChange, index: number) => {
    if (!item) return null;
    return (
      <View key={item.id + index}>
        <ContactRefetchCard
          data={item}
          index={index}
          onListIndex={onListIndex}
          isLoading={isLoading}
          contactChanges={onGetMobileContactsData}
          onCancelBtnPress={(data, btindex) => clearData(data?.id, btindex)}
          onUpdateBtnPress={(data, btindex) => {
            if (isLoading) return;
            updateMemberTypeContactNumberApiCall(data, btindex);
          }}
        />
      </View>
    );
  }, [onListIndex, onGetMobileContactsData, clearData, updateMemberTypeContactNumberApiCall]);


  if (!isVisible) return null;
  return (
    <CustomBottomSheet
      onClose={() => onRequestClose(onGetMobileContactsData)}
      modalVisible={isVisible}
      isBackdropIconClosed
      sheetFooter={onToastAction.isVisible && (
        <ToastComponent
          bgColor={onToastAction.bgColor}
          icon1="checkmark-circle-outline"
          icon2="close"
          message={onToastAction.message}
          visible={onToastAction.isVisible}
          onClose={() => setOnToastAction({ message: '', bgColor: '', isVisible: false, type: '' })}
          type={onToastAction.type}
        />
      )
      }
    >
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleTextStyle}>Update Your Contact</Text>
          <HeaderRightLogoComponent imageStyle={styles.logoStyle} />
        </View>
        <View style={{ paddingBottom: 0, flex: 1 }}>
          {loading ? (
            <View style={styles.loadingContainerStyle}>
              <LottieView source={IMAGES.LoadingSpinner} style={styles.lottieViewStyle} autoPlay loop />
              <Text style={styles.loadingContectTextStyle}>Please wait, Checking contact!</Text>
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              {onGetMobileContactsData.length === 0 ? (
                <View style={styles.noChangesContainer}>
                  <Icon name={'phonelink-erase'} type={'material'} color={colors.primary} size={60} />
                  <Text style={styles.noChangesText}>No more changes detected.</Text>
                </View>
              ) : (
                <FlatList
                  data={onGetMobileContactsData}
                  extraData={onGetMobileContactsData}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                  nestedScrollEnabled={false}
                  initialNumToRender={onGetMobileContactsData.length}
                  keyExtractor={(item, index) => item.id + index}
                  renderItem={({ item, index }) => _renderContactList(item, index)}
                />
              )}
            </View>
          )}
        </View>
      </View>
    </CustomBottomSheet>
  );
};

// Styles remain unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    // paddingBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  titleTextStyle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: 15,
    textAlign: 'center',
  },
  innerContainerStyle: (isLast: boolean) => {
    return {
      marginBottom: isLast ? 0 : 20,
      borderBottomWidth: isLast ? 0 : 1,
      borderBottomColor: colors.black_light2a,
    } as ViewStyle;
  },
  memberTypeTextStyle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.black,
    marginTop: 3,
  },
  accordienTextStyl: {
    marginBottom: 5,
    flexDirection: 'row',
    gap: 10,
  },
  lableTextStyle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.black_light2a,
    marginRight: 10,
  },
  numberTextStyle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.black,
    flex: 1,
  },
  updateBtnContainerStyle: {
    backgroundColor: colors.primary,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    height: 50,
    borderRadius: 10,
    overflow: 'hidden',
  },
  canelBtnContainerStyle: {
    backgroundColor: colors.white,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.black,
    height: 50,
    borderRadius: 10,
    overflow: 'hidden',
  },
  updateBtnTextStyle: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  cancelBtnTextStyle: {
    color: colors.black,
    fontWeight: '600',
    fontSize: 15,
  },
  contactTextStyle: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 15,
    marginHorizontal: 5,
    marginVertical: 10,
  },
  NametextStyle: {
    color: colors.black,
    fontWeight: 'bold',
    fontSize: 16,
    marginHorizontal: 5,
    marginVertical: 10,
    textTransform: 'capitalize',
  },
  cardContainerStyle: (isLast: boolean): ViewStyle => {
    return {
      borderBottomWidth: isLast ? 0 : 1,
      marginBottom: 20,
      marginTop: 10,
      borderBottomColor: colors.black_light2a,
    };
  },
  FiledNameTextStyle: {
    color: colors.black,
    fontWeight: 'bold',
    fontSize: 17,
    marginHorizontal: 5,
    textTransform: 'capitalize',
  },
  valuesNumberContStyle: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  loadingContainerStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
  },
  loadingContectTextStyle: {
    color: colors.black_light2a,
    fontWeight: 'bold',
    fontSize: 17,
    marginVertical: 5,
    marginHorizontal: 5,
    marginBottom: 30,
    fontStyle: 'italic',
  },
  lottieViewStyle: {
    width: 50,
    height: 50,
    marginBottom: 20,
  },
  noChangesContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    height: Dimensions.get('window').height * 0.25,
  },
  noChangesText: {
    fontSize: 18,
    marginTop: 20,
    marginVertical: 5,
    marginHorizontal: 5,
    marginBottom: 30,
    fontStyle: 'italic',
    fontWeight: '500',
    color: colors.black_light,
  },
  btnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.black_light2a,
    marginBottom: 20,
  },
  logoStyle: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    bottom: 10,
  },
});

export default ContactRefetchModal;