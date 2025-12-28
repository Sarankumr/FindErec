import { View, Text, TouchableOpacity, ViewStyle, StyleSheet, Platform } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import GradientBackground from '../../../components/GradientBackground';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import KeyboardAvoidingScrollView from '../../../components/KeyboardAvoidingScrollView';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { AuthGroupStackParamList } from '../../../navigation/groupNavigations/PreGroupStackNavigation';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Accordion from '../../../components/Accordion';
import CustomDropDown from '../../../components/CustomDropDown';
import { useSaveGeneralInfoMutation, useGetGeneralInfoQuery, generalInfoApi } from '../../../api/Groupendpoints/Generalinfoapi';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCities,
  fetchStates,
  setSelectedState,
} from '../../../api/Groupendpoints/Stateslice';
import LoaderComponent from '../../../components/LoaderComponent';
import { useToast } from '../../../contexts/ToastContext';
import { RootState } from '../../../store/store';
import { formatEnteredPhoneNumber } from '../../../utils/utils';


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


const childMemberData = [];
const phoneRegex = /^\d{10}$/;


const GeneralInfo = ({ onNext, route }) => {

  const navigation = useNavigation();
  const formRef = useRef<FormikProps<any>>(null);


  const { newSchoolStatus, userAccountType } = route.params || {};
  const { schoolState, schoolType, schoolCity, schoolId, new_school_name, apiResponse, option } = route.params;
  const token = useSelector((state: RootState) => state.auth.token);
  const selectedSchoolType = useSelector((state: RootState) => state.states.selectedSchoolType);
  const selectedState = useSelector((state: RootState) => state.states.selectedState);
  const {
    states,
    cities,
    districtType
  } = useSelector((state: RootState) => state.states);

  // console.log(selectedSchoolType, selectedState, "data schooltype and state")

  const [schoolName, setSchoolName] = useState(route.params?.schoolName || '');
  const [primaryState, setPrimaryState] = useState('');
  const [billingState, setBillingState] = useState(null);
  const [billingCity, setBillingCity] = useState(null);
  const [primaryCity, setPrimaryCity] = useState('');
  const [stateValue, setStateValue] = useState(null);
  const [isStateFocus, setStateIsFocus] = useState(false);
  const [isCityFocus, setCityIsFocus] = useState(false);
  const [showSecondaryAddress, setShowSecondaryAddress] = useState(false);
  const [stateDatalist, setStateDatalist] = useState([]);
  const [expanded, setExpanded] = useState({
    generalInformation: true,
    primaryAddress: false,
    billingAddress: false,
    otherInformation: false,
  });


  // console.log(newSchoolStatus)
  const dispatch = useDispatch();
  const { showToast } = useToast();


  const { data: respondData, error, isLoading: isGetLoading, } = useGetGeneralInfoQuery('', {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const data = respondData?.data;
  const [saveGeneralInfo, { isLoading }] = useSaveGeneralInfoMutation();

  // console.log("GeneralInfo: useGetGeneralInfoQuery:", data);

  useEffect(() => {
    dispatch(fetchStates());
    // dispatch(generalInfoApi.util.resetApiState());
  }, [dispatch]);

  useEffect(() => {
    if (primaryState) {
      dispatch(fetchCities({
        stateCode: primaryState,
        optionValue: 'general'
      }));
    }
  }, [dispatch, primaryState]);



  useEffect(() => {
    if (billingState) {
      dispatch(fetchCities({
        stateCode: billingState,
        optionValue: 'general'
      }));
    }
  }, [dispatch, billingState]);

  const handlePrimaryStateChange = (item, setFieldValue) => {
    setPrimaryState(item.label);
    setFieldValue('primaryState', item.label, true);
    setPrimaryCity('');
    setFieldValue('primaryCity', '', true);
    formRef.current?.validateForm();
  };


  const normalizePhoneNumber = (value: string | undefined) => {
    if (!value) return '';
    let cleanedNumber = value.replace(/\D/g, '');
    if (cleanedNumber.length > 10) {
      cleanedNumber = cleanedNumber.slice(-10);
    }
    return cleanedNumber;
  };


  const handleBillingStateChange = (item, setFieldValue) => {
    if (!item?.value) {
      setBillingState('');
      setBillingCity('');
      setFieldValue('billingState', '', true);
      setFieldValue('billingCity', '', true);
      return;
    }

    setBillingState(item.value);
    setFieldValue('billingState', item.label, true);
    setBillingCity('');
    setFieldValue('billingCity', '', true);

    dispatch(fetchCities({
      stateCode: item.value,
      optionValue: 'general'
    }));
    formRef.current?.validateForm();
  };





  const SchoolValidationSchema = Yup.object().shape({
    primaryAddressLine1: Yup.string()
      .required('Address Line 1 is required')
      .test('not-empty', 'Address Line 1 is required', value => value && value.trim().length > 0),
    primaryZipcode: Yup.string()
      .required('ZIP required')
      .matches(/^\d{5}$/, '5-digit ZIP required')
      .test('not-empty', 'ZIP required', value => value && value.trim().length > 0),
    primaryPhone: Yup.string()
      .required('Phone number is required')
      .transform(value => normalizePhoneNumber(value))
      .test('valid-phone', 'Must be a valid 10-digit number', value => !value || phoneRegex.test(value))
      .nullable(),
    primaryAddressLine2: Yup.string(),
    primaryCity: Yup.string().required('City is required'),
    Zipcode2: Yup.string()
      .matches(/^\d{4}$/, '4-digit extension required')
      .nullable(),
    secondaryPhone: Yup.string()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Use XXX-XXX-XXXX format')
      .nullable(),
    billingAddressLine1: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing Address Line 1 is required')
          .max(50, 'Maximum 50 characters allowed')
          .test('not-empty', 'Billing Address Line 1 is required', value =>
            value && value.trim().length > 0
          ),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Address Line 2
    billingAddressLine2: Yup.string()
      .max(50, 'Maximum 50 characters allowed')
      .nullable(),

    // Billing State
    billingState: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing State is required')
          .test('valid-state', 'Please select a valid state', value =>
            states.some(state => state.state_name === value)
          ),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing City
    billingCity: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing City is required')
          .test('valid-city', 'Please select a valid city', (value, context) => {
            if (!value) return false;
            return cities.some(city => city.name === value);
          }),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Zipcode
    billingZipcode: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing ZIP code is required')
          .matches(/^\d{5}$/, 'Must be 5 digits')
          .test('valid-zip', 'Enter a valid ZIP code', value =>/^\d{5}$/.test(value)),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Zipcode Extension
    billingZipcode2: Yup.string()
      .matches(/^\d{0,4}$/, 'Must be 4 digits or empty')
      .nullable(),

    // Billing Primary Phone
    billingPhoneprimary: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing primary phone is required')
          .test('len-10', 'Must be exactly 10 digits', value => {
            if (!value) return false;
            const digits = value.replace(/\D/g, ''); // strip non-digits
            return digits.length === 10;
          })
          .matches(
            /^\d{3}-\d{3}-\d{4}$/,
            'Phone format: XXX-XXX-XXXX'
          ),
      otherwise: (schema) => schema.nullable(),
    }),
    // Billing Secondary Phone
    billingPhoneSecondary: Yup.string()
      .matches(/^(\d{3}-\d{3}-\d{4})?$/,'Phone format: XXX-XXX-XXXX or empty')
      .nullable(),
    faxnumber: Yup.string()
      .nullable()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Please enter a valid fax number'),
    websiteurl: Yup.string()
      .nullable()
      .test(
        'is-url',
        'Enter valid URL (e.g., example.com or www.example.com)',
        value => !value || /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(value.toLowerCase())
      ),
  });



  const NewSchoolvalidationSchema = Yup.object().shape({
    primaryAddressLine1: Yup.string()
      // .required('Address Line 1 is required')
      .test('not-empty', 'Address Line 1 is required', value => value && value.trim().length > 0),
    primaryZipcode: Yup.string()
      // .required('ZIP required')
      .matches(/^\d{5}$/, '5-digit ZIP required')
      .test('not-empty', 'ZIP required', value => value && value.trim().length > 0),
    primaryPhone: Yup.string()
      // .required('Phone number is required')
      .transform(value => normalizePhoneNumber(value))
      .test('valid-phone', 'Must be a valid 10-digit number', value => !value || phoneRegex.test(value))
      .nullable(),
    primaryAddressLine2: Yup.string(),
    primaryCity: Yup.string().required('City is required'),
    Zipcode2: Yup.string()
      .matches(/^\d{4}$/, '4-digit extension required')
      .nullable(),
    secondaryPhone: Yup.string()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Use XXX-XXX-XXXX format')
      .nullable(),
    billingAddressLine1: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing Address Line 1 is required')
          .max(50, 'Maximum 50 characters allowed')
          .test('not-empty', 'Billing Address Line 1 is required', value =>
            value && value.trim().length > 0
          ),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Address Line 2
    billingAddressLine2: Yup.string()
      .max(50, 'Maximum 50 characters allowed')
      .nullable(),

    // Billing State
    billingState: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing State is required')
          .test('valid-state', 'Please select a valid state', value =>
            states.some(state => state.state_name === value)
          ),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing City
    billingCity: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing City is required')
          .test('valid-city', 'Please select a valid city', (value, context) => {
            if (!value) return false;
            return cities.some(city => city.name === value);
          }),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Zipcode
    billingZipcode: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing ZIP code is required')
          .matches(/^\d{5}$/, 'Must be 5 digits')
          .test('valid-zip', 'Enter a valid ZIP code', value =>
            /^\d{5}$/.test(value)
          ),
      otherwise: (schema) => schema.nullable(),
    }),

    // Billing Zipcode Extension
    billingZipcode2: Yup.string()
      .matches(/^\d{0,4}$/, 'Must be 4 digits or empty')
      .nullable(),

    // Billing Primary Phone
    billingPhoneprimary: Yup.string().when('tcStatus', {
      is: false,
      then: (schema) =>
        schema
          .required('Billing primary phone is required')
          .test('len-10', 'Must be exactly 10 digits', value => {
            if (!value) return false;
            const digits = value.replace(/\D/g, ''); // strip non-digits
            return digits.length === 10;
          })
          .matches(
            /^\d{3}-\d{3}-\d{4}$/,
            'Phone format: XXX-XXX-XXXX'
          ),
      otherwise: (schema) => schema.nullable(),
    }),


    // Billing Secondary Phone
    billingPhoneSecondary: Yup.string()
      .matches(
        /^(\d{3}-\d{3}-\d{4})?$/,
        'Phone format: XXX-XXX-XXXX or empty'
      )
      .nullable(),

    faxnumber: Yup.string()
      .nullable()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Please enter a valid fax number'),
    websiteurl: Yup.string()
      .nullable()
      .test(
        'is-url',
        'Enter valid URL (e.g., example.com or www.example.com)',
        value => !value || /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(value.toLowerCase())
      ),
  });




  useEffect(() => {
    if (data?.getCompany && formRef.current) {
      const { setFieldValue } = formRef.current;
      setPrimaryState(data.getCompany.state_code);
      setPrimaryCity(data.getCompany.city);
      // console.log("primary phone number:", data.getCompany);
      // Set primary fields
      const filterState = states.filter(f => f.state_code === data.getCompany.state_code);
      // console.log({ filterStat: filterState[0].state_name });
      setFieldValue('primaryState', filterState.length > 0 ? filterState[0].state_name : '', true);
      setFieldValue('primaryCity', data.getCompany.city, true);
      setFieldValue('primaryAddressLine1', data.getCompany.address_1 || '', true);
      setFieldValue('primaryPhone', data.getCompany.phone || '', true);
      setFieldValue('primaryZipcode', data.getCompany.zip || '', true);
      setFieldValue('primaryAddressLine2', data.getCompany.address_2 || '', true);
      setFieldValue('tcStatus', true, true);
      handleSameAsPrimaryToggle(setFieldValue, true, {
        primaryAddressLine1: data.getCompany.address_1 || '',
        primaryAddressLine2: data.getCompany.address_2 || '',
        primaryState: filterState.length > 0 ? filterState[0].state_name : '',
        primaryCity: data.getCompany.city,
        primaryZipcode: data.getCompany.zip || '',
        Zipcode2: '',
        primaryPhone: data.getCompany.phone || '',
        secondaryPhone: '',
      });
      formRef.current?.validateForm();
    }
  }, [data]);

  useEffect(() => {
    if (formRef.current?.values.tcStatus) {
      const { values, setFieldValue } = formRef.current;
      handleSameAsPrimaryToggle(setFieldValue, true, values);
      formRef.current?.validateForm();
    }
  }, [
    formRef.current?.values.primaryAddressLine1,
    formRef.current?.values.primaryAddressLine2,
    formRef.current?.values.primaryState,
    formRef.current?.values.primaryCity,
    formRef.current?.values.primaryZipcode,
    formRef.current?.values.primaryPhone,
    formRef.current?.values.tcStatus,
  ]);


  const clearBillingFields = (setFieldValue) => {
    setFieldValue('billingAddressLine1', '', true);
    setFieldValue('billingAddressLine2', '', true);
    setFieldValue('billingState', '', true);
    setFieldValue('billingCity', '', true);
    setFieldValue('billingZipcode', '', true);
    setFieldValue('billingZipcode2', '', true);
    setFieldValue('billingPhoneprimary', '', true);
    setFieldValue('billingPhoneSecondary', '', true);
    setBillingState(null);
    setBillingCity(null);
    formRef.current?.validateForm();
  };




  const handlePrimaryCityChange = (item, setFieldValue) => {
    setPrimaryCity(item.value);
    setFieldValue('primaryCity', item.value, true);
    formRef.current?.validateForm();
  };

  const handleBillingCityChange = (item, setFieldValue) => {
    setBillingCity(item.value);
    setFieldValue('billingCity', item.value, true);
    formRef.current?.validateForm();
  };

  const handleSameAsPrimaryToggle = (setFieldValue, isChecked, values) => {
    setShowSecondaryAddress(!isChecked);
    if (isChecked) {
      // Copy primary to billing
      setFieldValue('billingAddressLine1', values.primaryAddressLine1, true);
      setFieldValue('billingState', values.primaryState, true);
      setFieldValue('billingCity', values.primaryCity, true);
      setFieldValue('billingZipcode', values.primaryZipcode, true);
      setBillingState(values.primaryState);
      setBillingCity(values.primaryCity);
    } else {
      // Clear billing fields
      setFieldValue('billingAddressLine1', '', true);
      setFieldValue('billingState', '', true);
      setFieldValue('billingCity', '', true);
      setFieldValue('billingZipcode', '', true);
      setBillingState(null);
      setBillingCity(null);
      setExpanded(prev => ({ ...prev, billingAddress: true }));
    }
    // Force validation update
    formRef.current?.validateForm();
  };
  const handleOnformSubmit = async (values) => {
    // console.log("Form submission triggered");
    // console.log("Current values:", values);
    try {
      const payload = {
        admin_org_name: schoolName,
        address_line1: values.primaryAddressLine1,
        address_line2: values.primaryAddressLine2 || "",
        city: values.primaryCity,
        state: primaryState,
        zip_code: values.primaryZipcode,
        zip_code_secondary: values.Zipcode2 || "",
        primary_phone: values.primaryPhone,
        secondary_phone: values.secondaryPhone || "",
        same_as_primary: values.tcStatus ? 1 : 0,
        ...(!values.tcStatus && {
          billing_address_line1: values.billingAddressLine1,
          billing_address_line2: values.billingAddressLine2 || "",
          billing_city: values.billingCity,
          billing_state: values.billingState,
          billing_zip_code: values.billingZipcode,
          billing_zip_code_secondary: values.billingZipcode2 || "",
          billing_primary_phone: values.billingPhoneprimary || "",
          billing_secondary_phone: values.billingPhoneSecondary || "",
        }),
        fax_number: values.faxnumber || "",
        web_url: values.websiteurl || "",
      };

      // Debugging logs:
      // console.log("@@@@@@@@ PAYLOAD DUMP START @@@@@@@@@", payload);
      const response = await saveGeneralInfo(payload).unwrap();
      if (response.status === 'success') {
        showToast({ message: response.message, type: 'success' });
        navigation.navigate('PreeAdminAccountSummary');
      } else {
        showToast({ message: response.message ?? 'Something went wrong!', type: 'error' });
        console.error("Form submission error:", response);
      }
    } catch (error) {
      console.error("Form submission error:", error);
      showToast({ message: "Form submission failed", type: 'error' });
    }
  };




  useEffect(() => {
    if (data?.getCompany && newSchoolStatus === 0) {
      const filterState = states.filter(f => f.state_code === data.getCompany.state_code);
      formRef.current?.setFieldValue('primaryState', filterState.length > 0 ? filterState[0].state_name : '', true);
      dispatch(fetchCities({
        stateCode: data.getCompany.state_code,
        optionValue: 'general'
      }));
      formRef.current?.validateForm();
    }
  }, [data, newSchoolStatus, dispatch]);



  const AccountType = [
    { label: 'SCHOOL - PUBLIC', value: 'public' },
    { label: 'SCHOOL - PRIVATE', value: 'private' },
    { label: 'CHILD CARE', value: 'childcare' },
    { label: 'COLLEGE / UNIVERSITY', value: 'college' },
    { label: 'SCHOOL - CHARTER', value: 'charter' },
    { label: 'ORGANIZATION', value: 'group' },
    { label: 'DISTRICT', value: 'district' },
  ];

  const getSelectedSchoolLabel = (value) => {
    // console.log('getSelectedSchoolLabel input:', value);
    const found = AccountType.find(item => item.value === value);
    if (found && found.label) {
      // console.log('Found label:', found.label);
      return found.label.replace(/-/g, ' - ');
    }
    console.warn('No matching label found for value:', value);
    return (value || '').toUpperCase();
  };


  const AccountType1 = {
    public: { label: 'School Name', value: 'public', title: 'School Enrollment', accountLabel: 'SCHOOL - PUBLIC' },
    private: { label: 'School Name', value: 'private', title: 'School Enrollment', accountLabel: 'SCHOOL - PRIVATE' },
    childcare: { label: 'Child Care Name', value: 'childcare', title: 'Child Care Enrollment', accountLabel: 'CHILD CARE' },
    college: { label: 'College / University Name', value: 'college', title: 'College / University Enrollment', accountLabel: 'COLLEGE / UNIVERSITY' },
    charter: { label: 'School Name', value: 'charter', title: 'School Enrollment', accountLabel: 'SCHOOL - CHARTER' },
    group: { label: 'Organization Name', value: 'group', title: 'Organization Enrollment', accountLabel: 'ORGANIZATION' },
    district: { label: 'District Name', value: 'district', title: 'District Enrollment', accountLabel: 'DISTRICT' },
  };

  const isFieldEditable = (newSchoolStatus, fieldValue) => {
    return newSchoolStatus === 1;
  };

  return (

    <GradientBackground>
      <View style={styles.container}>
        <HeaderMenuLogo />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={30} color={colors.primary} />
          </TouchableOpacity>
          <CustomText
            style={{ marginLeft: 12 }}
            text={AccountType1[schoolType]?.title ?? 'General Information'}
            fontSize={18}
            fontWeight="bold"
            color={colors.black}
          />
        </View>

        <Formik
          innerRef={formRef}
          initialValues={{
            tcStatus: true,
            primaryAddressLine1: newSchoolStatus === 0 ? data?.getCompany?.address_1 || '' : '',
            primaryAddressLine2: newSchoolStatus === 0 ? data?.getCompany?.address_2 || '' : '',
            primaryState: newSchoolStatus === 0 && data?.getCompany?.state_code
              ? states.find(s => s.state_code === data.getCompany.state_code)?.state_name || ''
              : '',
            primaryCity: newSchoolStatus === 0 ? data?.getCompany?.city || '' : '',
            primaryZipcode: newSchoolStatus === 0 ? data?.getCompany?.zip || '' : '',
            Zipcode2: '',
            primaryPhone: newSchoolStatus === 0 ? data?.getCompany?.phone || '' : '',
            secondaryPhone: '',
            billingAddressLine1: newSchoolStatus === 0 ? data?.getCompany?.address_1 || '' : '',
            billingAddressLine2: '',
            billingState: newSchoolStatus === 0 && data?.getCompany?.state_code
              ? states.find(s => s.state_code === data.getCompany.state_code)?.state_name || ''
              : '',
            billingCity: newSchoolStatus === 0 ? data?.getCompany?.city || '' : '',
            billingZipcode: newSchoolStatus === 0 ? data?.getCompany?.zip || '' : '',
            billingZipcode2: '',
            billingPhoneprimary: '',
            billingPhoneSecondary: '',
            faxnumber: '',
            websiteurl: '',
          }}
          validationSchema={newSchoolStatus === 0 ? SchoolValidationSchema : NewSchoolvalidationSchema}
          onSubmit={(values, actions) => {
            // console.log("Formik onSubmit triggered!");
            // console.log("Submitting values:", values);
            // console.log('Errors:', actions.errors);
            handleOnformSubmit(values);
          }}
          validateOnMount={true}
          validateOnBlur={true}
          validateOnChange={true}
          enableReinitialize
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldTouched,
            values,
            errors,
            touched,
            setFieldValue,
            isValid,
            dirty,
          }) => (
            <>
              <KeyboardAvoidingScrollView>
                {/* General Information Section */}
                <View style={styles.smallCard}>
                  <FloatingLabelInput
                    label={
                      districtType === 'district'
                        ? 'District Name'
                        : userAccountType === 'group'
                          ? 'Organization Name'
                          : AccountType1[selectedSchoolType]?.label || 'School Name'
                    }
                    value={schoolName}
                    onChangeText={setSchoolName}
                    showAsterisk
                    height={45}
                    width={'95%'}
                    editable={isFieldEditable(newSchoolStatus, schoolName)}
                    backgroundColor={
                      !isFieldEditable(newSchoolStatus, schoolName) ? colors.black_light3 : colors.white
                    }
                    alignSelf="center"
                  />
                </View>
                <Accordion
                  title="General Information"
                  icon="alert-circle-outline"
                  isExpanded={expanded.generalInformation}
                  onToggle={() =>
                    setExpanded((prev) => ({ ...prev, generalInformation: !prev.generalInformation }))
                  }
                >
                  <>
                    <View style={styles.horizontalLine} />
                    <View style={styles.dropdownContainer}>
                      <CustomDropDown
                        label="State"
                        showAsterisk
                        data={states.map((state) => ({
                          label: state.state_name,
                          value: state.state_code,
                        }))}
                        selectedItem={(item) => {
                          setSelectedState(item.value);
                          setStateValue(item.value);
                          setStateIsFocus(false);
                          setFieldValue('primaryState', item.value, true);
                          setFieldTouched('primaryState', true, false);
                          formRef.current?.validateForm();
                        }}
                        disabled={true}
                        placeholder={!isStateFocus ? 'Select State' : '...'}
                        value={values.primaryState}
                      />
                    </View>
                    <View style={styles.dropdownContainer}>
                      <CustomDropDown
                        label="Account Type"
                        showAsterisk
                        disabled={true}
                        data={AccountType}
                        value={
                          AccountType1[data?.getCompany?.account_type]?.accountLabel || ''
                        }
                        // placeholder={!selectedSchoolType ? 'Select Account Type' : '...'}
                        searchPlaceholder="Search..."
                        selectedItem={() => { }}
                      />
                    </View>
                  </>
                </Accordion>
                {/* Primary Address Section */}
                <Accordion
                  title="Primary Address"
                  icon="map-marker-outline"
                  isExpanded={expanded.primaryAddress}
                  onToggle={() =>
                    setExpanded((prev) => ({ ...prev, primaryAddress: !prev.primaryAddress }))
                  }
                >
                  <>
                    <View style={styles.horizontalLine} />
                    <FloatingLabelInput
                      label="Address Line 1"
                      value={values.primaryAddressLine1}
                      onChangeText={(text) => {
                        handleChange('primaryAddressLine1')(text);
                        setFieldTouched('primaryAddressLine1', true, false);
                      }}
                      onBlur={handleBlur('primaryAddressLine1')}
                      editable={isFieldEditable(newSchoolStatus, values.primaryAddressLine1)}
                      error={
                        touched.primaryAddressLine1 && errors.primaryAddressLine1
                          ? errors.primaryAddressLine1
                          : undefined
                      }
                      showAsterisk
                      backgroundColor={
                        !isFieldEditable(newSchoolStatus, values.primaryAddressLine1)
                          ? colors.black_light3
                          : colors.white
                      }
                    />
                    <FloatingLabelInput
                      label="Address Line 2"
                      value={values.primaryAddressLine2}
                      onChangeText={(text) => {
                        handleChange('primaryAddressLine2')(text);
                        setFieldTouched('primaryAddressLine2', true, false);
                      }}
                      onBlur={handleBlur('primaryAddressLine2')}
                      // editable={isFieldEditable(newSchoolStatus, values.primaryAddressLine2)}
                      editable={newSchoolStatus === 1}
                      backgroundColor={newSchoolStatus === 0 ? colors.black_light3 : colors.white}
                      error={
                        touched.primaryAddressLine2 && errors.primaryAddressLine2
                          ? errors.primaryAddressLine2
                          : undefined
                      }

                    />
                    <View style={styles.dropdownContainer}>
                      <CustomDropDown
                        data={states.map((state) => ({
                          label: state.state_name,
                          value: state.state_code,
                        }))}
                        label="State"
                        showAsterisk
                        placeholder="Select State"
                        value={values.primaryState}
                        selectedItem={(item) => {
                          handlePrimaryStateChange(item, setFieldValue);
                          setFieldTouched('primaryState', true, false);
                        }}
                        disabled={!isFieldEditable(newSchoolStatus, values.primaryState)}
                        errorMsg={touched.primaryState && errors.primaryState ? errors.primaryState : undefined}
                      />
                    </View>
                    <View style={styles.dropdownContainer}>
                      <CustomDropDown
                        label="City"
                        showAsterisk
                        data={cities.map((city) => ({
                          label: city.name,
                          value: city.name,
                        }))}
                        placeholder="Select City"
                        searchPlaceholder="Search..."
                        value={values.primaryCity}
                        selectedItem={(item) => {
                          handlePrimaryCityChange(item, setFieldValue);
                          setFieldTouched('primaryCity', true, false);
                        }}
                        disabled={!isFieldEditable(newSchoolStatus, values.primaryCity)}
                        errorMsg={touched.primaryCity && errors.primaryCity ? errors.primaryCity : undefined}
                      />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                      <View style={{ flex: 1 }}>
                        <FloatingLabelInput
                          label="Zipcode"
                          onChangeText={(text) => {
                            handleChange('primaryZipcode')(text);
                            setFieldTouched('primaryZipcode', true, false);

                          }}
                          onBlur={handleBlur('primaryZipcode')}
                          value={values.primaryZipcode}
                          showAsterisk
                          error={
                            touched.primaryZipcode && errors.primaryZipcode ? errors.primaryZipcode : undefined
                          }
                          keyboardType="numeric"
                          maxLength={5}
                          editable={isFieldEditable(newSchoolStatus, values.primaryZipcode)}
                          backgroundColor={
                            !isFieldEditable(newSchoolStatus, values.primaryZipcode)
                              ? colors.black_light3
                              : colors.white
                          }
                        />
                      </View>
                      <View style={{ justifyContent: 'center', paddingHorizontal: 5 }}>
                        <CustomText text="-" fontSize={20} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <FloatingLabelInput
                          label="E.g. 0007"
                          // placeholder={!values.Zipcode2} 
                          onChangeText={(text) => {
                            const formatted = text.replace(/[^0-9]/g, '').slice(0, 4);
                            setFieldValue('Zipcode2', formatted, true);
                            setFieldTouched('Zipcode2', true, false);
                          }}
                          onBlur={handleBlur('Zipcode2')}
                          value={values.Zipcode2}
                          error={touched.Zipcode2 ? errors.Zipcode2 : undefined}
                          keyboardType="numeric"
                          maxLength={4}
                          editable={newSchoolStatus === 1}
                          backgroundColor={newSchoolStatus === 0 ? colors.black_light3 : colors.white}
                        />
                      </View>
                    </View>
                    <FloatingLabelInput
                      isContact
                      label="Primary Phone Number"
                      onChangeText={(text) => {
                        setFieldValue('primaryPhone', formatEnteredPhoneNumber(text), true);
                        setFieldTouched('primaryPhone', true, false);
                      }}
                      onBlur={handleBlur('primaryPhone')}
                      value={values.primaryPhone}
                      showAsterisk
                      keyboardType="phone-pad"
                      icon="contacts-outline"
                      editable={!data?.getCompany?.phone}
                      error={
                        touched.primaryPhone && errors.primaryPhone
                          ? errors.primaryPhone
                          : undefined
                      }
                      maxLength={12}
                      backgroundColor={
                        newSchoolStatus === 0
                          ? colors.black_light3
                          : colors.white
                      }
                      isDisable={!isFieldEditable(newSchoolStatus, values.primaryPhone)}
                    />
                    <FloatingLabelInput
                      isContact
                      label="Secondary Phone Number"
                      onChangeText={(text) => {
                        setFieldValue('secondaryPhone', formatEnteredPhoneNumber(text), true);
                        setFieldTouched('secondaryPhone', true, false);
                      }}
                      onBlur={handleBlur('secondaryPhone')}
                      value={values.secondaryPhone}
                      // editable={isFieldEditable(newSchoolStatus, values.secondaryPhone)}
                      isDisable={newSchoolStatus === 0}
                      icon="contacts-outline"
                      error={
                        touched.secondaryPhone && errors.secondaryPhone ? errors.secondaryPhone : undefined
                      }
                      keyboardType="numeric"
                      maxLength={12}
                      editable={newSchoolStatus === 1}
                      backgroundColor={newSchoolStatus === 0 ? colors.black_light3 : colors.white}
                    />
                    <CustomText
                      text="*Indicates a required field"
                      color={colors.primary}
                      style={{ marginBottom: 12, marginVertical: 21 }}
                    />
                  </>
                </Accordion>
                {/* Billing Address Section */}
                <Accordion
                  title="Billing Address"
                  icon="currency-usd"
                  isExpanded={expanded.billingAddress}
                  onToggle={() =>
                    setExpanded((prev) => ({ ...prev, billingAddress: !prev.billingAddress }))
                  }
                >
                  <View style={styles.horizontalLine} />
                  <>
                    {showSecondaryAddress && (
                      <>
                        <FloatingLabelInput
                          label="Address Line 1"
                          value={values.billingAddressLine1}
                          onChangeText={(text) => {
                            handleChange('billingAddressLine1')(text);
                            setFieldTouched('billingAddressLine1', true, false);

                          }}
                          onBlur={handleBlur('billingAddressLine1')}
                          error={
                            !values.tcStatus && touched.billingAddressLine1 && errors.billingAddressLine1
                              ? errors.billingAddressLine1
                              : undefined
                          }
                          showAsterisk
                          backgroundColor={colors.white}
                          editable={true}
                        />
                        <FloatingLabelInput
                          label="Address Line 2"
                          value={values.billingAddressLine2}
                          onChangeText={(text) => {
                            handleChange('billingAddressLine2')(text);
                            setFieldTouched('billingAddressLine2', true, false);
                          }}
                          onBlur={handleBlur('billingAddressLine2')}
                          editable={true}
                          error={
                            touched.billingAddressLine2 && errors.billingAddressLine2
                              ? errors.billingAddressLine2
                              : undefined
                          }
                          backgroundColor={colors.white}
                        />
                        <View style={styles.dropdownContainer}>
                          <CustomDropDown
                            label="State"
                            showAsterisk
                            data={states.map((state) => ({
                              label: state.state_name,
                              value: state.state_code,
                            }))}
                            backgroundColor={colors.white}
                            placeholder="Select State"
                            value={values.billingState}
                            selectedItem={(item) => {
                              handleBillingStateChange(item, setFieldValue);
                              setFieldTouched('billingState', true, false);
                            }}
                            editable={true}
                            errorMsg={touched.billingState && errors.billingState ? errors.billingState : undefined}
                          />
                        </View>
                        <View style={styles.dropdownContainer}>
                          <CustomDropDown
                            label="City"
                            showAsterisk
                            data={billingState ? cities.map(city => ({
                              label: city.name,
                              value: city.name
                            })) : []}
                            placeholder="Select City"
                            value={billingState ? values.billingCity : ''}
                            selectedItem={(item) => {
                              handleBillingCityChange(item, setFieldValue);
                              setFieldTouched('billingCity', true, false);
                            }}
                            errorMsg={touched.billingCity && errors.billingCity ? errors.billingCity : undefined}
                          />
                        </View>
                        <View style={{ flexDirection: 'row', width: '100%', alignItems: 'center' }}>
                          <View style={{ flex: 1 }}>
                            <FloatingLabelInput
                              label="Zipcode"
                              onChangeText={(text) => {
                                handleChange('billingZipcode')(text);
                                setFieldTouched('billingZipcode', true, false);
                              }}
                              onBlur={handleBlur('billingZipcode')}
                              value={values.billingZipcode}
                              showAsterisk
                              keyboardType="numeric"
                              maxLength={5}
                              editable={true}
                              error={touched.billingZipcode && errors.billingZipcode ? errors.billingZipcode : undefined}
                              backgroundColor={colors.white}
                            />
                          </View>
                          <View style={{ justifyContent: 'center', paddingHorizontal: 5 }}>
                            <CustomText text="-" fontSize={20} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <FloatingLabelInput
                              label='E.g. 0007'
                              onChangeText={(text) => {
                                handleChange('billingZipcode2')(text);
                                setFieldTouched('billingZipcode2', true, false);

                              }}
                              onBlur={handleBlur('billingZipcode2')}
                              value={values.billingZipcode2}
                              error={touched.billingZipcode2 ? errors.billingZipcode2 : undefined}
                              keyboardType="numeric"
                              maxLength={4}
                              editable={true}
                              backgroundColor={colors.white}
                            />
                          </View>
                        </View>
                        <FloatingLabelInput
                          label="Primary Phone Number"
                          isContact
                          onChangeText={(text) => {
                            setFieldValue('billingPhoneprimary', formatEnteredPhoneNumber(text), true);
                            setFieldTouched('billingPhoneprimary', true, false);
                          }}
                          onBlur={handleBlur('billingPhoneprimary')}
                          value={values.billingPhoneprimary}
                          keyboardType="numeric"
                          maxLength={12}
                          icon="contacts-outline"
                          showAsterisk
                          editable={true}
                          error={
                            touched.billingPhoneprimary && errors.billingPhoneprimary
                              ? errors.billingPhoneprimary
                              : undefined
                          }
                          backgroundColor={colors.white}
                        />
                        <FloatingLabelInput
                          label="Secondary Phone Number"
                          keyboardType="numeric"
                          isContact
                          maxLength={12}
                          onChangeText={(text) => {
                            setFieldValue('billingPhoneSecondary', formatEnteredPhoneNumber(text), true);
                            setFieldTouched('billingPhoneSecondary', true, false);
                          }}
                          onBlur={handleBlur('billingPhoneSecondary')}
                          value={values.billingPhoneSecondary}
                          icon="contacts-outline"
                          editable={true}
                          error={touched.billingPhoneSecondary && errors.billingPhoneSecondary ? errors.billingPhoneSecondary : undefined}
                          backgroundColor={colors.white}
                        />
                      </>
                    )}
                    <View style={styles.agreementContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          const newStatus = !values.tcStatus;
                          setFieldValue('tcStatus', newStatus, true);
                          setFieldTouched('tcStatus', true, false);
                          handleSameAsPrimaryToggle(setFieldValue, newStatus, values);
                          if (!newStatus) {
                            setExpanded((prev) => ({ ...prev, billingAddress: true }));
                          }
                          formRef.current?.validateForm();
                        }}
                        style={styles.checkbox}
                      >
                        <MaterialIcons
                          name={values.tcStatus ? 'check-box' : 'check-box-outline-blank'}
                          size={24}
                          color={values.tcStatus ? colors.primary : colors.black_light2}
                        />
                      </TouchableOpacity>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
                        <CustomText text="Same as Primary Address" color={colors.black_light2} fontSize={16} />
                      </View>
                    </View>
                    {!showSecondaryAddress && (
                      <View style={{ flexDirection: 'row' }}>
                        <CustomText
                          text="OR"
                          color="grey"
                          fontSize={16}
                          fontWeight="bold"
                          style={{ marginTop: 18 }}
                        />
                        <TouchableOpacity
                          style={{ marginLeft: 10 }}
                          onPress={() => {
                            setFieldValue('tcStatus', false, true);
                            setFieldTouched('tcStatus', true, false);
                            clearBillingFields(setFieldValue);
                            setShowSecondaryAddress(true);
                            setExpanded((prev) => ({ ...prev, billingAddress: true }));
                            formRef.current?.validateForm().then(() => {
                              // console.log('Form errors after validation:', formRef.current?.errors);
                            });
                          }}
                        >
                          <CustomText
                            text="Add New Billing Address"
                            color={colors.primary}
                            fontSize={16}
                            fontWeight="bold"
                            style={{ marginTop: 18, marginBottom: 16, textDecorationLine: 'underline' }}
                          />
                        </TouchableOpacity>
                      </View>
                    )}
                  </>
                </Accordion>
                {/* Other Information Section */}
                <Accordion
                  title="Other Information"
                  icon="alert-circle-outline"
                  isExpanded={expanded.otherInformation}
                  onToggle={() =>
                    setExpanded((prev) => ({ ...prev, otherInformation: !prev.otherInformation }))
                  }
                >
                  <>
                    <View style={styles.horizontalLine} />
                    <FloatingLabelInput
                      label="Enter Fax Number"
                      height={55}
                      maxLength={12}
                      keyboardType="phone-pad"
                      onChangeText={(text) => {
                        // Remove non-digits
                        const digits = text.replace(/\D/g, '').slice(0, 10);
                        // Format as XXX-XXX-XXXX
                        let formatted = digits;
                        if (digits.length > 6) {
                          formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
                        } else if (digits.length > 3) {
                          formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}`;
                        }
                        setFieldValue('faxnumber', formatted, true);
                        setFieldTouched('faxnumber', true, false);
                      }}
                      onBlur={handleBlur('faxnumber')}
                      value={values.faxnumber}
                      error={touched.faxnumber && errors.faxnumber ? errors.faxnumber : undefined}

                    />
                    <FloatingLabelInput
                      label="Enter Website URL"
                      onChangeText={(text) => {
                        handleChange('websiteurl')(text);
                        setFieldTouched('websiteurl', true, false);
                      }}
                      onBlur={handleBlur('websiteurl')}
                      value={values.websiteurl}
                      error={touched.websiteurl && errors.websiteurl ? errors.websiteurl : undefined}
                      autoCapitalize="none"
                      keyboardType="web-search"
                    />
                  </>
                </Accordion>
              </KeyboardAvoidingScrollView>
              <View>
                <View
                  style={{
                    zIndex: 1,
                    flexDirection: 'row',
                    gap: 10,
                    marginHorizontal: 5,
                    marginBottom: Platform.OS === 'ios' ? 15 : 5,
                    justifyContent: 'center',
                  }}
                >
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
                    title="Save & Continue"
                    onPress={handleSubmit}
                    backgroundColor={colors.primary}
                    style={styles.CustomButton2Style}
                    disabled={
                      isLoading ||
                      !isValid ||
                      (showSecondaryAddress && (
                        !values.billingAddressLine1 ||
                        !values.billingState ||
                        !values.billingCity ||
                        !/^\d{5}$/.test(values.billingZipcode) ||
                        values.billingPhoneprimary.replace(/\D/g, '').length !== 10
                      ))
                    }
                  />
                </View>
              </View>
            </>
          )}
        </Formik>
      </View>
      <LoaderComponent visible={isLoading || isGetLoading} />
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  smallCard: {
    marginVertical: 10,
    backgroundColor: '#f9f9f9',
    paddingBottom: 15,
    padding: 7,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    padding: 16,
  } as ViewStyle,
  topheader: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    marginVertical: 20,
  },
  logo: {
    marginRight: 17,
    width: '50%',
    height: '100%',
    resizeMode: 'cover',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  smallCard: {
    marginVertical: 10,
    backgroundColor: '#f9f9f9',
    paddingBottom: 15,
    padding: 7,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
  },
  CustomButton1Style: {
    marginTop: 20,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '50%',
  },
  CustomButton2Style: {
    marginTop: 20,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '50%',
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
  dropdownContainer: {
    paddingVertical: 5,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  dropdown: {
    height: 60,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,

    // marginVertical:5
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,

  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
});

export default GeneralInfo;