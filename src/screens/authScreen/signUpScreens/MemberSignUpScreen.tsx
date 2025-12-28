import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import GradientBackground from '../../../components/GradientBackground';
import Header from '../../../components/Header';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {colors,fontSize} from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import {Formik} from 'formik';
import * as Yup from 'yup';
import CustomTextInput from '../../../components/CustomTextInput';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../../navigation/AuthStack';


type Props = {
  onNext: () => void; // Add the onNext prop type
};

type ValueProps = {
  fullname: string;
  username: string;
  password: string;
  email: string;
};

const MemberSignUpScreen: React.FC<Props> = ({onNext}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();


  const [tcStatus, setTcStatus] = useState(false);
  const [ppStatus, setPpStatus] = useState(false);

  const handleOnSubmit = (values: ValueProps) => {
    onNext();
  };

  const validationSchema = Yup.object().shape({
    fullname: Yup.string().required('Full Name is required'),
    username: Yup.string().required('Username is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirm_password: Yup.string()
      .oneOf([Yup.ref('password'), ''], 'Passwords must match')
      .required('Confirm password is required'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
  });
  return (
    <GradientBackground>
      <Header
        leftComponent={
          <TouchableOpacity
            style={{paddingHorizontal: 5}}
            onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={22} color={colors.black} />
          </TouchableOpacity>
        }
      />
      <ScrollView
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}>
        <CustomText
          text="New Member Signup"
          fontWeight={'bold'}
          color={colors.black}
          fontSize={fontSize.xl}
        />
        <CustomText
          text="Step 01/05: Basic Details"
          color={colors.black}
          fontSize={fontSize.base}
        />
        <View style={styles.signUpFormContainer}>
          <Formik
            initialValues={{
              fullname: '',
              username: '',
              password: '',
              confirm_password: '',
              email: '',
            }}
            validationSchema={validationSchema}
            onSubmit={values => {
              // console.log(values);
              handleOnSubmit(values);
            }}
            validateOnMount>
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
                <CustomText
                  text="Member Full Name"
                  color={colors.black}
                  fontSize={fontSize.lg}
                />
                <CustomTextInput
                  placeholder="Enter Member Full Name"
                  onChangeText={handleChange('fullname')}
                  onBlur={handleBlur('fullname')}
                  value={values.fullname}
                />
                {touched.fullname && errors.fullname && (
                  <Text style={styles.errorText}>{errors.fullname}</Text>
                )}
                <CustomText
                  text="User Name"
                  color={colors.black}
                  fontSize={fontSize.lg}
                />
                <CustomTextInput
                  placeholder="Enter User Name"
                  onChangeText={handleChange('username')}
                  onBlur={handleBlur('username')}
                  value={values.username}
                />
                {touched.username && errors.username && (
                  <Text style={styles.errorText}>{errors.username}</Text>
                )}

                <CustomText
                  text="Create Password"
                  color={colors.black}
                  fontSize={fontSize.lg}
                />
                <CustomTextInput
                  placeholder="Enter Password"
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  value={values.password}
                  viewEye={true}
                />
                {touched.password && errors.password && (
                  <Text style={styles.errorText}>{errors.password}</Text>
                )}

                <CustomText
                  text="Re-enter same Password"
                  color={colors.black}
                  fontSize={fontSize.lg}
                />
                <CustomTextInput
                  placeholder="Confirm Password"
                  onChangeText={handleChange('confirm_password')}
                  onBlur={handleBlur('confirm_password')}
                  value={values.confirm_password}
                  viewEye={true}
                />
                {touched.confirm_password && errors.confirm_password && (
                  <Text style={styles.errorText}>
                    {errors.confirm_password}
                  </Text>
                )}

                <CustomText
                  text="Email ID"
                  color={colors.black}
                  fontSize={fontSize.lg}
                />
                <CustomTextInput
                  placeholder="Enter Email ID"
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                />
                {touched.email && errors.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}
                 <View style={styles.agreementContainer}>
                    <TouchableOpacity
                      onPress={() => setTcStatus(!tcStatus)}
                      style={styles.checkbox}>
                      <MaterialIcon
                        name={
                          tcStatus ? 'check-box' : 'check-box-outline-blank'
                        }
                        size={24}
                        color={tcStatus ? colors.primary : colors.black_light2}
                      />
                    </TouchableOpacity>
                    <CustomText
                      text="I agree to Terms and Conditions"
                      color={colors.black_light2}
                      fontSize={fontSize.lg}
                    />
                  </View>
                  <View style={styles.agreementContainer}>
                    <TouchableOpacity
                      onPress={() => setPpStatus(!ppStatus)}
                      style={styles.checkbox}>
                      <MaterialIcon
                        name={
                          ppStatus ? 'check-box' : 'check-box-outline-blank'
                        }
                        size={24}
                        color={ppStatus ? colors.primary : colors.black_light2}
                      />
                    </TouchableOpacity>

                    <CustomText
                      text="I agree to Privacy Policy"
                      color={colors.black_light2}
                      fontSize={fontSize.lg}
                    />
                  </View>
                <MainCustomButton
                  title="Save & Continue"
                  backgroundColor={colors.primary}
                  onPress={() => handleSubmit()}
                  style={styles.CustomButtonStyle}
                  disabled={!isValid || !tcStatus || !ppStatus}
                />
                <View style={styles.loginButtonContainer}>
                  <CustomText
                    text="Have an account?"
                    color={colors.textPrimary}
                    fontSize={fontSize.base}
                  />
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Login')}>
                    <CustomText
                      text=" Sign In"
                      color={colors.primary}
                      fontSize={fontSize.base}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </Formik>
        </View>
      </ScrollView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  signUpFormContainer: {
    marginTop: 20,
  },
  errorText: {
    fontSize:fontSize.xs,
    color: 'red',
    marginBottom: 12,
    paddingLeft: 8,
  },
  agreementContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
  loginButtonContainer: {
    flexDirection: 'row',
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
});

export default MemberSignUpScreen;
