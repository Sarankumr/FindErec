import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, Platform, Text, Keyboard } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useToast } from '../../../../../contexts/ToastContext';
import {
  useGeneralInfoQuery,
  useSaveAdminGeneralInfoMutation,
} from '../../../../../api/endpoints/group-admin/group-info';
import { fetchCities, fetchStates } from '../../../../../api/Groupendpoints/Stateslice';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import KeyboardAvoidingScrollView from '../../../../../components/KeyboardAvoidingScrollView';
import Accordion from '../../../../../components/Accordion';
import CustomDropDown from '../../../../../components/CustomDropDown';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import { colors } from '../../../../../themes/theme';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight, formatEnteredPhoneNumber } from '../../../../../utils/utils';


// Validation Schema
const validationSchema = Yup.object().shape({
  primaryAddressLine1: Yup.string()
    .required('Address Line 1 is required'),
  // .max(20, 'Address Line 1 must be 20 characters or less'),
  primaryAddressLine2: Yup.string().max(100, 'Address Line 2 must be 100 characters or less'),
  primaryState: Yup.string().required('State is required'),
  primaryCity: Yup.string().required('City is required'),
  primaryZipcode: Yup.string()
    .matches(/^\d{5}$/, 'Zip code must be exactly 5 digits')
    .required('Zip code is required'),
  zipCodeSecondary: Yup.string()
    .matches(/^\d{4}$/, 'Zip code extension must be exactly 4 digits')
    .optional('Zip code extension is required'),
  primaryPhone: Yup.string()
    .matches(/^\d{3}-\d{3}-\d{4}$/, 'Must be in XXX-XXX-XXXX format')
    .required('Primary phone is required'),
  secondaryPhone: Yup.string().matches(/^\d{3}-\d{3}-\d{4}$/, 'Must be in XXX-XXX-XXXX format'),
  billingAddressLine1: Yup.string()
    .required('Address Line 1 is required'),
  // .max(20, 'Address Line 1 must be 20 characters or less'),
  billingAddressLine2: Yup.string().max(100, 'Address Line 2 must be 100 characters or less'),
  billingState: Yup.string().required('State is required'),
  billingCity: Yup.string().required('City is required'),
  billingZipcode: Yup.string()
    .matches(/^\d{5}$/, 'Zip code must be exactly 5 digits')
    .required('Zip code is required'),
  billingZipCodeSecondary: Yup.string()
    .matches(/^\d{4}$/, 'Zip code extension must be exactly 4 digits')
    .optional('Zip code extension is required'),
  billingPhonePrimary: Yup.string().matches(/^\d{3}-\d{3}-\d{4}$/, 'Enter a valid phone number'),
  billingPhoneSecondary: Yup.string().matches(/^\d{3}-\d{3}-\d{4}$/, 'Enter a valid phone number'),
  faxNumber: Yup.string().matches(/^\d{3}-\d{3}-\d{4}$/, 'Enter a valid fax number'),
  websiteUrl: Yup.string()
    .matches(
      /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}([\/\w\.-]*)*\/?$/,
      'Must be a valid URL'
    )
    .nullable(),
});

const AdminGroupInfo = ({ route }) => {
  const [keyboardEdit, setKeyboardEdit] = useState(false);
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const navigation = useNavigation();
  const { states, cities } = useSelector((state) => state.states);
  const selectedSchoolType = useSelector((state) => state.states.selectedSchoolType);
  const { data, isLoading: isGetLoading } = useGeneralInfoQuery();
  const [saveGeneralInfo, { isLoading }] = useSaveAdminGeneralInfoMutation();
  const generalInfoData = data?.data;

  // console.log('generalInfoData', generalInfoData);
  // const [showOrAddNewText, setShowOrAddNewText] = useState(true);

  const [isEditEnabele, setISEditEnable] = useState(false);
  const [primaryState, setPrimaryState] = useState('');
  const [billingState, setBillingState] = useState('');
  const [primaryCity, setPrimaryCity] = useState('');
  const [billingCity, setBillingCity] = useState('');
  // const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [isStateFocus, setStateIsFocus] = useState(false);
  const [isCityFocus, setCityIsFocus] = useState(false);
  const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [showOrAddNewText, setShowOrAddNewText] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [expanded, setExpanded] = useState({
    primaryAddress: true,
    billingAddress: false,
    otherInformation: false,
  });

  // Fetch states on mount
  useEffect(() => {
    dispatch(fetchStates());
  }, [dispatch]);

  // Fetch cities when primaryState changes
  useEffect(() => {
    if (primaryState) {
      dispatch(fetchCities({ stateCode: primaryState, optionValue: 'general' }));
    }
  }, [dispatch, primaryState]);

  // Fetch cities when billingState changes
  useEffect(() => {
    if (billingState) {
      dispatch(fetchCities({ stateCode: billingState, optionValue: 'general' }));
    }
  }, [dispatch, billingState]);

  // Initialize formik values and states when generalInfoData is available
  useEffect(() => {
    if (generalInfoData?.getCompany && !isEditing) {
      // console.log('useEffect running, isEditing:', isEditing);
      const company = generalInfoData.getCompany;
      setPrimaryState(company.state_code || '');
      setPrimaryCity(company.city || '');
      setBillingState(company.billing_state || company.state_code || '');
      setBillingCity(company.billing_city || company.city || '');
      setShowSecondaryAddress(company.same_as_address !== '1');
      formik.setValues({
        primaryAddressLine1: company.address_1 || '',
        primaryAddressLine2: company.address_2 || '',
        primaryState: company.state_name || '',
        primaryCity: company.city || '',
        primaryZipcode: company.zip || '',
        zipCodeSecondary: company.zip_3 || '',
        primaryPhone: company.phone || '',
        secondaryPhone: company.secondary_phone || '',
        sameAsPrimary: company.same_as_address === '1',
        billingAddressLine1: company.billing_address_1 || company.address_1 || '',
        billingAddressLine2: company.billing_address_2 || company.address_2 || '',
        billingState: company.billing_state || company.state_name || '',
        billingCity: company.billing_city || company.city || '',
        billingZipcode: company.billing_zip || company.zip || '',
        billingZipCodeSecondary: company.billing_zip_3 || company.zip_3 || '',
        billingPhonePrimary: company.billing_phone || company.phone || '',
        billingPhoneSecondary: company.billing_secondary_phone || company.secondary_phone || '',
        faxNumber: company.fax || '',
        websiteUrl: company.website || '',
        accountType: company.account_type || '',
      });
    }
  }, [generalInfoData, isEditing]);

  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const clearBillingFields = () => {
    formik.setValues({
      ...formik.values,
      billingAddressLine1: '',
      billingAddressLine2: '',
      billingState: '',
      billingCity: '',
      billingZipcode: '',
      billingZipCodeSecondary: '',
      billingPhonePrimary: '',
      billingPhoneSecondary: '',
    });
    setBillingState('');
    setBillingCity('');
    formik.setFieldValue('sameAsPrimary', false);
  };
  const handleSameAsPrimaryToggle = (isChecked) => {
    // console.log('Toggling sameAsPrimary, current:', formik.values.sameAsPrimary, 'new:', isChecked);
    if (isChecked) {
      // When checked, copy primary fields to billing and hide secondary address
      formik.setValues({
        ...formik.values,
        sameAsPrimary: true,
        billingAddressLine1: formik.values.primaryAddressLine1,
        billingAddressLine2: formik.values.primaryAddressLine2,
        billingState: formik.values.primaryState,
        billingCity: formik.values.primaryCity,
        billingZipcode: formik.values.primaryZipcode,
        billingZipCodeSecondary: formik.values.zipCodeSecondary,
        billingPhonePrimary: formik.values.primaryPhone,
        billingPhoneSecondary: formik.values.secondaryPhone,
      });
      setBillingState(primaryState);
      setBillingCity(primaryCity);
      setShowSecondaryAddress(false);
      setShowOrAddNewText(true);
    } else {
      // When unchecked, clear billing fields and show secondary address
      formik.setValues({
        ...formik.values,
        sameAsPrimary: false,
        billingAddressLine1: '',
        billingAddressLine2: '',
        billingState: '',
        billingCity: '',
        billingZipcode: '',
        billingZipCodeSecondary: '',
        billingPhonePrimary: '',
        billingPhoneSecondary: '',
      });
      setBillingState('');
      setBillingCity('');
      setShowSecondaryAddress(true);
      setShowOrAddNewText(false);
    }
  };

  // console.log('isEditEnabele:', isEditEnabele);
  const formik = useFormik({
    initialValues: {
      primaryAddressLine1: '',
      primaryAddressLine2: '',
      primaryState: '',
      primaryCity: '',
      primaryZipcode: '',
      zipCodeSecondary: '',
      primaryPhone: '',
      secondaryPhone: '',
      sameAsPrimary: false,
      billingAddressLine1: '',
      billingAddressLine2: '',
      billingState: '',
      billingCity: '',
      billingZipcode: '',
      billingZipCodeSecondary: '',
      billingPhonePrimary: '',
      billingPhoneSecondary: '',
      faxNumber: '',
      websiteUrl: '',
      accountType: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        Keyboard.dismiss();
        const payload = {
          admin_org_name: generalInfoData?.schoolName || generalInfoData?.getCompany?.name || '',
          address_line1: values.primaryAddressLine1,
          address_line2: values.primaryAddressLine2,
          zip_code: values.primaryZipcode,
          zip_code_secondary: values.zipCodeSecondary,
          city: values.primaryCity,
          state: primaryState,
          primary_phone: values.primaryPhone,
          secondary_phone: values.secondaryPhone,
          same_as_primary: values.sameAsPrimary ? '1' : '0',
          ...(values.sameAsPrimary
            ? {}
            : {
              billing_address_line1: values.billingAddressLine1,
              billing_address_line2: values.billingAddressLine2,
              billing_zip_code: values.billingZipcode,
              billing_zip_code_secondary: values.billingZipCodeSecondary,
              billing_city: values.billingCity,
              billing_state: billingState,
              billing_primary_phone: values.billingPhonePrimary,
              billing_secondary_phone: values.billingPhoneSecondary,
            }),
          fax_number: values.faxNumber,
          web_url: values.websiteUrl,
        };

        const response = await saveGeneralInfo(payload).unwrap();
        if (response.status === 'success') {
          setISEditEnable(false);
          setIsEditing(false);
          showToast({ message: response.message, type: 'success' });
        } else {
          showToast({ message: response.message, type: 'error' });
        }
      } catch (error) {
        showToast({ message: error.data?.message || 'An error occurred', type: 'error' });
      }
    },
    validateOnMount: true,
    validateOnBlur: true,
    enableReinitialize: true,
  });


  return (
    <GradientBackground>

      <View style={styles.container}>
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', gap: 0, alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialIcons name="arrow-back" size={30} color={colors.primary} />
            </TouchableOpacity>
            <CustomText
              text="General Information"
              fontSize={18}
              fontWeight="bold"
              color={colors.black}
              style={{ marginLeft: 12 }}
            />
          </View>

          {!isEditEnabele && (
            <TouchableOpacity
              onPress={() => {
                setISEditEnable(true);
                // console.log('Edit mode enabled, isEditEnabele:', true);
              }}
              style={{ marginRight: 10 }}
            >
              <MaterialComIcons name="square-edit-outline" size={26} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          style={styles.accordionScrollView}
          contentContainerStyle={styles.accordionContent}
          keyboardShouldPersistTaps="handled"
        >
          <>
            <Accordion
              title="Primary Address"
              icon="pin"
              isExpanded={expanded.primaryAddress}
              onToggle={() =>
                setExpanded((prev) => ({ ...prev, primaryAddress: !prev.primaryAddress }))
              }
            >
              <View style={styles.horizontalLine} />
              <FloatingLabelInput
                label="Address Line 1"
                value={formik.values.primaryAddressLine1}
                onChangeText={formik.handleChange('primaryAddressLine1')}
                onBlur={formik.handleBlur('primaryAddressLine1')}
                error={formik.touched.primaryAddressLine1 && formik.errors.primaryAddressLine1}
                showAsterisk
                editable={isEditEnabele}
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
              />
              <FloatingLabelInput
                label="Address Line 2"
                value={formik.values.primaryAddressLine2}
                onChangeText={formik.handleChange('primaryAddressLine2')}
                onBlur={formik.handleBlur('primaryAddressLine2')}
                error={formik.touched.primaryAddressLine2 && formik.errors.primaryAddressLine2}
                editable={isEditEnabele}
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
              />
              <View style={styles.dropdownContainer}>
                <CustomDropDown
                  label="State"
                  style={[styles.dropdown, isStateFocus && { borderColor: 'blue' }]}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  iconStyle={styles.iconStyle}
                  data={states.map((state) => ({
                    label: state.state_name,
                    value: state.state_code,
                  }))}
                  placeholder="Select State"
                  value={formik.values.primaryState}
                  showAsterisk
                  onFocus={() => setStateIsFocus(true)}
                  onBlur={() => setStateIsFocus(false)}
                  selectedItem={(item) => {
                    setPrimaryState(item.value);
                    formik.setFieldValue('primaryState', item.label);
                    setPrimaryCity('');
                    formik.setFieldValue('primaryCity', '');
                  }}
                  disabled={!isEditEnabele}
                  backgroundColor={!isEditEnabele ? 'white' : '#D9D9D9'}
                />
              </View>
              <View style={styles.dropdownContainer}>
                <CustomDropDown
                  label="City"
                  style={[styles.dropdown, isCityFocus && { borderColor: 'blue' }]}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  iconStyle={styles.iconStyle}
                  data={cities.map((city) => ({ label: city.name, value: city.name }))}
                  placeholder="Select City"
                  value={primaryCity}
                  showAsterisk
                  onFocus={() => setCityIsFocus(true)}
                  onBlur={() => setCityIsFocus(false)}
                  selectedItem={(item) => {
                    setPrimaryCity(item.value);
                    formik.setFieldValue('primaryCity', item.value);
                  }}
                  disabled={!isEditEnabele}
                  backgroundColor={!isEditEnabele ? 'white' : '#D9D9D9'}
                />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <FloatingLabelInput
                    label="Zipcode"
                    onChangeText={formik.handleChange('primaryZipcode')}
                    onBlur={formik.handleBlur('primaryZipcode')}
                    value={formik.values.primaryZipcode}
                    showAsterisk
                    error={formik.touched.primaryZipcode && formik.errors.primaryZipcode}
                    keyboardType="numeric"
                    maxLength={5}
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                </View>
                <View style={{ justifyContent: 'center', paddingHorizontal: 5 }}>
                  <CustomText text="-" fontSize={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <FloatingLabelInput
                    label="E.g. 0007"
                    onChangeText={formik.handleChange('zipCodeSecondary')}
                    onBlur={formik.handleBlur('zipCodeSecondary')}
                    value={formik.values.zipCodeSecondary}

                    error={formik.touched.zipCodeSecondary && formik.errors.zipCodeSecondary}
                    keyboardType="numeric"
                    maxLength={4}
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                </View>
              </View>
              <FloatingLabelInput
                label="Primary Phone Number"
                onChangeText={(text) =>
                  formik.setFieldValue('primaryPhone', formatPhoneNumber(text))
                }
                onBlur={formik.handleBlur('primaryPhone')}
                isContact
                value={formik.values.primaryPhone}
                showAsterisk
                keyboardType='phone-pad'
                icon="contacts-outline"
                error={formik.touched.primaryPhone && formik.errors.primaryPhone}
                maxLength={14}
                editable={isEditEnabele}
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
              />
              <FloatingLabelInput
                label="Secondary Phone Number"
                height={52}
                keyboardType='phone-pad'
                onChangeText={(text) =>
                  formik.setFieldValue('secondaryPhone', formatPhoneNumber(text))
                }
                onBlur={formik.handleBlur('secondaryPhone')}
                value={formik.values.secondaryPhone}
                icon="contacts-outline"
                error={formik.touched.secondaryPhone && formik.errors.secondaryPhone}
                maxLength={14}
                isContact
                editable={isEditEnabele}
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
              />
              <CustomText
                text="* Indicates a required field"
                color={colors.primary}
                style={{ marginVertical: 10 }}
              />
            </Accordion>

            {/* Billing Address */}
            <Accordion
              title="Billing Address"
              icon="credit-card"
              isExpanded={expanded.billingAddress}
              onToggle={() =>
                setExpanded((prev) => ({ ...prev, billingAddress: !prev.billingAddress }))
              }
            >
              <View style={styles.horizontalLine1} />
              {showSecondaryAddress && (
                <>
                  <View style={styles.horizontalLine} />
                  <FloatingLabelInput
                    label="Address Line 1"
                    value={formik.values.billingAddressLine1}
                    onChangeText={formik.handleChange('billingAddressLine1')}
                    onBlur={formik.handleBlur('billingAddressLine1')}
                    error={
                      formik.touched.billingAddressLine1 && formik.errors.billingAddressLine1
                    }
                    showAsterisk
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                  <FloatingLabelInput
                    label="Address Line 2"
                    value={formik.values.billingAddressLine2}
                    onChangeText={formik.handleChange('billingAddressLine2')}
                    onBlur={formik.handleBlur('billingAddressLine2')}
                    error={
                      formik.touched.billingAddressLine2 && formik.errors.billingAddressLine2
                    }
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                  <View style={styles.dropdownContainer}>
                    <CustomDropDown
                      label="State"
                      showAsterisk
                      style={[styles.dropdown, isStateFocus && { borderColor: 'blue' }]}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.selectedTextStyle}
                      inputSearchStyle={styles.inputSearchStyle}
                      iconStyle={styles.iconStyle}
                      data={states.map((state) => ({
                        label: state.state_name,
                        value: state.state_code,
                      }))}
                      placeholder="Select State"
                      value={formik.values.billingState}
                      onFocus={() => setStateIsFocus(true)}
                      onBlur={() => setStateIsFocus(false)}
                      selectedItem={(item) => {
                        setBillingState(item.value);
                        formik.setFieldValue('billingState', item.label);
                        setBillingCity('');
                        formik.setFieldValue('billingCity', '');

                      }}
                      disabled={!isEditEnabele}
                      backgroundColor={!isEditEnabele ? 'white' : '#D9D9D9'}
                    />
                  </View>
                  <View style={styles.dropdownContainer}>
                    <CustomDropDown
                      label="City"
                      showAsterisk
                      style={[styles.dropdown, isCityFocus && { borderColor: 'blue' }]}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.selectedTextStyle}
                      inputSearchStyle={styles.inputSearchStyle}
                      iconStyle={styles.iconStyle}
                      data={cities.map((city) => ({ label: city.name, value: city.name }))}
                      placeholder="Select City"
                      value={billingCity}
                      onFocus={() => setCityIsFocus(true)}
                      onBlur={() => setCityIsFocus(false)}
                      selectedItem={(item) => {
                        setBillingCity(item.value);
                        formik.setFieldValue('billingCity', item.value);
                      }}
                      disabled={!isEditEnabele}
                      backgroundColor={!isEditEnabele ? 'white' : '#D9D9D9'}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <FloatingLabelInput
                        label="Zipcode"
                        onChangeText={formik.handleChange('billingZipcode')}
                        onBlur={formik.handleBlur('billingZipcode')}
                        value={formik.values.billingZipcode}
                        showAsterisk
                        error={formik.touched.billingZipcode && formik.errors.billingZipcode}
                        keyboardType="numeric"
                        maxLength={5}
                        editable={isEditEnabele}
                        backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                      />
                    </View>
                    <View style={{ justifyContent: 'center', paddingHorizontal: 5 }}>
                      <CustomText text="-" fontSize={20} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <FloatingLabelInput
                        label="E.g. 0007"
                        onChangeText={formik.handleChange('billingZipCodeSecondary')}
                        onBlur={formik.handleBlur('billingZipCodeSecondary')}
                        value={formik.values.billingZipCodeSecondary}

                        error={
                          formik.touched.billingZipCodeSecondary &&
                          formik.errors.billingZipCodeSecondary
                        }
                        keyboardType="numeric"
                        maxLength={4}
                        editable={isEditEnabele}
                        backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                      />
                    </View>
                  </View>
                  <FloatingLabelInput
                    label="Primary Phone Number"
                    isContact
                    keyboardType='phone-pad'
                    showAsterisk
                    onChangeText={(text) =>
                      formik.setFieldValue('billingPhonePrimary', formatPhoneNumber(text))
                    }
                    onBlur={formik.handleBlur('billingPhonePrimary')}
                    value={formik.values.billingPhonePrimary}
                    icon="contacts-outline"
                    error={
                      formik.touched.billingPhonePrimary && formik.errors.billingPhonePrimary
                    }
                    maxLength={14}
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                  <FloatingLabelInput
                    label="Secondary Phone Number"
                    isContact
                    keyboardType='phone-pad'
                    onChangeText={(text) =>
                      formik.setFieldValue('billingPhoneSecondary', formatPhoneNumber(text))
                    }
                    onBlur={formik.handleBlur('billingPhoneSecondary')}
                    value={formik.values.billingPhoneSecondary}
                    icon="contacts-outline"
                    error={
                      formik.touched.billingPhoneSecondary &&
                      formik.errors.billingPhoneSecondary
                    }
                    maxLength={14}
                    editable={isEditEnabele}
                    backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                  />
                </>
              )}
              <View style={styles.agreementContainer}>
                <TouchableOpacity
                  disabled={!isEditEnabele}
                  onPress={() => {
                    const newValue = !formik.values.sameAsPrimary;
                    handleSameAsPrimaryToggle(newValue);
                  }}
                  style={styles.checkbox}
                >
                  <MaterialIcons
                    name={formik.values.sameAsPrimary ? 'check-box' : 'check-box-outline-blank'}
                    size={24}
                    color={
                      !isEditEnabele
                        ? colors.black_light3
                        : formik.values.sameAsPrimary
                          ? colors.primary
                          : colors.black_light2
                    }
                  />
                </TouchableOpacity>
                <CustomText
                  text="Same as Primary Address"
                  color={!isEditEnabele ? colors.black_light3 : colors.black_light2}
                  fontSize={16}
                />
              </View>
              {showOrAddNewText && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
                  <CustomText
                    text="OR"
                    color="grey"
                    fontSize={16}
                    fontWeight="bold"
                    style={{ marginTop: 18 }}
                  />
                  <TouchableOpacity
                    disabled={!isEditEnabele}
                    onPress={() => {
                      if (!isEditEnabele) return;
                      formik.setFieldValue('sameAsPrimary', false);
                      clearBillingFields();
                      setShowSecondaryAddress(true);
                      setShowOrAddNewText(false);
                    }}
                    style={{ marginLeft: 10 }}
                  >
                    <CustomText
                      text="Add New Billing Address"
                      color={!isEditEnabele ? colors.black_light2 : colors.primary}
                      fontSize={16}
                      fontWeight="bold"
                      style={{
                        marginTop: 18,
                        textDecorationLine: 'underline',
                        opacity: isEditEnabele ? 1 : 0.6,
                      }}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </Accordion>

            {/* Other Information */}
            <Accordion
              title="Other Information"
              icon="note"
              isExpanded={expanded.otherInformation}
              onToggle={() =>
                setExpanded((prev) => ({ ...prev, otherInformation: !prev.otherInformation }))
              }
            >
              <View style={styles.horizontalLine} />
              <FloatingLabelInput
                label="Enter Fax Number"
                onChangeText={(text) => formik.setFieldValue('faxNumber', formatEnteredPhoneNumber(text))}
                onBlur={formik.handleBlur('faxNumber')}
                value={formik.values.faxNumber}
                error={formik.touched.faxNumber && formik.errors.faxNumber}
                maxLength={12}
                keyboardType='phone-pad'
                editable={isEditEnabele}
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
              />
              <FloatingLabelInput
                label="Enter Website URL"
                onChangeText={formik.handleChange('websiteUrl')}
                onBlur={formik.handleBlur('websiteUrl')}
                value={formik.values.websiteUrl}
                // placeholder="https://example.com"
                error={formik.touched.websiteUrl && formik.errors.websiteUrl}
                editable={isEditEnabele}
                keyboardType="web-search"
                backgroundColor={isEditEnabele ? 'white' : '#D9D9D9'}
                autoCapitalize='none'
              />
            </Accordion>
          </>
        </ScrollView>
      </View>

      {isEditEnabele && (
        <View style={styles.buttonContainer}>
          <MainCustomButton
            title="Cancel"
            onPress={() => {
              setIsEditing(false);
              navigation.goBack();
            }}
            backgroundColor={colors.white}
            style={[styles.button, { borderColor: colors.black_light2 }]}
            textStyle={{ color: colors.black }}
          />
          <MainCustomButton
            title="Save"
            onPress={formik.handleSubmit}
            backgroundColor={colors.primary}
            style={[styles.button]}
            disabled={!formik.isValid || isLoading}

          />
        </View>
      )}
      <LoaderComponent visible={isLoading || isGetLoading} />
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 10,
    marginBottom: 70,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 30,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  horizontalLine1: {
    height: 1,
    backgroundColor: '#ddd',
  },
  dropdownContainer: {
    paddingVertical: 5,
    marginBottom: 10,
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  placeholderStyle: { fontSize: 16 },
  selectedTextStyle: { fontSize: 16 },
  inputSearchStyle: { height: 40, fontSize: 16 },
  iconStyle: { width: 20, height: 20 },
  agreementContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 20,
    position: 'absolute',
    bottom: 0,
    gap: 10,
    // backgroundColor: colors.white,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: Platform.OS === 'ios' ? 20 : 5
  },
  button: {
    paddingVertical: 16,
    borderRadius: 10,
    width: '49%',
    borderWidth: 1,
    borderColor: colors.black_light2,
  },
});

export default AdminGroupInfo;