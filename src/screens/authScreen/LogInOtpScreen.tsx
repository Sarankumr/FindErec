import React, { RefObject, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Keyboard } from 'react-native';
import {
  StackNavigationProp,
} from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStack';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import CustomText from '../../components/CustomText';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors, fontSize } from '../../themes/theme';
import GradientBackground from '../../components/GradientBackground';
import MainCustomButton from '../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../components/HeaderRightLogoComponent';
import { useDispatch } from 'react-redux';
import { useToast } from '../../contexts/ToastContext';
import { AppDispatch } from '../../redux/store/store';
import { OTPInput } from '../../components/OTPInput';
import { setMemberEnrollmentData, loginState, setPreRegisterStatus } from '../../store/authSlice';
import StorageService from '../../utils/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useVerifyLoginOtpMutation } from '../../api/endpoints/verifyOtp';
import { useReSendOTPApiMutation } from '../../api/endpoints/auth-resend-api';
import Header from '../../components/Header';
import LoaderComponent from '../../components/LoaderComponent';
import { useTranslation } from 'react-i18next';
import { useGetMemberEnrollmentDetailsQuery } from '../../api/endpoints/memberEnrollmentApi';
import { setMemberDashboardDetails } from '../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';


const LogInOtpScreen = ({ route }: any) => {

  const { t } = useTranslation();
  const otp_verification = `screens.otp_verification`;

  const { userId, email } = route.params;
  const isFocus = useIsFocused();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const { showToast } = useToast()
  const dispatch = useDispatch<AppDispatch>();

  const refs: RefObject<TextInput>[] = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];

  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [codes, setCodes] = useState<string[]>(Array(6).fill(""));
  const [errorMessages, setErrorMessages] = useState<string[]>([]);

  const [verifyLoginOtp, { isLoading: isVerifyOtpLoader }] = useVerifyLoginOtpMutation();
  const [resendOTP, { data, isLoading, isError }] = useReSendOTPApiMutation();
  const { data: memberEnrollmentData, refetch: getMemberEnrollment } = useGetMemberEnrollmentDetailsQuery(userId, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });


  React.useEffect(() => {
    if (isFocus) setCodes(Array(6).fill(""));
  }, [isFocus]);

  // console.log('Member Enrollment Data:', memberEnrollmentData);

  const onChangeCode = (text: string, index: number) => {
    if (text.length > 1) {
      const newCodes = text.split("").slice(0, 6);
      setCodes(newCodes);
      refs[newCodes.length - 1]?.current?.focus();
    } else {
      const newCodes = [...codes];
      newCodes[index] = text;
      setCodes(newCodes);
      if (text !== "" && index < 5) {
        refs[index + 1]?.current?.focus();
      }
    }
  };

  const onOtpSubmit = async () => {
    Keyboard.dismiss();

    try {
      setLoading(true);
      const data = {
        otp: codes.join("").trim(),
        userId: userId,
      };
      const response = await verifyLoginOtp(data).unwrap();

      if (response?.status === "success") {
        await StorageService.saveUserId(userId ?? '1234567890');
        await AsyncStorage.setItem('loggedIn', 'true');
        await AsyncStorage.setItem('isOtpVerified', 'true');
        try {
          const navEmail = route?.params?.email?.trim()?.toLowerCase();
          const navPassword = route?.params?.password?.trim();
          if (navEmail && navPassword) {
            const userKey = `${navEmail}_${navPassword}`;
            const verifiedJson = await AsyncStorage.getItem('verifiedUsers');
            const verifiedUsers = verifiedJson ? JSON.parse(verifiedJson) : {};
            verifiedUsers[userKey] = true;
            await AsyncStorage.setItem('verifiedUsers', JSON.stringify(verifiedUsers));
            console.log('✅ Stored verified user:', userKey);
          }
        } catch (e) {
          console.warn('Failed storing verified credentials:', e);
        }
        // ✅ Persist verified credential pair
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
              navigation.replace(nextScreen, nextScreen === "childMember" && { actionStatus: 'skip' });
            }
          }, 300);
        } catch (accountError) {
          showToast({
            message: 'Login successful, but failed to load account details',
            type: 'error',
          });
          setLoading(false);
        }
        showToast({ message: t(`${otp_verification}.messages.success`), type: 'success' });
      } else {
        showToast({ message: response.message, type: 'error' });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      showToast({
        message: error?.data?.message ?? t(`${otp_verification}.messages.verification_error`),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };


  const getNextScreen = (memberData) => {
    if (memberData.finish_registration === "1") return "Home";
    const lastPage = memberData.last_page_updated?.split(',').filter(Boolean).pop();

    const nextScreenMap = {
      'member': 'CoMemberPreRegistration',
      'co-member': 'childMember',
      'child': 'emergencyContact',
      'contacts': 'specialAlert',
      'alerts': 'displaySetting',
      'settings': 'groupEmployer',
      'groups': 'infoSharing',
      'sharing': 'accountSummary',
      'account': 'paymentScreen'
    };
    return nextScreenMap[lastPage] || 'member';
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
      if (interval) clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);


  const onResendOTP = async () => {
    try {
      const data = { email: email };
      const response = await resendOTP(data).unwrap();
      setTimer(60);
      setCanResend(false);
      showToast({ message: response?.message ?? t(`${otp_verification}.messages.resend_success`), type: 'success' });
    } catch (error) {
      setTimer(60);
      setCanResend(false);
      const errorMessage = error?.data?.message ?? t(`${otp_verification}.messages.resend_error`);
      showToast({ message: errorMessage, type: 'error' });
    }
  }

  return (
    <PageBackgroundProvider
      showHeader={true}
      isLoading={isLoading || isVerifyOtpLoader || loading}
      hideBackIcone={{ isVisible: true, iconeColor: colors.black, onPress: () => navigation.goBack() }}
      otherIcons={() => <HeaderRightLogoComponent />}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.container}>
          <CustomText
            text={t(`${otp_verification}.title`)}
            color={colors.black}
            fontSize={fontSize['3xl']}
            fontWeight={'bold'}
          />
          <Text style={styles.endetTextStyle}>
            {t(`${otp_verification}.description`)}{'\n'}{email}{' '}
            <Text
              onPress={() => navigation.goBack()}
              style={styles.changeTextStyle}
            >{'Change'}</Text>
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <CustomText text={""} color={colors.black} fontSize={fontSize.lg} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            style={[styles.loginFormContainer]}
          >
            <Text style={styles.enterOtpTxtStyle}>{t(`${otp_verification}.enter_otp_label`)}</Text>
            <OTPInput
              codes={codes!}
              errorMessages={errorMessages}
              onChangeCode={onChangeCode}
              refs={refs}
            />
            <View style={{ paddingVertical: 20 }}>
              {canResend ? (
                <TouchableOpacity onPress={onResendOTP}>
                  <Text style={[styles.resendBtnText, { color: colors.primary }]}>
                    {t(`${otp_verification}.resend_otp`)}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.resendBtnText}>{t(`${otp_verification}.resend_in`, { seconds: timer })}</Text>)}
            </View>
            <MainCustomButton
              title={t(`${otp_verification}.verify_button`)}
              backgroundColor={colors.primary}
              onPress={onOtpSubmit}
              style={styles.CustomButtonStyle}
              disabled={codes.some(code => code === "")}
            />
          </ScrollView>
        </View>
      </View>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  loginFormContainer: {
    marginTop: 20,
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
  resendBtnText: {
    paddingVertical: 10,
    fontSize: fontSize.lg,
    color: colors.primary,
    fontWeight: '600',
  },
  enterOtpTxtStyle: {
    fontSize: fontSize.lg,
    fontWeight: '400',
    color: colors.black,
    marginBottom: 10
  },
  changeTextStyle: {
    textDecorationLine: 'underline',
    color: colors.primary,
    fontWeight: '600',
    fontSize: fontSize.lg,
  },
  endetTextStyle: {
    marginTop: 10,
    color: colors.black,
    fontSize: fontSize.lg
  }
});

export default LogInOtpScreen;
