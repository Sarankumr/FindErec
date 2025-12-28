import React, { useState, useEffect } from 'react';
import { View, Text, Alert, Image, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView } from 'react-native';
import GradientBackground from '../../../components/GradientBackground';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { useSaveUserInfoMutation } from '../../../api/Groupendpoints/Userinfoapi';
import { ErecGroupInfoParams } from './ErecGroupInfo';
import { useToast } from '../../../contexts/ToastContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import { setToken, setUserRole } from '../../../store/authSlice';
import StorageService from '../../../utils/storageService';
import LoaderComponent from '../../../components/LoaderComponent';
import { Platform } from 'react-native';
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../utils/utils';
import { RootState } from '../../../store/store';


const MyUserInfo = ({ navigation, route }: { navigation: any, route: { params: ErecGroupInfoParams & { option: string } } }) => {

  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { schoolName, schoolState, schoolType, schoolCity, schoolId, newSchoolStatus, new_school_name, apiResponse, option } = route.params;
  const token = useSelector((state: RootState) => state.auth.token);
  // console.log("Received params:", { apiResponse, schoolName, schoolState, schoolType, schoolCity, schoolId, newSchoolStatus, new_school_name, token, option  });

  const [Schoolname, setSchoolname] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isEmailDisabled, setIsEmailDisabled] = useState(false);

  const [isDisabled, setIsDisabled] = useState(false);

  const [saveUserInfo, { isLoading, isSuccess, isError, error }] = useSaveUserInfoMutation();

  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');


    if (cleaned.length !== 10) return null;

    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const validatePrimaryPhone = (text) => {
    const digitsOnly = text.replace(/\D/g, '');
    if (digitsOnly.length > 10){
       setPrimaryPhone(formatEnteredPhoneNumber(digitsOnly));
       return;
    }

    const formatted = digitsOnly.length === 10
      ? formatEnteredPhoneNumber(digitsOnly)
      : digitsOnly;

    setPrimaryPhone(formatted);
    setErrors(prev => ({
      ...prev,
      primaryPhone: digitsOnly.length === 10 ? '' : 'Must be 10 digits'
    }));
  };

  const validateSecondaryPhone = (text) => {

    const digitsOnly = text.replace(/\D/g, '');

    if (digitsOnly.length > 10) {
      setSecondaryPhone(formatEnteredPhoneNumber(digitsOnly));
      return;
    }


    const formattedText = digitsOnly.length === 10
      ? formatPhoneNumber(digitsOnly)
      : digitsOnly;

    setSecondaryPhone(formattedText);
    setErrors(prev => ({
      ...prev,
      secondaryPhone: text.length > 0 && digitsOnly.length !== 10
        ? 'Must be 10 digits'
        : ''
    }));
  };



  const validateFirstName = (text) => {
    setFirstName(text);



    if (!/^[A-Za-z\s]*$/.test(text)) {
      setErrors(prev => ({ ...prev, firstName: 'Only letters are allowed' }));
      return;
    }

    if (text.length > 20) {
      setErrors(prev => ({ ...prev, firstName: 'Name cannot be more than 20 characters' }));
      return;
    }

    setErrors(prev => ({ ...prev, firstName: '' }));
  };
  const validateLastName = (text) => {
    setLastName(text);



    if (!/^[A-Za-z\s]*$/.test(text)) {
      setErrors(prev => ({ ...prev, lastName: 'Only letters are allowed' }));
      return;
    }

    if (text.length > 20) {
      setErrors(prev => ({ ...prev, lastName: 'Name cannot be more than 20 characters' }));
      return;
    }

    setErrors(prev => ({ ...prev, lastName: '' }));
  };



  const validateEmail = (text) => {
    setEmail(text);

    const emailRegex = /^[a-zA-Z0-9]+([._-][0-9a-zA-Z]+)*@[a-zA-Z0-9]+([.-][0-9a-zA-Z]+)*\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(text)) {
      setErrors((prevErrors) => ({ ...prevErrors, email: 'Enter a valid email (e.g, user@gmail.com)' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, email: '' }));
    }
  };




  const validatePassword = (text) => {
    if (text.length > 12) {
      setErrors(prev => ({ ...prev, password: 'Max 12 characters' }));
      return;
    }

     const isValid = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/.test(text);

    setPassword(text);
    setErrors(prev => ({
      ...prev,
      password: isValid ? '' : 'Requires 1 uppercase, 1 lowercase, 1 special char, 1 number'
    }));
  };


  const validateConfirmPassword = (text) => {

    if (text.length > 12) {
      setConfirmPassword(text.slice(0, 12));
      setErrors(prev => ({
        ...prev,
        confirmPassword: 'Cannot exceed 12 characters'
      }));
      return;
    }

    setConfirmPassword(text);

    if (text && text !== password) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: 'Passwords does not match'
      }));
    } else {
      setErrors(prev => ({
        ...prev,
        confirmPassword: text.length ? '' : 'Please confirm password'
      }));
    }
  };

  const validateSchoolName = (text) => {
  setSchoolname(text);

  if (!text.trim()) {
    setErrors((prev) => ({
      ...prev,
      schoolName: 'School name is required',
    }));
  } else {
    setErrors((prev) => ({
      ...prev,
      schoolName: '',
    }));
  }
};


  const isFormValid =
    firstName &&
    lastName &&
    email &&
    primaryPhone &&
    password &&
    confirmPassword &&
    Object.values(errors).every((error) => !error);



  const handleSubmit = async () => {

    if (!isFormValid) {
      console.warn('Form is not valid');
      return;
    }
    const userId = await StorageService.getUserId();
    let dataToSend;

    if (option === 'district') {
      dataToSend = {
        admin_org_name: Schoolname,
        first_name: firstName,
        last_name: lastName,
        email,
        primary_phone: primaryPhone,
        secondary_phone: secondaryPhone,
        password,
        confirm_password: confirmPassword,
        erecGroupInfoDataSession: {
          option: 'district',
          displayDistrictCityName: schoolName,
          districtState: schoolState,
          districtCity: schoolId,
          terms: 1,
          privacy: 1
        }
      };
    } else if (option === 'group') {
      dataToSend = {
        admin_org_name: Schoolname,
        first_name: firstName,
        last_name: lastName,
        email,
        primary_phone: primaryPhone,
        secondary_phone: secondaryPhone,
        password,
        confirm_password: confirmPassword,
        erecGroupInfoDataSession: {
          option: 'group',
          cityName: schoolCity,
          stateName: schoolState,
          terms: 1,
          privacy: 1
        }
      };
    } else {
      dataToSend = {
        admin_org_name: Schoolname,
        first_name: firstName,
        last_name: lastName,
        email,
        primary_phone: primaryPhone,
        secondary_phone: secondaryPhone,
        password,
        confirm_password: confirmPassword,
        erecGroupInfoDataSession: {
          option: 'school',
          schoolType: schoolType,
          schoolState: schoolState,
          schoolCity: Number(schoolCity),
          schoolName: newSchoolStatus === 1 ? '' : String(schoolId),
          newSchoolStatus: newSchoolStatus === 1 ? 1 : "",
          new_school_name: newSchoolStatus === 1 ? Schoolname : '',
          terms: 1,
          privacy: 1
        }
      };
    }

    // console.log('sendadata=====>>>>', dataToSend, userId, token);
    try {
      const result = await saveUserInfo({ body: dataToSend, userId: userId }).unwrap();
      if (result.status === 'success') {
        // console.log('Success: myuserinfo result', result);
        // console.log("token", result?.token);
        StorageService.saveUserId(result?.userId ?? '');
        setIsDisabled(true);
        AsyncStorage.setItem('token', result?.token);
        dispatch(setToken(result?.token ?? ''));
        dispatch(setUserRole(result?.userRole ?? ''));
        showToast({ message: result.message, type: 'success' });
        setIsEmailDisabled(true);
        navigation.navigate('GeneralInfo', { schoolName: Schoolname, newSchoolStatus: newSchoolStatus, userAccountType: option, schoolType });
        setIsEmailDisabled(true);
      } else {
        showToast({ message: result.message, type: 'error' });
        console.warn('Unexpected response format:', result);
      }
    } catch (error: any) {
      console.error('Failed to save user info:', error);

      let errorMessage = 'Something went wrong';

      if (error?.data?.errors && Array.isArray(error.data.errors) && error.data.errors.length > 0) {
        errorMessage = error.data.errors[0]; 
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      showToast({ message: errorMessage, type: 'error' });
    }
  };


  

  useEffect(() => {
    if (newSchoolStatus === 1) {
      setSchoolname(new_school_name || '');
    } else {
      setSchoolname(schoolName || '');
    }
  }, [newSchoolStatus, new_school_name, schoolName]);


  // const AccountType = {
  //   public: { label: 'School Name', value: 'public', title: 'School Enrollment' },
  //   private: { label: 'School Name', value: 'private', title: 'School Enrollment' },
  //   childcare: { label: 'Child Care Name', value: 'childcare', title: 'Child Care Enrollment' },
  //   college: { label: 'College / University Name', value: 'college', title: 'College / University Enrollment' },
  //   charter: { label: 'School Name', value: 'charter', title: 'School Enrollment' },
  //   group: { label: 'Organization Name', value: 'group', title: 'Organization Enrollment' },
  // };
const AccountType = {
  public: { label: 'School Name', title: 'School Enrollment' },
  private: { label: 'School Name', title: 'School Enrollment' },
  charter: { label: 'School Name', title: 'School Enrollment' },
  college: { label: 'College / University Name', title: 'College / University Enrollment' },
  childcare: { label: 'Child Care Name', title: 'Child Care Enrollment' },
  district: { label: 'District Name', title: 'District Enrollment' },
  group: { label: 'Organization Name', title: 'Organization Enrollment' }
};

  return (
    <View style={{ flex: 1 }}>
      <GradientBackground>
        <View style={styles.container}>
          <HeaderMenuLogo />
          <View style={{ flexDirection: 'row', alignItems: 'center', }}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={30} color={colors.primary} />
            </TouchableOpacity>
            <CustomText
              style={{ marginLeft: 12 }}
             text={AccountType[schoolType]?.title ?? 'Enrollment'}
              fontSize={18}
              fontWeight="bold"
              color={colors.black}
            />
          </View>

          <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
             style={{ flex: 1 }}
             keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            >

          <ScrollView style={styles.scrollViewContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.smallCard}>
              <FloatingLabelInput
                label={AccountType[schoolType]?.label ?? 'Name'}
                value={Schoolname}
                // onChangeText={(text) => setSchoolname(text)}
                onChangeText={validateSchoolName}
                showAsterisk
                keyboardType='default'
                style={{ marginTop: 10 }}
                editable={newSchoolStatus === 1}
                backgroundColor={newSchoolStatus === 1 ? colors.white : colors.black_light3}
              />
              {errors.schoolName ? (
                <Text style={{ color: 'red', fontSize: 13 }}>
                  {errors.schoolName}
                </Text>
              ) : null}
            </View>

            <View style={styles.userInfoContainer}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 7 }}>
                <Icon name="person-outline" size={26} color={colors.primary} style={{ marginRight: 8 }} />
                <CustomText text="My User Information" fontSize={18} fontWeight="bold" color={colors.black} />
              </View>
              <View style={{ height: 1, backgroundColor: colors.black_light3, marginVertical: 6 }} />

              <FloatingLabelInput
                label="Group Admin First Name"
                value={firstName}
                onChangeText={validateFirstName}
                showAsterisk
                error={errors.firstName}
              />

              <FloatingLabelInput
                label="Last Name"
                value={lastName}
                onChangeText={validateLastName}
                showAsterisk
                error={errors.lastName}
              />

              <FloatingLabelInput
                label="Email/Username"
                value={email}
                onChangeText={validateEmail}
                showAsterisk
                editable={!isEmailDisabled} 
                error={errors.email}
                keyboardType='email-address'
                backgroundColor={isEmailDisabled ? colors.black_light3 : colors.white}
              />

              <FloatingLabelInput
                isContact
                label="Primary Phone"
                icon='contacts-outline'
                value={primaryPhone}
                onChangeText={validatePrimaryPhone}
                keyboardType="phone-pad"
                showAsterisk
                maxLength={12}
                error={errors.primaryPhone}
              />
              <FloatingLabelInput
                isContact
                label="Secondary Phone"
                icon="contacts-outline"
                value={secondaryPhone}
                onChangeText={validateSecondaryPhone}
                keyboardType="phone-pad"
                maxLength={12}
                error={errors.secondaryPhone}
              />

              <FloatingLabelInput
                label="Set Password"
                value={password}
                onChangeText={validatePassword}
                isPassword
                showAsterisk
                error={errors.password}
              />

              <FloatingLabelInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={validateConfirmPassword}
                isPassword
                showAsterisk
                error={errors.confirmPassword}
              />

              <Text style={{ color: colors.primary, marginTop: 10 }}>* Indicates a required field</Text>
            </View>
          </ScrollView>
          </KeyboardAvoidingView>

          <View style={styles.btnContainerStyle}>
            <MainCustomButton
              title="Go Back"
              backgroundColor={colors.white}
              onPress={() => navigation.goBack()}
              style={styles.CustomButton1Style}
              textStyle={{ color: colors.black }}
              icon="arrow-back"
              iconColor={colors.black}
            />
            <MainCustomButton
              title={'Save & Continue'}
              backgroundColor={isFormValid && !isLoading ? colors.primary : colors.black_light2a}
              style={styles.CustomButton2Style}
              onPress={handleSubmit}
              disabled={!isFormValid || isLoading}
            />

          </View>
        </View>
      </GradientBackground>
      <LoaderComponent visible={isLoading} />
    </View>
  );
};

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
  },
  inputContainer: {
    marginTop: 10,
  },
  loaderWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  userInfoContainer: {
    padding: 10,
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 5
  },
  topheader: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    marginVertical: 25,
  },
  logo: {
    marginRight: 17,
    width: '50%',
    height: '100%',
    resizeMode: 'cover',
  },
  smallCard: {
    marginVertical: 20,
    backgroundColor: colors.white,
    paddingBottom: 10,
    padding: 7,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderColor: '#ddd',
    justifyContent: 'center',
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  CustomButton1Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '50%',
  },

  CustomButton2Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '50%',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginTop: 5,
  },
  btnContainerStyle: {
    // zIndex: 1, 
    flexDirection: 'row',
    gap: 10,
    marginLeft: 10,
    marginHorizontal: 10,
    justifyContent: 'center',
    paddingBottom: Platform.OS === 'ios' ? 15 : 5,
  },
  container: {
    flex: 1,
    paddingHorizontal: 10,
    // marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10,
  },
  scrollViewContainer: {
    flex: 1,
    paddingBottom: 5
  }
});

export default MyUserInfo;