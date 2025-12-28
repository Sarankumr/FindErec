import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Platform,
  PermissionsAndroid,
  FlatList,
  KeyboardAvoidingView,
  Alert,
  PixelRatio,
  Pressable,
  StyleProp,
  Dimensions,
} from 'react-native';
import { Formik, FormikProps } from 'formik';

import { colors, fontSize } from '../../../themes/theme';
import MaterialIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MaterialComIcons from 'react-native-vector-icons/MaterialIcons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import { RootState } from '../../../store/store';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import RadioGroup, { RadioButtonProps } from 'react-native-radio-buttons-group';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import {
  DrawerActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {
  useMemberEmergencyContactMutation,
  useGetMemberEmergencyContactQuery,
} from '../../../api/endpoints/memberEmergencyContactApi';
import { useCoMemberEmergencyContactMutation, useDeleteEmergencyContactMutation } from '../../../api/endpoints/coMemberEmergencyContactApi';
import LoaderComponent from '../../../components/LoaderComponent';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import ToastComponent from '../../../components/toast/ToastComponent';
import CustomDropDown from '../../../components/CustomDropDown';
import Feather from 'react-native-vector-icons/Feather';
import CustomTable, {
  TableHeader,
  TableRow,
  TableText,
} from '../../../components/table/custom-table';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { getPreviousScreen, normalize, statusBarHeight } from '../../../utils/utils';
import { Appearance } from 'react-native';
import { Linking } from 'react-native';
import { ImageStyle } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import Accordion from '../../../components/Accordion';
import { useTranslation } from 'react-i18next';
import { clearNumber, formatPhoneNumberByCountry, resetContactNumber, selectContact } from '../../contact/contact-utils/contact-utils';
import { usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import { setAddEmergencyContact, setGetMemberEmergencyContacts, setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import { setCheckContactNumberList, setFindContactIsUpdate } from '../../../store/authSlice';
import { skipToken } from '@reduxjs/toolkit/query';
import InputCountyCodePicker from '../../../components/country-picker/input-county-code-picker';
import EmergencyContactValidationSchema from '../../../validation-schema/emergency-contact/emergency-validation';
import { useGetAccountSummaryQuery } from '../../../api/endpoints/accountSummaryApi';
import { t } from 'i18next';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';



type ValueProps = {
  dateOfBirth: string;
  Addressline1: string;
  homeNo: string;
  zipCode: string;
  city: string;
  state: string;
  mobileNo: string;
  workNo: string;
};


const Relationships = [
  { label: t('relation_dropdown.Aunt'), value: 'Aunt' },
  { label: t('relation_dropdown.Attorney'), value: 'Attorney' },
  { label: t('relation_dropdown.Brother'), value: 'Brother' },
  { label: t('relation_dropdown.Brother-in-Law'), value: 'Brother-in-Law' },
  { label: t('relation_dropdown.Daughter'), value: 'Daughter' },
  // { label: t('relation_dropdown.Daughter-in-Law'), value: 'Daughter-in-Law' },
  { label: t('relation_dropdown.Doctor-Family'), value: 'Doctor-Family' },
  { label: t('relation_dropdown.Doctor-Pediatrician'), value: 'Doctor-Pediatrician' },
  { label: t('relation_dropdown.Doctor-Private'), value: 'Doctor-Private' },
  { label: t('relation_dropdown.Father'), value: 'Father' },
  { label: t('relation_dropdown.Father-in-Law'), value: 'Father-in-Law' },
  { label: t('relation_dropdown.Friend'), value: 'Friend' },
  { label: t('relation_dropdown.Grandfather'), value: 'Grandfather' },
  { label: t('relation_dropdown.Grandmother'), value: 'Grandmother' },
  { label: t('relation_dropdown.Manager/Supervisor'), value: 'Manager/Supervisor' },
  { label: t('relation_dropdown.Mother'), value: 'Mother' },
  { label: t('relation_dropdown.Mother-in-Law'), value: 'Mother-in-Law' },
  { label: t('relation_dropdown.Other'), value: 'Other' },
  { label: t('relation_dropdown.Relative'), value: 'Relative' },
  { label: t('relation_dropdown.Neighbor'), value: 'Neighbor' },
  { label: t('relation_dropdown.Partner'), value: 'Partner' },
  { label: t('relation_dropdown.Sister'), value: 'Sister' },
  { label: t('relation_dropdown.Sister-in-Law'), value: 'Sister-in-Law' },
  { label: t('relation_dropdown.Son'), value: 'Son' },
  { label: t('relation_dropdown.Son-in-Law'), value: 'Son-in-Law' },
  { label: t('relation_dropdown.Spouse'), value: 'Spouse' },
  { label: t('relation_dropdown.Uncle'), value: 'Uncle' },
];


const comemberEmergencyContactData = [];

const AddEmergencyContactsDetailsScreen = () => {



  const { t } = useTranslation();
  const emergencycontact = `screens.emergencycontact`;
  const route = useRoute();
  const userDetails = route?.params?.userDetails;
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const memberData1 = useSelector((state: RootState) => state.auth);
  const getAccountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const getMemberEmergencyContactDetails = useSelector((state: RootState) => state.memberForm.getMemberEmergencyContact);
  const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);
  const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
  const userName = useSelector((state: RootState) => state.auth.userDetails?.userName);
  const authToken = useSelector((state: RootState) => state.auth.token);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);



  const [memberEmergencyContact] = useMemberEmergencyContactMutation();
  const [coMemberEmergencyContact] = useCoMemberEmergencyContactMutation();
  const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
  const { data, isLoading, error } = useGetMemberEmergencyContactQuery();
  const { data: accountSummary, refetch: accountSumRefetch, isSuccess } = useGetAccountSummaryQuery(undefined, { // Pass undefined instead of skipToken
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
    // keepPreviousData: false,
    pollingInterval: 0,
    skip: !authToken
  });
  console.log('comember data', data)

  useEffect(() => {
    if (accountSummary && isSuccess) {
      dispatch(setMemberDashboardDetails(accountSummary));
    }
  }, [accountSummary]);



  const formRef = useRef<FormikProps<any>>(null);


  const [newEmergencyAdded, setNewEmergencyAdded] = useState(false);
  const [newCoEmergencyAdded, setNewCoEmergencyAdded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [addMemberEmgStatus, setAddMemberEmgStatus] = useState(false);
  const [addCoMemberEmgStatus, setAddCoMemberEmgStatus] = useState(false);
  const [formikMemberData, setFormikMemberData] = useState<any>(null);

  const [addNewMemberEmergency, setAddNewMemberEmergency] = useState(false);
  const [addNewCoMemberEmergency, setAddNewCoMemberEmergency] = useState(false);
  const [selectedChildrenStatus, setSelectedChildrenStatus] = useState<
    string | undefined
  >('1');
  const [selectedPrimaryContact, setSelectedPrimaryContact] = useState(false);
  const [selectedSecondaryContact, setSelectedSecondaryContact] =
    useState(false);
  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [age, setAge] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [enableMainButtonStatus, setEnableMainButtonStatus] = useState(false);
  const [customBgColor, setCustomBgColor] = useState('');
  const [editContactId, setEditContactId] = useState<number | null>(null);
  const [memberEmergencyContactData, setMemberEmergencyContactData] = useState<any>([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [addMemberEmergencyContactList, setAddMemberEmergencyContactList] = useState([]);
  const [addCoMemberEmergencyContactList, setAddCoMemberEmergencyContactList] = useState([]);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [pendingDeleteContactId, setPendingDeleteContactId] = useState(null);
  const [expanded, setExpanded] = useState({
    memberOnly: true,
    memberWithComember: true,
    comember: false,
  });
  const [isAlertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [emergencyContact, setEmergencyContact] = useState({
    homePhone: '',
    mobilePhone: '',
    workPhone: '',
    type: ''
  });


  console.log('@@@@@ memberEmergencyContactData =====>>>', memberEmergencyContactData);


  const handleCall = async (phone: any) => {
    // console.log('@@@ (rowData?.disabled && rowIndex === 0 ) ')
    const cleanedNumber = phone.replace(/-/g, '');
    let phoneNumber = cleanedNumber;
    if (Platform.OS !== 'android') {
      phoneNumber = `telprompt:${phone}`;
    } else {
      phoneNumber = `tel:${phone}`;
    }
    Linking.openURL(phoneNumber)
      .then(supported => {
        if (!supported) {
          setAlertMessage("Phone number is not available");
          setAlertVisible(true);
        } else {
          return Linking.canOpenURL(phoneNumber);
        }
      })
      .catch(err => console.log(err));
  };

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };

  const closeModal = () => {
    setIsModalVisible(false);
  };

  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('childMember', { actionStatus: 'skip' } as any);
      else navigation.goBack();
    };
  }


  useEffect(() => {
    if (formikMemberData?.authorized_to_pick_up) {
      setSelectedChildrenStatus(formikMemberData?.authorized_to_pick_up);
    }
  }, [formikMemberData]);


  const getRadioButtons = (selectedStatus: string) => [
    {
      id: '1',
      label: 'Yes',
      value: '1',
      color: selectedStatus === '1' ? colors.primary : colors.black_light2a,
      labelStyle: {
        color: selectedStatus === '1' ? colors.primary : colors.black,
        fontWeight: selectedStatus === '1' ? 'bold' : 'normal',
      },
      disabled: isLoggedIn ? !keyboardEdit : false,
    },
    {
      id: '0',
      label: 'No',
      value: '0',
      color: selectedStatus === '0' ? colors.primary : colors.black_light2a,
      labelStyle: {
        color: selectedStatus === '0' ? colors.primary : colors.black,
        fontWeight: selectedStatus === '0' ? 'bold' : 'normal',
      },
      disabled: isLoggedIn ? !keyboardEdit : false,
    },
  ];


  const handleOnSubmit = (values: ValueProps) => {
    const data = {
      dateOfBirth: values.dateOfBirth,
      Addressline1: values.Addressline1,
      homeNo: values.homeNo,
      zipCode: values.zipCode,
      city: values.city,
      state: values.state,
      mobileNo: values.mobileNo,
      workNo: values.workNo,
    };
    // dispatch(setRegForm2Data(data));
    navigation.navigate('specialAlert');
  };







  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);

  const {
    data: getMemberEmergencyContact,
    error: getMemberEmergencyContactError,
    isLoading: getMemberEmergencyContactLoading,
    refetch,
  } = useGetMemberEmergencyContactQuery(
    authToken ? { authToken } : skipToken,
    {
      keepPreviousData: false,
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const getMemberEmergencyContactResponse = useMemo(() => getMemberEmergencyContact ?? getMemberEmergencyContactDetails, [getMemberEmergencyContact, getMemberEmergencyContactDetails]);

  console.log('@@@@@ getMemberEmergencyContactResponse =====>>>', data);
  useEffect(() => {
    if (getMemberEmergencyContact?.status === 'success') {
      dispatch(setGetMemberEmergencyContacts(getMemberEmergencyContactResponse));
    }
  }, [getMemberEmergencyContact]);


  // console.log('@@@@@ getMemberEmergencyContact =====>>>', getMemberEmergencyContact)

  const findRelationshipList = useMemo(() => {
    const apiList = getMemberEmergencyContactResponse?.data?.relationshipDropdown;
    if (Array.isArray(apiList) && apiList.length > 0) {
      return apiList.map((item: any) => ({
        label: item.key,
        value: item.value,
      }));
    }
    return Relationships;
  }, [getMemberEmergencyContactResponse?.data?.relationshipDropdown, Relationships]);


  useEffect(() => {
    if (!getMemberEmergencyContactResponse?.data || !getMemberEmergencyContactResponse?.data.memberContacts) return;

    const memberContacts = getMemberEmergencyContactResponse.data.memberContacts || [];
    const coMemberContacts = getMemberEmergencyContactResponse.data.coMemberContacts || [];

    const hasUserIdKey = (obj: any) =>
      obj && Object.prototype.hasOwnProperty.call(obj, "user_id");

    // ✅ Member rows
    const formattedMemberResponse = memberContacts.map((item, index) => {
      const findCoMemberList = coMemberContacts.length > 0 ? 1 : 0;
      const disabled = (Number(getAccountSummaryResponse?.memberInfo?.revert_basic) === 1 && index > findCoMemberList) || hasUserIdKey(item);
      return {
        id: index + 1,
        other_data: item,
        disabled,
        rowValues: [`${item.first_name} ${item.last_name ?? ""}`, item.relationship ?? "", "contact",],
      };
    });

    // ✅ Co-member rows
    const formattedCoMemberResponse = coMemberContacts.map((item, index) => {
      const findMemberList = coMemberContacts.length > 0 ? 1 : 0;
      const disabled = (String(getAccountSummaryResponse?.memberInfo?.revert_basic) === "1" && index > findMemberList) || hasUserIdKey(item);
      return {
        id: index + 1,
        other_data: item,
        disabled,
        rowValues: [`${item.first_name} ${item.last_name ?? ""}`, item.relationship ?? "", "contact"],
      };
    });

    // ✅ State updates for member and co-member rows
    setMemberEmergencyContactData(getMemberEmergencyContactResponse.data);
    setAddMemberEmergencyContactList(formattedMemberResponse);
    setAddCoMemberEmergencyContactList(formattedCoMemberResponse);

  }, [getMemberEmergencyContactResponse, getAccountSummaryResponse]);




  useEffect(() => {
    if (memberEmergencyContactData?.coMemberContacts?.length === 0 && memberEmergencyContactData?.memberContacts?.length === 0) {
      setIsButtonDisabled(true);
    } else if (memberEmergencyContactData?.coMemberContacts?.length === 0 && memberEmergencyContactData?.memberContacts?.length > 0) {
      setIsButtonDisabled(false);
    }
    else if (memberEmergencyContactData?.coMemberContacts?.length > 0 && memberEmergencyContactData?.memberContacts?.length === 1) {
      setIsButtonDisabled(true);
    } else if (memberEmergencyContactData?.coMemberContacts?.length > 0 && memberEmergencyContactData?.memberContacts?.length > 1) {
      setIsButtonDisabled(false);
    }
  }, [memberEmergencyContactData]);

  // Re-run when data loads/refetches
  useFocusEffect(
    useCallback(() => {
      userId && refetch();
      userId && accountSumRefetch();
      if (!route?.params?.userDetails) {
        setAddMemberEmgStatus(false);
        setAddCoMemberEmgStatus(false);
        setAddNewMemberEmergency(false);
        setAddNewCoMemberEmergency(false);
        setKeyboardEdit(isLoggedIn ? false : true);
        setFormikMemberData(null);
        setEditContactId(null);
        setMemberChildRelations([]);
        setCoMemberChildRelations([]);
        setSelectedChildrenStatus('1');
        setSelectedPrimaryContact(false);
        setSelectedSecondaryContact(false);
        setDate(new Date());
        setAge('');
        setEnableMainButtonStatus(false);
        formRef.current?.resetForm();
        setNewEmergencyAdded(false);
        setNewCoEmergencyAdded(false);
      }
    }, [refetch, route?.params?.userDetails, isLoggedIn, authToken]),
  );


  const [AlertVisible, setalertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [errorMessage, seterrorMessage] = useState('');




  const updateMemberMobileContact = async (response: any) => {
    try {
      const storedUserId = await StorageService.getUserId();
      const addedContact = response?.data?.addedContact;
      const contactId = addedContact?.contact_id;
      const contactType = addedContact?.type;


      if (!contactId || !addedContact) {
        throw new Error("Contact ID not found in response");
      }

      // Get updated contact entries (only if numbers exist)
      const homePhoneResc = emergencyContact?.homePhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.homePhone, `emergency_primary_home_${contactId}`, contactType, addedContact, true)
        : [];
      const mobilePhoneResc = emergencyContact?.mobilePhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.mobilePhone, `emergency_primary_mobile_${contactId}`, contactType, addedContact)
        : [];
      const workPhoneResc = emergencyContact?.workPhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.workPhone, `emergency_primary_work_${contactId}`, contactType, addedContact)
        : [];
      const newEntries = [...(homePhoneResc || []), ...(mobilePhoneResc || []), ...(workPhoneResc || [])];
    } catch (error: any) {
      console.error("Add Contact Error:", error);
      showToast(error?.message ?? "Add contact failed", "red");
    }
  };



  const updateCoMemberMobileContact = async (response: any) => {
    const storedUserId = await StorageService.getUserId();
    const addedContact = response?.data?.addedContact;
    const contactId = addedContact?.contact_id;
    const contactType = addedContact?.type || "coMember";

    try {
      if (!contactId || !addedContact) {
        console.warn("updateCoMemberMobileContact: No contact_id found in response");
        return;
      }

      // Get updated contact entries (only if numbers exist)
      const homePhoneResc = emergencyContact?.homePhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.homePhone, `emergency_primary_home_${contactId}`, contactType, addedContact, true)
        : [];
      const mobilePhoneResc = emergencyContact?.mobilePhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.mobilePhone, `emergency_primary_mobile_${contactId}`, contactType, addedContact)
        : [];
      const workPhoneResc = emergencyContact?.workPhone?.phoneNumbers?.[0]?.number
        ? await selectContact(emergencyContact.workPhone, `emergency_primary_work_${contactId}`, contactType, addedContact)
        : [];
      const newEntries = [...(homePhoneResc || []), ...(mobilePhoneResc || []), ...(workPhoneResc || [])];
      // console.log("updateCoMemberMobileContact: newEntries", newEntries, homePhoneResc, mobilePhoneResc, workPhoneResc);
    } catch (err) {
      console.error("Add Contact Error:", err);
      showToast(err?.message ?? "Add contact failed", "red");
    }
  };




  // Define this helper function:
  const deleteContactById = async (id) => {
    try {
      const response = await deleteEmergencyContact({ contactID: id, userID: userId }).unwrap();
      // Optionally handle response, redux, etc. here
      return response;
    } catch (e) {
      showToast('Error deleting contact', 'red');
    }
  }


  const saveMemberEmgData = async () => {

    let isMounted = true; // Track component mount status

    if (!formRef.current || !formRef.current.values) {
      showToast('Form data not available', 'red');
      return;
    }
    const values = formRef.current.values;

    try {
      // PAYLOAD 
      const Payload = {
        // userId: userId,
        type: "member",
        firstName: values.firstName,
        lastName: values.lastName,
        relation: values.relationship,
        auth: values.pickup,
        emergency: values.emergency,
        primary_phone: values.homeContact,
        primary_phone_mobile: values.mobileContact,
        primary_number_work: values.workContact,
        primary_email_work: values.email,
        memberType: "member",
        contact_id_at_least: values.contactIdAtLeast ?? "",
        primary_phone_country: values.homeContact ? values.homeCountry : "",
        primary_phone_dialcode: values.homeContact ? values.homeDialCode : "",
        primary_phone_mobile_country: values.mobileContact ? values.mobileCountry : "",
        primary_phone_mobile_dialcode: values.mobileContact ? values.mobileDialCode : "",
        primary_number_work_country: values.workContact ? values.workCountry : "",
        primary_number_work_dialcode: values.workContact ? values.workDialCode : "",
        child_relations: (values.memberChildRelations ?? [])
          .filter(child => child && typeof child === 'object') // Skip undefined/null/non-objects
          .map(child => ({
            child_id: child.child_id,
            is_emergency: child.is_emergency_contact === '1' ? '1' : '0',
            can_pickup: child.authorized_to_pick_up === '1' ? '1' : '0',
            relationship: child.relationship ?? '',
          })),
        ...(editContactId ? { editContactId } : {}),        // only if editing
      };
      setLoading(true);
      console.log('memberpayload------>>>', JSON.stringify(Payload))
      const response = await memberEmergencyContact(Payload).unwrap();

      if (response.status === 'success') {
        // Update mobile contact details
        await updateMemberMobileContact(response);
        // Show success toast
        showToast(response?.message, '#14AE5C');
        if (isMounted) {
          setTimeout(() => {
            authToken && refetch();
            authToken && accountSumRefetch();
          }, 500); // Synchronous refetch
          formRef.current?.resetForm();
          setAddNewMemberEmergency(false);
          setEnableMainButtonStatus(true);
          setAddMemberEmgStatus(false);
          setAddCoMemberEmgStatus(false);
          setEditContactId(null);
          setMemberChildRelations([]);
          setCoMemberChildRelations([]);
          setNewEmergencyAdded(true)
          setFormikMemberData(null);
          if (pendingDelete && pendingDeleteContactId) {
            await deleteContactById(pendingDeleteContactId);
            setPendingDelete(false);
            setPendingDeleteContactId(null);
          }

        }
      } else {
        showToast(response?.message, 'red');
        setLoading(false);
      }
    } catch (error: any) {
      console.error('Save member emergency contact error:', error, error.stack);
      showErrorAlert(error, true);
      showToast(error?.message || 'Something went wrong', 'red');
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };


  const saveCoMemberEmgData = async () => {
    const storedUserId = await StorageService.getUserId();
    let isMounted = true; // Track component mount status

    if (!formRef.current || !formRef.current.values) {
      showToast('Form data not available', 'red');
      return;
    }
    // if (!userId) {
    //   showToast('User ID not available', 'red');
    //   return;
    // }

    const values = formRef.current.values;
    const Payload = {
      // userId: authToken,
      type: "comember",
      firstName: values.firstName,
      lastName: values.lastName,
      relation: values.relationship,
      auth: values.pickup,
      emergency: values.emergency,
      primary_phone: values.homeContact,
      primary_phone_mobile: values.mobileContact,
      primary_number_work: values.workContact,
      primary_email_work: values.email,
      memberType: "comember",
      contact_id_at_least: values.contactIdAtLeast ?? "",
      primary_phone_country: values.homeContact ? values.homeCountry : "",
      primary_phone_dialcode: values.homeContact ? values.homeDialCode : "",
      primary_phone_mobile_country: values.mobileContact ? values.mobileCountry : "",
      primary_phone_mobile_dialcode: values.mobileContact ? values.mobileDialCode : "",
      primary_number_work_country: values.workContact ? values.workCountry : "",
      primary_number_work_dialcode: values.workContact ? values.workDialCode : "",
      child_relations: (values.coMemberChildRelations ?? []).map(child => ({
        child_id: child.child_id,
        is_emergency: child.is_emergency_contact === '1' ? '1' : '0',
        can_pickup: child.authorized_to_pick_up === '1' ? '1' : '0',
        relationship: child.relationship ?? '',
      })),
      ...(editContactId ? { editContactId } : {}),        // only if editing
    };
    console.log('commeber payload', Payload)
    try {
      setLoading(true);
      // console.log(
      //   'Add Co Member Emergency Contact Details Payload ' +
      //   JSON.stringify(Payload),
      // );

      const response = await coMemberEmergencyContact(Payload).unwrap();

      if (response.status === 'success') {
        // Update mobile contact details
        await updateCoMemberMobileContact(response);
        // Show success toast
        showToast(response?.message, '#14AE5C');
        // Refetch data only if component is still mounted
        if (isMounted) {
          setTimeout(() => {
            authToken && refetch();
            authToken && accountSumRefetch();
          }, 500);
          formRef.current?.resetForm();
          setAddCoMemberEmgStatus(false);
          setNewCoEmergencyAdded(true);
          setAddNewCoMemberEmergency(false);
          setEnableMainButtonStatus(true);
          setFormikMemberData(null);
          setMemberChildRelations([]);
          setCoMemberChildRelations([]);
        }
      } else {
        showToast(response?.message, 'red');
        setLoading(false);
      }
    } catch (error: any) {
      // console.error('Save co-member emergency contact error:', error, error.stack);
      showErrorAlert(error, false);
      showToast(error?.message || 'Something went wrong', 'red');
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    // Cleanup on unmount
    return () => {
      isMounted = false;
    };
  };


  const showErrorAlert = (error, isMember = true) => {
    setAlertTitle(
      isMember
        ? 'Member Emergency Contact Error'
        : 'Co-Member Emergency Contact Error'
    );
    seterrorMessage(
      error?.data?.errors?.join('\n') ||
      error?.data?.message ||
      'Something went wrong'
    );
    setalertVisible(true);
  };


  const formatEnteredPhoneNumber = (input: string) => {
    const cleaned = input ? input.replace(/\D/g, '') : '';
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 6) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    } else {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(
        6,
        10,
      )}`;
    }
  };

  const isDataLoading =
    getMemberEmergencyContactLoading ||
    !memberEmergencyContactData?.memberContacts ||
    !memberEmergencyContactData?.coMemberContacts;


  useEffect(() => {
    if (formikMemberData) {
      setSelectedChildrenStatus(formikMemberData?.authorized_to_pick_up);
    } else if (addMemberEmgStatus || addCoMemberEmgStatus) {
      setSelectedChildrenStatus("1");
    } else {
      const memberContacts = getMemberEmergencyContactResponse?.memberContacts ?? [];
      const fallbackStatus = memberContacts.length > 1
        ? memberContacts[1]?.authorized_to_pick_up
        : "3";

      setSelectedChildrenStatus(fallbackStatus || "3");
    }
  }, [
    addMemberEmgStatus,
    addCoMemberEmgStatus,
    formikMemberData,
    getMemberEmergencyContactResponse
  ]);



  // useEffect(() => {
  //   if (userDetails) {
  //     const { isMemberContact } = userDetails;
  //     // console.log('##### userDetails ===>>>', JSON.stringify(isMemberContact));
  //     if (isMemberContact === true) {
  //       setUserId(userDetails?.contact_id);
  //       setAddMemberEmgStatus(true);
  //       setAddCoMemberEmgStatus(false);
  //       setFormikMemberData(userDetails?.userData);
  //       setEditContactId(userDetails?.contact_id);
  //       setMemberChildRelations(userDetails?.userData?.child_emergency_contacts)
  //       setCoMemberChildRelations(userDetails?.userData?.child_emergency_contacts)
  //       setAddNewMemberEmergency(false);
  //       setAddNewCoMemberEmergency(false);
  //       setKeyboardEdit(false);
  //     } else {
  //       setUserId(userDetails?.contact_id);
  //       setAddMemberEmgStatus(false);
  //       setAddCoMemberEmgStatus(true);
  //       setFormikMemberData(userDetails?.userData);
  //       setEditContactId(userDetails?.contact_id);
  //       setMemberChildRelations(userDetails?.userData?.child_emergency_contacts)
  //       setCoMemberChildRelations(userDetails?.userData?.child_emergency_contacts)
  //       setAddNewMemberEmergency(false);
  //       setAddNewCoMemberEmergency(false);
  //       setKeyboardEdit(false);
  //     }
  //   }
  // }, [userDetails]);

  useEffect(() => {
    if (userDetails) {
      const { isMemberContact, userData, contact_id } = userDetails;

      // Normalize existing emergency contact data
      const normalizedRelations = (userData?.child_emergency_contacts || []).map((item) => ({
        child_id: Number(item?.child_id) || '',
        is_emergency_contact: item?.is_emergency_contact?.toString() || '0',
        relationship: item?.relationship || '',
        authorized_to_pick_up: item?.authorized_to_pick_up?.toString() || '0',
      }));

      // Set data consistently for both member & co-member
      setUserId(contact_id);
      setFormikMemberData(userData);
      setEditContactId(contact_id);
      setMemberChildRelations(normalizedRelations);
      setCoMemberChildRelations(normalizedRelations);

      // Control flags
      setAddNewMemberEmergency(false);
      setAddNewCoMemberEmergency(false);
      setKeyboardEdit(false);

      if (isMemberContact === true) {
        setAddMemberEmgStatus(true);
        setAddCoMemberEmgStatus(false);
      } else {
        setAddMemberEmgStatus(false);
        setAddCoMemberEmgStatus(true);
      }
    }
  }, [userDetails]);




  const ChilderMemberTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${emergencycontact}.name`),
      key: 'dob',
      headerContainerStyle: { paddingVertical: 10 },
      headerTextStyle: { marginHorizontal: 10, },
      rowContainerStyle: styles.memberRowContainerStyle,
      renderCell: (rowData, rowIndex) => {
        const rawValue = rowData?.rowValues?.[0];
        const cellValue =
          typeof rawValue === 'object' && rawValue !== null
            ? rawValue.value
            : rawValue;

        if (cellValue === undefined || cellValue === null || cellValue === '') {
          return <Text style={styles.emptyCellTextStyle}>-</Text>;
        }

        return (
          <Pressable
            style={{ width: "100%" }}
            disabled={(rowData?.disabled && rowData.id === 1) ? true : false}
            onPress={() => {
              if (rowData?.other_data?.type === "member") {
                setAddMemberEmgStatus(true);
                setAddCoMemberEmgStatus(false);
                setFormikMemberData(rowData?.other_data);
                setEditContactId(rowData?.other_data?.contact_id);
                setMemberChildRelations(rowData?.other_data?.child_emergency_contacts);
                setAddNewMemberEmergency(false);
                setAddNewCoMemberEmergency(false);
                setKeyboardEdit(false);
              } else if (rowData?.other_data?.type === "comember") {
                setAddMemberEmgStatus(false);
                setAddCoMemberEmgStatus(true);
                setFormikMemberData(rowData?.other_data);
                setEditContactId(rowData?.other_data?.contact_id);
                setCoMemberChildRelations(rowData?.other_data?.child_emergency_contacts);
                setAddNewMemberEmergency(false);
                setAddNewCoMemberEmergency(false);
                setKeyboardEdit(false);
              } else {
                if (rowData?.other_data?.user_id) {
                  navigation.navigate('member');
                } else {
                  navigation.navigate('coMember');
                }
              }

            }}>
            <TableText
              style={[
                styles.memberStatusRowTextStyle,
                (rowData?.disabled && rowData.id === 1) && {
                  textDecorationLine: 'none',
                  color: colors.black,
                  fontWeight: '600'
                },
              ]}
              textAlign="left"
              ellipsizeMode="tail"
              numberOfLines={1}
            >
              {String(cellValue)}
            </TableText>
          </Pressable>
        );
      },
    },
    {
      id: 2, title: t(`${emergencycontact}.relationship_column`), key: 'rela',
      headerContainerStyle: { flex: 1.1, },
      rowContainerStyle: { flex: 1.1 },
    },
    {
      id: 3,
      title: t(`${emergencycontact}.emergency_contact`),
      key: 'contact',
      headerContainerStyle: { flex: 1.55, },
      rowContainerStyle: { flex: 1.5 },
      headerTextStyle: { marginHorizontal: 10 },
      renderCell: (rowData, rowIndex) => {
        const { other_data: otherData = {} } = rowData || {};
        // console.log('###### Emergency ====>>>>', otherData);
        const phoneFields = [
          { label: 'Home', number: otherData.primary_phone_home, dial: otherData.phone_dial_code ?? otherData?.phone_home_dial_code },
          { label: 'Mobile', number: otherData.primary_phone_mobile, dial: otherData.phone_mobile_dial_code },
          { label: 'Work', number: otherData.primary_phone_work, dial: otherData.phone_work_dial_code },
        ];
        const validPhones = phoneFields.filter((item) => item.number);
        return (
          <View style={{ gap: 10, marginTop: 10, width: '100%', marginBottom: 5 }}>
            {validPhones.map((item, index) => {
              const nextHasValue = validPhones[index + 1]?.number;
              const textStyle = { textDecorationLine: 'none', color: colors.black, }
              const isDisabledRow = (rowData?.disabled && rowData.id === 1) ? true : false
              return (
                // @ts-ignore
                <View key={item.label} pointerEvents={isDisabledRow ? 'none' : 'auto'} style={styles.emergencyContactCellContainer(!!nextHasValue)}>
                  <TableText style={{ ...styles.emptyCellTextStyle, textAlign: 'left', marginHorizontal: 7, }}>
                    {item.label}
                  </TableText>
                  <Pressable
                    disabled={!item.number.length}
                    onPress={() => handleCall(`+${item.dial}` + item.number)}
                  >
                    <TableText style={{ ...styles.memberStatusRowTextStyle, ...isDisabledRow && textStyle }}>
                      {item.dial ? `+${item.dial}` : null} {item.number}
                    </TableText>
                  </Pressable>
                </View>
              );
            })}
          </View>
        );
      }
    },
  ];


  const submittedFormValues = useSelector((state: RootState) => state.memberForm.submittedFormValues);

  const enrollmentResponse = useSelector((state: RootState) => state.memberForm.enrollmentResponse);

  const firstName = submittedFormValues?.firstName || 'User';
  const lastName = submittedFormValues?.lastName || 'User';

  const cofirstName = enrollmentResponse?.firstName || 'User';
  const colastName = enrollmentResponse?.lastName || 'User';

  // console.log('firstName / lastname ', firstName, lastName, cofirstName, colastName);



  const { memberInfo, coMemberData } = dashboardDetails || {};
  const { memberFullname, comemberFullname } = useMemo(() => {
    const memberFirst = memberInfo?.first_name || firstName;
    const memberLast = memberInfo?.last_name || lastName;
    const coMemberFirst = coMemberData?.first_name || cofirstName;
    const coMemberLast = coMemberData?.last_name || colastName;
    return { memberFullname: `${memberFirst} ${memberLast}`.trim(), comemberFullname: `${coMemberFirst} ${coMemberLast}`.trim(), };
  }, [memberInfo, coMemberData]);


  const [deleteEmergencyContact, { data: deleteData, isLoading: isdeleteLoading }] = useDeleteEmergencyContactMutation();
  const [handledeleteVisible, sethandledelete] = useState(false);
  const [deleteMessage, setdeletemessage] = useState('');


  const handleDelete = async () => {

    // If only one contact, show the alert and queue deletion
    if (addMemberEmgStatus && addMemberEmergencyContactList.length === 1) {
      setPendingDelete(true);
      setPendingDeleteContactId(editContactId);
      setShowDeleteAlert(true);
      return;
    }

    if (addMemberEmgStatus && addCoMemberEmergencyContactList.length >= 1 && addMemberEmergencyContactList.length === 2) {
      setPendingDelete(true);
      setPendingDeleteContactId(editContactId);
      setShowDeleteAlert(true);
      return;
    }

    try {
      if (!editContactId) {
        setdeletemessage("Error,Co-member data not loaded yet.");
        sethandledelete(true);
        return;
      }

      const response = await deleteEmergencyContact({ contactID: editContactId, userID: authToken }).unwrap();
      if (response.status === 'success') {
        const removeContact = Array.isArray(checkContactNumberList) ? checkContactNumberList.filter(c => Number(c.label) !== Number(editContactId)) : [];
        const addContactResponse = await addContact({
          userId: userId,
          apibody: { mobile_contacts: JSON.stringify(removeContact) },
        }).unwrap();
        if (addContactResponse.status === 'success') {
          setTimeout(() => {
            dispatch(setCheckContactNumberList(removeContact));
            dispatch(setFindContactIsUpdate(removeContact));
          }, 1000);
          // console.log('saveMemberEmgData:::: addContactResponse', JSON.stringify(addContactResponse));
        } else {
          showToast(addContactResponse.message ?? 'Failed to add contacts', 'red');
        }


        setAddMemberEmgStatus(false);
        setEditContactId(null);
        setMemberChildRelations([]);
        setCoMemberChildRelations([]);
        setAddNewMemberEmergency(false);
        setAddNewCoMemberEmergency(false);
        setKeyboardEdit(false);
        setAddCoMemberEmgStatus(false);
        setNewEmergencyAdded(false);
        setIsButtonDisabled(true);
        setMemberEmergencyContactData([]);
        setAddMemberEmergencyContactList([]);
        setAddCoMemberEmergencyContactList([]);
        setSelectedPrimaryContact(false);
        setSelectedSecondaryContact(false);
        setSelectedChildrenStatus('1');
        setDate(new Date());
        setAge('');
        setIsModalVisible(false);
        setToastVisible(false);
        setToastMessage('');
        setCustomBgColor('');
        setKeyboardEdit(false);
        setEnableMainButtonStatus(true);
        setNewCoEmergencyAdded(true);
        // console.log('removeContact', removeContact);
        const successMsg = response?.message ?? "Co-member deleted successfully.";
        showToast(successMsg, '#14AE5C');
        setTimeout(() => {
          refetch();
          accountSumRefetch();
        }, 1000);
      } else {
        const errorMsg = response?.message ?? "Failed to delete co-member.";
        showToast(errorMsg, 'red');
      }
    } catch (error) {
      // console.log("deleteCoMemberChild==>>>", error);
      const errorMsg = error.message ?? "Failed to delete co-member.";
      showToast(errorMsg, 'red');
    }
  };


  // const getEmergencyChildData = (childId) => memberEmergencyContactData?.childEmergencyContacts?.find(c => c.child_id === childId) || {};
  const getEmergencyChildData = (childId) => {
    const memberContact = memberEmergencyContactData?.memberContacts?.find(
      (contact) => contact.child_emergency_contacts?.some((cec) => cec.child_id === childId)
    );
    const coMemberContact = memberEmergencyContactData?.coMemberContacts?.find(
      (contact) => contact.child_emergency_contacts?.some((cec) => cec.child_id === childId)
    );
    return (
      (addCoMemberEmgStatus
        ? coMemberContact?.child_emergency_contacts?.find((cec) => cec.child_id === childId)
        : memberContact?.child_emergency_contacts?.find((cec) => cec.child_id === childId)) ||
      {}
    );
  };


  const [memberChildRelations, setMemberChildRelations] = useState([]);
  const [coMemberChildRelations, setCoMemberChildRelations] = useState([]);



  useEffect(() => {
    if (isLoggedIn) {
      setIsButtonDisabled(false);
    }
  }, [isLoggedIn])




  const totalFields = 3;
  const filledFields =
    (formRef.current?.values.firstName ? 1 : 0) +
    (formRef.current?.values.lastName ? 1 : 0) +
    (formRef.current?.values.relationship ? 1 : 0);

  const progress = (filledFields / totalFields) * 100;


  const validationSchema = useMemo(() => EmergencyContactValidationSchema(isLoggedIn), [isLoggedIn]);


  // console.log('formikMemberData ======>>', formikMemberData)
  return (
    <View style={{ flex: 1 }}>
      <DatePicker
        maximumDate={new Date()}
        minimumDate={new Date('1950-01-01')}
        modal
        open={openDate}
        date={date}
        mode="date"
        onConfirm={(selectedDate: any) => {
          // console.log(selectedDate);
          setOpenDate(false);
          setDate(selectedDate);
          setAge(moment().diff(moment(selectedDate), 'years').toString());
        }}
        onCancel={() => {
          setOpenDate(false);
        }}
      />
      <CustomModal visible={isModalVisible} onClose={closeModal}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={modalType === 'pp' ? 'Privacy Policy' : 'Terms and Condition'}
            color={colors.primary}
          />
          <TouchableOpacity onPress={() => closeModal()}>
            <Ionicon name="close-circle" size={22} color={colors.black} />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flex: 1,
            borderRadius: 10,
            borderColor: colors.black_light,
            borderWidth: 1,
            padding: 10,
            marginTop: 10,
          }}>
          <ScrollView>
            {(modalType === 'pp' ? ppData : tcData).map((item, index) => (
              <View key={index}>
                {Object.keys(item)[0] === 'point' ? (
                  <CustomText
                    text={item.point}
                    color={colors.black}
                    fontSize={fontSize.base}
                    style={{ marginTop: 10 }}
                  />
                ) : (
                  <CustomText
                    text={item.heading}
                    color={colors.black}
                    fontSize={fontSize.lg}
                    style={{ marginTop: 10 }}
                    fontWeight={'bold'}
                  />
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </CustomModal>

      <PageBackgroundProvider
        showHeader
        isPreRegister={!isLoggedIn}
        title={!isLoading ? t(`${emergencycontact}.member_enrollment`) : t(`${emergencycontact}.emergency_contact`)}
        subtitle={{
          isVisible: !isLoggedIn,
          text: t("last_page_update", { currentStep: 4, lastStep: 9 }),
          textStyle: {
            fontWeight: '600',
            fontSize: fontSize.base,
            color: last_page_updated?.includes('contacts') ? colors.primary : colors.black,
          },
        }}
        hideBackIcone={{
          isVisible: true,
          onPress: () => {
            if (isLoggedIn) navigationroute.navigate('Home');
            else handleBackPress();
          }
        }}
        isLoading={loading || isdeleteLoading}
        isEditIcone={!isLoggedIn ? false : !keyboardEdit && (addMemberEmgStatus || addCoMemberEmgStatus) && !addNewMemberEmergency}
        showDelete={isLoggedIn ? (!keyboardEdit && (addMemberEmgStatus || addCoMemberEmgStatus) && !addNewMemberEmergency) : ((addMemberEmgStatus || addCoMemberEmgStatus) && !(addNewMemberEmergency || addNewCoMemberEmergency))}
        onEditAction={() => { setKeyboardEdit(true); }}
        onDelete={() => { handleDelete() }}
      >

        <View style={styles.container}>
          {(!addMemberEmgStatus && !addCoMemberEmgStatus) && (
            <View style={{ flex: 1 }}>
              {/* IF CO MEMBER AVAILABLE START */}
              <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16, }}>
                {Platform.OS === 'ios' ?
                  <Accordion
                    title={t(`${emergencycontact}.member_emergency_contact`)}
                    icon="account-group-outline"
                    isExpanded={expanded.memberOnly}
                    onToggle={() =>
                      setExpanded(prev => ({ ...prev, memberOnly: !prev.memberOnly }))
                    }>
                    <View style={styles.horizontalLine} />
                    <>
                      <CustomText
                        color={colors.black}
                        fontSize={fontSize.lg}
                        style={{ marginVertical: 20 }}
                      >
                        {t(`${emergencycontact}.emergency_fetch_member`)}
                        {memberFullname && (
                          <>
                            {": "}
                            <Text style={{ fontWeight: "bold" }}>
                              {memberFullname}
                            </Text>
                          </>
                        )}
                      </CustomText>

                      {/*  */}
                      {memberEmergencyContactData.length > 0 &&
                        memberEmergencyContactData.map((item, index) => (
                          <View
                            key={index}
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              width: '100%',
                              height: 130,
                              backgroundColor: colors.white,
                              borderRadius: 10,
                              padding: 20,
                              marginBottom: 10,
                            }}>
                            <View>
                              <CustomText text={'Name'} fontSize={fontSize.lg} />
                              <View style={styles.separator} />
                              <CustomText
                                text={'Date of Birth'}
                                fontSize={fontSize.lg}
                              />
                              <CustomText text={'Relationship'} fontSize={fontSize.lg} />
                              <CustomText text={'School Name'} fontSize={fontSize.lg} />
                            </View>
                            <View>
                              <CustomText
                                text={item.firstName + ' ' + item.lastName}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={item.dateOfBirth}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                text={item.relationship}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={item.schoolName}
                                fontSize={fontSize.lg}
                              />
                            </View>
                          </View>
                        ))}
                      {!addMemberEmgStatus ? (
                        memberEmergencyContactData?.memberContacts?.length >
                          0 ? (
                          <>
                            {/* Table Header */}
                            <CustomTable
                              pageLimit={5}
                              hidePagination={false}
                              tableContainerPadding={0}
                              tableData={addMemberEmergencyContactList}
                              tableHead={ChilderMemberTable}
                              onRowPress={(row, index) => { }}
                            // onCellPress={(cell, row, col) =>
                            //   console.log(
                            //     // `Cell pressed at row ${row}, col ${col} with value: ${cell}`,
                            //   )
                            // }
                            />
                          </>
                        ) : (
                          <View
                            style={{
                              marginTop: 10,
                              alignItems: 'center',
                              paddingVertical: 20,
                              backgroundColor: colors.white,
                              borderRadius: 10,
                            }}>
                            <CustomText
                              text={t(`${emergencycontact}.no_data_available`)}
                              fontSize={fontSize.base}
                              style={{ color: colors.black_light2a }}
                            />
                          </View>
                        )
                      ) : null}

                      <TouchableOpacity
                        onPress={() => {
                          setAddMemberEmgStatus(true);
                          setAddNewMemberEmergency(true);
                          setKeyboardEdit(true);
                          setFormikMemberData(null);
                          formRef.current?.resetForm();
                          formRef.current?.setFieldValue('emergency', '0');   // or use 0 if that’s your NO value
                          formRef.current?.setFieldValue('pickup', '0');
                        }}>
                        <CustomText
                          text={t(`${emergencycontact}.add_member_emergency_contact`)}
                          color={colors.primary}
                          fontSize={fontSize.lg}
                          fontWeight={'bold'}
                          style={{
                            marginVertical: 20,
                            textDecorationLine: 'underline',
                            textAlign: 'center',
                          }}
                        />
                      </TouchableOpacity>
                    </>
                  </Accordion> :
                  memberEmergencyContactData?.coMemberContacts?.length > 0 ? (
                    <Accordion
                      title={t(`${emergencycontact}.member_emergency_contact_details`)}
                      icon="account-group-outline"
                      isExpanded={expanded.memberWithComember}
                      onToggle={() =>
                        setExpanded(prev => ({ ...prev, memberWithComember: !prev.memberWithComember }))
                      }>
                      <View style={styles.horizontalLine} />
                      <>
                        <CustomText
                          color={colors.black}
                          fontSize={fontSize.lg}
                          style={{ marginVertical: 20 }}
                        >
                          {t(`${emergencycontact}.emergency_fetch_member`)}
                          {memberFullname && (
                            <>
                              {": "}
                              <Text style={{ fontWeight: "bold" }}>
                                {memberFullname}
                              </Text>
                            </>
                          )}
                        </CustomText>
                        {memberEmergencyContactData.length > 0 &&
                          memberEmergencyContactData.map((item, index) => (
                            <View
                              key={index}
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                width: '100%',
                                height: 130,
                                backgroundColor: colors.white,
                                borderRadius: 10,
                                padding: 20,
                                marginBottom: 10,
                              }}>
                              <View>
                                <CustomText text={'Name'} fontSize={fontSize.lg} />
                                <View style={styles.separator} />
                                <CustomText
                                  text={'Date of Birth'}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText text={'Relationship'} fontSize={fontSize.lg} />
                                <CustomText text={'School Name'} fontSize={fontSize.lg} />
                              </View>
                              <View>
                                <CustomText
                                  text={item.firstName + ' ' + item.lastName}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={item.dateOfBirth}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  numberOfLines={1}
                                  ellipsizeMode="tail"
                                  text={item.relationship}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={item.schoolName}
                                  fontSize={fontSize.lg}
                                />
                              </View>
                            </View>
                          ))}
                        {!addMemberEmgStatus ? (
                          memberEmergencyContactData?.memberContacts?.length >
                            0 ? (
                            <>
                              {/* Table Header */}
                              <CustomTable
                                tableContainerPadding={0}
                                pageLimit={5}
                                hidePagination={false}
                                tableData={addMemberEmergencyContactList}
                                tableHead={ChilderMemberTable}
                                onRowPress={(row, index) => { }}
                              // onCellPress={(cell, row, col) =>
                              //   console.log(
                              //     // `Cell pressed at row ${row}, col ${col} with value: ${cell}`,
                              //   )
                              // }
                              />
                            </>
                          ) : (
                            <View
                              style={{
                                marginTop: 10,
                                alignItems: 'center',
                                paddingVertical: 20,
                                backgroundColor: colors.white,
                                borderRadius: 10,
                              }}>
                              <CustomText
                                text={t(`${emergencycontact}.no_data_available`)}
                                fontSize={fontSize.base}
                                style={{ color: colors.black_light2a }}
                              />
                            </View>
                          )
                        ) : null}

                        <TouchableOpacity
                          onPress={() => {
                            setAddMemberEmgStatus(true);
                            setAddNewMemberEmergency(true);
                            setKeyboardEdit(true);
                            setFormikMemberData(null);
                          }}>
                          <CustomText
                            text={t(`${emergencycontact}.add_member_emergency_contact`)}
                            color={colors.primary}
                            fontSize={fontSize.lg}
                            fontWeight={'bold'}
                            style={{
                              marginVertical: 20,
                              textDecorationLine: 'underline',
                              textAlign: 'center',
                            }}
                          />
                        </TouchableOpacity>
                      </>
                    </Accordion>
                  ) : (
                    <View
                      style={{
                        borderRadius: 14,
                        backgroundColor: colors.white,
                        padding: 20,
                        marginTop: 10,
                      }}>
                      <>
                        <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                          <MaterialComIcons
                            name="groups"
                            size={22}
                            color={colors.primary}
                          />
                          <CustomText
                            text={t(`${emergencycontact}.member_emergency_contact_details`)}
                            fontSize={fontSize.xl}
                            fontWeight={'bold'}
                            style={{ marginLeft: 10 }}
                          />
                        </View>
                        <View style={styles.customBottomBorder} />
                        <CustomText
                          color={colors.black}
                          fontSize={fontSize.lg}
                          style={{ marginVertical: 20 }}
                        >
                          {t(`${emergencycontact}.emergency_fetch_member`)}
                          {memberFullname && (
                            <>
                              {": "}
                              <Text style={{ fontWeight: "bold" }}>
                                {memberFullname}
                              </Text>
                            </>
                          )}
                        </CustomText>
                        {/*  */}
                        {memberEmergencyContactData.length > 0
                          ? memberEmergencyContactData.map((item, index) => (
                            <View
                              key={index}
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                width: '100%',
                                height: 130,
                                backgroundColor: colors.white,
                                borderRadius: 10,
                                padding: 20,
                                marginBottom: 10,
                              }}>
                              <View>
                                <CustomText text={'Name'} fontSize={fontSize.lg} />
                                <View style={styles.separator} />
                                <CustomText
                                  text={'Date of Birth'}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={'Relationship'}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={'School Name'}
                                  fontSize={fontSize.lg}
                                />
                              </View>
                              <View>
                                <CustomText
                                  text={item.firstName + ' ' + item.lastName}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={item.dateOfBirth}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={item.relationship}
                                  fontSize={fontSize.lg}
                                />
                                <CustomText
                                  text={item.schoolName}
                                  fontSize={fontSize.lg}
                                />
                              </View>
                            </View>
                          ))
                          : null}
                        {!addMemberEmgStatus ? (
                          memberEmergencyContactData?.memberContacts?.length >
                            0 ? (
                            <>
                              <CustomTable
                                tableContainerPadding={0}
                                pageLimit={5}
                                hidePagination={false}
                                tableData={addMemberEmergencyContactList}
                                tableHead={ChilderMemberTable}
                                onRowPress={(row, index) => { }}
                              />
                            </>
                          ) : (
                            <View
                              style={{
                                marginTop: 10,
                                alignItems: 'center',
                                paddingVertical: 20,
                                backgroundColor: colors.white,
                                borderRadius: 10,
                              }}>
                              <CustomText
                                text={t(`${emergencycontact}.no_data_available`)}
                                fontSize={fontSize.base}
                                style={{ color: colors.black_light2a }}
                              />
                            </View>
                          )
                        ) : null}



                        <TouchableOpacity
                          onPress={() => {
                            setAddMemberEmgStatus(true);
                            setAddNewMemberEmergency(true);
                            setKeyboardEdit(true);
                            setFormikMemberData(null);
                            setEditContactId(null);
                            setMemberChildRelations([]);
                            setCoMemberChildRelations([]);
                            formRef.current?.resetForm();
                          }}>
                          <CustomText
                            text={t(`${emergencycontact}.add_member_emergency_contact`)}
                            color={colors.primary}
                            fontSize={fontSize.lg}
                            fontWeight={'bold'}
                            style={{
                              marginVertical: 20,
                              textDecorationLine: 'underline',
                              textAlign: 'center',
                            }}
                          />
                        </TouchableOpacity>
                      </>
                    </View>
                  )
                }


                {/* IF CO MEMBER AVAILABLE  END*/}
                {/* CO MEMBER TABLE START */}
                {memberEmergencyContactData?.coMemberContacts?.length > 0 ? (
                  <Accordion
                    title={t(`${emergencycontact}.comember_emergency_contact`)}
                    icon="account-group-outline"
                    isExpanded={expanded.comember}
                    onToggle={() =>
                      setExpanded(prev => ({ ...prev, comember: !prev.comember }))
                    }>
                    <View style={styles.horizontalLine} />
                    <>
                      <CustomText
                        color={colors.black}
                        fontSize={fontSize.lg}
                        style={{ marginVertical: 20 }}
                      >
                        {t(`${emergencycontact}.emergency_fetch_comember`)}
                        {comemberFullname && (
                          <>
                            {": "}
                            <Text style={{ fontWeight: "bold" }}>
                              {comemberFullname}
                            </Text>
                          </>
                        )}
                      </CustomText>

                      {comemberEmergencyContactData.length > 0
                        ? comemberEmergencyContactData.map((item, index) => (
                          <View
                            key={index}
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              width: '100%',
                              height: 130,
                              backgroundColor: colors.white,
                              borderRadius: 10,
                              padding: 20,
                              marginBottom: 10,
                            }}>
                            <View>
                              <CustomText text={'Name'} fontSize={fontSize.lg} />
                              <View style={styles.separator} />
                              <CustomText
                                text={'Date of Birth'}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={'Relationship'}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={'School Name'}
                                fontSize={fontSize.lg}
                              />
                            </View>
                            <View>
                              <CustomText
                                text={item.firstName + ' ' + item.lastName}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={item.dateOfBirth}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={item.relationship}
                                fontSize={fontSize.lg}
                              />
                              <CustomText
                                text={item.schoolName}
                                fontSize={fontSize.lg}
                              />
                            </View>
                          </View>
                        ))
                        : null}

                      {!addCoMemberEmgStatus ? (
                        memberEmergencyContactData?.coMemberContacts?.length >
                          0 ? (
                          <>
                            {/* Table Header */}
                            <CustomTable
                              pageLimit={5}
                              hidePagination={false}
                              tableContainerPadding={0}
                              tableData={addCoMemberEmergencyContactList}
                              tableHead={ChilderMemberTable}
                              onRowPress={(row, index) => { }}
                            />
                          </>
                        ) : (
                          <View
                            style={{
                              marginTop: 10,
                              alignItems: 'center',
                              paddingVertical: 20,
                              backgroundColor: colors.white,
                              borderRadius: 10,
                            }}>
                            <CustomText
                              text={t(`${emergencycontact}.no_data_available`)}
                              fontSize={fontSize.base}
                              style={{ color: colors.black_light2a }}
                            />
                          </View>
                        )
                      ) : null}

                      <TouchableOpacity
                        onPress={() => {
                          // setSelectedTab('comember')
                          setAddCoMemberEmgStatus(true);
                          setKeyboardEdit(true);
                          setEditContactId(null);
                          setMemberChildRelations([]);
                          setCoMemberChildRelations([]);
                          setSelectedPrimaryContact(false);
                          setSelectedSecondaryContact(false);
                          setAddNewCoMemberEmergency(true);
                          setDate(new Date());
                          setAge('');
                          formRef.current?.resetForm();
                          formRef.current?.setFieldValue('emergency', '0');   // or use 0 if that’s your NO value
                          formRef.current?.setFieldValue('pickup', '0');
                        }}>
                        <CustomText
                          text={t(`${emergencycontact}.comember_emergency_contact_details`)}
                          color={colors.primary}
                          fontSize={fontSize.lg}
                          fontWeight={'bold'}
                          style={{
                            marginVertical: 20,
                            textDecorationLine: 'underline',
                            textAlign: 'center',
                          }}
                        />
                      </TouchableOpacity>
                    </>
                  </Accordion>
                ) : null}
              </ScrollView>
            </View>
          )}
          {/* CO MEMBER TABLE END */}
          {(addMemberEmgStatus || addCoMemberEmgStatus) && (
            <View style={{ flex: 1, paddingTop: 10 }}>
              <Formik
                innerRef={formRef}
                initialValues={{
                  firstName:
                    formikMemberData?.first_name ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.first_name
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.first_name || ''),

                  lastName:
                    formikMemberData?.last_name ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.last_name
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.last_name || ''),

                  dateOfBirth:
                    formikMemberData?.birthday ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.birthday
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.birthday || ''),

                  relationship:
                    formikMemberData?.relationship ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.relationship
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.relationship || ''),

                  email:
                    formikMemberData?.email_work ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.email_work
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.email_work || ''),

                  // memberChildRelations,
                  // coMemberChildRelations,

                  memberChildRelations:
                    addNewMemberEmergency
                      ? []
                      : formikMemberData?.memberChildRelations
                      ?? memberChildRelations,

                  coMemberChildRelations:
                    addNewMemberEmergency
                      ? []
                      : formikMemberData?.coMemberChildRelations
                      ?? coMemberChildRelations,


                  homeContact:
                    formikMemberData?.primary_phone_home ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.primary_phone_home
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.primary_phone_home || ''),

                  mobileContact:
                    formikMemberData?.primary_phone_mobile ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.primary_phone_mobile
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.primary_phone_mobile || ''),

                  workContact:
                    formikMemberData?.primary_phone_work ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.primary_phone_work
                      : addNewMemberEmergency
                        ? ''
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.primary_phone_work || ''),

                  // checking -- 
                  homeCountry: formikMemberData?.phone_country || formikMemberData?.phone_home_country ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts?.phone_country ||
                      getMemberEmergencyContactResponse?.coMemberContacts?.phone_home_country ||
                      'US'
                      : addNewMemberEmergency
                        ? 'US'
                        : getMemberEmergencyContactResponse?.memberContacts?.phone_country ||
                        'US'),
                  homeDialCode: formikMemberData?.phone_dial_code || formikMemberData?.phone_home_dial_code ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts?.phone_dial_code ||
                      getMemberEmergencyContactResponse?.coMemberContacts?.phone_home_dial_code ||
                      '1'
                      : addNewMemberEmergency
                        ? '1'
                        : getMemberEmergencyContactResponse?.memberContacts?.phone_dial_code ||
                        '1'),
                  mobileCountry: formikMemberData?.phone_mobile_country ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.phone_mobile_country || 'US'
                      : addNewMemberEmergency
                        ? 'US'
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.phone_mobile_country || 'US'),
                  mobileDialCode: formikMemberData?.phone_mobile_dial_code ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.phone_mobile_dial_code || '1'
                      : addNewMemberEmergency
                        ? '1'
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.phone_mobile_dial_code || '1'),
                  workCountry: formikMemberData?.phone_work_country ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.phone_work_country || 'US'
                      : addNewMemberEmergency
                        ? 'US'
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.phone_work_country || 'US'),

                  workDialCode: formikMemberData?.phone_work_dial_code ||
                    (addCoMemberEmgStatus
                      ? getMemberEmergencyContactResponse?.coMemberContacts
                        ?.phone_work_dial_code || '1'
                      : addNewMemberEmergency
                        ? '1'
                        : getMemberEmergencyContactResponse?.memberContacts
                          ?.phone_work_dial_code || '1'),
                  isHomeContactValid: !!isLoggedIn || !keyboardEdit
                }}
                validationSchema={validationSchema}
                onSubmit={values => {
                  handleOnSubmit(values);
                }}
                validateOnMount
                validateOnChange={true}
                validateOnBlur={false}
                enableReinitialize={true}>
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                  setFieldValue,
                  validateForm,
                  setTouched,
                  isValid,
                  dirty,
                  setErrors,
                  isSubmitting,
                }) => {

                  // Ensure childMemberData exists and is an array
                  const childMemberData = memberEmergencyContactData?.childMemberData || [];

                  // Helper function to check if any tables will be rendered
                  const hasRenderableTables = (childMemberData) => {
                    return childMemberData.some((child) => {
                      const emergencyChildData = getEmergencyChildData(child.child_id);
                      return emergencyChildData?.child_id || (isLoggedIn && keyboardEdit);
                    });
                  };


                  useEffect(() => {
                    if (childMemberData && childMemberData.length > 0) {
                      const existingIds = (values.memberChildRelations || []).map(rel => Number(rel?.child_id));
                      const missingChildren = childMemberData.filter(child => !existingIds.includes(Number(child.child_id)));

                      if (missingChildren.length > 0) {
                        const newRelations = missingChildren.map(child => ({
                          child_id: child.child_id,
                          is_emergency_contact: '0',
                          relationship: '',
                          authorized_to_pick_up: '0',
                        }));
                        setFieldValue('memberChildRelations', [
                          ...values.memberChildRelations,
                          ...newRelations,
                        ]);
                      }
                    }
                  }, [childMemberData]);


                  // Helper to get or create a relation entry for a child_id
                  const getOrCreateRelation = (childId) => {
                    let currentRelations = values.memberChildRelations || [];
                    let existingIndex = currentRelations.findIndex(rel => Number(rel?.child_id) === Number(childId));

                    if (existingIndex === -1) {
                      // Create new entry if missing
                      const newRelation = {
                        child_id: childId,
                        is_emergency_contact: '0',  // Default to No
                        relationship: '',
                        authorized_to_pick_up: '0',
                      };
                      currentRelations = [...currentRelations, newRelation];
                      existingIndex = currentRelations.length - 1;
                    }

                    return { relations: currentRelations, index: existingIndex };
                  };

                  // Helper to update a specific child's relation fields
                  const updateChildRelation = (childId, updates) => {
                    const { relations } = getOrCreateRelation(childId);
                    const updatedRelations = relations.map((rel, i) =>
                      Number(rel?.child_id) === Number(childId)
                        ? { ...rel, ...updates }
                        : rel
                    );
                    setFieldValue('memberChildRelations', updatedRelations);
                  };

                  // Reusable function to render child tables
                  const renderChildTables = (childMemberData, values, setFieldValue, isLoggedIn, keyboardEdit) => {
                    if (!childMemberData || childMemberData.length === 0) {
                      return (
                        <View style={{ marginTop: 10, alignItems: 'center', paddingVertical: 20, backgroundColor: colors.white, borderRadius: 10 }}>
                          <CustomText text={t(`${emergencycontact}.no_data_available`)} fontSize={fontSize.base} style={{ color: colors.black_light2a }} />
                        </View>
                      );
                    }

                    return [...childMemberData]  // Clone to avoid mutating original
                      .sort((a, b) => Number(b.child_id) - Number(a.child_id))  // Descending: 77 → 76
                      .map((child) => {  // Remove 'index'—not needed anymore
                        const childRelation = values.memberChildRelations.filter((f_mem: any) => Number(f_mem?.child_id) === Number(child.child_id));
                        const checkEmgValues = childRelation?.[0]?.is_emergency_contact !== '1' || !child.school_name;
                        const checkRelationship = childRelation?.[0]?.is_emergency_contact !== '1';

                        console.log('@@@@@@ childRelation :', childRelation, checkEmgValues, checkRelationship, childMemberData);

                        const tableHead: TableHeader[] = [
                          {
                            id: 1, key: 'member', rowContainerStyle: styles.memberRowContainer, rowTextStyle: styles.memberRowText, title:
                              <View style={{ alignItems: 'center', padding: 5 }}>
                                <Text style={{ fontWeight: 'bold', marginTop: 6, textTransform: 'uppercase', textAlign: 'center', color: colors.black }}>{`${child.child_first_name ?? ''} ${child.child_last_name ?? ''}`}</Text>
                                {child.school_name && <Text style={{ fontWeight: '600', marginTop: 4, textTransform: 'uppercase', textAlign: 'center', color: colors.black }}>{child.school_name ?? ''}</Text>}
                              </View>
                          },
                          {
                            id: 2,
                            value: '',
                            key: 'member',
                            hideRowCell: true,
                            rowContainerStyle: styles.memberRowContainer,
                          },
                        ];

                        const tableData: TableRow[] = [
                          {
                            id: 1,
                            rowValues: [
                              { id: 1, title: t(`${emergencycontact}.emergency_contact`), value: 'Emergency Contact', cellStyle: { flex: 0.6 } },
                              {
                                id: 2,
                                value: '',
                                transformerContent: () => {
                                  const checkEmergencyRadio = childRelation?.[0]?.is_emergency_contact === '1' ? '1' : '0';
                                  return (
                                    <View style={[styles.radioButtonContainer, { marginVertical: 0, alignContent: 'center', padding: 10 }]}>
                                      <RadioGroup
                                        layout="row"
                                        radioButtons={getRadioButtons(checkEmergencyRadio)}
                                        selectedId={checkEmergencyRadio}
                                        onPress={(id) => {
                                          updateChildRelation(child.child_id, {
                                            is_emergency_contact: id,
                                            child_id: child.child_id,  // Ensure it's set
                                          });
                                          if (id === '0') {
                                            updateChildRelation(child.child_id, {
                                              relationship: '',
                                              authorized_to_pick_up: '0',
                                              child_id: '',  // Or keep it—your call
                                            });
                                          }
                                        }}
                                      />
                                    </View>
                                  );
                                },
                              },
                            ],
                          },
                          {
                            id: 2,
                            disabled: checkRelationship,
                            headerContainerStyle: styles.headerContainerStyle,
                            rowValues: [
                              { id: 1, title: t(`${emergencycontact}.relationship`), value: 'Relationship', cellStyle: { flex: 0.6 } },
                              {
                                id: 2,
                                value: '',
                                cellStyle: { flex: 1 },
                                transformerContent: () => (
                                  <View style={{ flex: 1, width: '100%', paddingHorizontal: 10 }}>
                                    <CustomDropDown
                                      disabled={
                                        childRelation?.[0]?.is_emergency_contact !== '1' ||
                                        (isLoggedIn ? !keyboardEdit : false)
                                      }
                                      data={findRelationshipList}
                                      value={childRelation?.[0]?.relationship || ''}
                                      selectedItem={(item) => {
                                        updateChildRelation(child.child_id, {
                                          relationship: item.value,
                                          child_id: child.child_id,
                                        });
                                      }}
                                      // placeholder={t(`${emergencycontact}.relationship_placeholder`)}
                                      errorMsg={touched.memberChildRelations?.find(rel => Number(rel?.child_id) === Number(child.child_id))?.relationship &&
                                        errors.memberChildRelations?.find(err => Number(err?.child_id) === Number(child.child_id))?.relationship ?
                                        errors.memberChildRelations.find(err => Number(err?.child_id) === Number(child.child_id)).relationship : null}
                                      containerStyle={{
                                        flex: 1,
                                        width: '100%',
                                        alignSelf: 'stretch',
                                      }}
                                    />
                                  </View>


                                ),
                              },

                            ],
                          },
                          {
                            id: 3,
                            disabled: checkEmgValues,
                            rowValues: [
                              { id: 1, title: t(`${emergencycontact}.authorized_pickup`), value: 'Authorized School Pick up', cellStyle: { flex: 0.6 } },
                              {
                                id: 2,
                                value: '',
                                transformerContent: () => {
                                  const emergencyValue = childRelation?.[0]?.is_emergency_contact === '1' ? '1' : '0';
                                  const pickupValue = childRelation?.[0]?.authorized_to_pick_up === '1' ? '1' : '0';
                                  const isDisabled = emergencyValue !== '1' || !child.school_name;
                                  const radioButtons = getRadioButtons(pickupValue);
                                  const selectedId = pickupValue;
                                  return (
                                    <View style={[
                                      styles.radioButtonContainer,
                                      {
                                        marginVertical: 0,
                                        alignContent: 'center',
                                        padding: 10,
                                      }
                                    ]}>
                                      <RadioGroup
                                        layout="row"
                                        radioButtons={radioButtons}
                                        selectedId={selectedId}
                                        onPress={(id) => {
                                          if (!isDisabled && emergencyValue === '1' && child.school_name) {
                                            updateChildRelation(child.child_id, { authorized_to_pick_up: id });
                                          }
                                        }}
                                        disabled={isDisabled}
                                      />
                                    </View>
                                  );
                                },
                              },
                            ],
                          },
                        ];

                        return (
                          <View key={child.child_id} style={{ marginVertical: 0 }}>
                            <CustomTable
                              tableContainerPadding={0}
                              pageLimit={5}
                              hidePagination={false}
                              tableData={tableData}
                              tableHead={tableHead}
                              onRowPress={(row, index) => { }}
                            />
                          </View>
                        );
                      });
                  };

                  // Helper to get or create a co-member relation for a child_id
                  const getOrCreateCoMemberRelation = (childId) => {
                    let currentRelations = values.coMemberChildRelations || [];
                    let existingIndex = currentRelations.findIndex(rel => Number(rel?.child_id) === Number(childId));

                    if (existingIndex === -1) {
                      const newRelation = {
                        child_id: childId,
                        is_emergency_contact: '0',
                        relationship: '',
                        authorized_to_pick_up: '0',
                      };
                      currentRelations = [...currentRelations, newRelation];
                      existingIndex = currentRelations.length - 1;
                    }

                    return { relations: currentRelations, index: existingIndex };
                  };

                  // Helper to update co-member child relation
                  const updateCoMemberChildRelation = (childId, updates) => {
                    const { relations } = getOrCreateCoMemberRelation(childId);
                    const updatedRelations = relations.map(rel =>
                      Number(rel?.child_id) === Number(childId)
                        ? { ...rel, ...updates }
                        : rel
                    );
                    setFieldValue('coMemberChildRelations', updatedRelations);
                  };

                  // Updated render function
                  const coMemberRenderChildTables = (childMemberData, values, setFieldValue, isLoggedIn, keyboardEdit) => {
                    if (!childMemberData || childMemberData.length === 0) {
                      return (
                        <View style={{ marginTop: 10, alignItems: 'center', paddingVertical: 20, backgroundColor: colors.white, borderRadius: 10 }}>
                          <CustomText
                            text={t(`${emergencycontact}.no_data_available`)}
                            fontSize={fontSize.base}
                            style={{ color: colors.black_light2a }}
                          />
                        </View>
                      );
                    }

                    return [...childMemberData]
                      .sort((a, b) => Number(b.child_id) - Number(a.child_id)) // Sort descending by child_id
                      .map((child) => {
                        const childRelation = values.coMemberChildRelations?.filter((rel) => Number(rel?.child_id) === Number(child.child_id)) || [];
                        const checkEmgValues = childRelation?.[0]?.is_emergency_contact !== '1' || !child.school_name;
                        const checkRelationship = childRelation?.[0]?.is_emergency_contact !== '1';

                        const tableHead: TableHeader[] = [
                          {
                            id: 1,
                            key: 'member',
                            rowContainerStyle: styles.memberRowContainer,
                            title: (
                              <View style={{ alignItems: 'center', padding: 5 }}>
                                <Text style={{ fontWeight: 'bold', marginTop: 6, textTransform: 'uppercase', textAlign: 'center', color: colors.black }}>
                                  {`${child.child_first_name ?? ''} ${child.child_last_name ?? ''}`}
                                </Text>
                                {child.school_name && (
                                  <Text style={{ fontWeight: '600', marginTop: 4, textTransform: 'uppercase', textAlign: 'center', color: colors.black }}>
                                    {child.school_name ?? ''}
                                  </Text>
                                )}
                              </View>
                            ),
                          },
                          {
                            id: 2,
                            value: '',
                            key: 'member',
                            hideRowCell: true,
                            rowContainerStyle: styles.memberRowContainer,
                          },
                        ];

                        const tableData: TableRow[] = [
                          {
                            id: 1,
                            rowValues: [
                              { id: 1, title: t(`${emergencycontact}.emergency_contact`), value: 'Emergency Contact', cellStyle: { flex: 0.6 } },
                              {
                                id: 2,
                                value: 'roor',
                                transformerContent: () => {
                                  const checkEmergencyRadio = childRelation?.[0]?.is_emergency_contact === '1' ? '1' : '0';
                                  return (
                                    <View style={[styles.radioButtonContainer, { marginVertical: 0, padding: 10 }]}>
                                      <RadioGroup
                                        layout="row"
                                        radioButtons={getRadioButtons(checkEmergencyRadio)}
                                        selectedId={checkEmergencyRadio}
                                        onPress={(id) => {
                                          updateCoMemberChildRelation(child.child_id, {
                                            is_emergency_contact: id,
                                            child_id: child.child_id,
                                          });
                                          if (id === '0') {
                                            updateCoMemberChildRelation(child.child_id, {
                                              relationship: '',
                                              authorized_to_pick_up: '0',
                                              child_id: '',
                                            });
                                          }
                                        }}
                                      />
                                    </View>
                                  );
                                },
                              },
                            ]
                          },
                          {
                            id: 2,
                            disabled: checkRelationship,
                            headerContainerStyle: styles.headerContainerStyle,
                            rowValues: [
                              { id: 1, value: 'Relationship', cellStyle: { flex: 0.6, } },
                              {
                                id: 2,
                                value: t(`${emergencycontact}.relationship_child`),
                                cellStyle: { flex: 1, width: '100%' },
                                transformerContent: () => (
                                  <View style={{ flex: 1, width: '100%', paddingHorizontal: 10 }}>
                                    <CustomDropDown
                                      disabled={
                                        childRelation?.[0]?.is_emergency_contact !== '1' ||
                                        (isLoggedIn ? !keyboardEdit : false)
                                      }
                                      // label={t(`${emergencycontact}.relationship_child`)}
                                      labelColor={checkRelationship ? '#D1D5DB' : '#fff'}
                                      data={findRelationshipList}
                                      value={childRelation?.[0]?.relationship || ''}
                                      selectedItem={(item) => {
                                        updateCoMemberChildRelation(child.child_id, {
                                          relationship: item.value,
                                          child_id: child.child_id,
                                        });
                                      }}
                                      // placeholder={t(`${emergencycontact}.relationship_placeholder`)}
                                      errorMsg={
                                        touched.coMemberChildRelations?.find(rel => Number(rel?.child_id) === Number(child.child_id))?.relationship &&
                                          errors.coMemberChildRelations?.find(err => Number(err?.child_id) === Number(child.child_id))?.relationship
                                          ? errors.coMemberChildRelations.find(err => Number(err?.child_id) === Number(child.child_id)).relationship
                                          : null
                                      }
                                      containerStyle={{
                                        flex: 1,
                                        width: '100%',
                                        alignSelf: 'stretch',
                                      }}
                                    />
                                  </View>
                                ),
                              },
                            ],
                          },
                          {
                            id: 3,
                            disabled: checkEmgValues,
                            rowValues: [
                              { id: 1, value: 'Authorized School Pick up', cellStyle: { flex: 0.6 } },
                              {
                                id: 2,
                                value: t(`${emergencycontact}.relationship_child`),
                                transformerContent: () => {
                                  const emergencyValue = childRelation?.[0]?.is_emergency_contact === '1' ? '1' : '0';
                                  const pickupValue = childRelation?.[0]?.authorized_to_pick_up === '1' ? '1' : '0';
                                  const isDisabled = emergencyValue !== '1' || !child.school_name;
                                  return (
                                    <View style={[styles.radioButtonContainer, { marginVertical: 0, padding: 10 }]}>
                                      <RadioGroup
                                        layout="row"
                                        radioButtons={getRadioButtons(pickupValue)}
                                        selectedId={pickupValue}
                                        onPress={(id) => {
                                          if (!isDisabled && emergencyValue === '1' && child.school_name) {
                                            updateCoMemberChildRelation(child.child_id, { authorized_to_pick_up: id });
                                          }
                                        }}
                                        disabled={isDisabled}
                                      />
                                    </View>
                                  );
                                },
                              },
                            ],
                          },
                        ];

                        return (
                          <View key={child.child_id} style={{ marginVertical: 0 }}>
                            <CustomTable
                              tableContainerPadding={0}
                              pageLimit={5}
                              hidePagination={false}
                              tableData={tableData}
                              tableHead={tableHead}
                            />
                          </View>
                        );
                      });
                  };

                  return (
                    <View style={{ flex: 1 }}>
                      <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1 }}>
                        <ScrollView
                          showsVerticalScrollIndicator={false}
                          keyboardDismissMode="on-drag"
                          contentContainerStyle={{
                            paddingHorizontal: 16,
                            paddingBottom: 20,   // NOT 120 — leave small
                          }}
                          style={{ flex: 1 }}
                        >
                          {addMemberEmgStatus ? (
                            <View
                              style={{
                                borderRadius: 14,
                                backgroundColor: colors.white,
                                padding: 16,
                              }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  marginBottom: 10,
                                }}>
                                <MaterialIcons
                                  name="account-group-outline"
                                  size={22}
                                  color={colors.primary}
                                />
                                <CustomText
                                  text={t(`${emergencycontact}.add_member_contact`, { page_type: addNewMemberEmergency ? 'Add' : '' })}
                                  fontSize={fontSize.xl}
                                  fontWeight={'bold'}
                                  style={{ marginLeft: 10 }}
                                />
                              </View>
                              <View style={[styles.horizontalLine, { marginTop: 10, }]} />
                              <>

                                <CustomText
                                  color={colors.black}
                                  fontSize={fontSize.lg}
                                  style={{ marginVertical: 20 }}
                                >
                                  {t(`${emergencycontact}.emergency_fetch_member`)}
                                  {(memberFullname) && (
                                    <>
                                      {": "}
                                      <Text style={{ fontWeight: "bold" }}>
                                        {memberFullname}
                                      </Text>
                                    </>
                                  )}
                                </CustomText>

                                <>
                                  <FloatingLabelInput
                                    label={t(`${emergencycontact}.first_name`)}
                                    onChangeText={text => {
                                      setFieldValue('firstName', text);
                                      setTouched({ ...touched, firstName: true });
                                    }}
                                    onBlur={e => {
                                      handleBlur('firstName')(e);
                                    }}
                                    value={values.firstName}
                                    showAsterisk
                                    error={
                                      touched.firstName && errors.firstName
                                        ? errors.firstName
                                        : undefined
                                    }

                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                    }
                                  />
                                  <FloatingLabelInput
                                    label={t(`${emergencycontact}.last_name`)}
                                    onChangeText={text => {
                                      setFieldValue('lastName', text);
                                      setTouched({ ...touched, lastName: true });
                                    }}
                                    onBlur={e => {
                                      handleBlur('lastName')(e);
                                    }}
                                    value={values.lastName}
                                    showAsterisk
                                    error={
                                      touched.lastName && errors.lastName
                                        ? errors.lastName
                                        : undefined
                                    }

                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                    }
                                  />
                                  <View
                                    style={[
                                      { marginTop: 10, }
                                      // styles.dropdownContainer,
                                      // { height: 110 },
                                    ]}>

                                    <CustomDropDown
                                      data={findRelationshipList}
                                      showAsterisk
                                      label={t(`${emergencycontact}.relationship`)}
                                      value={values.relationship}
                                      selectedItem={item => {
                                        setFieldValue(
                                          'relationship',

                                          item.value,
                                        );
                                        //  setOnSelectedValue(item.label);  
                                      }}

                                      placeholder={t(`${emergencycontact}.relationship_placeholder`)}
                                      disabled={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.relationship && errors.relationship ? errors.relationship : null}
                                    />
                                    <View style={{ marginTop: 10 }} />
                                    <FloatingLabelInput
                                      label={t(`${emergencycontact}.email_address`)}
                                      onChangeText={text => {
                                        setFieldValue('email', text);
                                        setTouched({ ...touched, email: true });
                                      }}
                                      onBlur={e => {
                                        handleBlur('email')(e);
                                      }}
                                      value={values.email}
                                      keyboardType="email-address"
                                      autoCapitalize="none"
                                      error={
                                        touched.email && errors.email
                                          ? errors.email
                                          : undefined
                                      }
                                      editable={isLoggedIn ? keyboardEdit : true}
                                      backgroundColor={
                                        !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                      }
                                    />

                                  </View>

                                  <>
                                    <View style={{ marginTop: 15 }} />
                                    <CustomText
                                      color={colors.black}
                                      fontSize={fontSize.lg}
                                      fontWeight={'bold'}
                                      style={{ marginBottom: 10 }}
                                    >
                                      {t(`${emergencycontact}.one_telephone`)}
                                      <Text style={{ color: 'red' }}>*</Text>
                                    </CustomText>


                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.homeCountry}
                                      label={t(`${emergencycontact}.home_contact_number`)}
                                      defaultValue={values.homeContact}
                                      contactID="comember_primary_home"
                                      onChange={({ isValid: isCountyPickerIsValid, contactData, phoneNumber, country, countyCode, errorMsg }) => {
                                        if (isCountyPickerIsValid) setErrors('homeContact', '');
                                        else setErrors('homeContact', errorMsg);
                                        setFieldValue('homeContact', phoneNumber);
                                        setFieldValue('homeCountry', country?.cca2);
                                        setFieldValue('homeDialCode', countyCode);
                                        if (contactData) {
                                          setEmergencyContact(prev => ({ ...prev, homePhone: { ...contactData, ...{ selectedCountyDetails: country } }, type: 'member' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, homePhone: null, type: 'member' }));
                                        }
                                        setFieldValue('isHomeContactValid', isCountyPickerIsValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.homeContact && errors.homeContact ? errors.homeContact : null}
                                    />

                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.mobileCountry}
                                      label={t(`${emergencycontact}.mobile_contact_number`)}
                                      defaultValue={values.mobileContact}
                                      contactID="member_primary_mobile"
                                      onChange={(value) => {
                                        if (value?.isValid) setErrors('homeContact', '');
                                        else setErrors('homeContact', value?.errorMsg);
                                        setFieldValue('mobileCountry', value?.country?.cca2);
                                        setFieldValue('mobileDialCode', value?.countyCode);
                                        setFieldValue('mobileContact', value.phoneNumber);
                                        if (value?.contactData) {
                                          setEmergencyContact(prev => ({ ...prev, mobilePhone: { ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, type: 'member' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, mobilePhone: null, type: 'member' }));
                                        }
                                        setFieldValue('isHomeContactValid', value?.isValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.mobileContact && errors.mobileContact ? errors.mobileContact : null}
                                    />

                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.workCountry}
                                      label={t(`${emergencycontact}.work_contact_number`)}
                                      defaultValue={values.workContact}
                                      contactID="member_primary_work"
                                      onChange={(value) => {
                                        if (value?.isValid) setErrors('workContact', '');
                                        else setErrors('workContact', value?.errorMsg);
                                        setFieldValue('workContact', value.phoneNumber);
                                        setFieldValue('workCountry', value?.country?.cca2);
                                        setFieldValue('workDialCode', value?.countyCode);
                                        if (value?.contactData) {
                                          setEmergencyContact(prev => ({ ...prev, workPhone: { ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, type: 'member' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, workPhone: null, type: 'member' }));
                                        }
                                        setFieldValue('isHomeContactValid', value?.isValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.workContact && errors.workContact ? errors.workContact : null}
                                    />
                                  </>

                                  <CustomText
                                    text={t(`${emergencycontact}.required_fields`)}
                                    color={colors.primary}
                                    style={{ marginVertical: 20 }}
                                  />

                                  <View style={{ height: 6, backgroundColor: colors.primary, width: '100%', marginTop: 10, marginBottom: 15 }}></View>

                                  <CustomText
                                    text={t(`${emergencycontact}.emergency_contact_children`)}
                                    color={colors.black}
                                    fontSize={fontSize.lg}
                                    style={{ marginVertical: 20 }}
                                  />

                                  {renderChildTables(childMemberData, values, setFieldValue, isLoggedIn, keyboardEdit)}


                                </>
                              </>
                            </View>
                          ) : null}
                          {addCoMemberEmgStatus ? (
                            <View
                              style={{
                                borderRadius: 14,
                                backgroundColor: colors.white,
                                padding: 16,
                              }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  marginBottom: 10,
                                }}>
                                <MaterialIcons
                                  name="account-group-outline"
                                  size={22}
                                  color={colors.primary}
                                />
                                <CustomText
                                  text={t(`${emergencycontact}.add_comember_contact_details`, { page_type: editContactId === null ? 'Add' : '' })}
                                  fontSize={fontSize.xl}
                                  fontWeight={'bold'}
                                  style={{ marginLeft: 10 }}
                                />
                              </View>
                              <View style={[styles.horizontalLine, { marginTop: 10, }]} />
                              <>
                                <CustomText
                                  color={colors.black}
                                  fontSize={fontSize.lg}
                                  style={{ marginVertical: 20 }}
                                >
                                  {t(`${emergencycontact}.emergency_fetch_comember`)}
                                  {comemberFullname && (
                                    <>
                                      {": "}
                                      <Text style={{ fontWeight: "bold" }}>
                                        {comemberFullname}
                                      </Text>
                                    </>
                                  )}
                                </CustomText>

                                <>
                                  <FloatingLabelInput
                                    label={t(`${emergencycontact}.first_name`)}
                                    onChangeText={text => {
                                      setFieldValue('firstName', text);
                                      setTouched({ ...touched, firstName: true });
                                    }}
                                    onBlur={e => {
                                      handleBlur('firstName')(e);
                                    }}
                                    value={values.firstName}
                                    showAsterisk
                                    error={
                                      touched.firstName && errors.firstName
                                        ? errors.firstName
                                        : undefined
                                    }
                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                    }
                                  />
                                  <FloatingLabelInput
                                    label={t(`${emergencycontact}.last_name`)}
                                    onChangeText={text => {
                                      setFieldValue('lastName', text);
                                      setTouched({ ...touched, lastName: true });
                                    }}
                                    onBlur={e => {
                                      handleBlur('lastName')(e);
                                    }}
                                    value={values.lastName}
                                    showAsterisk
                                    error={
                                      touched.lastName && errors.lastName
                                        ? errors.lastName
                                        : undefined
                                    }
                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                    }
                                  />

                                  <View
                                    style={[
                                      styles.dropdownContainer,
                                      // { height: 110 },
                                    ]}>
                                    {/* <CustomText
                                    text={t(`${emergencycontact}.relationship`)}
                                    fontSize={fontSize.lg}
                                    showAsterisk
                                    style={{ marginVertical: 10 }}
                                  /> */}
                                    <CustomDropDown
                                      data={findRelationshipList}
                                      showAsterisk
                                      label={t(`${emergencycontact}.relationship`)}
                                      value={values.relationship}
                                      selectedItem={item => {
                                        setFieldValue(
                                          'relationship',
                                          item.value,
                                        );
                                      }}
                                      placeholder="Eg. Son, Daughter, etc..."
                                      disabled={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.relationship && errors.relationship ? errors.relationship : null}
                                    />
                                    <View style={{ marginTop: 10 }} />
                                    <FloatingLabelInput
                                      label={'Email Address'}
                                      onChangeText={text => {
                                        setFieldValue('email', text);
                                        setTouched({ ...touched, email: true });
                                      }}
                                      onBlur={e => {
                                        handleBlur('email')(e);
                                      }}
                                      value={values.email}
                                      keyboardType="email-address"
                                      autoCapitalize="none"
                                      error={
                                        touched.email && errors.email
                                          ? errors.email
                                          : undefined
                                      }
                                      editable={isLoggedIn ? keyboardEdit : true}
                                      backgroundColor={
                                        !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                                      }
                                    />

                                  </View>

                                  <>
                                    <CustomText
                                      color={colors.black}
                                      fontSize={fontSize.lg}
                                      fontWeight={'bold'}
                                      style={{ marginBottom: 10 }}
                                    >
                                      {t(`${emergencycontact}.one_telephone`)}
                                      <Text style={{ color: 'red' }}>*</Text>
                                    </CustomText>

                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.homeCountry}
                                      label={t(`${emergencycontact}.home_contact_number`)}
                                      defaultValue={values.homeContact}
                                      contactID="comember_primary_home"
                                      onChange={({ isValid: isCountyPickerIsValid, contactData, phoneNumber, country, countyCode, errorMsg }) => {
                                        if (isCountyPickerIsValid) setErrors('homeContact', '');
                                        else setErrors('homeContact', errorMsg);
                                        setFieldValue('homeContact', phoneNumber);
                                        setFieldValue('homeCountry', country?.cca2);
                                        setFieldValue('homeDialCode', countyCode);
                                        if (contactData) {
                                          setEmergencyContact(prev => ({ ...prev, homePhone: { ...contactData, ...{ selectedCountyDetails: country } }, type: 'comember' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, homePhone: null, type: 'comember' }));
                                        }
                                        setFieldValue('isHomeContactValid', isCountyPickerIsValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.homeContact && errors.homeContact ? errors.homeContact : null}
                                    />

                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.mobileCountry}
                                      label={t(`${emergencycontact}.mobile_contact_number`)}
                                      defaultValue={values.mobileContact}
                                      contactID="member_primary_mobile"
                                      onChange={(value) => {
                                        if (value?.isValid) setErrors('mobileContact', '');
                                        else setErrors('mobileContact', value?.errorMsg);
                                        setFieldValue('mobileCountry', value?.country?.cca2);
                                        setFieldValue('mobileDialCode', value?.countyCode);
                                        setFieldValue('mobileContact', value.phoneNumber);
                                        if (value?.contactData) {
                                          setEmergencyContact(prev => ({ ...prev, mobilePhone: { ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, type: 'comember' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, mobilePhone: null, type: 'comember' }));
                                        }
                                        setFieldValue('isHomeContactValid', value?.isValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.mobileContact && errors.mobileContact ? errors.mobileContact : null}
                                    />

                                    <InputCountyCodePicker
                                      showAsterisk
                                      defaultCountry={values.workCountry}
                                      label={t(`${emergencycontact}.work_contact_number`)}
                                      defaultValue={values.workContact}
                                      contactID="member_primary_work"
                                      onChange={(value) => {
                                        if (value?.isValid) setErrors('workContact', '');  // ✅ Fixed: Use 'workContact' for errors
                                        else setErrors('workContact', value?.errorMsg);   // ✅ Fixed
                                        setFieldValue('workContact', value.phoneNumber);  // ✅ Phone to contact field
                                        setFieldValue('workCountry', value?.country?.cca2);   // ✅ Country code (e.g., "US") to country field
                                        setFieldValue('workDialCode', value?.countyCode);     // ✅ Dial code (e.g., "1") to dialcode field
                                        if (value?.contactData) {
                                          setEmergencyContact(prev => ({ ...prev, workPhone: { ...value?.contactData, selectedCountyDetails: value?.country }, type: 'comember' }));
                                        } else {
                                          setEmergencyContact(prev => ({ ...prev, workPhone: null, type: 'comember' }));
                                        }
                                        setFieldValue('isHomeContactValid', value?.isValid);
                                      }}
                                      disable={isLoggedIn ? !keyboardEdit : false}
                                      errorMsg={touched.workContact && errors.workContact ? errors.workContact : null}
                                    />
                                  </>

                                  <CustomText
                                    text={t(`${emergencycontact}.required_fields`)}
                                    color={colors.primary}
                                    style={{ marginVertical: 20 }}
                                  />
                                  <View style={{ height: 6, backgroundColor: colors.primary, width: '100%', marginTop: 10, marginBottom: 15 }}></View>
                                  <CustomText
                                    text={t(`${emergencycontact}.emergency_contact_children`)}
                                    color={colors.black}
                                    fontSize={fontSize.lg}
                                    style={{ marginVertical: 20 }}
                                  />
                                  {coMemberRenderChildTables(childMemberData, values, setFieldValue, isLoggedIn, keyboardEdit)}
                                </>
                              </>
                            </View>
                          ) : null}
                        </ScrollView>
                      </KeyboardAvoidingView>
                      {!isLoggedIn || (keyboardEdit && addMemberEmgStatus) || addCoMemberEmgStatus ? (
                        <View
                          style={{
                            paddingHorizontal: 10,
                            // backgroundColor: colors.primary ?? '#fff'
                          }}
                        >
                          {/* <PageBagroundAppFooter
                            actions={[
                              {
                                id: 1,
                                type: 'outline',
                                onPress: () => {
                                  setEditContactId(null);
                                  setFormikMemberData(null);
                                  formRef.current.resetForm();
                                  setAddMemberEmgStatus(false)
                                  setAddCoMemberEmgStatus(false);
                                },
                                label: t(`${emergencycontact}.add_cancel`)
                              },
                              {
                                id: 2,
                                type: 'solid',
                                label: t(`${emergencycontact}.add_save`),
                                onPress: () => {
                                  if (addMemberEmgStatus) saveMemberEmgData();
                                  else saveCoMemberEmgData();
                                },
                                disabled: !isValid || !values.isHomeContactValid,
                              },
                            ]}
                          /> */}

                          <PageBagroundAppFooter
                            actions={[

                              {
                                id: 1,
                                type: 'outline',
                                onPress: () => {

                                  setEditContactId(null);
                                  setFormikMemberData(null);
                                  formRef.current.resetForm();
                                  setAddMemberEmgStatus(false)
                                  setAddCoMemberEmgStatus(false);

                                },
                                label: t(`${emergencycontact}.add_cancel`)
                              },

                              {
                                id: 2,
                                type: 'solid',
                                label: t(`${emergencycontact}.add_save`),
                                onPress: () => {
                                  if (addMemberEmgStatus) saveMemberEmgData();
                                  else saveCoMemberEmgData();
                                },
                                disabled: !isValid || !values.isHomeContactValid,
                              },
                            ]}

                          />

                        </View>
                      ) : null}
                    </View>
                  );
                }}
              </Formik>
            </View>
          )
          }
        </View>
        {!addMemberEmgStatus &&
          !addCoMemberEmgStatus &&
          (!isLoggedIn || (isLoggedIn && (newEmergencyAdded || newCoEmergencyAdded))) && (
            <View style={{}}>
              {!isLoggedIn && (
                <View
                  style={{
                    paddingHorizontal: 10
                  }}
                >
                  {/* <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1,
                        type: 'outline',
                        icon: 'arrow-back',
                        onPress: handleBackPress,
                        label: t(`${emergencycontact}.go_back`)
                      },
                      {
                        id: 2,
                        type: 'solid',
                        label: t(`${emergencycontact}.save_continue`),
                        onPress: () => { navigation.navigate('specialAlert'); },
                        disabled: isButtonDisabled,
                      },
                      {
                        id: 3,
                        type: "finish",
                        hidden: !isLoggedIn,
                        label: t(`${emergencycontact}.finish_update`),
                        onPress: () => {
                          if (isLoggedIn) navigation.navigate('accountSummary');
                          else navigation.navigate('specialAlert');
                        },
                      },
                    ]}
                  /> */}
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1,
                        type: 'outline',
                        icon: 'arrow-back',
                        onPress: handleBackPress,
                        label: isLoggedIn ? t(`${emergencycontact}.add_cancel`) : t(`${emergencycontact}.go_back`)

                      },
                      {
                        id: 2,
                        type: 'solid',
                        label: isLoggedIn ? t(`${emergencycontact}.add_save`) : t(`${emergencycontact}.save_continue`),
                        onPress: () => { navigation.navigate('specialAlert'); },
                        disabled: isButtonDisabled,

                      },
                      {
                        id: 3,
                        hidden: !isLoggedIn,
                        type: isLoggedIn ? 'finish' : 'outline',
                        label: t(`${emergencycontact}.finish_update`),
                        onPress: () => navigation.navigate('accountSummary'),
                      },
                    ]}

                  />
                </View>
              )}
            </View>
          )}
        {isLoggedIn && !addMemberEmgStatus && !addCoMemberEmgStatus &&
          accountSummary?.memberInfo?.finish_registration === "1" && accountSummary?.memberInfo?.is_modified === "1" && (
            <PageBagroundAppFooter
              style={{ paddingHorizontal: 15 }}
              actions={
                [
                  {
                    id: 1,
                    type: 'finish',
                    label: t(`${emergencycontact}.finish_update`),
                    onPress: () => navigation.navigate('accountSummary'),
                  },
                ]
              }
            />
          )}

        <CustomAlert
          visible={isAlertVisible}
          title={t(`${emergencycontact}.error`)}
          body={alertMessage}
          onClose={() => setAlertVisible(false)}

        />
        <CustomAlert
          visible={handledeleteVisible}
          title={t(`${emergencycontact}.error`)}
          body={deleteMessage}
          onClose={() => setdeletemessage(false)}

        />
        <CustomAlert
          visible={AlertVisible}
          transparent
          title={alertTitle}
          body={errorMessage}
          onClose={() => setalertVisible(false)}
          onRequestClose={() => setalertVisible(false)}

        />

        <CustomAlert
          visible={showDeleteAlert}
          modalType="alert"
          title="At least one Emergency Contact is required."
          body="Do you wish to add a new contact?"
          onClose={() => setShowDeleteAlert(false)}
          actions={[
            {
              label: 'Cancel',
              onPress: () => setShowDeleteAlert(false),
              type: 'default'
            },
            {
              label: 'Yes',
              onPress: () => {
                setShowDeleteAlert(false);
                setAddMemberEmgStatus(true);
                setAddNewMemberEmergency(true);
                setPendingDelete(true);
                // handleDelete();
                if (formRef.current && typeof formRef.current.resetForm === 'function') {
                  formRef.current.resetForm({
                    values: {
                      firstName: '',
                      lastName: '',
                      dateOfBirth: '',
                      relationship: '',
                      email: '',
                      homeContact: '',
                      mobileContact: '',
                      workContact: '',
                      homeCountry: 'US',
                      homeDialCode: '1',
                      mobileCountry: 'US',
                      mobileDialCode: '1',
                      workCountry: 'US',
                      workDialCode: '1',
                      memberChildRelations: [],
                      coMemberChildRelations: [],
                      isHomeContactValid: false,
                    },
                    errors: {},
                    touched: {},
                  });
                }
                setEditContactId(null);
                setMemberChildRelations([]);
                setCoMemberChildRelations([]);
                setFormikMemberData(null);
                setKeyboardEdit(true);
              }
            }


          ]}
        />

        <ToastComponent
          bgColor={customBgColor}
          icon1="checkmark-circle-outline"
          icon2="close"
          message={toastMessage}
          visible={toastVisible}
          onClose={() => setToastVisible(false)}
        />
      </PageBackgroundProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingHorizontal: 16,
  } as ViewStyle,
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 8,
  } as TextStyle,
  error: {
    color: 'red',
  } as TextStyle,
  CustomButton1Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  CustomButton2Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    // borderWidth: 1,
    // borderColor: 'transparent',
    width: '52%',
  },
  CustomButton3Style: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    width: '100%',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  radioButtonContainer: {
    marginVertical: 16,
  },
  dropdownContainer: {
    paddingVertical: 16,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: fontSize.base,
  },
  dropdown: {
    height: 60,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,

    elevation: 2,
  },
  icon: {
    marginRight: 5,
  },
  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    color: colors.black,
  },
  customBottomBorder: {
    width: '100%',
    height: 2,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
  memberRowContainerStyle: {
    paddingVertical: 10,
    alignItems: 'flex-start',
    justifyContent: 'center',
    // paddingHorizontal: 10
  },
  memberRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    minHeight: 55,
  },
  memberRowText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    paddingHorizontal: 0,
    textTransform: 'capitalize',
  },
  headerContainerStyle: {
    flex: 2,
    paddingHorizontal: 12,
  },
  memberStatusRowTextStyle: {
    fontSize: fontSize['2xs'],
    fontWeight: '600',
    color: colors.primary,
    marginHorizontal: 7,
    textTransform: 'capitalize',
    textDecorationLine: 'underline',
  },
  emptyCellTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',

    textTransform: 'capitalize',
  },
  emergencyContactCellContainer: (isBottomBorder: boolean) => {
    return {
      gap: 1,
      paddingBottom: isBottomBorder ? 10 : 7,
      width: '100%',
      alignSelf: 'stretch',
      borderBottomWidth: isBottomBorder ? 1 : 0,
      borderBottomColor: '#A4A4A4',
    } as StyleProp<ViewStyle | TextStyle | ImageStyle>;
  },
  relationShipContainer: {
    flex: 1,
    width: '100%'
    // flexWrap: 'wrap',
    // marginLeft: 5
  }
});

export default AddEmergencyContactsDetailsScreen;
