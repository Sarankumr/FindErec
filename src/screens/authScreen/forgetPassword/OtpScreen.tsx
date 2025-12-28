import React, { RefObject, useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Keyboard } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomText from '../../../components/CustomText';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors, fontSize } from '../../../themes/theme';
import Header from '../../../components/Header';
import GradientBackground from '../../../components/GradientBackground';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../../components/HeaderRightLogoComponent';
import { OTPInput } from '../../../components/OTPInput';
import LottieView from 'lottie-react-native';
import { useVerifyOtpApiMutation, useResendOtpApiMutation } from '../../../api/endpoints/forgot-password';
import { setAppUserCredentials } from '../../../store/authSlice';
import { useDispatch } from 'react-redux';
import { useToast } from '../../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';




const OtpScreen = ({ route }: any) => {

  const dispatch = useDispatch();
  const { t } = useTranslation();
  const otp_verification = `screens.otp_verification`;
  const { email } = route.params;
  const { showToast } = useToast();
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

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

  const [verifyOtpApi] = useVerifyOtpApiMutation();
  const [resendOtpApi] = useResendOtpApiMutation();

  const [loading, setLoading] = useState(false);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [codes, setCodes] = useState<string[]>(Array(6).fill(""));
  const refs: RefObject<TextInput>[] = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];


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
    try {

      setLoading(true);
      Keyboard.dismiss();

      const otp = codes.join('');

      console.log("Sending OTP verification request:", {
        email,
        otp,
        codes
      });

      const response = await verifyOtpApi({
        email: email,
        otp: otp
      }).unwrap();

      console.log("API Response:", response);

      if (response.status === 'success') {
        dispatch(setAppUserCredentials({ email, password: '' }));
        navigation.navigate('Resetpassword', { email });
      } else {
        showToast({ message: response.message || 'OTP verification failed', type: 'error' });
        console.log("otp error", response);
        setErrorMessages([response.message || 'OTP verification failed']);
      }
    } catch (error) {

      console.error('OTP verification error:', error);
      setErrorMessages(['Invalid OTP. Please try again.']);
      showToast({ message: 'Invalid OTP. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const onResendOTP = async () => {
    try {
      setLoading(true);
      const response = await resendOtpApi({ email }).unwrap();
      // console.log('Resent OTP:', response);
      setTimer(60);
      setCanResend(false);
    } catch (error) {
      console.error('Resend OTP failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <View style={{ flex: 1 }}>
        <Header
          leftComponent={
            <TouchableOpacity
              style={{ padding: 5 }}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={22} color={colors.black} />
            </TouchableOpacity>
          }
          rightComponent={<HeaderRightLogoComponent />}
        />

        <View style={styles.container}>
          <CustomText
            text="OTP Verfication"
            color={colors.black}
            fontSize={fontSize['3xl']}
            fontWeight={'bold'}
          />

          <View style={{ flexDirection: 'row' }}>
            <Text style={styles.endetTextStyle}>
              {t(`${otp_verification}.description`)}{'\n'}{email}{' '}
              <Text
                onPress={() => navigation.goBack()}
                style={styles.changeTextStyle}
              >{'Change'}</Text>
            </Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            style={[styles.loginFormContainer]}>
            <OTPInput
              codes={codes!}
              // errorMessages={errorMessages}
              onChangeCode={onChangeCode}
              refs={refs}
            />
            {canResend ? (
              <TouchableOpacity onPress={onResendOTP}>
                <CustomText
                  text="Resend"
                  color={colors.primary}
                  fontSize={fontSize.lg}
                  fontWeight={'bold'}
                  style={{ marginVertical: 20 }}
                />
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: 'row', marginVertical: 20 }}>
                <CustomText
                  text="Resend OTP in "
                  color={colors.primary}
                  fontSize={fontSize.lg}
                  fontWeight="bold"

                />
                <CustomText
                  text={`${timer}s`}
                  color={colors.black_light2}
                  fontSize={fontSize.lg}
                />
              </View>
            )}

            <MainCustomButton
              title="Verify OTP"
              backgroundColor={colors.primary}
              onPress={onOtpSubmit}
              style={styles.CustomButtonStyle}
              disabled={codes.some(code => code === "")}
            />

          </ScrollView>
        </View>
      </View>
      {loading && (
        <View style={styles.overlay}>
          <View style={styles.loaderContainer}>
            <LottieView
              source={require('../../../assets/animations//loading/loading.json')}
              style={{ width: 50, height: 50, marginBottom: 20 }}
              autoPlay
              loop
            />
          </View>
        </View>
      )}
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  loginFormContainer: {
    marginTop: 20,
    // paddingHorizontal: 10,
    // height: height,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 300,
    height: 300,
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
  forgotTextContainer: {
    padding: 10,
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  signupButtonContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  changeTextStyle: {
    textDecorationLine: 'underline',
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: fontSize.lg,


  },
  sheetText: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: fontSize.xs,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
  },
  agreementContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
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

  openModalButton: {
    padding: 10,
    backgroundColor: '#6200EE',
    borderRadius: 5,
  },
  // buttonText: {
  //   color: '#fff',
  //   fontSize: 16,
  // },
  modalText: {
    fontSize: fontSize['2xl'],
    marginBottom: 20,
  },
  closeButton: {
    padding: 10,
    backgroundColor: '#FF5722',
    borderRadius: 5,
  },
  endetTextStyle: {
    marginTop: 10,
    color: colors.black,
    fontSize: fontSize.lg
  }
});

export default OtpScreen;
