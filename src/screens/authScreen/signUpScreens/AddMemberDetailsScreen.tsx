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
  Keyboard,
  BackHandler,
  Dimensions,
  AppState
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import RadioGroup, { RadioButtonProps } from 'react-native-radio-buttons-group';
import CustomModal from '../../../components/CustomModal';
import { disclaimerData, ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import {
  DrawerActions,
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {
  useGetMemberEnrollmentDetailsQuery,
  useMemberEnrollmentMutation,
  usePostUpdateContactDetailsMutation,
} from '../../../api/endpoints/memberEnrollmentApi';
import { useGetStatesQuery, useGetCitiesMutation } from '../../../api/endpoints/locationApi';
import { saveMemberData, resetMemberForm, setMemberDashboardDetails, saveEnrollmentResponse, saveSubmittedFormValues } from '../../../store/MemberPreRegSlice';
import { persistor, RootState } from '../../../store/store';
import ToastComponent from '../../../components/toast/ToastComponent';
import LoaderComponent from '../../../components/LoaderComponent';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import Feather from 'react-native-vector-icons/Feather';
import CustomDropDown from '../../../components/CustomDropDown';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { phoneByCountry, phoneValidation, statusBarHeight } from '../../../utils/utils';
import { setAppUserCredentials, setCheckContactNumberList, setFindContactIsUpdate, setMemberAndScreenType } from '../../../store/authSlice';
import Accordion from '../../../components/Accordion';
import { useTranslation } from 'react-i18next';
import { opacity } from 'react-native-reanimated/lib/typescript/Colors';
import { resetContactNumber, selectContact, updateContactNumber } from '../../contact/contact-utils/contact-utils';
import TermsAndConditions from '../../../components/terms-and-contion';
import { skipToken } from '@reduxjs/toolkit/query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import InputCountyCodePicker from '../../../components/country-picker/input-county-code-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken, setUserRole } from '../../../store/authSlice';
import { isValidByCountry } from '../../../components/country-picker/coutry-utils';
import parsePhoneNumberFromString, { getCountries, getExampleNumber, validatePhoneNumberLength } from 'libphonenumber-js';
import createValidationSchema from '../../../validation-schema/member/member-validation';
import { WebView } from 'react-native-webview';
import { Linking } from 'react-native';
import { API_URLS } from '../../../utils/apiUrls';
import PageBackgroundProvider, { ButtonAction } from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import AnalyticsService from '../../../firebase-analytics/analytics';
import CrashlyticsService from '../../../firebase-analytics/crash-analytics';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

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

const { width, height } = Dimensions.get('window');

const AddMemberDetailsScreen = () => {
  const { t } = useTranslation();
  const member = `screens.member`;
  const isFocus = useIsFocused();
  const dispatch = useDispatch<AppDispatch>();
  const onSelectedContact = useSelector((state: RootState) => state.memberForm.onSelectedContact);
  const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
  const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);
  const authToken = useSelector((state: RootState) => state.auth.token);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo);

  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formRef = useRef<FormikProps<any>>(null);
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);

  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [isMemberStatus, setIsMemberStatus] = useState(false);
  const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [showSecondaryNumbers, setShowSecondaryNumbers] = useState(false);
  const [selectedGender, setSelectedGender] = useState<string | undefined>('');
  const [selectedChildrenStatus, setSelectedChildrenStatus] = useState<string | undefined>('0');
  const [tcStatus, setTcStatus] = useState(isLoggedIn ? true : false);
  const [ppStatus, setPpStatus] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [date, setDate] = useState<Date | null>(null);
  const [openDate, setOpenDate] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [cities, setCities] = useState<{ label: string; value: string }[]>([]);
  const [secondaryCities, setSecondaryCities] = useState<{ label: string; value: string }[]>([]);
  const [stateValue, setStateValue] = useState<string | null>(null);
  const [cityValue, setCityValue] = useState<string | null>(null);
  const [secondaryStateValue, setSecondaryStateValue] = useState<string | null>(null,);
  const [secondarycityValue, setSecondaryCityValue] = useState<string | null>(null,);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [localPassword, setLocalPassword] = useState('');
  const [localConfirmPassword, setLocalConfirmPassword] = useState('');
  const [expanded, setExpanded] = useState({
    member: true,
    security: false,
    address: false,
    contacts: false,
  });
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [nextPage, setNextPage] = useState<'coMember' | 'accountSummary'>('');

  const [memberEnrollment, { isLoading: isMemberLoaing }] = useMemberEnrollmentMutation();
  const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
  const { data: statesResponse, error: stateError, isLoading: statesLoading } = useGetStatesQuery({}, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });
  const [fetchCities, { data: citiesResponse, error: cityError, isLoading: citiesLoading }] = useGetCitiesMutation();
  const [fetchSecondaryCities, { data: secondaryCitiesResponse, error: secondaryCityError, isLoading: secondaryCitiesLoading, }] = useGetCitiesMutation();
  const { data: data, refetch, } = useGetMemberEnrollmentDetailsQuery(authToken, {
    skip: !authToken,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });

  // Get the latest member details from Redux first, fallback to API data
  const findeMemberDetails = useMemo(() => {
    return data?.data?.member ?? dashboardDetails?.memberInfo;
  }, [dashboardDetails?.memberInfo, data?.data?.member]);

  //     const findeMemberDetails = useMemo(() => {
  //   if (!isLoggedIn) {
  //     console.log('New registration: Skipping cached dashboardDetails for defaults'); // Debug log
  //     return null; // Ignore cache for new post-logout flows → forces gender default '1'
  //   }
  //   return data?.data?.member ?? dashboardDetails?.memberInfo;
  // }, [data?.data?.member, dashboardDetails?.memberInfo, isLoggedIn]);
  useEffect(() => {
    if (data?.status === 'success' && data?.data?.member) {
      setTcStatus(data.data.member ? true : false);
      setIsMemberStatus(true);
    }
  }, [data?.data?.member]);

  // Update Redux when new API data arrives
  useEffect(() => {
    if (data?.status === 'success' && data?.data?.member) {
      dispatch(setMemberDashboardDetails(prev => ({
        ...prev,
        memberInfo: data.data.member,
        updatedAt: Date.now()
      })));
    }
  }, [data?.status, data?.data?.member, dispatch]);


  const states = Array.isArray(statesResponse)
    ? statesResponse.map(state => ({
      label: state.state_name,
      value: state.state_code,
    }))
    : [];

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };
  useEffect(() => {
    const fetchUserId = async () => {
      if (!userId) {
        const storedUserId = await StorageService.getUserId();
        if (storedUserId) {
          setUserId(storedUserId);
        }
      }
    };
    if (isFocus) {
      fetchUserId();
    }
  }, []);

  useEffect(() => {
    if (onSelectedContact?.fieldType) {
      const fieldName = onSelectedContact.fieldType;
      const mobileNo = onSelectedContact.mobileNo;
      formRef.current?.setFieldValue(fieldName, mobileNo);
    }
  }, [onSelectedContact]);

  useEffect(() => {
    if (!isLoggedIn) {
      dispatch(resetMemberForm());
    }
  }, []);

  useEffect(() => {
    if (stateValue) {
      fetchCities({ stateCode: stateValue }).unwrap();
      setCityValue(null);
    }
  }, [stateValue]);

  useEffect(() => {
    if (secondaryStateValue) {
      fetchSecondaryCities({ stateCode: secondaryStateValue }).unwrap();
      setSecondaryCityValue(null);
    }
  }, [secondaryStateValue]);

  useEffect(() => {
    if (Array.isArray(citiesResponse) && citiesResponse.length > 0) {
      setCities(citiesResponse);
    } else {
      setCities([]); // Ensure empty state when no cities are returned
    }
  }, [citiesResponse]);

  useEffect(() => {
    if (
      Array.isArray(secondaryCitiesResponse) &&
      secondaryCitiesResponse.length > 0
    ) {
      setSecondaryCities(secondaryCitiesResponse);
    } else {
      setSecondaryCities([]);
    }
  }, [secondaryCitiesResponse]);



  useEffect(() => {
    if (findeMemberDetails) {
      const { secondary_phone_home = null, secondary_phone_mobile = null, secondary_phone_work = null } = findeMemberDetails;
      const findSecondaryNumber = !!(secondary_phone_home || secondary_phone_mobile || secondary_phone_work)
      setShowSecondaryNumbers(findSecondaryNumber);
    } else {
      setShowSecondaryNumbers(false);
    }
  }, [findeMemberDetails]);

  const apiBaseUrl = API_URLS.PDF_BASE_URL;


  const openModal = (modalType) => {
    const urls = {
      pp: `${apiBaseUrl}privacy-policy`,
      tc: `${apiBaseUrl}terms-and-conditions`,
      disclaimer: `${apiBaseUrl}disclaimer`
    };


    Linking.openURL(urls[modalType]);
  };

  const openInfoModal = () => {
    setIsInfoModalVisible(true);
  };

  const closeInfoModal = () => {
    setIsInfoModalVisible(false);
  };


  const closeModal = () => {
    setIsModalVisible(false);
  };



  const handleOnSubmit = async (values: any) => {
    const apiBoday = {
      firstName: values?.firstName,
      lastName: values?.lastName,
      gender: genderButtons.find(btn => btn.id === selectedGender)?.value || '0',
      dob: moment(values?.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
      member_can_pick_children: values.pickup || selectedChildrenStatus || '0',
      address_line1: values?.addressLine1,
      address_line2: values?.addressLine2,
      primary_state_name: values.state,
      primary_state: stateValue ?? '',
      secondary_state: secondaryStateValue,
      secondary_city: values?.secondaryCity,
      city: values?.city ?? '',
      zip_code: values?.zipcode,
      zip_code_secondary: values?.zipcode2,
      secondary_zip_1: values?.secondaryZipcode,
      secondary_zip_2: values?.secondaryZipcode2,
      email: values?.email,
      confirm_password: values?.confirmPassword,
      secondary_address_1: values?.secondaryAddressLine1,
      secondary_address_2: values?.secondaryAddressLine2,
      password: values?.setPassword,
      // userId: userId,
      access_code: values?.setSacode,
      confirm_access_code: values?.confirmSacode,

      // phone numbers
      primary_phone: values?.homeContact || '',
      primary_phone_mobile: values?.mobileContact || '',
      primary_number_work: values?.workContact || '',
      secondary_phone: values?.secondaryHomeContact || '',
      secondary_phone_mobile: values?.secondaryMobileContact || '',
      secondary_number_work: values?.secondaryWorkContact || '',

      // only send country + dialcode if number is present
      primary_phone_country: values?.homeContact ? values?.primary_phone_country : '',
      primary_phone_dialcode: values?.homeContact ? values?.primary_phone_dialcode : '',

      primary_phone_mobile_country: values?.mobileContact ? values?.primary_phone_mobile_country : '',
      primary_phone_mobile_dialcode: values?.mobileContact ? values?.primary_phone_mobile_dialcode : '',

      primary_number_work_country: values?.workContact ? values?.primary_number_work_country : '',
      primary_number_work_dialcode: values?.workContact ? values?.primary_number_work_dialcode : '',

      secondary_phone_country: values?.secondaryHomeContact ? values?.secondary_phone_country : '',
      secondary_phone_dialcode: values?.secondaryHomeContact ? values?.secondary_phone_dialcode : '',

      secondary_phone_mobile_country: values?.secondaryMobileContact ? values?.secondary_phone_mobile_country : '',
      secondary_phone_mobile_dialcode: values?.secondaryMobileContact ? values?.secondary_phone_mobile_dialcode : '',

      secondary_number_work_country: values?.secondaryWorkContact ? values?.secondary_number_work_country : '',
      secondary_number_work_dialcode: values?.secondaryWorkContact ? values?.secondary_number_work_dialcode : '',
    };

    try {
      setLoading(true);
      const response = await memberEnrollment(apiBoday).unwrap();
      dispatch(saveSubmittedFormValues(values));

      if (response?.status === 'success') {

        console.log('@@@@@ memberEnrollment ===>>>', response)
        dispatch(setMemberDashboardDetails({ ...dashboardDetails, memberInfo: response?.data?.memberData, }));
        formRef.current?.setFieldValue('confirmPasswordVisible', true);
        formRef.current?.setFieldValue('passwordVisible', true);
        formRef.current?.setFieldValue('confirmPassword', '');
        formRef.current?.setFieldValue('setPassword', '');
        dispatch(
          saveMemberData({
            address_line1: values?.addressLine1,
            address_line2: values?.addressLine2,
            primary_state: values.state,
            primary_stateValue: stateValue,
            city: values.city,
            state: values?.state,
            zip_code: values?.zipcode,
            zip_code2: values?.zipcode2,
            secondary_address_line1: values?.secondaryAddressLine1,
            secondary_address_line2: values?.secondaryAddressLine2,
            secondary_state: values?.secondaryState,
            secondary_stateValue: secondaryStateValue,
            secondary_city: values?.secondaryCity,
            secondary_zip_code: values?.secondaryZipcode,
            secondary_zip_code2: values?.secondaryZipcode2,
          }),
        );
        if (response?.data && response?.data?.token) {
          await StorageService.saveUserId(response?.data?.userId ?? '12345678');
          setUserId(response?.data?.userId ?? '123');
          await AsyncStorage.setItem('token', response?.data?.token);
          dispatch(setToken(response?.data?.token ?? ''));
          await AnalyticsService.onSignUp({ id: response?.data?.userId ?? values?.email, method: 'email' });
          await AnalyticsService.logEvent('login_attempt', { method: 'email' });
          await CrashlyticsService.setUserId(response?.data?.userId ?? values?.email);
          await CrashlyticsService.setAttributes({ user_email: values?.userNamel, user_type: 'email' });
          setIsMemberStatus(true);
          setLocalPassword('');
          setLocalConfirmPassword('');
          dispatch(setAppUserCredentials({ email: values?.email, password: values?.setPassword }));
        };

        if (checkContactNumberList?.length > 0) {
          try {
            const addContactResponse = await addContact({
              userId: userId ?? response?.data?.userId ?? '123',
              apibody: { mobile_contacts: JSON.stringify(checkContactNumberList) },
            }).unwrap();

          } catch (addContactError) {
            console.error('addContact API failed:', addContactError);
          }
        }
        showToast(response?.message ?? 'Enrollment successful', '#14AE5C');
        setTimeout(() => {
          setLoading(false);
          if (isLoggedIn) {
            dispatch(
              setMemberAndScreenType({
                userType: nextPage,
                screenType: nextPage,
                screenTypeAction: 'edit',
              }),
            );
            if (nextPage) {
              navigation.reset({
                index: 0,
                routes: [{ name: nextPage }],
              });
            } else {
              setKeyboardEdit(false);
            }
          } else {
            navigation.navigate('coMember');
          }
        }, 1000);

      } else {
        const errorMsg = response?.message ?? 'Enrollment failed: No token received';
        showToast(errorMsg, 'red');
        setLoading(false);
        return;
      }
    } catch (error) {
      setLoading(false);
      showToast(error?.data?.errors ?? 'An error occurred during enrollment', 'red');
    }
  };



  const normalizeToNumber = (value: string | undefined) => {
    if (!value) return '';
    let cleanedNumber = value.replace(/\D/g, '');
    return cleanedNumber;
  };



  // useEffect(() => {
  //   if (!showSecondaryAddress) {
  //     formRef.current?.setFieldValue('secondaryAddressLine1', '');
  //     formRef.current?.setFieldValue('secondaryAddressLine2', '');
  //     formRef.current?.setFieldValue('secondaryCity', '');
  //     formRef.current?.setFieldValue('secondaryZipcode', '');
  //     formRef.current?.setFieldValue('secondaryZipcode2', '');
  //     // Only clear secondaryState if no secondaryStateValue is set
  //     if (!secondaryStateValue) {
  //       formRef.current?.setFieldValue('secondaryState', '');
  //     }
  //   }
  // }, [showSecondaryAddress, secondaryStateValue]);

  // useEffect(() => {
  //   if (!showSecondaryAddress) {
  //     formRef.current?.setFieldValue('secondaryAddressLine1', '');
  //     formRef.current?.setFieldTouched('secondaryAddressLine1', false);
  //     formRef.current?.setFieldValue('secondaryAddressLine2', '');
  //     formRef.current?.setFieldTouched('secondaryAddressLine2', false);
  //     formRef.current?.setFieldValue('secondaryState', '');
  //     formRef.current?.setFieldTouched('secondaryState', false);
  //     formRef.current?.setFieldValue('secondaryCity', '');
  //     formRef.current?.setFieldTouched('secondaryCity', false);
  //     formRef.current?.setFieldValue('secondaryZipcode', '');
  //     formRef.current?.setFieldTouched('secondaryZipcode', false);
  //     formRef.current?.setFieldValue('secondaryZipcode2', '');
  //     formRef.current?.setFieldTouched('secondaryZipcode2', false);
  //   }
  // }, [showSecondaryAddress]);


  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) {
        setKeyboardEdit(false);
      }
    }, [isLoggedIn]),
  );

  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) {
        setDate(findeMemberDetails?.birthday);
      }
    }, [isLoggedIn, findeMemberDetails]),
  );

  useEffect(() => {
    const defaultPickup = findeMemberDetails?.member_can_pick_children ?? '0';
    setSelectedChildrenStatus(defaultPickup);
    setSecondaryStateValue(findeMemberDetails?.secondary_state_code ?? '');
  }, [findeMemberDetails]);

  // useEffect(() => {
  //   if (findeMemberDetails) {
  //     setSelectedGender(
  //       findeMemberDetails?.gender
  //         ? findeMemberDetails.gender === 'male' || findeMemberDetails.gender === 'Male'
  //           ? '1'
  //           : findeMemberDetails.gender === 'female' || findeMemberDetails.gender === 'Female'
  //             ? '2'
  //             : '3'
  //         : '1',
  //     );
  //   }
  // }, [findeMemberDetails]);

  useEffect(() => {
    // console.log('useEffect selectedGender - findeMemberDetails:', findeMemberDetails?.gender); // Debug
    if (findeMemberDetails?.gender) {
      const lowerGender = findeMemberDetails.gender.toLowerCase();
      setSelectedGender(
        lowerGender === 'male' ? '1' :
          lowerGender === 'female' ? '2' : '3'
      );
    } else {
      setSelectedGender(''); // Explicit male default (covers null/undefined)
    }
  }, [findeMemberDetails]);

  useFocusEffect(
    useCallback(() => {
      authToken && refetch();
    }, [refetch]),
  );
  useEffect(() => {
    if (findeMemberDetails?.primary_state_code) {
      setStateValue(findeMemberDetails?.primary_state_code);
    }
  }, [findeMemberDetails]);
  const memberData = useSelector((state: RootState) => state.memberForm);

  // Update useEffect to set secondaryStateValue
  useEffect(() => {
    if (showSecondaryAddress) {
      formRef?.current?.setFieldValue('showSecondaryAddress', true);
    } else {
      formRef?.current?.setFieldValue('showSecondaryAddress', false);
    }
  }, [showSecondaryAddress]);

  useEffect(() => {
    if (showSecondaryAddress) {
      formRef?.current?.setFieldValue('showSecondaryAddress', true);
    } else {
      formRef?.current?.setFieldValue('showSecondaryAddress', false);
    }
  }, [showSecondaryAddress]);



  useEffect(() => {
    if (findeMemberDetails?.secondary_address_line_1) {
      setShowSecondaryAddress(true);
    } else {
      setShowSecondaryAddress(false);
    }
  }, [findeMemberDetails]);

  useEffect(() => {
    const handleBackPress = () => {
      if (!isLoggedIn && !!findeMemberDetails) {


        return true;
      }

      navigation.goBack();
      return true;
    };


    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );

    return () => backHandler.remove();
  }, [isLoggedIn, findeMemberDetails, navigation]);

  const initialValues = useMemo(() => ({
    firstName: findeMemberDetails?.first_name || '',
    lastName: findeMemberDetails?.last_name || '',
    gender: findeMemberDetails?.gender
      ? findeMemberDetails?.gender.toLowerCase() === 'male'
        ? '1'
        : findeMemberDetails?.gender.toLowerCase() === 'female'
          ? '2'
          : '3'
      : '1',
    dateOfBirth: findeMemberDetails?.birthday
      ? moment(findeMemberDetails?.birthday).format('MM-DD-YYYY')
      : '',
    email: findeMemberDetails?.email || '',
    age: findeMemberDetails?.age || '',
    pickup: findeMemberDetails?.member_can_pick_children ?? '0',

    // 👇 IMPORTANT: use Formik state only — avoid localPassword/localConfirmPassword
    setPassword: '',
    confirmPassword: '',
    setSacode: findeMemberDetails?.security_code || '',
    confirmSacode: findeMemberDetails?.security_code || '',
    addressLine1: findeMemberDetails?.primary_address_line_1 || '',
    addressLine2: findeMemberDetails?.primary_address_line_2 || '',
    state: findeMemberDetails?.primary_state_name || '',
    city: findeMemberDetails?.primary_city || '',
    zipcode: findeMemberDetails?.primary_zip?.split('-')[0] || '',
    zipcode2: findeMemberDetails?.primary_zip?.split('-')[1] || '',
    secondaryAddressLine1: findeMemberDetails?.secondary_address_line_1 || '',
    secondaryAddressLine2: findeMemberDetails?.secondary_address_line_2 || '',
    secondaryState: findeMemberDetails?.secondary_state_name || memberData.secondary_state || '',
    secondaryCity: findeMemberDetails?.secondary_city || '',
    secondaryZipcode: findeMemberDetails?.secondary_zip?.split('-')[0] || '',
    secondaryZipcode2: findeMemberDetails?.secondary_zip?.split('-')[1] || '',
    homeContact: findeMemberDetails?.primary_phone_home || '',
    mobileContact: findeMemberDetails?.primary_phone_mobile || '',
    workContact: findeMemberDetails?.primary_phone_work || '',
    secondaryHomeContact: findeMemberDetails?.secondary_phone_home || '',
    secondaryMobileContact: findeMemberDetails?.secondary_phone_mobile || '',
    secondaryWorkContact: findeMemberDetails?.secondary_phone_work || '',
    // isHomeContactValid: !keyboardEdit ? true : false,
    /// county ---
    primary_phone_country: findeMemberDetails?.phone_home_country || 'US',
    primary_phone_dialcode: findeMemberDetails?.phone_home_dial_code || '1',
    primary_phone_mobile_country: findeMemberDetails?.phone_mobile_country || 'US',
    primary_phone_mobile_dialcode: findeMemberDetails?.phone_mobile_dial_code || '1',
    primary_number_work_country: findeMemberDetails?.phone_work_country || 'US',
    primary_number_work_dialcode: findeMemberDetails?.phone_work_dial_code || '1',

    secondary_phone_country: findeMemberDetails?.secondary_home_country || 'US',
    secondary_phone_dialcode: findeMemberDetails?.secondary_home_dial_code || '1',
    secondary_phone_mobile_country: findeMemberDetails?.secondary_mobile_country || 'US',
    secondary_phone_mobile_dialcode: findeMemberDetails?.secondary_mobile_dial_code || '1',
    secondary_number_work_country: findeMemberDetails?.secondary_work_country || 'US',
    secondary_number_work_dialcode: findeMemberDetails?.secondary_work_dial_code || '1',
    isHomeContactValid: !!isLoggedIn || !dashboardDetails?.memberInfo || data?.data?.member ? true : false,
  }), [findeMemberDetails, memberData?.secondary_state, isLoggedIn, data?.data?.member, dashboardDetails?.memberInfo]);



  const genderButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '1',
        label: t(`${member}.male`),
        value: 'male',
        color: selectedGender === '1' ? colors.primary : colors.black_light2a,
        labelStyle: {
          color: selectedGender === '1' ? colors.primary : colors.black,
          fontWeight: selectedGender === '1' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },
      {
        id: '2',
        label: t(`${member}.female`),
        value: 'female',
        color: selectedGender === '2' ? colors.primary : colors.black_light2a,
        labelStyle: {
          color: selectedGender === '2' ? colors.primary : colors.black,
          fontWeight: selectedGender === '2' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },
      {
        id: '3',
        label: t(`${member}.others`),
        value: 'others',
        color: selectedGender === '3' ? colors.primary : colors.black_light2a,
        labelStyle: {
          color: selectedGender === '3' ? colors.primary : colors.black,
          fontWeight: selectedGender === '3' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },
    ],
    [keyboardEdit, selectedGender, findeMemberDetails],
  );

  const childrenStatusButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '0',
        label: t(`${member}.N/A`),
        value: 'N/A',
        color:
          selectedChildrenStatus === '0'
            ? colors.primary
            : colors.black_light2a,
        labelStyle: {
          color: selectedChildrenStatus === '0' ? colors.primary : colors.black,
          fontWeight: selectedChildrenStatus === '0' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },
      {
        id: '1', // acts as primary key, should be unique and non-empty string
        label: t(`${member}.yes`),
        value: 'yes',
        color:
          selectedChildrenStatus === '1'
            ? colors.primary
            : colors.black_light2a,
        labelStyle: {
          color: selectedChildrenStatus === '1' ? colors.primary : colors.black,
          fontWeight: selectedChildrenStatus === '1' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },
      {
        id: '2',
        label: t(`${member}.no`),
        value: 'no',
        color:
          selectedChildrenStatus === '2'
            ? colors.primary
            : colors.black_light2a,
        labelStyle: {
          color: selectedChildrenStatus === '2' ? colors.primary : colors.black,
          fontWeight: selectedChildrenStatus === '2' ? 'bold' : 'normal',
        },
        disabled: !keyboardEdit,
      },

    ], [keyboardEdit, selectedChildrenStatus, findeMemberDetails]);

  const insets = useSafeAreaInsets();


  const openDrawerSafely = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const validationSchema = useMemo(() => createValidationSchema(isLoggedIn || isMemberStatus || !findeMemberDetails), [isLoggedIn, isMemberStatus]);



  const handleCancel = () => {
    if (isLoggedIn) {
      setKeyboardEdit(false);
    } else {
      findeMemberDetails ? null : navigation.goBack();
    }
  }

  const formikValues = formRef.current?.values;
const checkRemoveValidation = useMemo(() => {
  const { addressLine1, addressLine2, state, city, zipcode, zipcode2 } =
    formRef.current?.values || {};
  return !!(addressLine1 || addressLine2 || state || city || zipcode || zipcode2);
}, [
  formRef.current?.values?.addressLine1,
  formRef.current?.values?.addressLine2,
  formRef.current?.values?.state,
  formRef.current?.values?.city,
  formRef.current?.values?.zipcode,
  formRef.current?.values?.zipcode2,
]);
  return (
    <View style={{ flex: 1 }}>
      <PageBackgroundProvider
        showHeader={true}
        isPreRegister={!isLoggedIn}
        hideBackIcone={{
          isVisible: true,
          disabled: !isLoggedIn && findeMemberDetails ? true : false,
          onPress: () => {
            if (isLoggedIn) {
              navigationroute.navigate('Home');
            } else {
              findeMemberDetails ? null : navigation.goBack();
            }
          }
        }}
         title={!isLoggedIn ? t(`${member}.member_enrollment`) : t(`${member}.member`)}
        subtitle={{
          isVisible: !isLoggedIn,
          textStyle: {
            color: last_page_updated ?? dashboardDetails?.memberInfo ?? data?.data?.member
              ? colors.primary
              : colors.black,
            fontWeight: '600',
            fontSize: fontSize.base
          },
          text: t("last_page_update", { currentStep: 1, lastStep: 9 }),
        }}
        // isFooter={true}
        // footerActions={footerActions}
        isLoading={loading || addContactLoading || isMemberLoaing}
        isEditIcone={isLoggedIn && !keyboardEdit}
        onEditAction={() => { setKeyboardEdit(true); }}
      >
        <View>
          <CustomModal visible={isInfoModalVisible} onClose={closeInfoModal}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <CustomText
                text={'What is a Security Code?'}
                color={colors.primary}
              />
              <TouchableOpacity onPress={() => closeInfoModal()}>
                <Ionicon name="close-circle" size={22} color={colors.black} />
              </TouchableOpacity>
            </View>
            <View
              style={{
                // flex: 1,
                borderRadius: 10,
                borderColor: colors.black_light,
                borderWidth: 1,
                padding: 10,
                marginTop: 10,
              }}>
              <View>
                <Text style={{ fontSize: fontSize.base, color: colors.black }}>
                  eREC provides each new member with a unique Member ID number.
                  You may also add a 3-digit secret code to the end of your Member
                  ID that serves as a passcode. You may change this code as often
                  as you like, restricting access to your information without the
                  code. If you would like this extra layer of security, please
                  enter a three-digit numeric code.
                </Text>
              </View>
            </View>
          </CustomModal>
        </View>
        <View>
          <CustomModal height="80%" visible={isModalVisible} onClose={closeModal}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <CustomText
                text={
                  modalType === 'pp'
                    ? 'Privacy Policy'
                    : modalType === 'tc'
                      ? 'Terms of Service'
                      : modalType === 'disclaimer'
                        ? 'eREC Disclaimer'
                        : ''
                }
                color={colors.primary}
                fontSize={fontSize.lg}
                fontWeight="bold"
              />
              <TouchableOpacity onPress={() => closeModal()}>
                <Ionicon name="close-circle" size={22} color={colors.black} />
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1, borderRadius: 10, borderColor: colors.black_light, borderWidth: 1 }}>
              <WebView
                source={{
                  uri:
                    modalType === 'pp'
                      ? `${apiBaseUrl}privacy-policy`
                      : modalType === 'tc'
                        ? `${apiBaseUrl}terms-and-conditions`
                        : modalType === 'disclaimer'
                          ? `${apiBaseUrl}disclaimer`
                          : ''
                }}
                style={{ flex: 1 }}
                startInLoadingState={true}
                renderLoading={() => (
                  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Loading...</Text>
                  </View>
                )}
              />
            </View>
          </CustomModal>
        </View>
        <View style={styles.container}>
          <Formik
            innerRef={formRef}
            initialValues={initialValues}
            validateOnChange={true}
            validateOnBlur={false}
            validationSchema={validationSchema}
            onSubmit={(values, type) => {
              handleOnSubmit(values);
            }}
            enableReinitialize={true}
            validateOnMount>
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
              isSubmitting,
              setValues,
              setFieldTouched,
              setFieldError,
              setErrors
            }) => (
              <View style={{ flex: 1 }}>
                <DatePicker
                  modal
                  maximumDate={
                    new Date(
                      new Date().getFullYear() - 18,
                      new Date().getMonth(),
                      new Date().getDate(),
                    )
                  }
                  minimumDate={new Date(
                    new Date().getFullYear() - 100,
                    new Date().getMonth(),
                    new Date().getDate(),
                  )}
                  open={openDate}
                  date={date ? new Date(date) : new Date(new Date().getFullYear() - 18, new Date().getMonth(), new Date().getDate())}
                  mode="date"
                  onConfirm={(selectedDate: Date) => {
                    const formattedDate =
                      moment(selectedDate).format('MM-DD-YYYY');
                    setOpenDate(false);
                    setDate(selectedDate);
                    setValues(prev => ({
                      ...prev,
                      dateOfBirth: formattedDate,
                      age: moment()
                        .diff(moment(selectedDate), 'years')
                        .toString(),
                    }));
                  }}
                  onCancel={() => {
                    setOpenDate(false);
                  }}
                />
                <KeyboardAwareScrollView
                                 style={{ flex: 1 }}
                                 contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                                 showsVerticalScrollIndicator={false}
                                 enableOnAndroid={true}
                                 enableAutomaticScroll={true}
                                 extraScrollHeight={100} // Extra space to ensure input is not covered
                                 keyboardShouldPersistTaps="handled"
                               >
                  <ScrollView
                    style={{ flex: 1 }}
                    keyboardShouldPersistTaps="handled"
                    // keyboardDismissMode="on-drag"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={{ flex: 1, marginTop: 10, paddingHorizontal: 16, }}>

                      <Accordion
                        title={t(`${member}.member_accordion1`)}
                        icon="account-group-outline"
                        isExpanded={expanded.member}
                        onToggle={() =>
                          setExpanded(prev => ({ ...prev, member: !prev.member }))
                        }>
                        <View style={styles.horizontalLine} />
                        <>
                          <FloatingLabelInput
                            label={t(`${member}.first_name`)}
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
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <FloatingLabelInput
                            label={t(`${member}.last_name`)}
                            onChangeText={text => {
                              setFieldValue('lastName', text);
                              setTouched({ ...touched, lastName: true });
                            }}
                            onBlur={e => {
                              handleBlur('lastName')(e); // Formik's handler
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
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <View style={styles.radioButtonContainer}>
                            <CustomText
                              text={t(`${member}.gender`)}
                              color={colors.black}
                              fontSize={fontSize.lg}
                            // showAsterisk
                            />
                            <RadioGroup
                              layout="row"
                              radioButtons={genderButtons}
                              containerStyle={{ marginTop: 10 }}
                              onPress={id => {
                                setFieldValue('gender', id);
                                setSelectedGender(id);
                              }}
                              selectedId={selectedGender}
                            />
                            {touched.gender && errors.gender && (
                              <Text style={{ color: 'red' }}>{errors.gender}</Text>
                            )}
                          </View>


                          <View style={{ marginTop: 10 }}>
                            <FloatingLabelInput
                              label={t(`${member}.date_of_birth`)}
                              onChangeText={text => {
                                const digitsOnly = text.replace(/\D/g, '');
                                let formatted = digitsOnly;

                                if (digitsOnly.length >= 3 && digitsOnly.length <= 4) {
                                  formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2)}`;
                                } else if (digitsOnly.length >= 5) {
                                  formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
                                }

                                if (formatted.length === 10) {
                                  let [mm, dd, yyyy] = formatted.split('-');
                                  if (parseInt(yyyy) < 100) {
                                    yyyy = (2000 + parseInt(yyyy)).toString();
                                    formatted = `${mm}-${dd}-${yyyy}`;
                                  }

                                  const parsed = moment(formatted, 'MM-DD-YYYY', true);
                                  if (parsed.isValid()) {
                                    const age = moment().diff(parsed, 'years');

                                    // Enforce age limits (18–100 years)
                                    if (age >= 18 && age <= 100) {
                                      setValues(prev => ({
                                        ...prev,
                                        dateOfBirth: formatted,
                                        age: age.toString(),
                                      }));
                                    } else {
                                      // Invalid age range → clear age
                                      setValues(prev => ({
                                        ...prev,
                                        dateOfBirth: formatted,
                                        age: '',
                                      }));
                                    }
                                  } else {
                                    setValues(prev => ({
                                      ...prev,
                                      dateOfBirth: formatted,
                                      age: '',
                                    }));
                                  }
                                } else {
                                  // While typing incomplete date
                                  setValues(prev => ({
                                    ...prev,
                                    dateOfBirth: formatted,
                                    age: '',
                                  }));
                                }
                              }}

                              onBlur={e => {
                                handleBlur('dateOfBirth')(e); // Formik's handler
                              }}
                              value={values.dateOfBirth ? values.dateOfBirth : ''}
                              showAsterisk
                              icon="calendar-blank-outline"
                              iconColor={'#808080'}
                              keyboardType="numeric"
                              maxLength={10}
                              onPressIcon={() => setOpenDate(true)}
                              error={
                                touched.dateOfBirth && errors.dateOfBirth
                                  ? errors.dateOfBirth
                                  : undefined
                              }
                              editable={isLoggedIn ? keyboardEdit : true}
                              backgroundColor={
                                !isLoggedIn
                                  ? 'white'
                                  : keyboardEdit
                                    ? 'white'
                                    : '#D9D9D9'
                              }
                            />
                          </View>

                          {/* <--------------- DATE OF BIRH FIELD END --------------------> */}

                          <FloatingLabelInput
                            label={t(`${member}.age`)}
                            onChangeText={() => null}
                            value={values.age}
                            editable={false}
                            backgroundColor={colors.black_light3}
                            floatBackGroundColor={colors.white}
                          />
                          <FloatingLabelInput
                            label={t(`${member}.email/username`)}
                            onChangeText={text => {
                              setFieldValue('email', text);
                              setTouched({ ...touched, email: true });
                            }}
                            onBlur={e => {
                              handleBlur('email')(e);
                            }}
                            value={values.email}
                            keyboardType="email-address"
                            showAsterisk
                            error={
                              touched.email && errors.email
                                ? errors.email
                                : undefined
                            }
                            isDisable={keyboardEdit}
                            editable={isLoggedIn ? keyboardEdit : true}
                            backgroundColor={
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <View style={styles.radioButtonContainer1}>
                            <CustomText
                              text={t(`${member}.authorized_pick_up`)}
                              color={colors.black}
                              fontSize={fontSize.lg}
                              style={{ marginBottom: 20 }}
                              showAsterisk
                            />
                            <RadioGroup
                              layout="row"
                              radioButtons={childrenStatusButtons}
                              onPress={id => {
                                setFieldValue('pickup', id);
                                setSelectedChildrenStatus(id); // this line should be there
                              }}
                              selectedId={values.pickup}
                              disabled={!keyboardEdit}
                            />
                            {touched.gender && errors.pickup && (
                              <Text style={{ color: 'red' }}>{errors.pickup}</Text>
                            )}
                          </View>
                          <FloatingLabelInput
                            label={t(`${member}.set_password`)}
                            onPasswordVisible={values.passwordVisible}
                            onChangeText={text => {
                              setFieldValue('setPassword', text);
                              setLocalPassword(text);
                              setTouched({ ...touched, setPassword: true });
                            }}
                            onBlur={e => {
                              handleBlur('setPassword')(e); // Formik's handler
                            }}
                            value={values.setPassword}
                            showAsterisk={!isLoggedIn || !isMemberStatus}
                            error={
                              touched.setPassword && errors.setPassword
                                ? errors.setPassword
                                : undefined
                            }
                            isPassword
                            editable={isLoggedIn ? keyboardEdit : true}
                            backgroundColor={
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <FloatingLabelInput
                            label={t(`${member}.confirm_password`)}
                            onPasswordVisible={values.confirmPasswordVisible}
                            onChangeText={text => {
                              setFieldValue('confirmPassword', text);
                              setLocalConfirmPassword(text);
                              setTouched({ ...touched, confirmPassword: true });
                            }}
                            onBlur={e => {
                              handleBlur('confirmPassword')(e); // Formik's handler
                            }}
                            value={values.confirmPassword}
                            showAsterisk={!isLoggedIn && !isMemberStatus}
                            error={
                              touched.confirmPassword && errors.confirmPassword
                                ? errors.confirmPassword
                                : undefined
                            }
                            isPassword
                            editable={isLoggedIn ? keyboardEdit : true}
                            backgroundColor={
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <>
                            {/* <TermsAndConditions  isVisible={tcStatus} onClose={() => setTcStatus(!tcStatus)} /> */}
                            <View style={styles.agreementContainer}>
                              <TouchableOpacity
                                onPress={() => setTcStatus(!tcStatus)}
                                style={styles.checkbox}
                                disabled={!keyboardEdit}>
                                <MaterialIcons
                                  name={tcStatus ? 'check-box' : 'check-box-outline-blank'}
                                  size={24}
                                  color={tcStatus ? colors.primary : colors.black_light2}
                                />
                              </TouchableOpacity>

                              <Text style={styles.agreementText}>
                                {t(`${member}.agree_to`)}{' '}
                                <Text
                                  style={styles.linkText}
                                  onPress={() => openModal('tc')}>
                                  {t(`${member}.terms_and_conditions`)}
                                </Text>
                                {', '}
                                <Text
                                  style={styles.linkText}
                                  onPress={() => openModal('disclaimer')}>
                                  {t(`${member}.disclaimer`)}
                                </Text>
                                {t(`${member}.and`)}
                                <Text
                                  style={styles.linkText}
                                  onPress={() => openModal('pp')}>
                                  {t(`${member}.privacy_policy`)}
                                </Text>
                              </Text>
                            </View>

                            <CustomText
                              text={t(`${member}.required_fields`)}
                              color={colors.primary}
                              style={{ marginVertical: 20 }}
                            />
                          </>

                        </>
                      </Accordion>



                      <Accordion
                        title={t(`${member}.address_information`)}
                        icon="map-marker-outline"
                        isExpanded={expanded.address}
                        onToggle={() => setExpanded(prev => ({ ...prev, address: !prev.address }))}>
                        <View style={styles.horizontalLine} />
                        <>
                          <View style={styles.removeContainerStyle}>
                            <CustomText
                              text={t(`${member}.primary_address`)}
                              color={colors.primary}
                              fontSize={fontSize.lg}
                              style={{ marginTop: 16 }}
                            />
                            <TouchableOpacity
                              onPress={() => {
                                setFieldValue('addressLine1', '');
                                setFieldValue('addressLine2', '');
                                setStateValue('');
                                setFieldValue('state', '');
                                setFieldValue('city', '');
                                setCityValue('');
                                setFieldValue('zipcode2', '');
                                setFieldValue('zipcode', '');
                                setTimeout(() => formRef.current?.validateForm(), 0);

                              }}
                            >
                              <Text style={[styles.removeTextstyle, { color: !!(values.addressLine1 || values.addressLine2 || values.state || values.city || values.zipcode || values.zipcode2) ? colors.primary : colors.black_light2a }]}>{"Remove"}</Text>
                            </TouchableOpacity>
                          </View>
                          <FloatingLabelInput
                            label={t(`${member}.address_line1`)}
                            onChangeText={text => {
                              setFieldValue('addressLine1', text);
                              setTouched({ ...touched, addressLine1: true });
                            }}
                            onBlur={e => {
                              handleBlur('addressLine1')(e);
                            }}
                            value={values.addressLine1}
                            // showAsterisk
                            error={
                              touched.addressLine1 && errors.addressLine1
                                ? errors.addressLine1
                                : undefined
                            }
                            editable={isLoggedIn ? keyboardEdit : true}
                            backgroundColor={
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <FloatingLabelInput
                            label={t(`${member}.address_line2`)}
                            onChangeText={text => {
                              setFieldValue('addressLine2', text);
                              setTouched({ ...touched, addressLine2: true });
                            }}
                            onBlur={e => {
                              handleBlur('addressLine2')(e); // Formik's handler
                            }}
                            value={values.addressLine2}
                            error={
                              touched.addressLine2 && errors.addressLine2
                                ? errors.addressLine2
                                : undefined
                            }
                            editable={isLoggedIn ? keyboardEdit : true}
                            backgroundColor={
                              !isLoggedIn
                                ? 'white'
                                : keyboardEdit
                                  ? 'white'
                                  : '#D9D9D9'
                            }
                          />
                          <View style={[styles.dropdownContainer, { paddingTop: 10, marginBottom: 10 }]}>
                            <CustomDropDown
                              // showAsterisk
                              data={states || []}
                              value={values.state}
                              selectedItem={item => {
                                setStateValue(item.value);
                                setFieldValue('state', item.label);
                                setFieldValue('city', '');
                              }}
                              placeholder={t(`${member}.placeholder_state_name`)}
                              disabled={isLoggedIn ? !keyboardEdit : false}
                              label={t(`${member}.state`)}
                              errorMsg={touched.state && errors.state ? errors.state : null}
                              loading={statesLoading}
                            />

                          </View>
                          <View style={[styles.dropdownContainer, { marginBottom: 10 }]}>
                            <CustomDropDown
                              // showAsterisk
                              data={cities || []}
                              value={values.city}
                              selectedItem={item => {
                                setCityValue(item.value);
                                setFieldValue('city', item.label);
                              }}
                              label={t(`${member}.city`)}
                              errorMsg={touched.city && errors.city ? errors.city : null}
                              loading={citiesLoading}
                              placeholder={t(`${member}.placeholder_city_name`)}
                              disabled={isLoggedIn ? !keyboardEdit : false}
                            />
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                            }}>
                            <View style={{ flex: 1 }}>
                              <FloatingLabelInput
                                label={t(`${member}.zip_code`)}
                                onChangeText={text => {
                                  setFieldValue('zipcode', normalizeToNumber(text));
                                  setTouched({ ...touched, zipcode: true });
                                }}
                                onBlur={e => {
                                  handleBlur('zipcode')(e);
                                }}
                                value={values.zipcode}
                                keyboardType="numeric"
                                // showAsterisk
                                maxLength={5}
                                editable={isLoggedIn ? keyboardEdit : true}
                                backgroundColor={
                                  !isLoggedIn
                                    ? 'white'
                                    : keyboardEdit
                                      ? 'white'
                                      : '#D9D9D9'
                                }
                              />
                            </View>
                            <View style={{ marginHorizontal: 8, width: 10 }}>
                              <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                -
                              </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <FloatingLabelInput
                                label={t(`${member}.zip_code`)}
                                onChangeText={text => {
                                  setFieldValue(
                                    'zipcode2',
                                    normalizeToNumber(text),
                                  );
                                  setTouched({ ...touched, zipcode2: true });
                                }}
                                onBlur={e => {
                                  handleBlur('zipcode2')(e);
                                }}
                                value={values.zipcode2}
                                keyboardType="number-pad"
                                maxLength={4}
                                editable={isLoggedIn ? keyboardEdit : true}
                                backgroundColor={
                                  !isLoggedIn
                                    ? 'white'
                                    : keyboardEdit
                                      ? 'white'
                                      : '#D9D9D9'
                                }
                              />
                            </View>
                          </View>
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                            }}>
                            <View style={{ width: '40%' }}>
                              {touched.zipcode && errors.zipcode && (
                                <Text style={{ color: 'red', marginTop: 5 }}>
                                  {errors.zipcode}
                                </Text>
                              )}
                            </View>
                            <View style={{ width: '40%' }}>
                              {touched.zipcode2 && errors.zipcode2 && (
                                <Text style={{ color: 'red', marginTop: 5 }}>
                                  {errors.zipcode2}
                                </Text>
                              )}
                            </View>
                          </View>
                          {/* Secondary Address Section */}
                          {showSecondaryAddress && (
                            <View>
                              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                                <CustomText
                                  text={t(`${member}.secondary_address`)}
                                  color={colors.primary}
                                  fontSize={fontSize.lg}
                                  style={{ marginTop: 0 }}
                                />
                              </View>
                              <FloatingLabelInput
                                label={t(`${member}.address_line1`)}
                                onChangeText={text => {
                                  setFieldValue('secondaryAddressLine1', text);
                                  setTouched({
                                    ...touched,
                                    secondaryAddressLine1: true,
                                  });
                                }}
                                onBlur={e => {
                                  handleBlur('secondaryAddressLine1')(e);
                                }}
                                value={values.secondaryAddressLine1}
                                showAsterisk
                                error={
                                  touched.secondaryAddressLine1 &&
                                    errors.secondaryAddressLine1
                                    ? errors.secondaryAddressLine1
                                    : undefined
                                }
                                editable={isLoggedIn ? keyboardEdit : true}
                                backgroundColor={
                                  !isLoggedIn
                                    ? 'white'
                                    : keyboardEdit
                                      ? 'white'
                                      : '#D9D9D9'
                                }
                              />
                              <FloatingLabelInput
                                label={t(`${member}.address_line2`)}
                                onChangeText={text => {
                                  setFieldValue('secondaryAddressLine2', text);
                                  setTouched({
                                    ...touched,
                                    secondaryAddressLine2: true,
                                  });
                                }}
                                onBlur={e => {
                                  handleBlur('secondaryAddressLine2')(e);
                                }}
                                value={values.secondaryAddressLine2}
                                error={
                                  touched.secondaryAddressLine2 &&
                                    errors.secondaryAddressLine2
                                    ? errors.secondaryAddressLine2
                                    : undefined
                                }
                                editable={isLoggedIn ? keyboardEdit : true}
                                backgroundColor={
                                  !isLoggedIn
                                    ? 'white'
                                    : keyboardEdit
                                      ? 'white'
                                      : '#D9D9D9'
                                }
                              />
                              <View
                                style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                {/* <CustomText
                                text={t(`${member}.state`)}
                                fontSize={fontSize.lg}
                                color={colors.black}
                                showAsterisk
                                style={{ marginVertical: 10 }}
                              /> */}
                                <CustomDropDown
                                  showAsterisk
                                  label={t(`${member}.state`)}
                                  data={states || []}
                                  value={values.secondaryState}
                                  selectedItem={item => {
                                    setSecondaryStateValue(item.value);
                                    setFieldValue('secondaryState', item.label);
                                    setFieldValue('secondaryCity', '');
                                  }}
                                  placeholder={t(`${member}.placeholder_state_name`)}
                                  disabled={isLoggedIn ? !keyboardEdit : false}
                                  errorMsg={touched.secondaryState && errors.secondaryState ? errors.secondaryState : null}
                                />
                              </View>

                              <View
                                style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                {/* <CustomText
                                text={t(`${member}.city`)}
                                fontSize={fontSize.lg}
                                showAsterisk
                                color={colors.black}
                                style={{ marginVertical: 10 }}
                              /> */}
                                <CustomDropDown
                                  showAsterisk
                                  label={t(`${member}.city`)}
                                  data={secondaryCities || []}
                                  value={values.secondaryCity}
                                  selectedItem={item => {
                                    setSecondaryCityValue(item.value);
                                    setFieldValue('secondaryCity', item.label);
                                  }}
                                  placeholder={t(`${member}.placeholder_city_name`)}
                                  disabled={isLoggedIn ? !keyboardEdit : false}
                                  errorMsg={touched.secondaryCity && errors.secondaryCity ? errors.secondaryCity : null}
                                />
                                {/* {touched.secondaryCity && errors.secondaryCity && (
                                <Text style={{ color: 'red', marginTop: 5 }}>
                                  {errors.secondaryCity}
                                </Text>
                              )} */}
                              </View>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}>
                                <View style={{ flex: 1 }}>
                                  <FloatingLabelInput
                                    label={t(`${member}.zip_code`)}
                                    onChangeText={text => {
                                      setFieldValue(
                                        'secondaryZipcode',
                                        normalizeToNumber(text),
                                      );
                                      setTouched({
                                        ...touched,
                                        secondaryZipcode: true,
                                      });
                                    }}
                                    onBlur={e => {
                                      handleBlur('secondaryZipcode')(e); // Formik's handler
                                    }}
                                    value={values.secondaryZipcode}
                                    keyboardType="number-pad"
                                    showAsterisk
                                    maxLength={5}
                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn
                                        ? 'white'
                                        : keyboardEdit
                                          ? 'white'
                                          : '#D9D9D9'
                                    }
                                  />
                                </View>
                                <View style={{ marginHorizontal: 8, width: 10 }}>
                                  <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                    -
                                  </Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                  <FloatingLabelInput
                                    label={t(`${member}.zip_code`)}
                                    onChangeText={text => {
                                      setFieldValue(
                                        'secondaryZipcode2',
                                        normalizeToNumber(text),
                                      );
                                      setTouched({
                                        ...touched,
                                        secondaryZipcode2: true,
                                      });
                                    }}
                                    onBlur={e => {
                                      handleBlur('secondaryZipcode2')(e);
                                    }}
                                    value={values.secondaryZipcode2}
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    editable={isLoggedIn ? keyboardEdit : true}
                                    backgroundColor={
                                      !isLoggedIn
                                        ? 'white'
                                        : keyboardEdit
                                          ? 'white'
                                          : '#D9D9D9'
                                    }
                                  />
                                </View>
                              </View>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                }}>
                                <View style={{ width: '40%' }}>
                                  {touched.secondaryZipcode &&
                                    errors.secondaryZipcode && (
                                      <Text style={{ color: 'red', marginTop: 5 }}>
                                        {errors.secondaryZipcode}
                                      </Text>
                                    )}
                                </View>
                                <View style={{ width: '40%' }}>
                                  {touched.secondaryZipcode2 &&
                                    errors.secondaryZipcode2 && (
                                      <Text style={{ color: 'red', marginTop: 5 }}>
                                        {errors.secondaryZipcode2}
                                      </Text>
                                    )}
                                </View>
                              </View>
                            </View>
                          )}

                          {/* Add/Remove Secondary Address Button */}
                          {keyboardEdit && (
                            <TouchableOpacity
                              onPress={() => {
                                setShowSecondaryAddress(!showSecondaryAddress);
                                setFieldValue('showSecondaryAddress', !values.showSecondaryAddress);
                                if (showSecondaryAddress) {
                                  formRef.current?.setFieldValue('secondaryAddressLine1', '');
                                  formRef.current?.setFieldValue('secondaryAddressLine2', '');
                                  formRef.current?.setFieldValue('secondaryCity', '');
                                  formRef.current?.setFieldValue('secondaryZipcode', '');
                                  formRef.current?.setFieldValue('secondaryZipcode2', '');
                                  setSecondaryStateValue('');
                                  formRef.current?.setFieldValue('secondaryState', '');
                                };
                              }}>
                              <CustomText
                                text={
                                  showSecondaryAddress
                                    ? t(`${member}.removeSecondaryAddress`)
                                    : t(`${member}.addSecondaryAddress`)
                                }
                                color={colors.primary}
                                fontSize={fontSize.lg}
                                fontWeight={'bold'}
                                style={{
                                  marginTop: 18,
                                  textDecorationLine: 'underline',
                                }}
                              />
                            </TouchableOpacity>
                          )}
                          {/* Required Field Indicator */}
                          <CustomText
                            text={t(`${member}.required_fields`)}
                            color={colors.primary}
                            style={{ marginVertical: 20 }}
                          />
                        </>
                      </Accordion>
                      <Accordion
                        title={t(`${member}.contact_details`)}
                        icon="account-box-outline"
                        isExpanded={expanded.contacts}
                        onToggle={() =>
                          setExpanded(prev => ({ ...prev, contacts: !prev.contacts }))
                        }>
                        <View style={styles.horizontalLine} />
                        <>
                          <CustomText
                            text={t(`${member}.primary_numbers`)}
                            color={colors.primary}
                            fontSize={fontSize.lg}
                            fontWeight={'bold'}
                            style={{ marginTop: 16, marginBottom: 10 }}
                          />

                          <InputCountyCodePicker
                            showAsterisk
                            defaultCountry={values.primary_phone_country}
                            label={t(`${member}.home_contact_number`)}
                            defaultValue={values.homeContact}
                            contactID="member_primary_home"
                            onChange={(value) => {
                              if (value?.isValid) setErrors('homeContact', '');
                              else setErrors('homeContact', value?.errorMsg);
                              setFieldValue('homeContact', value?.phoneNumber);
                              setFieldValue('primary_phone_country', value?.country?.cca2);
                              setFieldValue('primary_phone_dialcode', value?.countyCode);
                              setFieldTouched('homeContact', true, false);
                              if (value?.contactData) {
                                selectContact({ ...value?.contactData, countyDetails: value.country }, 'member_primary_home');
                              } else {
                                resetContactNumber({ id: 'member_primary_home' })
                              }
                              setFieldValue('isHomeContactValid', value?.isValid);
                            }}
                            disable={isLoggedIn ? !keyboardEdit : false}
                            errorMsg={touched.homeContact && errors.homeContact ? errors.homeContact : null}
                          />

                          <InputCountyCodePicker
                            showAsterisk
                            defaultCountry={values.primary_phone_mobile_country}
                            label={t(`${member}.mobile_contact_number`)}
                            defaultValue={values.mobileContact}
                            contactID="member_primary_mobile"
                            onChange={(value) => {
                              console.log('@@@@@ InputCountyCodePicker ====>>>>>', value)
                              if (value.isValid) setErrors('mobileContact', '');
                              else setErrors('mobileContact', value.errorMsg);
                              setFieldValue('mobileContact', value?.phoneNumber);
                              setFieldValue('primary_phone_mobile_country', value?.country?.cca2);
                              setFieldValue('primary_phone_mobile_dialcode', value?.countyCode);

                              setFieldTouched('mobileContact', true, false);

                              if (value?.contactData) {
                                selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_primary_mobile');
                              } else {
                                resetContactNumber({ id: 'member_primary_mobile' });
                              }
                              setFieldValue('isHomeContactValid', value.isValid);
                            }}
                            disable={isLoggedIn ? !keyboardEdit : false}
                            errorMsg={touched.mobileContact && errors.mobileContact ? errors.mobileContact : null}
                          />

                          <InputCountyCodePicker
                            showAsterisk
                            defaultCountry={values.primary_number_work_country}
                            label={t(`${member}.work_contact_number`)}
                            defaultValue={values.workContact}
                            contactID="member_primary_work"
                            onChange={(value) => {
                              if (value.isValid) setErrors('workContact', '');
                              else setErrors('workContact', value.errorMsg);
                              setFieldValue('workContact', value?.phoneNumber);
                              setFieldValue('primary_number_work_country', value?.country?.cca2);
                              setFieldValue('primary_number_work_dialcode', value?.countyCode);

                              setFieldTouched('workContact', true, false);

                              if (value?.contactData) {
                                selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_primary_work');
                              } else {
                                resetContactNumber({ id: 'member_primary_work' });
                              }
                              setFieldValue('isHomeContactValid', value.isValid);
                            }}
                            disable={isLoggedIn ? !keyboardEdit : false}
                            errorMsg={touched.workContact && errors.workContact ? errors.workContact : null}
                          />


                          {/* Required Field Indicator ---- */}
                          <CustomText
                            text={t(`${member}.any_one_number`)}
                            color={colors.primary}
                            style={{ marginVertical: 20 }}
                          />
                          {/* Add/Remove Secondary Phone Number Button ---- */}
                          {keyboardEdit && (
                            <TouchableOpacity
                              onPress={() => {
                                const newValue = !showSecondaryNumbers;
                                setShowSecondaryNumbers(newValue);
                                setFieldValue('showSecondaryNumbers', newValue);

                                if (!newValue) {
                                  // Clear all fields when collapsing ----
                                  setFieldValue('secondaryHomeContact', '');
                                  setFieldValue('secondaryMobileContact', '');
                                  setFieldValue('secondaryWorkContact', '');
                                  setFieldValue('secondary_number_work_country', 'US');
                                  setFieldValue('secondary_number_work_dialcode', '1');
                                  setFieldValue('secondary_phone_mobile_country', 'US');
                                  setFieldValue('secondary_phone_mobile_dialcode', '1');
                                  setFieldValue('secondary_phone_country', 'US');
                                  setFieldValue('secondary_phone_dialcode', '1');
                                  resetContactNumber({ id: 'member_secondary_home' });
                                  resetContactNumber({ id: 'member_secondary_work' });
                                  resetContactNumber({ id: 'member_secondary_mobile' });
                                }
                              }}>
                              <CustomText
                                text={
                                  showSecondaryNumbers
                                    ? t(`${member}.removeSecondaryNumber`)
                                    : t(`${member}.addSecondaryNumber`)
                                }
                                color={colors.primary}
                                fontSize={fontSize.lg}
                                fontWeight={'bold'}
                                style={{
                                  marginTop: 13,
                                  marginBottom: 18,
                                  textDecorationLine: 'underline',
                                }}
                              />
                            </TouchableOpacity>
                          )}

                          {/* Secondary Phone Numbers Section */}
                          {showSecondaryNumbers && (
                            <View style={{ paddingBottom: 10 }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                }}>
                                <CustomText
                                  text={t(`${member}.secondary_numbers`)}
                                  color={colors.black}
                                  fontSize={fontSize.lg}
                                  fontWeight={'bold'}
                                  style={{ marginTop: 20, marginBottom: 10 }}
                                />
                              </View>

                              <InputCountyCodePicker
                                showAsterisk
                                defaultCountry={values.secondary_phone_country}
                                label={t(`${member}.home_contact_number`)}
                                defaultValue={values.secondaryHomeContact}
                                contactID={"member_secondary_home"}
                                onChange={(value) => {
                                  if (value?.isValid) setErrors('secondaryHomeContact', '');
                                  else setErrors('secondaryHomeContact', value?.errorMsg);
                                  setFieldValue('secondaryHomeContact', value?.phoneNumber);
                                  setFieldValue('secondary_phone_country', value?.country?.cca2);
                                  setFieldValue('secondary_phone_dialcode', value?.countyCode);

                                  setFieldTouched('secondaryHomeContact', true, false);

                                  if (value?.contactData) {
                                    selectContact({ ...value?.contactData, countyDetails: value.country }, 'member_secondary_home');
                                  } else {
                                    resetContactNumber({ id: 'member_secondary_home' })
                                  }
                                  setFieldValue('isHomeContactValid', value.isValid);
                                }}
                                disable={isLoggedIn ? !keyboardEdit : false}
                                errorMsg={touched.secondaryHomeContact && errors.secondaryHomeContact ? errors.secondaryHomeContact : null}
                              />

                              <InputCountyCodePicker
                                showAsterisk
                                defaultCountry={values.secondary_phone_mobile_country}
                                label={t(`${member}.mobile_contact_number`)}
                                defaultValue={values.secondaryMobileContact}
                                contactID={"member_secondary_mobile"}
                                onChange={(value) => {
                                  if (value?.isValid) setErrors('secondaryMobileContact', '');
                                  else setErrors('secondaryMobileContact', value?.errorMsg);
                                  setFieldValue('secondaryMobileContact', value?.phoneNumber);
                                  setFieldValue('secondary_phone_mobile_country', value?.country?.cca2);
                                  setFieldValue('secondary_phone_mobile_dialcode', value?.countyCode);

                                  setFieldTouched('secondaryMobileContact', true, false);

                                  if (value?.contactData) {
                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_secondary_mobile');
                                  } else {
                                    resetContactNumber({ id: 'member_secondary_mobile' })
                                  }
                                  setFieldValue('isHomeContactValid', value.isValid);
                                }}
                                disable={isLoggedIn ? !keyboardEdit : false}
                                errorMsg={touched.secondaryMobileContact && errors.secondaryMobileContact ? errors.secondaryMobileContact : null}
                              />

                              <InputCountyCodePicker
                                showAsterisk
                                defaultCountry={values.secondary_number_work_country}
                                label={t(`${member}.work_contact_number`)}
                                defaultValue={values.secondaryWorkContact}
                                contactID={"member_secondary_work"}
                                onChange={(value) => {
                                  if (value?.isValid) setErrors('secondaryWorkContact', '');
                                  else setErrors('secondaryWorkContact', value?.errorMsg);
                                  setFieldValue('secondaryWorkContact', value?.phoneNumber);
                                  setFieldValue('secondary_number_work_country', value?.country?.cca2);
                                  setFieldValue('secondary_number_work_dialcode', value?.countyCode);

                                  setFieldTouched('secondaryWorkContact', true, false);

                                  if (value?.contactData) {
                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_secondary_work');
                                  } else {
                                    resetContactNumber({ id: 'member_secondary_work' })
                                  }
                                  setFieldValue('isHomeContactValid', value.isValid);
                                }}
                                disable={isLoggedIn ? !keyboardEdit : false}
                                errorMsg={touched.secondaryWorkContact && errors.secondaryWorkContact ? errors.secondaryWorkContact : null}
                              />

                            </View>
                          )}

                        </>
                      </Accordion>
                    </View>
                  </ScrollView>
                </KeyboardAwareScrollView>

                {keyboardEdit && (
                  <View style={{ paddingHorizontal: 0 }}>
                    <PageBagroundAppFooter
                      actions={[
                        {
                          id: 1,
                          type: 'outline',
                          icon: isLoggedIn ? '' : 'arrow-back',
                          onPress: handleCancel,
                          justDisabled: !isLoggedIn && findeMemberDetails ? true : false,
                          label: isLoggedIn ? t(`${member}.cancel`) : t(`${member}.go_back`),
                        },
                        {
                          id: 2,
                          type: 'solid',
                          onPress: handleSubmit,
                          disabled: !isValid || !tcStatus || !values.isHomeContactValid,
                          label: isLoggedIn ? t(`${member}.save`) : t(`${member}.save_continue`),
                        },
                      ]}
                    />
                  </View>
                )}

                {/* {keyboardEdit && (
                  <View style={{}}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        // marginBottom: Platform.OS === 'ios' ? 20 : 15,
                      }}>
                      <MainCustomButton
                        title={isLoggedIn ? t(`${member}.cancel`) : t(`${member}.go_back`)}
                        backgroundColor={colors.white}
                        onPress={() => {
                          if (isLoggedIn) {

                            formRef.current?.resetForm();
                            setKeyboardEdit(false);
                          } else {
                            if (!findeMemberDetails) {
                              navigation.goBack();
                            }
                          }
                        }}
                        style={[
                          styles.CustomButton1Style,
                          {
                            opacity:
                              !isLoggedIn && findeMemberDetails ? 0.5 : 1,
                          },
                        ]}
                        textStyle={{ color: colors.black }}
                        icon={!isLoggedIn ? "arrow-back" : undefined}
                        iconColor={!isLoggedIn ? colors.black : undefined}
                        disabled={!isLoggedIn && !!data?.data?.member && !keyboardEdit}
                      />

                      <MainCustomButton
                        title={isLoggedIn ? t(`${member}.save`) : t(`${member}.save_continue`)}
                        backgroundColor={colors.primary}
                        onPress={() => {
                          handleSubmit();

                          // if (!isLoggedIn) {
                          //   navigation.navigate('coMember');
                          // }

                        }}
                        style={styles.CustomButton2Style}
                        disabled={!isValid || !tcStatus || !values.isHomeContactValid}
                      />
                    </View>
                  </View>
                )} */}
              </View>
            )}
          </Formik>
        </View>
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
  CustomButton3Style: {
    marginTop: 10,
    // marginBottom: Platform.OS === 'ios' ? 20 : 5,
    paddingVertical: 16,
    borderRadius: 10,
    // borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  accordion: {
    marginBottom: 20,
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
    width: '52%',
  },
  radioButtonContainer: {
    marginTop: 8,
  },
  radioButtonContainer1: {
    marginTop: 15,
    paddingBottom: 10,
  },
  agreementContainer: {
    marginTop: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'flex-start', // important so text wraps properly
  },

  agreementText: {
    flex: 1,                  // takes remaining width next to checkbox
    color: colors.black,
    fontSize: fontSize.lg,
    flexWrap: 'wrap',         // allows line wrapping
  },

  linkText: {
    color: colors.primary,
    textDecorationLine: 'underline',
    fontSize: fontSize.lg,
  },

  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  dropdownContainer: {
    paddingBottom: 10,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: fontSize.base,
    color: colors.black_light2a,
  },
  dropdown: {
    height: 60,
    borderWidth: 1,
    borderColor: colors.black_light3,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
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
  removeTextstyle: {
    fontSize: fontSize.base,
    color: colors.primary,
    marginTop: 15,
    textDecorationLine: 'underline'
  },
  removeContainerStyle: {
    flexDirection: 'row',
    fontWeight: '500',
    justifyContent: 'space-between',
    alignItems: 'center',
  }
});

export default AddMemberDetailsScreen;
