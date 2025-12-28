import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Platform,
  KeyboardAvoidingView,
  Switch,
  Linking,
  NativeModules,
  ToastAndroid,
  Alert,
  PermissionsAndroid,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import { RootState } from '../../../store/store';
import { RadioButtonProps } from 'react-native-radio-buttons-group';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useDisplaySettingsMutation, useGetDisplaySettingsDetailsQuery } from '../../../api/endpoints/displaySettingsApi';
import LoaderComponent from '../../../components/LoaderComponent';
import { data } from '../../../data/userData';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import Feather from 'react-native-vector-icons/Feather';
import ToastComponent from '../../../components/toast/ToastComponent';
import {
  useGetAccountSummaryQuery
} from '../../../api/endpoints/accountSummaryApi';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { statusBarHeight } from '../../../utils/utils';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import { setMemberAndScreenType } from '../../../store/authSlice';
import Accordion from '../../../components/Accordion';
import { useTranslation } from 'react-i18next';
import { cancelAllNotifications, showTestNotification } from '../../../widget/notifyee-widget-utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { skipToken } from '@reduxjs/toolkit/query';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import { useToast } from '../../../contexts/ToastContext';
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


const DisplaySettingsScreen = () => {

  const { t } = useTranslation();
  const displaysettings = `screens.displaysettings`;

  const isFocused = useIsFocused();

  const { showToast } = useToast();

  const memberAndScreenType = useSelector((state: RootState) => state.auth.memberAndScreenType);
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);


  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formRef = useRef<FormikProps<any>>(null);

  // const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  // const [selectedViewTypeId, setSelectedViewTypeId] = useState<string | undefined>(undefined);
  const [selectedId, setSelectedId] = useState<string>()
  const [selectedViewTypeId, setSelectedViewTypeId] = useState<string>();
  const [qrCodeEnabled, setQrCodeEnabled] = useState(false);
  const [emergencyInfoEnabled, setEmergencyInfoEnabled] = useState(false);
  const [addMemberEmgStatus, setAddMemberEmgStatus] = useState(false);
  const [addCoMemberEmgStatus, setAddCoMemberEmgStatus] = useState(false);
  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [age, setAge] = useState('');
  const [expanded, setExpanded] = useState({
    publicAccess: false,
    displayType: false,
  });
  const [AlertVisible, setalertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [errorMessage, seterrorMessage] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>([]);
  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [enableSaveBtn, setEnableSaveBtn] = useState(!isLoggedIn);
  const [isEditing, setIsEditing] = useState(false);

  const [displaySettings,] = useDisplaySettingsMutation();

  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);


  // Function to close the modal
  const closeModal = () => {
    setIsModalVisible(false);
  };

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
    navigation.navigate('groupEmployer');
  };


  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('specialAlert' as never);
      else navigation.goBack();
    }
  };

  // const showToast = (message: string, bgColor: string) => {
  //   setToastMessage(message);
  //   setToastVisible(true);
  //   setCustomBgColor(bgColor);
  // };

  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


  useEffect(() => {
    if (typeof memberAndScreenType === 'object' && memberAndScreenType.screenTypeAction === 'edit') {
      if (isLoggedIn) {
        setKeyboardEdit(true);
      }
    }
  }, [memberAndScreenType, isLoggedIn, isFocused]);

  const {
    data: getAccountSummaryResponse,
    error: accountSummaryError,
    isLoading: accountSummaryLoading,
    refetch,
    isSuccess: isAccountSummarySuccess,
  } = useGetAccountSummaryQuery(
    userId ? { userId } : skipToken,
    {
      skip: !userId,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );

  useEffect(() => {
    if (getAccountSummaryResponse && isAccountSummarySuccess) {
      dispatch(setMemberDashboardDetails(getAccountSummaryResponse));
      dispatch(setUserAccountSummaryDetails(getAccountSummaryResponse));
    }
  }, [getAccountSummaryResponse]);

  // WIDGET AREA
  const { UserDefaultsManager } = NativeModules;
  const saveUserName = (userName, memberId, base64String, profileLink, showLockQR) => {
    UserDefaultsManager.saveUserName(userName, memberId, base64String, profileLink, showLockQR);
  };

  useEffect(() => {
    if (Platform.OS === 'ios' && isLoggedIn && accountSummaryResponse?.memberInfo?.first_name &&
      accountSummaryResponse?.memberInfo?.last_name &&
      accountSummaryResponse?.memberInfo?.member_id &&
      accountSummaryResponse?.memberInfo?.qr_code &&
      accountSummaryResponse?.memberInfo?.profile_link &&
      accountSummaryResponse?.memberInfo?.lock_screen_qr_code) {
      saveUserName(
        `${accountSummaryResponse?.memberInfo?.first_name} ${accountSummaryResponse?.memberInfo?.last_name}`,
        accountSummaryResponse?.memberInfo?.member_id,
        accountSummaryResponse?.memberInfo?.qr_code,
        accountSummaryResponse?.memberInfo?.profile_link,
        accountSummaryResponse?.memberInfo?.lock_screen_qr_code,
      );
    }
    return () => {
      if (Platform.OS === 'ios' && isLoggedIn && accountSummaryResponse?.memberInfo?.first_name &&
        accountSummaryResponse?.memberInfo?.last_name &&
        accountSummaryResponse?.memberInfo?.member_id &&
        accountSummaryResponse?.memberInfo?.qr_code &&
        accountSummaryResponse?.memberInfo?.profile_link &&
        accountSummaryResponse?.memberInfo?.lock_screen_qr_code) {
        saveUserName(
          `${accountSummaryResponse?.memberInfo?.first_name} ${accountSummaryResponse?.memberInfo?.last_name}`,
          accountSummaryResponse?.memberInfo?.member_id,
          accountSummaryResponse?.memberInfo?.qr_code,
          accountSummaryResponse?.memberInfo?.profile_link,
          accountSummaryResponse?.memberInfo?.lock_screen_qr_code,
        );
      }
    }
  }, [accountSummaryResponse, isLoggedIn]);
  // WIDGET AREA





  useEffect(() => {
    if (getAccountSummaryResponse) {
      setAccountSummaryResponse(getAccountSummaryResponse);
    }
  }, [getAccountSummaryResponse]);

  const { data: displaySettingsData, isLoading, isSuccess, refetch: refetchDisplaySettings, } = useGetDisplaySettingsDetailsQuery(userId);

  console.log('displaySettingsData:', displaySettingsData);


  useEffect(() => {
    if (userId && !isLoading) {
      refetchDisplaySettings();
      refetch();
    }
  }, [userId, isLoading, refetchDisplaySettings, refetch]);

  const triggerAndroidNotification = async () => {
    if (Platform.OS !== 'android') return;

    const userDetails = displaySettingsData?.data?.memberData;
    if (!userDetails) {
      // console.log('❌ No memberInfo available. Skipping notification.');
      return;
    }

    const userName = `${userDetails.first_name ?? ''} ${userDetails.last_name ?? ''}`.trim();
    const memberId = userDetails.member_id ?? '';
    const qrCode = userDetails.qr_code ?? '';
    const lockScreenQrCode = userDetails?.lock_screen_qr_code === '1';

    if (!userName || !memberId || !qrCode) {
      // console.log('❌ Insufficient data for notification:', { userName, memberId, qrCode });
      // ToastAndroid.show('Invalid notification data', ToastAndroid.LONG);
      return;
    }

    if (!qrCode.match(/^[A-Za-z0-9+/=]+$/)) {
      // console.log('❌ Invalid QR code format:', qrCode);
      // ToastAndroid.show('Invalid QR code format', ToastAndroid.LONG);
      return;
    }

    try {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('🛑 Notification permission denied by user.');
          Alert.alert(
            'Notification Permission Required',
            'This app requires notification permissions to display important updates. Please enable them in settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
          return;
        }
      }

      // console.log('✅ Triggering showTestNotification with:', { userName, memberId, qrCode });
      await showTestNotification({
        qrImageUrl: qrCode.replace('data:image/png;base64,', ''),
        userName,
        erecId: memberId,
        lockScreenQrCode,
      });
    } catch (error) {
      console.error('❌ Failed to show notification:', JSON.stringify(error, null, 2));
      // ToastAndroid.show('Failed to send notification', ToastAndroid.LONG);
    }
  };


  useEffect(() => {
    if (!isLoggedIn || !displaySettingsData?.data?.memberData) return;

    const lockScreenQrCode = displaySettingsData.data.memberData.lock_screen_qr_code === '1';

    if (lockScreenQrCode && Platform.OS === 'android') {
      triggerAndroidNotification();
    } else {
      cancelAllNotifications();
    }
  }, [displaySettingsData, isLoggedIn]);


  // console.log('displaySettings: displaySettingsData:', displaySettingsData);


  useFocusEffect(
    useCallback(() => {
      if (userId && !isLoading) {
        userId && refetch();
      }
    }, [refetch, userId]),
  );


  const saveDisplaySettings = async (
    type: 'continue' | 'finish' = 'continue',
    nextPage: 'groupEmployer' | 'accountSummary' | '' = '',
  ) => {
    const data = {
      userId: userId,
      public: selectedId ?? '0', // Fallback to '0' if undefined
      display_mode: selectedId === '1' ? Number(selectedViewTypeId ?? '1') : emergencyInfoEnabled ? '4' : '0',
      lock_screen_qr_code: qrCodeEnabled ? '1' : '0',
    };

    try {
      setLoading(true);
      const response = await displaySettings(data).unwrap();

      if (response?.status === 'success') {

        setIsEditing(false);
        setEnableSaveBtn(false);
        setKeyboardEdit(false);
        setLoading(false);


        if (!qrCodeEnabled && Platform.OS === 'android') {
          try {
            await cancelAllNotifications();
          } catch (notificationError) {
            console.error('Failed to cancel notifications:', notificationError);
          }
        }
        userId && refetch();
        showToast({ message: response?.message || 'Settings saved successfully', type: 'success' });

        setLoading(false);
        setTimeout(() => {
          if (isLoggedIn) {
            if (type === 'continue') {
              dispatch(setMemberAndScreenType({
                userType: nextPage,
                screenType: nextPage,
                screenTypeAction: 'edit',
              }));
              try {
                // navigationroute.navigate('Home');
              } catch (navError) {
                showToast({ message: 'Navigation failed', type: 'error' });
              }
            } else {
              setKeyboardEdit(false);
            }
          } else {
            if (nextPage) {
              try {
                navigation.navigate(nextPage);
              } catch (navError) {
                showToast({ message: 'Navigation failed', type: 'error' });
              }
            }
          }
        }, 2000);
      } else {
        setLoading(false);
        showErrorAlert({ data: { message: response?.message || 'Unknown error' } });
        showToast({ message: 'Failed to save settings', type: 'error' });
      }
    } catch (error) {
      setLoading(false);
      console.error('Display Settings Error:', JSON.stringify(error, null, 2));
      showErrorAlert(error);
      showToast({ message: 'Failed to save settings', type: 'error' });
    }
  };



  const showErrorAlert = (error) => {
    setAlertTitle(error?.data?.errors ? 'Display Settings Error' : 'Error');
    seterrorMessage(
      error?.data?.errors?.join('\n') ||
      error?.data?.message ||
      'Something went wrong'
    );
    setalertVisible(true);
  };


  // useEffect(() => {
  //   if (displaySettingsData?.data?.memberData) {
  //     if (displaySettingsData?.data?.memberData?.lock_screen_qr_code === "1") {
  //       setQrCodeEnabled(true)
  //     } else {
  //       setQrCodeEnabled(false)
  //     }

  //   }
  // }, [displaySettingsData]);

  // useEffect(() => {
  //   if (displaySettingsData?.data?.memberData) {
  //     if (displaySettingsData?.data?.memberData?.display_mode === '4') {
  //       setEmergencyInfoEnabled(true);
  //     } else {
  //       setEmergencyInfoEnabled(false);
  //     }

  //   }
  // }, [displaySettingsData]);



  useEffect(() => {
    if (displaySettingsData?.data?.memberData) {
      const memberData = displaySettingsData.data.memberData;
      // Always show what's saved in database
      setSelectedId(memberData.public?.toString() || '1');
      if (memberData.public === '1') {
        setSelectedViewTypeId(memberData.display_mode?.toString() || '1');
      }
      setQrCodeEnabled(memberData.lock_screen_qr_code === "1");
      setEmergencyInfoEnabled(memberData.display_mode === '4');
    }
  }, [displaySettingsData]);


  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) {
        setKeyboardEdit(false); // Reset for logged-in users only
      }
      return () => { };
    }, [isLoggedIn])
  );


  useFocusEffect(
    useCallback(() => {
      if (!isLoggedIn) {
        setKeyboardEdit(true);
        setEnableSaveBtn(true);// Reset for logged-in users only
      }
    }, [])
  );

  const validationSchema = Yup.object().shape({
    firstName: Yup.string().required('First Name is required'),
    lastName: Yup.string().required('Last Name is required'),
    relationship: Yup.string().required('Relationship to Member is required'),
    state: Yup.string().required('State is required'),
    schoolType: Yup.string().required('School Type is required'),
    schoolName: Yup.string().required('School Name is required'),
    city: Yup.string().required('City is required'),
  });

  const openDrawerSafely = () => {
    // console.log('Attempting to open drawer. Navigation object:', navigation);
    navigation.dispatch(DrawerActions.openDrawer());
  };



  const accessOptions: RadioButtonProps[] = [
    {
      id: '1',
      label: t(`${displaysettings}.allow_full`),
      description: t(`${displaysettings}.allow_fulldes`),
      value: 'full',
      labelStyle: styles.label,
      containerStyle: styles.radioButtonContainer,
    },
    {
      id: '0',
      label: t(`${displaysettings}.allow_restrict`),
      description: t(`${displaysettings}.allow_restrictdes`),
      value: 'restricted',
      labelStyle: styles.label,
      containerStyle: styles.radioButtonContainer,
    },
  ];

  const fullAccessOptions = [
    {
      id: '1',
      label: t(`${displaysettings}.secure_name`),
      member_id: data.data.memberInfo.member_id,
      member_name: `${data.data.memberInfo.first_name} ${data.data.memberInfo.last_name}`,
      co_member_name: `${data.data.coMemberData.first_name} ${data.data.coMemberData.last_name}`,
      child_name: `${data.data.coMemberData.first_name} Child`,
      description: `discription data`,
      value: 'full',
      labelStyle: styles.label,
      containerStyle: styles.radioButtonContainer,
    },
    {
      id: '2',
      label: t(`${displaysettings}.secure_private`),
      member_id: data.data.memberInfo.member_id,
      member_name: `${data.data.memberInfo.first_name} (${data.data.memberInfo.member_id})`,
      co_member_name: `${data.data.coMemberData.first_name} (${data.data.coMemberData.member_id})`,
      child_name: `eREC child Members`,
      description: t(`${displaysettings}.secure_private_des`),
      value: 'restricted',
      labelStyle: styles.label,
      containerStyle: styles.radioButtonContainer,
    },
    {
      id: '3',
      label: t(`${displaysettings}.secure_anonymous`),
      member_name: `${data.data.memberInfo.gender} eREC Member (${data.data.memberInfo.member_id})`,
      co_member_name: `${data.data.coMemberData.gender} eREC Member (${data.data.coMemberData.member_id})`,
      child_name: `eREC child Members`,
      description: t(`${displaysettings}.secure_anonymous_des`),
      value: 'restricted',
      labelStyle: styles.label,
      containerStyle: styles.radioButtonContainer,
    },
  ];


  const isDataLoading = !userId || accountSummaryLoading || isLoading;


  const insets = useSafeAreaInsets();

  return (
    <PageBackgroundProvider
      showHeader
      isLoading={loading || isDataLoading}
      isPreRegister={!isLoggedIn}
      title={isLoggedIn ? t(`${displaysettings}.display_settings`) : t(`${displaysettings}.member_enrollment`)}
      hideBackIcone={{ isVisible: true, onPress: handleBackPress }}
      subtitle={{
        isVisible: !isLoggedIn,
        text: t("last_page_update", { currentStep: 6, lastStep: 9 }),
        textStyle: {
          color: last_page_updated?.includes('settings') ? colors.primary : colors.black,
          fontWeight: '600',
          fontSize: fontSize.base
        },
      }}
      isEditIcone={isLoggedIn && !isEditing}
      onEditAction={() => {
        setIsEditing(true);
        setKeyboardEdit(true);
        setEnableSaveBtn(true);
      }}
    >
      <DatePicker
        maximumDate={new Date()}
        minimumDate={new Date('1950-01-01')}
        modal
        open={openDate}
        date={date}
        mode="date"
        onConfirm={(selectedDate: any) => {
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

      <View style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}>
          <View style={styles.container}>
            <KeyboardAwareScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              enableAutomaticScroll
              extraScrollHeight={100} // Adjust this if needed
              keyboardDismissMode="on-drag"
              enableOnAndroid>
              <Formik
                innerRef={formRef}
                initialValues={{
                  firstName: '',
                  lastName: '',
                  dateOfBirth: '',
                  relationship: '',
                  state: '',
                  schoolType: '',
                  schoolName: '',
                  city: '',
                }}
                validationSchema={validationSchema}
                onSubmit={values => {
                  // console.log(values);
                  handleOnSubmit(values);
                }}
                validateOnMount
                validateOnBlur={true}
                enableReinitialize>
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
                  isSubmitting,
                }) => (
                  <>
                    {!isDataLoading &&
                      <Accordion
                        title={t(`${displaysettings}.public_access`)}
                        icon="lock-outline"
                        isExpanded={expanded.publicAccess}
                        onToggle={() =>
                          setExpanded(prev => ({ ...prev, publicAccess: !prev.publicAccess }))
                        }>
                        <View style={styles.horizontalLine} />
                        <>

                          <View style={styles.radioContainer}>
                            {accessOptions.map(option => (
                              <TouchableOpacity
                                disabled={!keyboardEdit && selectedId !== option.id}
                                key={option.id}
                                style={[
                                  styles.radioButtonContainer,
                                  selectedId === option.id && styles.radioButtonSelected,
                                  (!keyboardEdit && selectedId !== option.id) && styles.disabledRadioButton
                                ]}
                                onPress={() => {
                                  if (keyboardEdit || selectedId === option.id) {
                                    setSelectedId(option.id);
                                  }
                                  if (option.id === '0') {
                                    setSelectedViewTypeId(undefined);
                                    setEmergencyInfoEnabled(true);
                                  }
                                }}
                              >
                                <View style={selectedId === option.id ? styles.radioCircleSelected : styles.radioCircle}>
                                  {selectedId === option.id && (
                                    <View style={styles.selectedCircle} />
                                  )}
                                </View>
                                <View style={styles.textContainer}>
                                  <Text style={styles.radioLabel}>
                                    {option.label}
                                  </Text>
                                  <Text style={styles.description}>
                                    {option.description}
                                  </Text>
                                </View>
                              </TouchableOpacity>
                            ))}
                          </View>
                          <View style={[styles.optionContainer, { marginBottom: 20 }]}>
                            <Text style={[styles.optionText]}>
                              {t(`${displaysettings}.${Platform.OS === 'android' ? 'display_qrcode_android' : 'display_qrcode'}`)}
                            </Text>
                            <Switch
                              value={qrCodeEnabled}
                              onValueChange={setQrCodeEnabled}
                              trackColor={{
                                false: colors.black_light,
                                true: colors.primary,
                              }}
                              thumbColor={colors.white}
                              disabled={!keyboardEdit}
                            />
                          </View>
                        </>
                      </Accordion>
                    }

                    {selectedId && !isDataLoading ? (

                      <Accordion
                        title={
                          selectedId === '1'
                            ? t(`${displaysettings}.how_i_want`)
                            : t(`${displaysettings}.restrict_access`)
                        }
                        icon="lock-outline"
                        isExpanded={expanded.displayType}
                        onToggle={() =>
                          setExpanded(prev => ({ ...prev, displayType: !prev.displayType }))
                        }>
                        <View style={styles.horizontalLine} />
                        <>
                          {selectedId === '1' ? (
                            <View style={styles.radioContainer}>
                              {fullAccessOptions?.map(option => (
                                <TouchableOpacity
                                  key={option.id}
                                  style={[
                                    styles.radioButtonContainer,
                                    selectedViewTypeId === option.id && styles.radioButtonSelected,
                                    (!keyboardEdit && selectedViewTypeId !== option.id) && styles.disabledRadioButton
                                  ]}
                                  onPress={() => {
                                    if (keyboardEdit || selectedViewTypeId === option.id) {
                                      setSelectedViewTypeId(option.id);
                                    }
                                  }}
                                >
                                  <View style={selectedViewTypeId === option.id ? styles.radioCircleSelected : styles.radioCircle}>
                                    {selectedViewTypeId === option.id && (
                                      <View style={styles.selectedCircle} />
                                    )}
                                  </View>
                                  <View style={styles.textContainer}>
                                    <Text style={styles.radioLabel}>
                                      {option.label}
                                    </Text>
                                    <View>
                                      <CustomText style={{ marginTop: 10 }} text="Example" />
                                      <CustomText
                                        text={`eREC ID: ${accountSummaryResponse?.memberInfo?.member_id}`}
                                        style={{
                                          marginTop: 10,
                                          color: colors.primary,
                                          fontWeight: 'bold',
                                        }}
                                      />
                                      <CustomText
                                        text={`Member Name`}
                                        style={{
                                          marginTop: 10,
                                          fontWeight: 'bold',
                                        }}
                                      />
                                      <CustomText
                                        text={
                                          option.id === "1"
                                            ? `${accountSummaryResponse?.memberInfo?.first_name ?? 'N/A'} ${accountSummaryResponse?.memberInfo?.last_name ?? ''}`
                                            : option.id === "2"
                                              ? accountSummaryResponse?.memberInfo?.first_name
                                                ? `${accountSummaryResponse.memberInfo.first_name} (${accountSummaryResponse.memberInfo.member_id ?? ''})`
                                                : 'N/A'
                                              : option.id === "3"
                                                ? accountSummaryResponse?.memberInfo?.gender
                                                  ? `${accountSummaryResponse.memberInfo.gender.charAt(0).toUpperCase()}${accountSummaryResponse.memberInfo.gender.slice(1).toLowerCase()} eREC Member (${accountSummaryResponse.memberInfo.member_id ?? ''})`
                                                  : 'N/A'
                                                : 'N/A'
                                        }
                                      />
                                      <CustomText
                                        text={`Co-Member Name`}
                                        style={{
                                          marginTop: 10,
                                          fontWeight: 'bold',
                                        }}
                                      />
                                      <CustomText
                                        text={
                                          option.id === "1"
                                            ? `${accountSummaryResponse?.coMemberData?.first_name ?? 'N/A'} ${accountSummaryResponse?.coMemberData?.last_name ?? ''}`
                                            : option.id === "2"
                                              ? accountSummaryResponse?.coMemberData?.first_name || accountSummaryResponse?.coMemberData?.member_id
                                                ? `${accountSummaryResponse.coMemberData.first_name ?? ''} (${accountSummaryResponse.coMemberData.member_id ?? ''})`
                                                : 'N/A'
                                              : option.id === "3"
                                                ? accountSummaryResponse?.coMemberData?.gender
                                                  ? `${accountSummaryResponse.coMemberData.gender.charAt(0).toUpperCase()}${accountSummaryResponse.coMemberData.gender.slice(1).toLowerCase()} eREC Member (${accountSummaryResponse?.coMemberData?.member_id?.trim() || ''})`
                                                  : 'N/A'
                                                : 'N/A'

                                        }
                                      />
                                      <CustomText
                                        text={`Children within this Membership`}
                                        style={{
                                          marginTop: 10,
                                          fontWeight: 'bold',
                                        }}
                                      />
                                      {option.id === "1" ? (
                                        accountSummaryResponse?.childMemberData?.length ? (
                                          <CustomText text={accountSummaryResponse.childMemberData[0]?.child_first_name} />
                                        ) : (
                                          <CustomText text="N/A" />
                                        )
                                      ) : option.id === "2" ? (
                                        <CustomText text={`eREC child Members`} />
                                      ) : option.id === "3" ? (
                                        <CustomText text={`eREC child Members`} />
                                      ) : null}
                                    </View>
                                  </View>
                                </TouchableOpacity>
                              ))}
                            </View>
                          ) : (
                            <View>
                              <View style={styles.optionContainer}>
                                <View style={styles.optionCoverContainer}>
                                  <Text style={[styles.optionText,]}>
                                    {t(`${displaysettings}.display_information`)}
                                  </Text>
                                  <CustomText
                                    text={t(`${displaysettings}.member_smartcard`)}
                                    color={colors.black}
                                    fontSize={fontSize.base}
                                    style={{ marginVertical: 10, textAlign: 'justify' }}
                                  />
                                </View>
                                <View style={{ marginHorizontal: 5 }}>
                                  <Switch
                                    value={emergencyInfoEnabled}
                                    onValueChange={setEmergencyInfoEnabled}
                                    trackColor={{
                                      false: colors.black_light,
                                      true: colors.primary,
                                    }}
                                    thumbColor={colors.white}
                                    disabled={!keyboardEdit}
                                  />
                                </View>
                              </View>
                              <CustomText
                                text={t(`${displaysettings}.member_allows_information`)}
                                color={colors.black}
                                fontSize={fontSize.base}
                                style={{ marginVertical: 10 }}
                              />

                              <CustomText
                                text={t(`${displaysettings}.toll_free`)}
                                color={colors.black}
                                fontSize={fontSize.base}
                              />
                              <TouchableOpacity onPress={() => Linking.openURL(`tel:18885143732`)}>
                                <CustomText
                                  text={t(`${displaysettings}.display_number`)}
                                  color={colors.primary}
                                  fontSize={fontSize.base}
                                  style={{ marginBottom: 10, textDecorationLine: 'underline' }}
                                />
                              </TouchableOpacity>


                              <CustomText
                                text={t(`${displaysettings}.local_phone_number`)}
                                color={colors.black}
                                fontSize={fontSize.base}
                              />
                              <TouchableOpacity onPress={() => Linking.openURL(`tel:14048069540`)}>
                                <CustomText
                                  text={t(`${displaysettings}.local_number`)}
                                  color={colors.primary}
                                  fontSize={fontSize.base}
                                  style={{ marginBottom: 10, textDecorationLine: 'underline' }}
                                />
                              </TouchableOpacity>
                              <CustomText
                                text={t(`${displaysettings}.select_option`)}
                                color={colors.black}
                                fontSize={fontSize.base}
                                style={{ marginVertical: 10 }}
                              />
                            </View>
                          )}
                        </>
                      </Accordion>
                    ) : null}

                    {addMemberEmgStatus || addCoMemberEmgStatus ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                        }}>
                        <MainCustomButton
                          title={t(`${displaysettings}.go_back`)}
                          backgroundColor={colors.white}
                          onPress={() =>
                            addMemberEmgStatus
                              ? setAddMemberEmgStatus(false)
                              : setAddCoMemberEmgStatus(false)
                          }
                          style={styles.CustomButton1Style}
                          textStyle={{ color: colors.black }}
                          icon="arrow-back"
                          iconColor={colors.black}
                        />
                        <MainCustomButton
                          title={t(`${displaysettings}.save_continue`)}
                          backgroundColor={colors.primary}
                          onPress={() => handleSubmit()}
                          style={styles.CustomButton2Style}
                        />
                      </View>
                    ) : null}
                  </>
                )}
              </Formik>
            </KeyboardAwareScrollView>
          </View>
        </KeyboardAvoidingView>

        {!addMemberEmgStatus && !addCoMemberEmgStatus && (!isLoggedIn || isEditing) && (
          <PageBagroundAppFooter
            actions={[
              {
                id: 1,
                type: 'outline',
                icon: !isLoggedIn ? "arrow-back" : undefined,
                onPress: handleBackPress,
                label: isLoggedIn ? t(`${displaysettings}.cancel`) : t(`${displaysettings}.go_back`)
              },
              {
                id: 2,
                type: 'solid',
                label: isLoggedIn ? t(`${displaysettings}.save`) : t(`${displaysettings}.save_continue`),
                onPress: () => { saveDisplaySettings('continue', 'groupEmployer'); },
                disabled: !enableSaveBtn && isLoggedIn,
              },
            ]}
          />
        )}
        <CustomAlert
          visible={AlertVisible}
          transparent
          title={alertTitle}
          body={errorMessage}
          onClose={() => setalertVisible(false)}
          onRequestClose={() => setalertVisible(false)}

        />
      </View>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  } as ViewStyle,
  error: {
    color: 'red',
  } as TextStyle,
  CustomButton1Style: {
    marginTop: 10,
    marginBottom: 0,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  CustomButton2Style: {
    marginTop: 10,
    marginBottom: 0,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  CustomButton5Style: {
    marginTop: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderColor: colors.black_light2,
    width: '100%',
  },
  radioContainer: {
    marginTop: 8,
    paddingVertical: 20,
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
  icon: {
    marginRight: 5,
  },
  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // contact list style
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    marginVertical: 5,
  },
  radioButtonSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioCircleSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  textContainer: {
    flex: 1,
  },
  radioLabel: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: '#333',
  },
  description: {
    fontSize: fontSize.base,
    color: '#666',
    marginTop: 3,
  },
  optionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  optionCoverContainer: {
    flex: 1,
  },
  optionText: {
    fontSize: fontSize.lg,
    color: colors.black,
    flexShrink: 1,
    fontWeight: '500',
  },
  disabledRadioButton: {
    opacity: 0.5,
  },
});

export default DisplaySettingsScreen;
