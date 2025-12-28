import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import {
  StackNavigationProp,
} from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomTextInput from '../../../components/CustomTextInput';
import CustomText from '../../../components/CustomText';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors, fontSize } from '../../../themes/theme';
import Header from '../../../components/Header';
import {
  BottomSheetComponentRef,
} from '../../../components/BottomSheetComponent';
import { Formik } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../../components/HeaderRightLogoComponent';
import { useDispatch } from 'react-redux';
import ToastComponent from '../../../components/toast/ToastComponent';
import { AppDispatch } from '../../../redux/store/store';
import { useTheme } from '../../../contexts/ThemeContext';
import { useForgotPasswordApiMutation ,useResendOtpApiMutation} from '../../../api/endpoints/forgot-password';
import LoaderComponent from '../../../components/LoaderComponent';
import { useTranslation } from 'react-i18next';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';


const { width, height } = Dimensions.get('window');

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .required('Email is required')
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Invalid email format',
    ), // Ensures it's a valid email
});

const ForgetPassword = () => {


  const { t } = useTranslation();
  const forget_password = `screens.forget_password`;


  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [forgotPasswordApi, { data, isLoading }] = useForgotPasswordApiMutation();


  const onEmailSubmit = async (
    values: {
      email: string;
    },
    { resetForm }: any,
  ) => {
    Keyboard.dismiss();
    try {
      const data = { email: values.email };
      const response = await forgotPasswordApi({ email: values.email }).unwrap();
      if(response.status === 'success'){
        showToast(response?.message ?? t(`${forget_password}.toast.success`), '#14AE5C');
        navigation.navigate('ForgotOtpScreen', { email: values.email });
      } else {
        showToast(response?.message ?? t(`${forget_password}.toast.error`), 'red');
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message ?? t(`${forget_password}.toast.error`);
      showToast(errorMessage, 'red');
    }
  };

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };

  return (
    <PageBackgroundProvider
      showHeader
      isLoading={isLoading}
      otherIcons={<HeaderRightLogoComponent />}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.container}>
          <CustomText
            text={t(`${forget_password}.title`)}
            color={colors.black}
            fontSize={fontSize['3xl']}
            fontWeight={'bold'}
          />
          <CustomText
            text={t(`${forget_password}.subtitle`)}
            color={colors.black}
            fontSize={fontSize.lg}
            style={{ marginTop: 10 }}
          />
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            style={[styles.loginFormContainer]}
          >
            <Formik
              validateOnMount={true}
              initialValues={{ email: '' }}
              validationSchema={validationSchema}
              onSubmit={onEmailSubmit}
            >
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                values,
                errors,
                touched,
                isValid,
              }) => (
                <View>
                  <CustomText text={t(`${forget_password}.email_label`)} color={colors.black} fontSize={fontSize.lg} />
                  <CustomTextInput
                    placeholder={t(`${forget_password}.email_placeholder`)}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    value={values.email}
                    keyboardType='email-address'
                    autoCapitalize='none'
                    placeholderTextColor={colors.black_light}
                  />
                  {touched.email && errors.email && ( <Text style={styles.errorText}>{errors.email}</Text> )}

                  <MainCustomButton
                    title={t(`${forget_password}.reset_password_button`)}
                    backgroundColor={colors.primary}
                    onPress={handleSubmit}
                    style={styles.CustomButtonStyle}
                    disabled={!isValid}
                  />
                </View>
              )}
            </Formik>
          </ScrollView>
        </View>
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
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  loginFormContainer: {
    marginTop: 20,
  },
  errorText: {
    fontSize: fontSize.xs,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
});

export default ForgetPassword;
