import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  Platform,
} from 'react-native';
import {
  StackNavigationProp,
} from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomTextInput from '../../components/CustomTextInput';
import CustomText from '../../components/CustomText';
import Ionicon from 'react-native-vector-icons/Ionicons';
import FormCustomButton from '../../components/FormCustomButton';
import { colors, fontSize } from '../../themes/theme';
import Header from '../../components/Header';
import BottomSheetComponent, {
  BottomSheetComponentRef,
} from '../../components/BottomSheetComponent';
import { Formik } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../components/GradientBackground';
import MainCustomButton from '../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../components/HeaderRightLogoComponent';
import { useDispatch, useSelector } from 'react-redux';
import ToastComponent from '../../components/toast/ToastComponent';
import LottieView from 'lottie-react-native';
import CustomModal from '../../components/CustomModal';
import { ppData, tcData } from '../../data/agreementData';
import {
  setAppUserCredentials,
  setAuthResponse,
  setIsBiomatricStatus,
  setMemberEnrollmentData,
  setPreRegisterStatus,
  setToken,
  setUserDetails,
  setUserRole,
  UserDetails,
} from '../../store/authSlice';
import { useLoginUsersMutation } from '../../api/endpoints/login';
import StorageService from '../../utils/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginState } from '../../store/authSlice';
import { RootState } from '../../store/store';
import { Keyboard } from 'react-native';
import { isBiometricAvailable, simpleBiometricAuth } from '../../biometrics/biometrics-utils';
import { Modal as CustomAlert } from '../homeScreens/component/CustomAlert';
import { useTranslation } from 'react-i18next';
import LoaderComponent from '../../components/LoaderComponent';
import { useToast } from '../../contexts/ToastContext';
import LanguageSwitcher from '../../Drawer/switchLangauge';
import CountrySelect from 'react-native-country-select';
import InputCountyCodePicker from '../../components/country-picker/input-county-code-picker';
import { Contact } from 'react-native-contacts/type';
import { Country } from 'react-native-country-picker-modal';
import PageBagroundAppFooter from '../../components/page-provider/page-baground-footer';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AnalyticsService from '../../firebase-analytics/analytics';
import CrashlyticsService from '../../firebase-analytics/crash-analytics';
import crashlytics from '@react-native-firebase/crashlytics';
import { useGetMemberEnrollmentDetailsQuery } from '../../api/endpoints/memberEnrollmentApi';
import { setMemberDashboardDetails } from '../../store/MemberPreRegSlice';



const { width } = Dimensions.get('window');

const validationSchema = Yup.object().shape({
  userName: Yup.string()
    .email('Invalid email address')
    .required('Username / Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const LoginScreen = ({ route }: any) => {

  const { t } = useTranslation();
  const login = `screens.login`;
  const { showToast } = useToast();
  const formRef = useRef<any>(null);

  const isBiomatricStatus = useSelector((state: RootState) => state.auth.isBiomatricStatus);
  const { email, userId, password: authPassword, } = useSelector((state: RootState) => state.auth.appUserCredentials);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [isAlertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const [showPicker, setShowPicker] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);

  const handleCountrySelect = country => {
    setSelectedCountry(country);
  };


  const closeModal = () => {
    setIsModalVisible(false);
  };

  const [loading, setLoading] = useState(false);
  const [loginUsers] = useLoginUsersMutation();
  const dispatch = useDispatch();
   const { data: memberEnrollmentData, refetch: getMemberEnrollment } = useGetMemberEnrollmentDetailsQuery(userId, {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    });


  // ✅ Remember Me state
  const [rememberMe, setRememberMe] = useState(false);

useEffect(() => {
  const loadRememberMe = async () => {
    try {
      const savedData = await AsyncStorage.getItem('rememberedCredentials');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setRememberMe(!!parsed?.rememberMe);
        if (parsed?.rememberMe) {
          formRef.current?.setValues({
            userName: parsed.email || '',
            password: parsed.password || '',
          });
        }
      } else {
        setRememberMe(false);
      }
    } catch (error) {
      console.log('Error loading remembered credentials', error);
      setRememberMe(false);
    }
  };
  loadRememberMe();
}, []);



useEffect(() => {
  const unsubscribe = navigation.addListener('focus', async () => {
    const isLoggedOut = await AsyncStorage.getItem('isLoggedOut');
    if (isLoggedOut === 'true') {
      await AsyncStorage.removeItem('rememberedCredentials');
      await AsyncStorage.removeItem('isLoggedOut');
      setRememberMe(false);
    }
  });
  return unsubscribe;
}, [navigation]);





  const onLoginSubmit = async (values, { resetForm }) => {
    Keyboard.dismiss();
    dispatch(setToken(''));
    AsyncStorage.setItem('token', '');
    try {
      setLoading(true);
      const data = {
        email: values?.userName,
        password: values?.password,
      };

      const response = await loginUsers(data).unwrap();

      if (response.status === 'success') {
        dispatch(setAppUserCredentials(data));
        console.log('API Response:', response);
        dispatch(setToken(response?.token));
        AsyncStorage.setItem('token', response?.token);
        dispatch(setUserRole(response?.userRole ?? ''));
        await AnalyticsService.setUserId(response?.userId ?? values?.userName);
        await AnalyticsService.logEvent('login_attempt', { method: 'email', role: response?.userRole ?? '', loginType: 'email-login' });
        await CrashlyticsService.setUserId(String(response?.userId) ?? values?.userName);
        await CrashlyticsService.setAttributes({ user_email: values?.userNamel, user_type: 'email', role: response?.userRole ?? '', loginType: 'email-login' });
        await StorageService.saveUserId(response?.userId ?? '123456789');


        // 🔹 Remember Me Handling
      if (values?.rememberMe) {
        await AsyncStorage.setItem(
          'rememberedCredentials',
          JSON.stringify({
            email: data.email,
            password: data.password,
            rememberMe: true,
          })
        );
      } else {
        await AsyncStorage.removeItem('rememberedCredentials');
      }

        const isBiometricLogin = await AsyncStorage.getItem('isBiometricLogin');

        setLoading(false);

        if (isBiometricLogin === 'true') {
          // ✅ Skip OTP navigation and directly go to home
         // 🚀 After successful biometric login
try {
  const memberEnrollmentResponse = await getMemberEnrollment().unwrap();
  const memberData = memberEnrollmentResponse.data.member;

  dispatch(setMemberEnrollmentData(memberEnrollmentResponse.data));
  dispatch(setMemberDashboardDetails({ memberInfo: memberData, coMemberData: null }));

  const nextScreen = getNextScreen(memberData);

  setTimeout(() => {
    if (nextScreen === "Home") {
      dispatch(loginState());
    } else {
      dispatch(setPreRegisterStatus(true));
      navigation.replace(
        nextScreen,
        nextScreen === "childMember" ? { actionStatus: "skip" } : undefined
      );
    }
  }, 300);

  await AnalyticsService.logEvent('login_success', {
    message: 'Logged in successfully via biometrics',
    loginType: 'biometric-login',
  });

  showToast({ message: 'Logged in Successfully', type: 'success' });
} catch (e) {
  showToast({
    message: "Biometric login success, but failed to load account details",
    type: "error",
  });
}

setLoading(false);
return;

        }

         // 🔹 Check OTP skip for previously verified users (email + password mapping)
      const verifiedJson = await AsyncStorage.getItem('verifiedUsers');
      const verifiedUsers = verifiedJson ? JSON.parse(verifiedJson) : {};

      const userKey = `${data.email}_${data.password}`;
      const alreadyVerified = verifiedUsers[userKey] === true;

      if (alreadyVerified) {
  showToast({
    message: 'Welcome back — logged in successfully!',
    type: 'success',
  });

  try {
    const memberEnrollmentResponse = await getMemberEnrollment().unwrap();
    const memberData = memberEnrollmentResponse.data.member;

    dispatch(setMemberEnrollmentData(memberEnrollmentResponse.data));
    dispatch(setMemberDashboardDetails({ memberInfo: memberData, coMemberData: null }));

    const nextScreen = getNextScreen(memberData);

    setTimeout(() => {
      if (nextScreen === "Home") {
        dispatch(loginState());
      } else {
        dispatch(setPreRegisterStatus(true));
        navigation.replace(
          nextScreen,
          nextScreen === "childMember" ? { actionStatus: "skip" } : undefined
        );
      }
    }, 300);

  } catch (e) {
    showToast({
      message: "Login successful, but failed to load account details",
      type: "error",
    });
  }

  setLoading(false);
  return;
}


         // 🔹 Normal OTP flow — new login
      showToast({ message: 'OTP sent successfully', type: 'success' });
      setLoading(false);

      navigation.navigate('AuthStack', {
        screen: 'OtpScreen',
        params: {
          userId: response?.userId,
          email: data.email,
          password: data.password, // needed for OTP verify & persistence
        },
      });
      
      } else {
        showToast({ message: response?.message ?? 'Login failed', type: 'error' });
        setLoading(false);
      }
    } catch (error) {
      showToast({ message: error?.data?.message ?? 'Login failed', type: 'error' });
      setLoading(false);
    }
  };


  const getNextScreen = (memberData) => {
  if (memberData?.finish_registration === "1") return "Home";

  const lastPage = memberData?.last_page_updated
    ?.split(',')
    ?.filter(Boolean)
    ?.pop();

  const nextScreenMap = {
    member: 'CoMemberPreRegistration',
    'co-member': 'childMember',
    child: 'emergencyContact',
    contacts: 'specialAlert',
    alerts: 'displaySetting',
    settings: 'groupEmployer',
    groups: 'infoSharing',
    sharing: 'accountSummary',
    account: 'paymentScreen'
  };

  return nextScreenMap[lastPage] || 'member';
};




  return (
    <>
      <View>
        <CustomModal height="80%" visible={isModalVisible} onClose={closeModal}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <CustomText
              text={modalType === 'pp' ? t(`${login}.modal.title.pp`) : t(`${login}.modal.title.tc`)}
              color={colors.primary}
            />
            <TouchableOpacity onPress={() => closeModal()}>
              <Ionicon name="close-circle" size={22} color={colors.black} />
            </TouchableOpacity>
          </View>
          <View
            style={styles.flatlistContainerStyle}>
            <FlatList
              data={modalType === 'pp' ? ppData : tcData}
              keyExtractor={(item, index) => index.toString()}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const key = Object.keys(item)[0];
                const text = item[key];

                let marginLeft = 10;
                if (key === 'point1') marginLeft = 20;
                if (key === 'point2') marginLeft = 30;

                if (key.startsWith('point')) {
                  return (
                    <View style={{ flexDirection: 'row', marginLeft }}>
                      <Text style={styles.dotContStyle}>•</Text>
                      <CustomText
                        text={text}
                        color={colors.black}
                        fontSize={fontSize.base}
                        style={{ marginTop: 10, marginRight: 20 }}
                      />
                    </View>
                  );
                }
                if (key === 'heading') {
                  return (
                    <CustomText
                      text={text}
                      color={colors.black}
                      fontSize={fontSize.lg}
                      style={{ marginTop: 10 }}
                      fontWeight="bold"
                    />
                  );
                }
                return null;
              }}
            />
          </View>
        </CustomModal>
      </View>
      <PageBackgroundProvider
        showHeader={true}
        isLoading={loading}
        hideBackIcone={{ isVisible: false }}
        otherIcons={() => <HeaderRightLogoComponent />}
      >
        <View style={{ flex: 1, marginTop: Platform.OS === 'ios' ? 10 : 0 }}>
          {/* <Header rightComponent={} /> */}
          <View style={styles.container}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <CustomText
                text={t(`${login}.title`)}
                color={colors.black}
                fontSize={fontSize['3xl']}
                fontWeight={'bold'}
              />
              <LanguageSwitcher textColor={colors.primary} fontSize={12} textDecorationLine='underline' showIcon={false} />

            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardDismissMode="on-drag"
              keyboardShouldPersistTaps="handled"
              style={[styles.loginFormContainer]}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <Formik
                innerRef={formRef}
                enableReinitialize={true}
                validateOnMount={true}
                validateOnChange={true}
                initialValues={{ userName: '', password: '' }}
                validationSchema={validationSchema}
                onSubmit={onLoginSubmit}>
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                  isValid,
                }) => (
                  <View style={{ flex: 1 }}>
                    <CustomText
                      text={t(`${login}.field.email`)}
                      color={colors.black}
                      fontSize={fontSize.lg}
                    />
                    <CustomTextInput
                      placeholder={t(`${login}.field.email_placeholder`)}
                      onChangeText={handleChange('userName')}
                      onBlur={handleBlur('userName')}
                      value={values.userName}
                      placeholderTextColor={colors.disabledGrey}
                      keyboardType='email-address'
                      autoCapitalize='none'
                      maxLength={50}
                    />
                    {touched.userName && errors.userName && (
                      <Text style={styles.errorText}>{errors.userName}</Text>
                    )}
                    <View style={{ marginVertical: 5 }} />
                    <CustomText
                      text={t(`${login}.field.password`)}
                      color={colors.black}
                      fontSize={fontSize.lg}
                    />

                    <CustomTextInput
                      placeholder={t(`${login}.field.password_placeholder`)}
                      onChangeText={handleChange('password')}
                      onBlur={handleBlur('password')}
                      value={values.password}
                      viewEye={true}
                      keyboardType='default'
                      secureTextEntry={true}
                      autoCapitalize={'sentences'}
                      maxLength={12}
                      placeholderTextColor={colors.disabledGrey}
                    />

                    {touched.password && errors.password && (
                      <Text style={styles.errorText}>{errors.password}</Text>
                    )}


                    <TouchableOpacity
                      style={{ padding: 5, alignItems: 'flex-end' }}
                      onPress={() =>
                        navigation.navigate('AuthStack', { screen: 'Forgotpassword' })
                      }>
                      <CustomText
                        text={t(`${login}.forgot_password`)}
                        color={colors.primary}
                        fontSize={fontSize.base}
                        fontWeight={'bold'}
                      />
                    </TouchableOpacity>

                     {/* ✅ Remember Me */}
                    <View style={styles.agreementContainer}>
                      <TouchableOpacity
                        onPress={() => setRememberMe(!rememberMe)}
                        style={styles.checkbox}>
                        <MaterialIcons
                          name={rememberMe ? 'check-box' : 'check-box-outline-blank'}
                          size={24}
                          color={rememberMe ? colors.primary : colors.black_light2}
                        />
                      </TouchableOpacity>
                      <CustomText
                        text={t(`${login}.remember_me`)}
                        color={colors.black_light2}
                        fontSize={fontSize.lg}
                      />
                    </View>


                    <MainCustomButton
                      title={t(`${login}.login_button`)}
                      backgroundColor={colors.primary}
                      onPress={handleSubmit}
                      // onPress={() => { CrashlyticsService.crash() }}
                      style={styles.CustomButtonStyle}
                      disabled={!isValid}
                    />
                    {email && authPassword && isBiomatricStatus && (
                      <View>
                        <View style={styles.dividerContainer}>
                          <View style={styles.line} />
                          <Text style={styles.orText}>{t(`${login}.divider_text`)}</Text>
                          <View style={styles.line} />
                        </View>
                        <TouchableOpacity style={{ flexDirection: 'row', flex: 1, justifyContent: 'center', gap: 15, alignItems: 'center', marginBottom: 15 }}
                          onPress={async () => {
                            const { available } = await isBiometricAvailable();
                            if (!available) {
                              await AnalyticsService.logEvent('biomrtric_statu', { message:  'Biometric Not Available, Your device does not support biometric authentication.' });
                              showToast({ message: 'Biometric Not Available, Your device does not support biometric authentication.', type: 'error' });
                              return;
                            }
                            const success = await simpleBiometricAuth();

                            if (success) {
                              setLoading(true);
                              if (!authPassword && !email) {
                                setLoading(false);
                                showToast({ message: 'Please enter your email and password', type: 'error' });
                                return;
                              }
                              const apiParamsBody = {
                                email: email,
                                password: authPassword,
                                ...(success ? { smart_login: '1' } : {}),
                              };
                              dispatch(setAppUserCredentials(apiParamsBody));
                              const response = await loginUsers(apiParamsBody).unwrap();
                              if (response?.status === 'success') {
                                await AsyncStorage.setItem('loggedIn', 'true');
                                await StorageService.saveUserId(response?.userId ?? '123456789');
                                dispatch(setToken(response?.token ?? ''));
                                AsyncStorage.setItem('token', response?.token);
                                console.log('login response', response);
                                dispatch(setIsBiomatricStatus(true));
                                dispatch(setUserRole(response?.userRole ?? ''));
                                await AnalyticsService.setUserId(response?.userId ?? email);
                                await AnalyticsService.logEvent('login_attempt', { method: 'email', role: response?.userRole ?? '', loginType: 'biometric-login' });
                                await CrashlyticsService.setUserId(response?.userId ?? values?.userName);
                                await CrashlyticsService.setAttributes({ user_email: values?.userNamel, user_type: 'email', role: response?.userRole ?? '', loginType: 'biometric-login' });
                                setTimeout(async () => {
                                  dispatch(loginState());
                                  setLoading(false);
                                  await AnalyticsService.logEvent('login_success', { message: 'Logged in successfully via biometrics', loginType: 'biometric-login' });
                                  showToast({ message: 'Logged in Successfully', type: 'success' });
                                }, 2000)
                              } else {
                                setLoading(false);
                                await AnalyticsService.logEvent('login_fail', { message: response?.message ?? 'Failed to login', loginType: 'biometric-login' });
                                showToast({ message: response?.message ?? 'Failed to login', type: 'error' });
                              }
                            } else {
                              setLoading(false);
                              showToast({ message: 'Biometric authentication error. Please try again.', type: 'error' });
                            }
                          }}
                        >
                          {Platform.OS === 'ios' ? (
                            <Image source={require('../../assets/images/Frame.png')} style={{ height: 50, width: 50, resizeMode: 'contain', alignSelf: 'center' }} />
                          ) : (
                            <Ionicon size={50} name="finger-print" color={colors.primary} style={{ alignSelf: 'center' }} />
                          )}
                          <Text style={{ color: "#434343", alignSelf: 'center', fontSize: fontSize.md, fontWeight: '500' }}>{t(`${login}.biometric.login_using`, { method: Platform.OS === 'ios' ? 'Face id' : 'Fingerprint' })}</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                    <CustomAlert
                      visible={isAlertVisible}
                      title="Error"
                      body={alertMessage}
                      onClose={() => setAlertVisible(false)}

                    />
                    <View style={styles.signupButtonContainer}>
                      <CustomText
                        text={t(`${login}.join_now.no_account`)}
                        color={colors.textPrimary}
                        fontSize={fontSize.base}
                      />
                      <TouchableOpacity
                        onPress={async () => { navigation.navigate('Joinas'); }}>
                        <CustomText
                          text={t(`${login}.join_now.join`)}
                          color={colors.primary}
                          fontSize={fontSize.base}
                          fontWeight={'bold'}
                        />
                      </TouchableOpacity>
                    </View>
                    <CountrySelect
                      visible={showPicker}
                      onClose={() => setShowPicker(false)}
                      onSelect={handleCountrySelect}
                    />
                  </View>
                )}
              </Formik>
            </ScrollView>
          </View>
        </View>
      </PageBackgroundProvider>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loginFormContainer: {
    flex: 1,
    marginTop: 20,
  },
  textInputStyle: {
    height: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#990033',
  },
  buttonContainer: {
    alignSelf: 'flex-end',
  },
  button: {
    width: 80,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#990033',
  },
  buttonText: {
    fontSize: fontSize.base,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  signupButtonContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  errorText: {
    fontSize: fontSize.xs,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
    marginTop: 2
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: '#ccc',
  },
  orText: {
    marginHorizontal: 10,
    color: '#888',
    fontSize: fontSize.xl
  },
  button1: {
    padding: 10,
    flex: 1
  },
  textStyle: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  flatlistContainerStyle: {
    flex: 1,
    borderRadius: 10,
    borderColor: colors.black_light,
    borderWidth: 1,
    padding: 10,
    marginTop: 10,
  },
  dotContStyle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: colors.black,
    marginRight: 5,
    marginTop: 6,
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
});

export default LoginScreen;
