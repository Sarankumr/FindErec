import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Keyboard,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomTextInput from '../../../components/CustomTextInput';
import CustomText from '../../../components/CustomText';
import { colors, fontSize } from '../../../themes/theme';
import Header from '../../../components/Header';
import { Formik } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../../components/HeaderRightLogoComponent';
import LottieView from 'lottie-react-native';
import {  useRoute } from '@react-navigation/native';
import { useResetPasswordApiMutation } from '../../../api/endpoints/forgot-password';;
import LoaderComponent from '../../../components/LoaderComponent';


const validationSchema = Yup.object().shape({
  newPassword: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords must match')
    .required('Confirm password is required'),
});

const ResetPassword = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [loading, setLoading] = useState(false);

    const route = useRoute();
    const { email } = route.params;
  
 
  const [resetPassword,{ data, isLoading }] = useResetPasswordApiMutation();

  const onPasswordSubmit = async (values: { newPassword: string, confirmPassword: string }, { resetForm }: any) => {
    try {
      setLoading(true);
      Keyboard.dismiss();

      const response = await resetPassword({
        email,
        password: values.newPassword,
        password_confirmation: values.confirmPassword,
      }).unwrap();

      if (response.status === 'success') {
        resetForm();
        navigation.navigate('ResetSuccess');
      } else {
        Alert.alert('Error', response.message || 'Failed to reset password');
      }
    } catch (error: any) {
      Alert.alert('Error', error.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };


  
  return (
    <GradientBackground>
      <View style={{ flex: 1 }}>
        <Header rightComponent={<HeaderRightLogoComponent />} />
        <View style={styles.container}>
          <CustomText
            text="Reset Password"
            color={colors.black}
            fontSize={fontSize['3xl']}
            fontWeight={'bold'}
          />
          <CustomText
            text="Enter a new password"
            color={colors.black}
            fontSize={fontSize.lg}
            style={{ marginTop: 10 }}
          />
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            style={[styles.loginFormContainer]}>
            <Formik
              validateOnMount={true}
              initialValues={{ newPassword: '', confirmPassword: '' }}
              validationSchema={validationSchema}
              onSubmit={onPasswordSubmit}>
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
                  <CustomText text="New Password" color={colors.black} fontSize={fontSize.lg} />
                  <CustomTextInput
                    placeholder="Enter here"
                    onChangeText={handleChange('newPassword')}
                    onBlur={handleBlur('newPassword')}
                    value={values.newPassword}
                    viewEye={true}
                    maxLength={12}
                  />
                  {touched.newPassword && errors.newPassword && (
                    <Text style={styles.errorText}>{errors.newPassword}</Text>
                  )}
                <View style={{marginVertical:12}}>
                  <CustomText text="Confirm New Password" color={colors.black} fontSize={fontSize.lg}/>
                  <CustomTextInput
                    placeholder="Enter here"
                    onChangeText={handleChange('confirmPassword')}
                    onBlur={handleBlur('confirmPassword')}
                    value={values.confirmPassword}
                    viewEye={true}
                    maxLength={12}
                  />
                  </View>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                  )}

                  <MainCustomButton
                    title="Save New Password"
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
      {isLoading && ( <LoaderComponent visible={isLoading} /> )}
    </GradientBackground>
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
    backgroundColor: 'white'
  },
});

export default ResetPassword;
