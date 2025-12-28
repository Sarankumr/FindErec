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
  KeyboardAvoidingView,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import RadioGroup, { RadioButtonProps } from 'react-native-radio-buttons-group';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import {
  BottomSheetComponentRef,
} from '../../../components/BottomSheetComponent';
import Contacts from 'react-native-contacts';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { useCoMemberEnrollmentMutation, useDeleteCoMemberMutation, useGetcoMemberEnrollmentDetailsQuery } from '../../../api/endpoints/coMemberEnrollmentApi';
import { useGetStatesQuery } from '../../../api/endpoints/locationApi';
import { useGetCitiesMutation } from '../../../api/endpoints/locationApi';
import LoaderComponent from '../../../components/LoaderComponent';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { AppDispatch, RootState } from '../../../store/store';
import { Dimensions } from 'react-native';
import ToastComponent from '../../../components/toast/ToastComponent';
import CustomDropDown from '../../../components/CustomDropDown';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { statusBarHeight } from '../../../utils/utils';
import { onAddSameAsMemberAddress, onAddSecondarySameAsMemberAddress } from './member-utils';
import Accordion from '../../../components/Accordion';
import { TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { removeComemberContactNumber, resetContactNumber, selectContact, updateContactNumber } from '../../contact/contact-utils/contact-utils';
import { usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import { saveEnrollmentResponse, saveSubmittedFormValues, setCoMemberUserDetails, setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import InputCountyCodePicker from '../../../components/country-picker/input-county-code-picker';
import ComemberValidationSchema from '../../../validation-schema/comember/comember-validation';
import { skipToken } from '@reduxjs/toolkit/query';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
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





const { width, height } = Dimensions.get('window');

const AddCoMemberDetailsScreen = () => {
  const { t } = useTranslation();
  const comember = `screens.comember`;

  const dispatch = useDispatch<AppDispatch>();
  const route = useRoute();
  const isFocused = useIsFocused();
  const screenType = route?.params;


  const memberAndScreenType = useSelector((state: RootState) => state.auth.memberAndScreenType);
  const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);
  const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
  const authToken = useSelector((state: RootState) => state.auth.token);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';

  console.log('@@@@@@ memberAndScreenType ====>>>>>',)

  const formRef = useRef<FormikProps<any>>(null);
  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);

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
    { label: t('relation_dropdown.Father-in-Law'), value: 'Father-in-law' },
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

  const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [showSecondaryNumbers, setShowSecondaryNumbers] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const memberData = useSelector((state: RootState) => state.memberForm);

  const [selectedGender, setSelectedGender] = useState<string | undefined>('1');
  const [selectedChildrenStatus, setSelectedChildrenStatus] = useState<
    string | undefined
  >('0');
  const [cmLoginStatus, setCmLoginStatus] = useState(false);
  const [cmsetPassWordStatus, setCmsetPassWordStatus] = useState(false);
  const [useMemberAddress, setUseMemberAddress] = useState(false);
  const [useMemberSecondaryAddress, setUseMemberSecondaryAddress] = useState(false);
  const [expanded, setExpanded] = useState({
    comember: true,
    address: false,
    contacts: false,
  });
  const [date, setDate] = useState<Date | null>(null);
  const [openDate, setOpenDate] = useState(false);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };

  const {
    data: statesResponse,
    error: stateError,
    isLoading: statesLoading,
  } = useGetStatesQuery();

  const states = Array.isArray(statesResponse)
    ? statesResponse.map(state => ({
      label: state.state_name,
      value: state.state_code,
    }))
    : [];

  const [
    fetchCities,
    { data: citiesResponse, error: cityError, isLoading: citiesLoading },
  ] = useGetCitiesMutation();

  const [
    fetchSecondaryCities,
    { data: secondaryCitiesResponse, error: secCityError, isLoading: secCitiesLoading },
  ] = useGetCitiesMutation();

  const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();


  const [cities, setCities] = useState<{ label: string; value: string }[]>([]);
  const [secondaryCities, setSecondaryCities] = useState<{ label: string; value: string }[]>([]);
  const [stateValue, setStateValue] = useState<string | null>(null);
  const [cityValue, setCityValue] = useState<string | null>(null);
  const [secondaryStateValue, setSecondaryStateValue] = useState<string | null>(null);
  const [secondaryCityValue, setSecondaryCityValue] = useState<string | null>(null);
  const [isSubmitClicked, setIsSubmitClicked] = React.useState(false);


  useEffect(() => {
    if (stateValue) {
      fetchCities({ stateCode: stateValue }).unwrap();
      setCityValue(null);
    }
  }, [stateValue]);



  useEffect(() => {
    if (Array.isArray(citiesResponse) && citiesResponse.length > 0) {
      setCities(citiesResponse);
    } else {
      setCities([]);
    }
  }, [citiesResponse, secondaryCitiesResponse]);

  useEffect(() => {
    if (Array.isArray(secondaryCitiesResponse) && secondaryCitiesResponse.length > 0) {
      setSecondaryCities(secondaryCitiesResponse);
    } else {
      setSecondaryCities([]);
    }
  }, [secondaryCitiesResponse, secondaryStateValue]);

  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      navigation.goBack();
    }
  };



  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const genderButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '1',
        label: t(`${comember}.male`),
        value: 'Male',
        color: selectedGender === '1' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedGender === '1' ? colors.primary : colors.black, fontWeight: selectedGender === '1' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },
      {
        id: '2',
        label: t(`${comember}.female`),
        value: 'Female',
        color: selectedGender === '2' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedGender === '2' ? colors.primary : colors.black, fontWeight: selectedGender === '2' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },
      {
        id: '3',
        label: t(`${comember}.others`),
        value: 'Others',
        color: selectedGender === '3' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedGender === '3' ? colors.primary : colors.black, fontWeight: selectedGender === '3' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },
    ],
    [keyboardEdit, selectedGender],
  );


  const [coMemberEnrollment] = useCoMemberEnrollmentMutation();
  const [loading, setLoading] = useState(false);

  const formatEnteredPhoneNumber = (input: string) => {
    const cleaned = input.replace(/\D/g, '');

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

  const [userId, setUserId] = useState<number | null>(null);



  const handleOnSubmit = async (values: ValueProps & { [key: string]: any }) => {
    const apiBoday = {
      userId: userId,
      firstName: values?.firstName,
      lastName: values?.lastName,
      gender: genderButtons.find(btn => btn.id === values.gender)?.value || '',
      dob: moment(values?.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
      age: values?.age,
      co_member_can_pick_children: values.pickup,
      co_member_relationship: values?.rltToCoMember,
      member_relationship: values?.rltToMember,
      email: values?.email,
      enable_access_comember: cmLoginStatus ? 'on' : 0,
      password: values?.setPassword,
      primary_address_1: values?.addressLine1,
      primary_address_2: values?.addressLine2,
      primary_state: stateValue,
      primary_city: values.city,
      primary_zip_1: values?.zipcode,
      primary_zip_2: values?.zipcode2,
      same_as_primary: useMemberAddress ? 1 : 0,
      secondary_address_1: values?.secondaryAddressLine1,
      secondary_address_2: values?.secondaryAddressLine2,
      secondary_state: secondaryStateValue,
      secondary_city: values?.secondaryCity,
      secondary_zip_1: values?.secondaryZipcode,
      secondary_zip_2: values?.secondaryZipcode2,
      same_as_secondary: useMemberSecondaryAddress ? 1 : 0,
      primary_number_home: values?.homeContact,
      primary_number_mobile: values?.mobileContact,
      primary_number_work: values?.workContact,
      secondary_number_home: values?.secondaryHomeContact,
      secondary_number_mobile: values?.secondaryMobileContact,
      secondary_number_work: values?.secondaryWorkContact,

      ///county picker---
      primary_number_home_country: values?.homeContact ? values.primary_phone_country : '',
      primary_number_home_dialcode: values?.homeContact ? values.primary_phone_dialcode : '',
      primary_number_mobile_country: values?.mobileContact ? values.primary_phone_mobile_country : '',
      primary_number_mobile_dialcode: values?.mobileContact ? values.primary_phone_mobile_dialcode : '',
      primary_number_work_country: values?.workContact ? values.primary_number_work_country : '',
      primary_number_work_dialcode: values?.workContact ? values.primary_number_work_dialcode : '',
      secondary_number_home_country: values?.secondaryHomeContact ? values.secondary_phone_country : '',
      secondary_number_home_dialcode: values?.secondaryHomeContact ? values.secondary_phone_dialcode : '',
      secondary_number_mobile_country: values?.secondaryMobileContact ? values.secondary_phone_mobile_country : '',
      secondary_number_mobile_dialcode: values?.secondaryMobileContact ? values.secondary_phone_mobile_dialcode : '',
      secondary_number_work_country: values?.secondaryWorkContact ? values.secondary_number_work_country : '',
      secondary_number_work_dialcode: values?.secondaryWorkContact ? values.secondary_number_work_dialcode : '',

    };
    try {
      setLoading(true);
      const response = await coMemberEnrollment(apiBoday).unwrap();
      dispatch(saveEnrollmentResponse(values));
      if (response.status === 'success') {
        dispatch(setMemberDashboardDetails({ ...dashboardDetails, coMemberData: response.data.coMemberData, }));
        if (response?.data?.userId) {
          await StorageService.saveUserId(response.data.userId);
        }
        if (checkContactNumberList?.length > 0) {
          try {
            const addContactResponse = await addContact({
              userId: userId ?? response.data.userId,
              apibody: { mobile_contacts: JSON.stringify(checkContactNumberList) },
            }).unwrap();
          } catch (addContactError) {
            console.error('addContact API failed:', addContactError);
            showToast('Failed to add contacts', 'red');
          }
        }
        showToast(response?.message, '#14AE5C');
        setTimeout(() => {
          setLoading(false);
          if (isLoggedIn) {
            if (nextPage) {
              navigation.reset({
                index: 0,
                routes: [{ name: nextPage }],
              });
            } else {
              setKeyboardEdit(false)
            }
          } else {
            navigation.navigate(nextPage, { actionStatus: 'skip' });
          }
        }, 1000);
      } else {
        showToast(response?.message, 'red');
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      const errorMessage =
        error?.data?.errors?.join('\n') ||
        error?.data?.message ||
        'Something went wrong';
      console.log('@@@@@@ error message :', errorMessage);
      showToast(errorMessage, 'red');
      dispatch(setMemberDashboardDetails(prev => ({ ...prev, coMemberData: null, updatedAt: Date.now() })));
    }
  };

  const phoneRegex = /^\d{10}$/;

  const normalizePhoneNumber = (value: string | undefined) => {
    if (!value) return '';

    let cleanedNumber = value.replace(/\D/g, '');

    if (cleanedNumber.length > 10) {
      cleanedNumber = cleanedNumber.slice(-10);
    }

    return cleanedNumber;
  };



  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    isFocused && fetchUserId();
  }, [isFocused]);


  const [nextPage, setNextPage] = useState<'childMember' | 'accountSummary'>('childMember');
  const [coMemberDeleted, setCoMemberDeleted] = useState(false);

  const { data, isLoading, isSuccess, isError, error, refetch } =
    useGetcoMemberEnrollmentDetailsQuery(
      { authToken }, {
      // skip: !dashboardDetails ? true : false,
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    });
  const findeCoMemberDetails = useMemo(() => data?.data?.coMemberData ?? dashboardDetails?.coMemberData, [dashboardDetails, data?.data?.coMemberData]);
  const findeMemberDetails = useMemo(() => data?.data?.memberData ?? dashboardDetails?.memberInfo, [dashboardDetails, data?.data?.memberData]);

  console.log('@@@@@@ memberAndScreenType ====>>>>>', { findeMemberDetails, findeCoMemberDetails, dashboardDetails }, data?.data?.memberData, data?.data?.coMemberData)
  useEffect(() => {
    if (data?.status === 'success' && data?.data?.coMemberData) {
      dispatch(setMemberDashboardDetails(({
        ...dashboardDetails,
        coMemberData: data?.data?.coMemberData,
        memberInfo: data?.data?.memberData ?? null,
      })));
    }
  }, [data?.status, data?.data?.coMemberData, dispatch]);




  const childrenStatusButtons: RadioButtonProps[] = useMemo(
    () => [
      {
        id: '0',
        label: 'N/A',
        value: 'N/A',
        color: selectedChildrenStatus === '0' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedChildrenStatus === '0' ? colors.primary : colors.black, fontWeight: selectedChildrenStatus === '0' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },
      {
        id: '1',
        label: t(`${comember}.yes`),
        value: 'yes',
        color: selectedChildrenStatus === '1' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedChildrenStatus === '1' ? colors.primary : colors.black, fontWeight: selectedChildrenStatus === '1' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },
      {
        id: '2',
        label: t(`${comember}.no`),
        value: 'no',
        color: selectedChildrenStatus === '2' ? colors.primary : colors.black_light2a,
        labelStyle: { color: selectedChildrenStatus === '2' ? colors.primary : colors.black, fontWeight: selectedChildrenStatus === '2' ? 'bold' : 'normal' },
        disabled: !keyboardEdit
      },

    ],
    [keyboardEdit, selectedChildrenStatus, findeMemberDetails, findeCoMemberDetails],
  );

  const [deleteCoMember, { data: deleteData, isLoading: isdeleteLoading }] = useDeleteCoMemberMutation();

  const handleDelete = async () => {
    try {
      // if (!data || !findeCoMemberDetails || !findeMemberDetails) {
      //   return;
      // }

      const co_member_id = findeCoMemberDetails?.co_member_id;
      const user_id = data.data?.memberData.user_id;

      if (!co_member_id || !user_id) {
        return;
      }

      const response = await deleteCoMember({ comemberID: co_member_id, userId: user_id }).unwrap();
      if (response.status === 'success') {
        formRef.current?.setFieldValue('rltToMember', '');
        formRef.current?.setFieldValue('rltToCoMember', '');
        formRef.current?.setValues({
          ...formRef.current?.values,
          rltToMember: '',
          rltToCoMember: '',
          pickup: '0'
        });
        formRef.current?.resetForm();
        setCoMemberDeleted(true);
        refetch();
        isLoggedIn && setKeyboardEdit(false);
        setSelectedGender('1');
        setSelectedChildrenStatus('0');
        setCmLoginStatus(false);
        setCmsetPassWordStatus(false);
        setUseMemberAddress(false);
        setUseMemberSecondaryAddress(false);
        setDate(null);
        setStateValue(null);
        setCityValue(null);
        setSecondaryStateValue(null);
        setSecondaryCityValue(null);
        const successMsg = response?.message ?? "Co-member deleted successfully.";
        showToast(successMsg, '#14AE5C');
        dispatch(setMemberDashboardDetails({ ...dashboardDetails, coMemberData: null }));
        const resetContactNumberResponse = await removeComemberContactNumber();
        const addContactResponse = await addContact({
          userId: userId,
          apibody: { mobile_contacts: JSON.stringify(resetContactNumberResponse) },
        }).unwrap();

        if (addContactResponse.status === 'success') {
          showToast(successMsg, '#14AE5C');
        } else {
          showToast(addContactResponse.message ?? 'Failed to add contacts', 'red');
        }
      } else {
        showToast(response?.message ?? 'Failed to delete co-member.', 'red');
        return;
      }
    } catch (error) {
      const errorMsg = error.message ?? "Failed to delete co-member.";
      showToast(errorMsg, 'red');
      // dispatch(setMemberDashboardDetails({ ...dashboardDetails, coMemberData: null }));
    }
  };




  useEffect(() => {
    if (findeCoMemberDetails?.primary_state_code) {
      setStateValue(findeCoMemberDetails.primary_state_code);
    }
  }, [findeCoMemberDetails]);


  useEffect(() => {
    if (!findeCoMemberDetails || coMemberDeleted) return;
    const rel1 = findeCoMemberDetails?.member_relationship;
    const rel2 = findeCoMemberDetails?.co_member_relationship;

    if (rel1 !== undefined && rel1 !== '') {
      formRef.current?.setFieldValue('rltToMember', rel1);
    }
    if (rel2 !== undefined && rel2 !== '') {
      formRef.current?.setFieldValue('rltToCoMember', rel2);
    }
  }, [findeCoMemberDetails, coMemberDeleted]);


  useEffect(() => {
    if (findeCoMemberDetails?.co_member_id) {
      setCoMemberDeleted(false);
    }
  }, [findeCoMemberDetails?.co_member_id]);





  useEffect(() => {
    if (isSuccess && findeCoMemberDetails) {
      dispatch(setCoMemberUserDetails(findeCoMemberDetails));
      setSelectedChildrenStatus(findeMemberDetails?.co_member_can_pick_children ?? '0');
    }
  }, [findeCoMemberDetails]);


  useEffect(() => {
    setSelectedGender(findeCoMemberDetails?.gender
      ? findeCoMemberDetails?.gender.toLowerCase() === 'male'
        ? '1'
        : findeCoMemberDetails?.gender.toLowerCase() === 'female'
          ? '2'
          : '3'
      : '1')
  }, [findeCoMemberDetails]);


  useEffect(() => {
    if (findeCoMemberDetails?.login_access !== "0") {
      const status = findeCoMemberDetails?.login_access === '1';
      setCmLoginStatus(status);
    }
  }, [findeCoMemberDetails]);

  useEffect(() => {
    if (!cmsetPassWordStatus) {
      formRef.current?.setFieldValue('setPassword', '');
      formRef.current?.validateForm();
    } else {
      formRef.current?.validateForm();
    }
  }, [cmsetPassWordStatus]);


  useEffect(() => {
    if (Array.isArray(citiesResponse)) {
      setCities(citiesResponse);
      const primaryCity = findeCoMemberDetails?.primary_city;
      if (primaryCity) {
        const matchedCity = citiesResponse.find(city => city.value.toLowerCase() === primaryCity.toLowerCase());
        if (matchedCity) {
          formRef.current?.setFieldValue('city', matchedCity.label);
          setCityValue(matchedCity.value);
        }
      }
    }
  }, [citiesResponse, findeCoMemberDetails]);



  useEffect(() => {
    if (Array.isArray(secondaryCitiesResponse)) {
      const secondaryCity = findeCoMemberDetails?.secondary_city;
      setSecondaryCities(secondaryCitiesResponse);
      if (secondaryCity) {
        const matchedCity = secondaryCitiesResponse.find(city => city.value.toLowerCase() === secondaryCity.toLowerCase());
        if (matchedCity) {
          secondaryCity
          formRef.current?.setFieldValue('secondaryCity', matchedCity.label);
        }
      }
    }
  }, [secondaryCitiesResponse, findeCoMemberDetails]);




  useEffect(() => {
    if (stateValue) {
      fetchCities({ stateCode: stateValue });
    }
  }, [stateValue]);



  useFocusEffect(
    useCallback(() => {
      if (userId && findeCoMemberDetails) {
        refetch();
      }
    }, [userId, refetch, findeCoMemberDetails]),
  );

  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) {
        setDate(findeCoMemberDetails?.birthday);
      }
    }, [isLoggedIn, findeCoMemberDetails])
  );

  // useFocusEffect(
  //   useCallback(() => {
  //     if (!findeCoMemberDetails?.co_member_id) {
  //       formRef.current?.setFieldValue('rltToMember', '');
  //       formRef.current?.setFieldValue('rltToCoMember', '');
  //     }
  //   }, [findeCoMemberDetails])
  // );



  const openDrawerSafely = () => {

    navigation.dispatch(DrawerActions.openDrawer());
  };


  const normalizeToNumber = (value: string | undefined) => {
    if (!value) return '';
    let cleanedNumber = value.replace(/\D/g, '');
    return cleanedNumber;
  };


  useEffect(() => {
    if (typeof memberAndScreenType === 'object' && memberAndScreenType.screenTypeAction === 'edit') {
      if (isLoggedIn) {
        setKeyboardEdit(true);
      }
    }
  }, [memberAndScreenType, isLoggedIn, isFocused]);



  useEffect(() => {
    if (data?.data?.coMemberData) {
      const secondaryFields = [
        data.data.coMemberData.secondary_address_line_1,
        data.data.coMemberData.secondary_address_line_2,
        data.data.coMemberData.secondary_state_name,
        data.data.coMemberData.secondary_city,
        data.data.coMemberData.secondary_zip && data.data.coMemberData.secondary_zip !== '-'
          ? data.data.coMemberData.secondary_zip
          : '',
      ];
      const hasSecondaryAddress = secondaryFields.some(field => {
        if (field === null || field === undefined || field === '') {
          return false;
        }
        const trimmed = String(field).trim();
        return trimmed.length > 0;
      });
      setShowSecondaryAddress(hasSecondaryAddress);
    } else {
      setShowSecondaryAddress(false);
    }
  }, [findeCoMemberDetails, findeMemberDetails]);


  // useEffect(() => {
  //   if (useMemberAddress) {
  //     // setShowSecondaryAddress(true);
  //     formRef.current?.setFieldValue('showSecondaryAddress', useMemberAddress);
  //     if (useMemberAddress) {
  //       // When adding, set touched false (no errors initially)
  //       formRef.current?.setFieldTouched('secondaryAddressLine1', false);
  //       formRef.current?.setFieldTouched('secondaryAddressLine2', false);
  //       formRef.current?.setFieldTouched('secondaryState', false);
  //       formRef.current?.setFieldTouched('secondaryCity', false);
  //       formRef.current?.setFieldTouched('secondaryZipcode', false);
  //       formRef.current?.setFieldTouched('secondaryZipcode2', false);
  //       // Reset useSecondaryMemberAddress if needed
  //       formRef.current?.setFieldValue('useSecondaryMemberAddress', false);
  //       setUseMemberSecondaryAddress(false);
  //     } else {
  //       // When removing, clear and set touched false
  //       formRef.current?.setFieldValue('secondaryAddressLine1', '');
  //       formRef.current?.setFieldValue('secondaryAddressLine2', '');
  //       formRef.current?.setFieldValue('secondaryState', '');
  //       formRef.current?.setFieldValue('secondaryCity', '');
  //       formRef.current?.setFieldValue('secondaryZipcode', '');
  //       formRef.current?.setFieldValue('secondaryZipcode2', '');
  //       setSecondaryStateValue(null);
  //       setSecondaryCityValue(null);
  //       formRef.current?.setFieldTouched('secondaryAddressLine1', false);
  //       formRef.current?.setFieldTouched('secondaryAddressLine2', false);
  //       formRef.current?.setFieldTouched('secondaryState', false);
  //       formRef.current?.setFieldTouched('secondaryCity', false);
  //       formRef.current?.setFieldTouched('secondaryZipcode', false);
  //       formRef.current?.setFieldTouched('secondaryZipcode2', false);
  //     }
  //     formRef.current?.validateForm();
  //   }
  // }, [useMemberAddress]);


  useEffect(() => {

    if (!formRef.current) return; // guard for safety
    const fields = ['secondaryAddressLine1', 'secondaryAddressLine2', 'secondaryState', 'secondaryCity', 'secondaryZipcode', 'secondaryZipcode2'];
    if (useMemberSecondaryAddress) {
      onAddSecondarySameAsMemberAddress({
        formik: formRef,
        memberDetails: dashboardDetails?.memberInfo ?? data?.data?.memberData,
        stateList: states ?? [],
        onUpdateStateValues: (values) => setSecondaryStateValue(values),
      });
      // Clear touched when autofilling from member
      fields.forEach((field) => formRef.current?.setFieldTouched(field, false));
      formRef.current?.setFieldValue('useSecondaryMemberAddress', useMemberSecondaryAddress);
      formRef.current?.setFieldValue('usePrimaryForSecondary', useMemberSecondaryAddress);
      formRef.current?.validateForm();
    } else {
      // Clear all values
      fields.forEach((field) => formRef.current?.setFieldValue(field, ''));
      // Mark as touched to trigger validation
      fields.forEach((field) => formRef.current?.setFieldTouched(field, true));
      formRef.current?.setFieldValue('useSecondaryMemberAddress', useMemberSecondaryAddress);
      formRef.current?.setFieldValue('usePrimaryForSecondary', useMemberSecondaryAddress);
      formRef.current?.validateForm();
    }
    // Sync to Formik
  }, [useMemberSecondaryAddress]);

  useEffect(() => {
    if (!formRef.current) return; // safety guard
    const fields = ['addressLine1', 'addressLine2', 'state', 'city', 'zipcode', 'zipcode2'];
    if (useMemberAddress) {
      onAddSameAsMemberAddress({
        formik: formRef,
        memberDetails: dashboardDetails?.memberInfo ?? data?.data?.memberData,
        stateList: states ?? [],
        onUpdateStateValues: (values) => setStateValue(values),
      });
      // Clear touched when autofilling from member
      fields.forEach((field) => formRef.current?.setFieldTouched(field, false));
      // Sync toggle state with form fields
      formRef.current?.setFieldValue('useMemberAddress', useMemberAddress);
      formRef.current?.setFieldValue('usePrimaryForSecondary', useMemberAddress);
      // Validate entire form
      formRef.current?.validateForm();
    } else {
      formRef.current?.setFieldValue('useMemberAddress', useMemberAddress);
      formRef.current?.setFieldValue('usePrimaryForSecondary', useMemberAddress);
      formRef.current?.validateForm();
    }
  }, [useMemberAddress]);





  useEffect(() => {
    if (findeCoMemberDetails) {
      const { secondary_phone_home = null, secondary_phone_mobile = null, secondary_phone_work = null } = findeCoMemberDetails;
      const findSecondaryNumber = !!(secondary_phone_home || secondary_phone_mobile || secondary_phone_work)
      setShowSecondaryNumbers(findSecondaryNumber);
    } else {
      setShowSecondaryNumbers(false);
    }
  }, [findeCoMemberDetails]);

  // useEffect(() => {
  //   if (!showSecondaryAddress) {
  //     setUseMemberSecondaryAddress(false)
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
  //     formRef.current?.validateForm();
  //   }
  // }, [showSecondaryAddress]);

  useEffect(() => {
    if (!findeCoMemberDetails) {
      formRef.current?.setFieldValue('rltToMember', '');
      formRef.current?.setFieldValue('rltToCoMember', '');
    }
  }, [findeCoMemberDetails])


  // useEffect(() => {
  //   if (useMemberAddress) {
  //     formRef.current?.setFieldTouched('addressLine1', false);
  //     formRef.current?.setFieldTouched('addressLine2', false);
  //     formRef.current?.setFieldTouched('state', false);
  //     formRef.current?.setFieldTouched('city', false);
  //     formRef.current?.setFieldTouched('zipcode', false);
  //     formRef.current?.setFieldTouched('zipcode2', false);
  //     formRef.current?.validateForm();
  //   } 
  // }, [useMemberAddress]);




  // useEffect(() => {
  //   if (useMemberSecondaryAddress) {
  //     formRef.current?.setFieldTouched('secondaryAddressLine1', false);
  //     formRef.current?.setFieldTouched('secondaryAddressLine2', false);
  //     formRef.current?.setFieldTouched('secondaryState', false);
  //     formRef.current?.setFieldTouched('secondaryCity', false);
  //     formRef.current?.setFieldTouched('secondaryZipcode', false);
  //     formRef.current?.setFieldTouched('secondaryZipcode2', false);
  //     formRef.current?.validateForm();
  //   } else {
  //     formRef.current?.setFieldValue('secondaryAddressLine1', '');
  //     formRef.current?.setFieldTouched('secondaryAddressLine1', true,);
  //     formRef.current?.setFieldValue('secondaryAddressLine2', '');
  //     formRef.current?.setFieldTouched('secondaryAddressLine2', true);
  //     formRef.current?.setFieldValue('secondaryState', '');
  //     formRef.current?.setFieldTouched('secondaryState', true);
  //     formRef.current?.setFieldValue('secondaryCity', '');
  //     formRef.current?.setFieldTouched('secondaryCity', true);
  //     formRef.current?.setFieldValue('secondaryZipcode', '');
  //     formRef.current?.setFieldTouched('secondaryZipcode', true);
  //     formRef.current?.setFieldValue('secondaryZipcode2', '');
  //     formRef.current?.setFieldTouched('secondaryZipcode2', true);
  //     formRef.current?.validateForm();
  //   }
  // }, [useMemberSecondaryAddress]);

  useEffect(() => {
    if (data?.status === 'success' && data?.data) {
      setSecondaryStateValue(findeCoMemberDetails?.secondary_state_code ?? '');
      if (findeCoMemberDetails?.same_as_member_secondary) {
        setUseMemberSecondaryAddress(findeCoMemberDetails?.same_as_member_secondary === '1');
      }
      if (findeCoMemberDetails?.same_as_member) {
        setUseMemberAddress(findeCoMemberDetails?.same_as_member === '1');
      }
    }
  }, [data?.data]);

  // console.log('@@@@@ isSameAsMemberEditable =====>>>>', data?.data?.coMemberData, data)



  const isSameAsMemberEditable = !useMemberAddress && (isLoggedIn ? keyboardEdit : true);
  const fieldBackgroundColor = useMemberAddress ? '#D9D9D9' : !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9';

  const isSecondySameAsMemberEditable = !useMemberSecondaryAddress && (isLoggedIn ? keyboardEdit : true);
  const secondaryFieldBackgroundColor = useMemberSecondaryAddress ? '#D9D9D9' : !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9';

  const SecondaryMemberAddressCheckBoxStatus = useMemo(() => {
    const memberAddressInfo = dashboardDetails?.memberInfo ?? data?.data?.memberData;
    if ((memberAddressInfo?.secondary_address_line_1 || memberAddressInfo?.secondary_address_line_2) && memberAddressInfo?.secondary_state_code && memberAddressInfo?.secondary_city && memberAddressInfo?.secondary_zip) {
      return true;
    }
    return false;
  }, [dashboardDetails?.memberInfo, data?.data?.memberData, dispatch]);



  useEffect(() => {
    if (SecondaryMemberAddressCheckBoxStatus && showSecondaryAddress) {
      setShowSecondaryAddress(true)
      // formRef.current?.setFieldTouched('showSecondaryAddress', true);
      // formRef.current?.validateForm();
    }
  }, [showSecondaryAddress, SecondaryMemberAddressCheckBoxStatus]);



  const insets = useSafeAreaInsets();
  const validationSchema = useMemo(() => ComemberValidationSchema(isLoggedIn, cmLoginStatus, findeCoMemberDetails), [isLoggedIn, findeCoMemberDetails, cmLoginStatus]);

  // console.log('@@@@@@@@@@@@@@@ SecondaryMemberAddressCheckBoxStatus =====>>>>>>>', formRef.current?.errors, formRef.current?.touched, formRef.current?.values,)
  // console.log('@@@@@onAddSameAsMemberAddress  screren ====>>>>>', dashboardDetails);
  return (
    <View style={{ flex: 1 }}>
      <PageBackgroundProvider
        showHeader
        isPreRegister={!isLoggedIn}
        hideBackIcone={{
          isVisible: true,
          onPress: () => {
            if (isLoggedIn) {
              navigation.navigate('Home');
            } else {
              navigation.goBack();
            }
          }
        }}
        title={!isLoggedIn ? t(`${comember}.member_enrollment`) : t(`${comember}.co_member`)}
        subtitle={{
          isVisible: !isLoggedIn,
          text: t("last_page_update", { currentStep: 2, lastStep: 9 }),
          textStyle: {
            color: colors.primary,
            fontWeight: '600',
            fontSize: fontSize.base
          },
        }}
        onDelete={() => { handleDelete(); }}
        onEditAction={() => { setKeyboardEdit(true); }}
        isEditIcone={isLoggedIn && !keyboardEdit}
        showDelete={!!findeCoMemberDetails}
        isLoading={loading || isdeleteLoading || addContactLoading}
      >
        <View style={styles.container}>
          <Formik
            innerRef={formRef}
            initialValues={{
              firstName: findeCoMemberDetails?.first_name || '',
              lastName: findeCoMemberDetails?.last_name || '',
              gender: findeCoMemberDetails?.gender
                ? findeCoMemberDetails.gender.toLowerCase() === 'male'
                  ? '1'
                  : findeCoMemberDetails.gender.toLowerCase() === 'female'
                    ? '2'
                    : '3'
                : '1',
              dateOfBirth: findeCoMemberDetails?.birthday
                ? moment(findeCoMemberDetails?.birthday).format(
                  'MM-DD-YYYY',
                )
                : '',
              age: findeCoMemberDetails?.age || '',
              pickup: findeMemberDetails?.co_member_can_pick_children || '0',
              rltToMember: coMemberDeleted ? '' : findeMemberDetails?.member_rel_co || '',
              rltToCoMember: coMemberDeleted ? '' : findeMemberDetails?.co_member_rel || '',

              email: findeCoMemberDetails?.email || '',
              setPassword: '',
              addressLine1:
                findeCoMemberDetails?.primary_address_line_1 || '',
              addressLine2:
                findeCoMemberDetails?.primary_address_line_2 || '',
              state: findeCoMemberDetails?.primary_state_name || '',
              city: findeCoMemberDetails?.primary_city || '',
              zipcode: findeCoMemberDetails?.primary_zip?.split('-')[0] || '',
              zipcode2: findeCoMemberDetails?.primary_zip?.split('-')[1] || '',
              secondaryAddressLine1:
                findeCoMemberDetails?.secondary_address_line_1 || '',
              secondaryAddressLine2:
                findeCoMemberDetails?.secondary_address_line_2 || '',
              secondaryState: findeCoMemberDetails?.secondary_state_name || '',
              secondaryCity: findeCoMemberDetails?.secondary_city || '',
              secondaryZipcode: findeCoMemberDetails?.secondary_zip?.split('-')[0] || '',
              secondaryZipcode2: findeCoMemberDetails?.secondary_zip?.split('-')[1] || '',
              homeContact: findeCoMemberDetails?.primary_phone_home || '',
              mobileContact:
                findeCoMemberDetails?.primary_phone_mobile || '',
              workContact: findeCoMemberDetails?.primary_phone_work || '',
              secondaryHomeContact:
                findeCoMemberDetails?.secondary_phone_home || '',
              secondaryMobileContact:
                findeCoMemberDetails?.secondary_phone_mobile || '',
              secondaryWorkContact:
                findeCoMemberDetails?.secondary_phone_work || '',
              usePrimaryForSecondary: false,

              /// county ---
              primary_phone_country: findeCoMemberDetails?.phone_home_country || 'US',
              primary_phone_dialcode: findeCoMemberDetails?.phone_home_dial_code || '1',
              primary_phone_mobile_country: findeCoMemberDetails?.phone_mobile_country || 'US',
              primary_phone_mobile_dialcode: findeCoMemberDetails?.phone_mobile_dial_code || '1',
              primary_number_work_country: findeCoMemberDetails?.phone_work_country || 'US',
              primary_number_work_dialcode: findeCoMemberDetails?.phone_work_dial_code || '1',
              secondary_phone_country: findeCoMemberDetails?.secondary_home_country || 'US',
              secondary_phone_dialcode: findeCoMemberDetails?.secondary_home_dial_code || '1',
              secondary_phone_mobile_country: findeCoMemberDetails?.secondary_mobile_country || 'US',
              secondary_phone_mobile_dialcode: findeCoMemberDetails?.secondary_mobile_dial_code || '1',
              secondary_number_work_country: findeCoMemberDetails?.secondary_work_country || 'US',
              secondary_number_work_dialcode: findeCoMemberDetails?.secondary_work_dial_code || '1',
              isHomeContactValid: findeCoMemberDetails ? true : false
            }}
            validateOnChange={true}
            validateOnBlur={false}
            context={{ cmsetPassWordStatus }}
            validationSchema={validationSchema}
            onSubmit={values => {
              // console.log(values);
              handleOnSubmit(values);
            }}
            validateOnMount={false}
            useMemberAddress={false}
            useSecondaryMemberAddress={false}
            enableReinitialize={true}
          >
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
              setValues,
              setFieldTouched
            }) => (
              <View style={{ flex: 1 }}>
                <DatePicker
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
                  modal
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
                    keyboardDismissMode="on-drag"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, }}>

                    <Accordion
                      title={t(`${comember}.comember_accordion1`)}
                      icon="account-group-outline"
                      isExpanded={expanded.comember}
                      onToggle={() =>
                        setExpanded(prev => ({ ...prev, comember: !prev.comember }))
                      }>
                      <View style={styles.horizontalLine} />
                      <View>
                        <CustomText
                          text={t(`${comember}.co_member_para`)}
                          fontWeight={'regular'}
                          style={{ marginVertical: 10 }}
                          color={colors.black}
                          fontSize={fontSize.md}
                        />

                        <FloatingLabelInput
                          label={t(`${comember}.first_name`)}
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
                          label={t(`${comember}.last_name`)}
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
                        <View style={styles.radioButtonContainer}>
                          <CustomText
                            text={t(`${comember}.gender`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                            showAsterisk
                          />
                          <RadioGroup
                            layout="row"
                            radioButtons={genderButtons}
                            containerStyle={{ marginTop: 10 }}
                            onPress={id => {
                              setFieldValue('gender', id);
                              setSelectedGender(id);
                            }}
                            selectedId={values.gender}
                          />
                        </View>
                        <FloatingLabelInput
                          label={t(`${comember}.date_of_birth`)}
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
                            handleBlur('dateOfBirth')(e);
                          }}
                          value={values.dateOfBirth ?? ''}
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
                            !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                          }
                        />
                        <FloatingLabelInput
                          label={t(`${comember}.age`)}
                          onChangeText={() => null}
                          value={values.age}
                          editable={false}
                          backgroundColor={colors.black_light3}
                        />

                        <View style={styles.radioButtonContainer}>
                          <CustomText
                            text={t(`${comember}.authorized_pick_up`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                            style={{ marginBottom: 20 }}
                            showAsterisk
                          />
                          <RadioGroup
                            layout="row"
                            radioButtons={childrenStatusButtons}
                            onPress={id => {
                              setSelectedChildrenStatus(id);
                              setFieldValue('pickup', id);
                            }}
                            selectedId={values.pickup}
                            disabled={!keyboardEdit}
                          />
                        </View>
                        <View style={[styles.dropdownContainer, { height: 110 }]}>
                          <CustomText
                            text={t(`${comember}.comember_relationship`)}
                            fontSize={fontSize.lg}
                            color={colors.black}
                            showAsterisk
                            style={{ marginVertical: 10 }}
                          />
                          <CustomDropDown
                            data={Relationships}
                            value={values.rltToCoMember}
                            selectedItem={item => {
                              // setOnSelectedValue(item.label);                             
                              setFieldValue('rltToCoMember', item.value);
                            }}
                            placeholder={t(`${comember}.eg_brother_sister`)}
                            disabled={isLoggedIn ? !keyboardEdit : false}
                          />

                          {touched.rltToCoMember && errors.rltToCoMember && (
                            <Text style={{ color: 'red', marginTop: 5 }}>
                              {errors.rltToCoMember}
                            </Text>
                          )}
                        </View>
                        <View style={[styles.dropdownContainer, { height: 110 }]}>
                          <CustomText
                            text={t(`${comember}.member_relationship`)}
                            fontSize={fontSize.lg}
                            showAsterisk
                            style={{ marginVertical: 10 }}
                          />
                          <CustomDropDown
                            data={Relationships}
                            value={values.rltToMember}
                            selectedItem={item => {
                              setFieldValue('rltToMember', item.value);
                            }}
                            placeholder={t(`${comember}.eg_brother_sister`)}
                            disabled={isLoggedIn ? !keyboardEdit : false}
                          />
                          {touched.rltToMember && errors.rltToMember && (
                            <Text style={{ color: 'red', marginTop: 5 }}>
                              {errors.rltToMember}
                            </Text>
                          )}
                        </View>
                        <FloatingLabelInput
                          label={t(`${comember}.email/username`)}
                          onChangeText={text => {
                            setFieldValue('email', text);
                            setTouched({ ...touched, email: true });
                          }}
                          onBlur={e => {
                            handleBlur('email')(e);
                          }}
                          value={values.email}
                          showAsterisk
                          error={
                            touched.email && errors.email
                              ? errors.email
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
                        {/* {keyboardEdit && ( */}
                        <View style={styles.agreementContainer}>
                          <TouchableOpacity
                            onPress={() => {
                              setCmsetPassWordStatus(!cmsetPassWordStatus);
                              setCmLoginStatus(!cmLoginStatus);
                              validateForm();
                            }
                            }
                            style={styles.checkbox}>
                            <MaterialIcons
                              name={
                                cmLoginStatus
                                  ? 'check-box'
                                  : 'check-box-outline-blank'
                              }
                              size={24}
                              color={
                                cmLoginStatus
                                  ? colors.primary
                                  : colors.black_light2
                              }
                            />
                          </TouchableOpacity>
                          <View
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              right: 5,
                            }}>
                            <CustomText
                              text={t(`${comember}.create_login`)}
                              color={colors.black}
                              fontSize={fontSize.lg}
                            />
                          </View>
                        </View>
                        {/* )} */}
                        {cmLoginStatus ? !findeCoMemberDetails ? (
                          <View>
                            <FloatingLabelInput
                              label={t(`${comember}.set_password`)}
                              onChangeText={text => {
                                setFieldValue('setPassword', text);
                                // setTouched({ ...touched, setPassword: true });
                                // validateForm();
                              }}
                              onBlur={e => {
                                handleBlur('setPassword')(e);
                              }}
                              value={values.setPassword}
                              showAsterisk
                              error={
                                touched.setPassword && errors.setPassword
                                  ? errors.setPassword
                                  : undefined
                              }
                              isPassword
                              editable={isLoggedIn ? keyboardEdit : true}
                              backgroundColor={
                                !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                              }
                            />
                          </View>
                        ) : findeCoMemberDetails?.login_access === '0' ?
                          <View>
                            <FloatingLabelInput
                              label={t(`${comember}.set_password`)}
                              onChangeText={text => {
                                setFieldValue('setPassword', text);
                                // validateForm();
                              }}
                              onBlur={e => {
                                handleBlur('setPassword')(e);
                              }}
                              value={values.setPassword}
                              showAsterisk
                              error={
                                touched.setPassword && errors.setPassword
                                  ? errors.setPassword
                                  : undefined
                              }
                              isPassword
                              editable={isLoggedIn ? keyboardEdit : true}
                              backgroundColor={
                                !isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'
                              }
                            />
                          </View> :
                          <View>
                            <CustomText text={t(`${comember}.set_password`)} fontSize={fontSize.lg} color={colors.black} style={{ marginTop: 16, marginBottom: 10 }} />
                            <Text style={{ color: '#E38E08', fontSize: fontSize.base }}>
                              {t(`${comember}.password_update`)}
                            </Text>
                          </View> : null}
                        <CustomText
                          text={t(`${comember}.required_fields`)}
                          color={colors.primary}
                          style={{ marginVertical: 20 }}
                        />
                      </View>
                    </Accordion>

                    <Accordion
                      title={t(`${comember}.address_information`)}
                      icon="map-marker-outline"
                      isExpanded={expanded.address}
                      onToggle={() =>
                        setExpanded(prev => ({ ...prev, address: !prev.address }))
                      }>
                      <View style={styles.horizontalLine} />
                      <View>
                        <CustomText
                          text={t(`${comember}.primary_address`)}
                          color={colors.primary}
                          fontSize={fontSize.lg}
                          style={{ marginTop: 16 }}
                        />

                        {/* same as member primary address using checkbox */}

                        {(!isLoggedIn || keyboardEdit) && (
                          <View style={styles.agreementContainer}>
                            <TouchableOpacity
                              onPress={() => {
                                const newStatus = !useMemberAddress;
                                setUseMemberAddress(newStatus);
                                setFieldValue('useMemberAddress', newStatus);  // New: Sync to form
                                setFieldValue('usePrimaryForSecondary', newStatus);  // Existing
                                if (newStatus) {
                                  onAddSameAsMemberAddress({
                                    formik: formRef,
                                    memberDetails: dashboardDetails?.memberInfo ?? data?.data?.memberData,
                                    stateList: states ?? [],
                                    onUpdateStateValues: (values) => { setStateValue(values) }
                                  });
                                  // Clear touched when filling from member
                                  formRef.current?.setFieldTouched('addressLine1', false);
                                  formRef.current?.setFieldTouched('addressLine2', false);
                                  formRef.current?.setFieldTouched('state', false);
                                  formRef.current?.setFieldTouched('city', false);
                                  formRef.current?.setFieldTouched('zipcode', false);
                                  formRef.current?.setFieldTouched('zipcode2', false);
                                  const fields = ['addressLine1', 'state', 'city', 'zipcode', 'zipcode2'];
                                  // formRef?.current?.validateField(fields);
                                  fields.forEach((field) => formRef.current?.validateField(field));
                                } else {
                                  setFieldValue('addressLine1', '');
                                  setFieldValue('addressLine2', '');
                                  setFieldValue('state', '');
                                  setFieldValue('city', '');
                                  setFieldValue('zipcode', '');
                                  setFieldValue('zipcode2', '');
                                  // Mark as touched when clearing to show errors on user edit
                                  formRef.current?.setFieldTouched('addressLine1', true);
                                  formRef.current?.setFieldTouched('addressLine2', true);
                                  formRef.current?.setFieldTouched('state', true);
                                  formRef.current?.setFieldTouched('city', true);
                                  formRef.current?.setFieldTouched('zipcode', true);
                                  formRef.current?.setFieldTouched('zipcode2', true);
                                }
                                formRef?.current?.validateForm();
                              }}
                              style={styles.checkbox}>

                              <MaterialIcons
                                name={
                                  useMemberAddress
                                    ? 'check-box'
                                    : 'check-box-outline-blank'
                                }
                                size={24}
                                color={
                                  useMemberAddress
                                    ? colors.primary
                                    : colors.black_light2
                                }
                              />
                            </TouchableOpacity>
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                              }}>
                              <CustomText
                                text={t(`${comember}.same_as_member`)}
                                color={colors.black_light2}
                                fontSize={fontSize.lg}
                              />
                            </View>
                          </View>
                        )}

                        <FloatingLabelInput
                          label={t(`${comember}.address_line1`)}
                          onChangeText={text => {
                            setFieldValue('addressLine1', text);
                            setTouched({ ...touched, addressLine1: true });
                          }}
                          onBlur={e => {
                            handleBlur('addressLine1')(e);
                          }}
                          value={values.addressLine1}
                          showAsterisk
                          error={
                            touched.addressLine1 && errors.addressLine1
                              ? errors.addressLine1
                              : undefined
                          }
                          editable={isSameAsMemberEditable}
                          backgroundColor={fieldBackgroundColor}
                        />

                        <FloatingLabelInput
                          label={t(`${comember}.address_line2`)}
                          onChangeText={text => {
                            setFieldValue('addressLine2', text);
                            setTouched({ ...touched, addressLine2: true });
                          }}
                          onBlur={e => {
                            handleBlur('addressLine2')(e);
                          }}
                          value={values.addressLine2}
                          error={
                            touched.addressLine2 && errors.addressLine2
                              ? errors.addressLine2
                              : undefined
                          }
                          editable={isSameAsMemberEditable}
                          backgroundColor={fieldBackgroundColor}
                        />
                        <View style={[styles.dropdownContainer, { height: 'auto' }]}>
                          <CustomText
                            text={t(`${comember}.state`)}
                            fontSize={fontSize.lg}
                            showAsterisk
                            style={{ marginVertical: 10 }}
                          />
                          <CustomDropDown
                            data={states || []}
                            value={values.state}
                            selectedItem={item => {
                              setStateValue(item.value);
                              setFieldValue('state', item.label);
                              setFieldValue('city', '');
                              setCityValue('');
                            }}
                            placeholder={t(`${comember}.placeholder_state_name`)}
                            disabled={!isSameAsMemberEditable}

                          />
                          {touched.state && errors.state && (
                            <Text style={{ color: 'red', marginTop: 5 }}>
                              {errors.state}
                            </Text>
                          )}
                        </View>
                        <View style={[styles.dropdownContainer, { height: 'auto' }]}>
                          <CustomText
                            text={t(`${comember}.city`)}
                            fontSize={fontSize.lg}
                            showAsterisk
                            style={{ marginVertical: 10 }}
                          />
                          <CustomDropDown
                            data={cities || []}
                            value={values.city}
                            selectedItem={item => {
                              if (keyboardEdit) {
                                setFieldValue('city', item.label);
                                setCityValue(item.value);
                              }
                            }}
                            placeholder={t(`${comember}.placeholder_city_name`)}
                            disabled={!isSameAsMemberEditable}
                          />
                          {touched.city && errors.city && (
                            <Text style={{ color: 'red', marginTop: 5 }}>
                              {errors.city}
                            </Text>
                          )}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <View style={{ flex: 1 }}>
                            <FloatingLabelInput
                              label={t(`${comember}.zip_code`)}
                              onChangeText={text => {
                                setFieldValue('zipcode', normalizeToNumber(text));
                                setTouched({ ...touched, zipcode: true });
                              }}
                              onBlur={e => {
                                handleBlur('zipcode')(e);
                              }}
                              value={values.zipcode}
                              keyboardType="number-pad"
                              showAsterisk
                              maxLength={5}
                              editable={isSameAsMemberEditable}
                              backgroundColor={fieldBackgroundColor}
                            />
                          </View>
                          <View style={{ marginHorizontal: 8, width: 10 }}>
                            <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>-</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <FloatingLabelInput
                              label={t(`${comember}.zip_code`)}
                              onChangeText={text => {
                                setFieldValue('zipcode2', normalizeToNumber(text));
                                setTouched({ ...touched, zipcode2: true });
                              }}
                              onBlur={e => {
                                handleBlur('zipcode2')(e);
                              }}
                              value={values.zipcode2}
                              keyboardType="number-pad"
                              maxLength={4}
                              editable={isSameAsMemberEditable}
                              backgroundColor={fieldBackgroundColor}
                            />
                          </View>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <View style={{ width: '40%' }}>
                            {touched.zipcode && errors.zipcode && (
                              <Text style={{ color: 'red', }}>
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

                        {showSecondaryAddress && (
                          <View>
                            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                              <CustomText
                                text={t(`${comember}.secondary_address`)}
                                color={colors.primary}
                                fontSize={fontSize.lg}
                                style={{ marginTop: 10 }}
                              />
                            </View>

                            {(!isLoggedIn || keyboardEdit) && (
                              <View>
                                {/* same as member secondary address using checkbox */}
                                {SecondaryMemberAddressCheckBoxStatus && (
                                  <View style={styles.agreementContainer}>
                                    <TouchableOpacity
                                      onPress={() => {
                                        const newStatus = !useMemberSecondaryAddress;
                                        setUseMemberSecondaryAddress(newStatus);
                                        setFieldValue('useSecondaryMemberAddress', newStatus);  // New: Sync to form
                                        setFieldValue('usePrimaryForSecondary', newStatus);  // Existing (if needed)
                                        if (newStatus) {
                                          onAddSecondarySameAsMemberAddress({
                                            formik: formRef,
                                            memberDetails: dashboardDetails?.memberInfo ?? data?.data?.memberData,
                                            stateList: states ?? [],
                                            onUpdateStateValues: (values) => {
                                              setSecondaryStateValue(values);
                                            }
                                          });
                                          // Clear touched when filling from member
                                          formRef.current?.setFieldTouched('secondaryAddressLine1', false);
                                          formRef.current?.setFieldTouched('secondaryAddressLine2', false);
                                          formRef.current?.setFieldTouched('secondaryState', false);
                                          formRef.current?.setFieldTouched('secondaryCity', false);
                                          formRef.current?.setFieldTouched('secondaryZipcode', false);
                                          formRef.current?.setFieldTouched('secondaryZipcode2', false);
                                        } else {
                                          setFieldValue('secondaryAddressLine1', '');
                                          setFieldValue('secondaryAddressLine2', '');
                                          setFieldValue('secondaryState', '');
                                          setFieldValue('secondaryCity', '');
                                          setFieldValue('secondaryZipcode', '');
                                          setFieldValue('secondaryZipcode2', '');
                                          // Mark as touched when clearing to show errors on user edit
                                          formRef.current?.setFieldTouched('secondaryAddressLine1', true);
                                          formRef.current?.setFieldTouched('secondaryAddressLine2', true);
                                          formRef.current?.setFieldTouched('secondaryState', true);
                                          formRef.current?.setFieldTouched('secondaryCity', true);
                                          formRef.current?.setFieldTouched('secondaryZipcode', true);
                                          formRef.current?.setFieldTouched('secondaryZipcode2', true);
                                        }
                                        formRef?.current?.validateForm();
                                      }}
                                      style={styles.checkbox}>

                                      <MaterialIcons
                                        name={
                                          useMemberSecondaryAddress
                                            ? 'check-box'
                                            : 'check-box-outline-blank'
                                        }
                                        size={24}
                                        color={
                                          useMemberSecondaryAddress
                                            ? colors.primary
                                            : colors.black_light2
                                        }
                                      />
                                    </TouchableOpacity>
                                    <View
                                      style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                      }}>
                                      <CustomText
                                        text={t(`${comember}.same_as_member_secondary_address`)}
                                        color={colors.black_light2}
                                        fontSize={fontSize.lg}
                                      />
                                    </View>
                                  </View>
                                )}
                              </View>
                            )}


                            <FloatingLabelInput
                              label={t(`${comember}.address_line1`)}
                              onChangeText={text => {
                                setFieldValue('secondaryAddressLine1', text);
                                setTouched({ ...touched, secondaryAddressLine1: true });
                              }}
                              onBlur={e => {
                                handleBlur('secondaryAddressLine1')(e);
                                setFieldTouched('secondaryAddressLine1', false);
                              }}
                              onFocus={e => setFieldTouched('secondaryAddressLine1', true)}
                              value={values.secondaryAddressLine1}
                              showAsterisk
                              error={
                                touched.secondaryAddressLine1 && errors.secondaryAddressLine1
                                  ? errors.secondaryAddressLine1
                                  : undefined
                              }
                              editable={isSecondySameAsMemberEditable}
                              backgroundColor={secondaryFieldBackgroundColor}
                            />
                            <FloatingLabelInput
                              label={t(`${comember}.address_line2`)}
                              onChangeText={text => {
                                setFieldValue('secondaryAddressLine2', text);
                                setTouched({ ...touched, secondaryAddressLine2: true });
                              }}
                              onBlur={e => {
                                handleBlur('secondaryAddressLine2')(e);
                              }}
                              onFocus={e => setFieldTouched('secondaryAddressLine2', true)}
                              value={values.secondaryAddressLine2}
                              error={
                                touched.secondaryAddressLine2 && errors.secondaryAddressLine2
                                  ? errors.secondaryAddressLine2
                                  : undefined
                              }
                              editable={isSecondySameAsMemberEditable}
                              backgroundColor={secondaryFieldBackgroundColor}
                            />
                            <View style={[styles.dropdownContainer, { height: 'auto' }]}>
                              <CustomText
                                text={t(`${comember}.state`)}
                                fontSize={fontSize.lg}
                                showAsterisk
                                style={{ marginVertical: 10 }}
                              />
                              <CustomDropDown
                                data={states || []}
                                value={values.secondaryState}
                                selectedItem={item => {
                                  setSecondaryStateValue(item.value);
                                  setFieldValue('secondaryState', item.label);
                                  setFieldValue('secondaryCity', '');
                                  setSecondaryCityValue('');
                                  fetchSecondaryCities({ stateCode: item.value })
                                    .unwrap()
                                    .then(response => {
                                    })
                                    .catch(err => console.error('Cities API Error:', err));
                                }}
                                placeholder={t(`${comember}.placeholder_state_name`)}
                                disabled={!isSecondySameAsMemberEditable}
                              />
                              {touched.secondaryState && errors.secondaryState && (
                                <Text style={{ color: 'red', marginTop: 5 }}>
                                  {errors.secondaryState}
                                </Text>
                              )}
                            </View>
                            <View style={[styles.dropdownContainer, { minHeight: 110 }]}>
                              <CustomText
                                text={t(`${comember}.city`)}
                                fontSize={fontSize.lg}
                                showAsterisk
                                style={{ marginVertical: 10 }}
                              />
                              <CustomDropDown
                                data={secondaryCities || []}
                                value={values.secondaryCity}
                                selectedItem={item => {
                                  setSecondaryCityValue(item.value);
                                  setFieldValue('secondaryCity', item.label);
                                }}
                                placeholder={t(`${comember}.placeholder_city_name`)}
                                disabled={!isSecondySameAsMemberEditable}
                              />
                              {touched.secondaryCity && errors.secondaryCity && (
                                <Text style={{ color: 'red', marginTop: 5 }}>
                                  {errors.secondaryCity}
                                </Text>
                              )}
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <View style={{ flex: 1 }}>
                                <FloatingLabelInput
                                  label={t(`${comember}.zip_code`)}
                                  onChangeText={text => {
                                    setFieldValue('secondaryZipcode', normalizeToNumber(text));
                                    setTouched({ ...touched, secondaryZipcode: true });
                                  }}
                                  onBlur={e => {
                                    handleBlur('secondaryZipcode')(e);
                                  }}
                                  value={values.secondaryZipcode}
                                  keyboardType="number-pad"
                                  showAsterisk
                                  maxLength={5}
                                  editable={isSecondySameAsMemberEditable}
                                  backgroundColor={secondaryFieldBackgroundColor}
                                />
                              </View>
                              <View style={{ marginHorizontal: 8, width: 10 }}>
                                <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>-</Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <FloatingLabelInput
                                  label={t(`${comember}.zip_code`)}
                                  onChangeText={text => {
                                    setFieldValue('secondaryZipcode2', normalizeToNumber(text));
                                    setTouched({ ...touched, secondaryZipcode2: true });
                                  }}
                                  onBlur={e => {
                                    handleBlur('secondaryZipcode2')(e);
                                  }}
                                  value={values.secondaryZipcode2}
                                  keyboardType="number-pad"
                                  maxLength={4}
                                  editable={isSecondySameAsMemberEditable}
                                  backgroundColor={secondaryFieldBackgroundColor}
                                />
                              </View>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                              <View style={{ width: '40%' }}>
                                {touched.secondaryZipcode && errors.secondaryZipcode && (
                                  <Text style={{ color: 'red', }}>
                                    {errors.secondaryZipcode}
                                  </Text>
                                )}
                              </View>
                              <View style={{ width: '40%' }}>
                                {touched.secondaryZipcode2 && errors.secondaryZipcode2 && (
                                  <Text style={{ color: 'red', marginTop: 5 }}>
                                    {errors.secondaryZipcode2}
                                  </Text>
                                )}
                              </View>
                            </View>

                          </View>
                        )}
                        {(!isLoggedIn || keyboardEdit) && (
                          <TouchableOpacity
                            onPress={() => {
                              const newShowSecondaryAddress = !showSecondaryAddress;  // Use state, not values (consistent)
                              setShowSecondaryAddress(newShowSecondaryAddress);
                              setFieldValue('showSecondaryAddress', newShowSecondaryAddress);
                              // setFieldValue('useSecondaryMemberAddress', showSecondaryAddress);
                              if (newShowSecondaryAddress) {
                                // When adding, set touched false (no errors initially)
                                formRef.current?.setFieldTouched('secondaryAddressLine1', false);
                                formRef.current?.setFieldTouched('secondaryAddressLine2', false);
                                formRef.current?.setFieldTouched('secondaryState', false);
                                formRef.current?.setFieldTouched('secondaryCity', false);
                                formRef.current?.setFieldTouched('secondaryZipcode', false);
                                formRef.current?.setFieldTouched('secondaryZipcode2', false);
                                // Reset useSecondaryMemberAddress if needed
                                setFieldValue('useSecondaryMemberAddress', false);
                                setUseMemberSecondaryAddress(false);
                              } else {
                                // When removing, clear and set touched false
                                setFieldValue('secondaryAddressLine1', '');
                                setFieldValue('secondaryAddressLine2', '');
                                setFieldValue('secondaryState', '');
                                setFieldValue('secondaryCity', '');
                                setFieldValue('secondaryZipcode', '');
                                setFieldValue('secondaryZipcode2', '');
                                setSecondaryStateValue(null);
                                setSecondaryCityValue(null);
                                formRef.current?.setFieldTouched('secondaryAddressLine1', false);
                                formRef.current?.setFieldTouched('secondaryAddressLine2', false);
                                formRef.current?.setFieldTouched('secondaryState', false);
                                formRef.current?.setFieldTouched('secondaryCity', false);
                                formRef.current?.setFieldTouched('secondaryZipcode', false);
                                formRef.current?.setFieldTouched('secondaryZipcode2', false);
                                // setFieldValue('useSecondaryMemberAddress', true);
                              }
                              validateForm();
                            }}>
                            <CustomText
                              text={
                                showSecondaryAddress
                                  ? t(`${comember}.removeSecondaryAddress`)
                                  : t(`${comember}.addSecondaryAddress`)
                              }
                              color={colors.primary}
                              fontSize={fontSize.lg}
                              fontWeight={'bold'}
                              style={{ marginTop: 18, textDecorationLine: 'underline' }}
                            />
                          </TouchableOpacity>
                        )}
                        <CustomText
                          text={t(`${comember}.required_fields`)}
                          color={colors.primary}
                          style={{ marginVertical: 20 }}
                        />
                      </View>
                    </Accordion>

                    <Accordion
                      title={t(`${comember}.contact_details`)}
                      icon="account-box-outline"
                      isExpanded={expanded.contacts}
                      onToggle={() =>
                        setExpanded(prev => ({ ...prev, contacts: !prev.contacts }))
                      }>
                      <View style={styles.horizontalLine} />
                      <View>
                        <CustomText
                          text={t(`${comember}.primary_numbers`)}
                          color={colors.primary}
                          fontSize={fontSize.lg}
                          fontWeight={'bold'}
                          style={{ marginTop: 16, marginBottom: 10 }}
                        />


                        {/* ---------- */}

                        <InputCountyCodePicker
                          showAsterisk
                          defaultCountry={values.primary_phone_country}
                          label={t(`${comember}.home_contact_number`)}
                          defaultValue={values.homeContact}
                          contactID="comember_primary_home"
                          onChange={(value) => {
                            if (value?.isValid) setErrors('homeContact', '');
                            else setErrors('homeContact', value?.errorMsg);
                            setFieldValue('homeContact', value?.phoneNumber);
                            setFieldValue('primary_phone_country', value?.country?.cca2);
                            setFieldValue('primary_phone_dialcode', value?.countyCode);

                            setFieldTouched('homeContact', true, false);

                            if (value?.contactData) {
                              selectContact({ ...value?.contactData, countyDetails: value.country }, 'comember_primary_home');
                            } else {
                              resetContactNumber({ id: 'comember_primary_home' })
                            }
                            setFieldValue('isHomeContactValid', value?.isValid);
                          }}
                          disable={isLoggedIn ? !keyboardEdit : false}
                          errorMsg={touched.homeContact && errors.homeContact ? errors.homeContact : null}
                        />

                        <InputCountyCodePicker
                          showAsterisk
                          defaultCountry={values.primary_phone_mobile_country}
                          label={t(`${comember}.mobile_contact_number`)}
                          defaultValue={values.mobileContact}
                          contactID="comember_primary_mobile"
                          onChange={(value) => {
                            if (value?.isValid) setErrors('mobileContact', '');
                            else setErrors('mobileContact', value?.errorMsg);
                            setFieldValue('primary_phone_mobile_country', value?.country?.cca2);
                            setFieldValue('primary_phone_mobile_dialcode', value?.countyCode);
                            setFieldValue('mobileContact', value.phoneNumber);
                            if (value?.contactData) {
                              selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_primary_mobile');
                            } else {
                              resetContactNumber({ id: 'comember_primary_mobile' })
                            }
                            setFieldValue('isHomeContactValid', value.isValid);
                          }}
                          disable={isLoggedIn ? !keyboardEdit : false}
                          errorMsg={touched.mobileContact && errors.mobileContact ? errors.mobileContact : null}
                        />

                        <InputCountyCodePicker
                          showAsterisk
                          defaultCountry={values.primary_number_work_country}
                          label={t(`${comember}.work_contact_number`)}
                          defaultValue={values.workContact}
                          contactID="comember_primary_work"
                          onChange={(value) => {
                            if (value?.isValid) setErrors('mobileContact', '');
                            else setErrors('mobileContact', value?.errorMsg);
                            // console.log('Work contact changed:', value);
                            setFieldValue('primary_number_work_country', value?.country?.cca2);
                            setFieldValue('primary_number_work_dialcode', value?.countyCode);
                            setFieldValue('workContact', value.phoneNumber);
                            if (value?.contactData) {
                              selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_primary_work');
                            } else {
                              resetContactNumber({ id: 'comember_primary_work' })
                            }
                            setFieldValue('isHomeContactValid', value.isValid);
                          }}
                          disable={isLoggedIn ? !keyboardEdit : false}
                          errorMsg={touched.workContact && errors.workContact ? errors.workContact : null}
                        />


                        <CustomText
                          text={t(`${comember}.any_one_number`)}
                          color={colors.primary}
                          style={{ marginVertical: 20 }}
                        />
                        {keyboardEdit && (
                          <TouchableOpacity
                            onPress={() => {
                              const newValue = !showSecondaryNumbers;
                              setShowSecondaryNumbers(newValue);
                              setFieldValue('showSecondaryNumbers', newValue);

                              if (!newValue) {
                                // Clear all fields when collapsing
                                setFieldValue('secondaryHomeContact', '');
                                setFieldValue('secondaryMobileContact', '');
                                setFieldValue('secondaryWorkContact', '');
                                setFieldValue('secondary_number_work_country', 'US');
                                setFieldValue('secondary_number_work_dialcode', '1');
                                setFieldValue('secondary_phone_mobile_country', 'US');
                                setFieldValue('secondary_phone_mobile_dialcode', '1');
                                setFieldValue('secondary_phone_country', 'US');
                                setFieldValue('secondary_phone_dialcode', '1');
                                resetContactNumber({ id: 'comember_secondary_mobile' });
                                resetContactNumber({ id: 'comember_secondary_work' });
                                resetContactNumber({ id: 'comember_secondary_home' });
                              }
                            }}>
                            <CustomText
                              text={
                                showSecondaryNumbers
                                  ? t(`${comember}.removeSecondaryNumber`)
                                  : t(`${comember}.addSecondaryNumber`)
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
                          <>
                            <View
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}>
                              <CustomText
                                text={t(`${comember}.secondary_numbers`)}
                                color={colors.black}
                                fontSize={fontSize.lg}
                                fontWeight={'bold'}
                                style={{ marginTop: 20, marginBottom: 10 }}
                              />
                            </View>

                            <InputCountyCodePicker
                              showAsterisk
                              defaultCountry={values.secondary_phone_country}
                              label={t(`${comember}.home_contact_number`)}
                              defaultValue={values.secondaryHomeContact}
                              contactID={"comember_secondary_home"}
                              onChange={(value) => {
                                if (value?.isValid) setErrors('mobileContact', '');
                                else setErrors('mobileContact', value?.errorMsg);
                                setFieldValue('secondary_phone_country', value?.country?.cca2);
                                setFieldValue('secondary_phone_dialcode', value?.countyCode);
                                setFieldValue('secondaryHomeContact', value.phoneNumber);
                                if (value?.contactData) {
                                  selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_home');
                                } else {
                                  resetContactNumber({ id: 'comember_secondary_home' });
                                }
                                setFieldValue('isHomeContactValid', value.isValid);
                              }}
                              disable={isLoggedIn ? !keyboardEdit : false}
                              errorMsg={touched.secondaryHomeContact && errors.secondaryHomeContact ? errors.secondaryHomeContact : null}
                            />

                            <InputCountyCodePicker
                              showAsterisk
                              defaultCountry={values.secondary_phone_mobile_country}
                              label={t(`${comember}.mobile_contact_number`)}
                              defaultValue={values.secondaryMobileContact}
                              contactID={"comember_secondary_mobile"}
                              onChange={(value) => {
                                if (value?.isValid) setErrors('mobileContact', '');
                                else setErrors('mobileContact', value?.errorMsg);
                                setFieldValue('secondary_phone_mobile_country', value?.country?.cca2);
                                setFieldValue('secondary_phone_mobile_dialcode', value?.countyCode);
                                setFieldValue('secondaryMobileContact', value.phoneNumber);
                                if (value?.contactData) {
                                  selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_mobile');
                                } else {
                                  resetContactNumber({ id: 'comember_secondary_mobile' });
                                }
                                setFieldValue('isHomeContactValid', value.isValid);
                              }}
                              disable={isLoggedIn ? !keyboardEdit : false}
                              errorMsg={touched.secondaryMobileContact && errors.secondaryMobileContact ? errors.secondaryMobileContact : null}
                            />

                            <InputCountyCodePicker
                              showAsterisk
                              defaultCountry={values.secondary_number_work_country}
                              label={t(`${comember}.work_contact_number`)}
                              defaultValue={values.secondaryWorkContact}
                              contactID={"comember_secondary_work"}
                              onChange={(value) => {
                                if (value?.isValid) setErrors('mobileContact', '');
                                else setErrors('mobileContact', value?.errorMsg);
                                setFieldValue('secondary_number_work_country', value?.country?.cca2);
                                setFieldValue('secondary_number_work_dialcode', value?.countyCode);
                                setFieldValue('secondaryWorkContact', value.phoneNumber);
                                if (value?.contactData) {
                                  selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_work');
                                } else {
                                  resetContactNumber({ id: 'comember_secondary_work' });
                                }
                                setFieldValue('isHomeContactValid', value.isValid);
                              }}
                              disable={isLoggedIn ? !keyboardEdit : false}
                              errorMsg={touched.secondaryWorkContact && errors.secondaryWorkContact ? errors.secondaryWorkContact : null}
                            />
                          </>
                        )}
                      </View>
                    </Accordion>
                  </ScrollView>
                </KeyboardAwareScrollView>
                {(keyboardEdit || !isLoggedIn) && (
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1,
                        type: 'outline',
                        icon: isLoggedIn ? '' : 'arrow-back',
                        onPress: () => {
                          if (isLoggedIn) {
                            formRef.current?.resetForm();
                            setKeyboardEdit(false);
                          } else {
                            navigation.goBack();
                          }
                        },
                        label: isLoggedIn ? t(`${comember}.cancel`) : t(`${comember}.go_back`)
                      },
                      {
                        id: 2,
                        type: 'solid',
                        onPress: handleSubmit,
                        label: isLoggedIn ? t(`${comember}.save`) : t(`${comember}.save_continue`),
                        disabled: !isValid || !values.isHomeContactValid,
                      },
                      {
                        id: 3,
                        type: 'outline',
                        hidden: isLoggedIn,
                        label: t(`${comember}.skip_for_now`),
                        onPress: () => navigation.navigate('childMember', { actionStatus: 'skip' }),
                      },
                    ]}
                  />
                )}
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
    // padding: 16,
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
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  CustomButton2Style: {
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  CustomButton3Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton4Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderColor: colors.black_light2,
    width: '100%',
  },
  radioButtonContainer: {
    marginVertical: 8,
  },
  agreementContainer: {
    marginTop: 15,
    marginHorizontal: 5,
    flexDirection: 'row',
    alignItems: 'center',

    // paddingBottom: 15
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  dropdownContainer: {
    paddingBottom: 14,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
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
  contactItem: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 2,
  },
  contactName: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.white,
  },
});

export default AddCoMemberDetailsScreen;
