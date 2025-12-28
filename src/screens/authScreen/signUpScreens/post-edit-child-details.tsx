import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import { colors, fontSize } from '../../../themes/theme';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomText from '../../../components/CustomText';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import CustomDropDown from '../../../components/CustomDropDown';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import {
  useChildMemberEnrollmentMutation,
  useDeleteChildMemberMutation,
  useGetChildMembersQuery,
} from '../../../api/endpoints/childMemberEnrollmentApi';
import ToastComponent from '../../../components/toast/ToastComponent';
import { debounce } from 'lodash';
import { useGetDistrictsMutation, useGetStatesQuery } from '../../../api/endpoints/locationApi';
import { useGetAddressMutation, useGetSchoolNameMutation } from '../../../api/endpoints/schoolNameApi';

interface UpdateChildFormProps {
  userId: number | null;
  addNewChild: boolean;
  editChildId: number | null;
  findIndexInChildernList: number | null;
  getChildMembersResponse: any;
  setAddChildStatus: (status: boolean) => void;
  setAddNewChild: (status: boolean) => void;
  setEditChildId: (id: number | null) => void;
  setChildUpdatedInSession: (status: boolean) => void;
  setEnableMainButtonStatus: (status: boolean) => void;
  setFindIndexInChildernList: (index: number | null) => void;
  setStateValue: (value: string | null) => void;
  setSchoolTypeValue: (value: string | null) => void;
  setDistrictsValue: (value: string | null) => void;
  setSchoolNameValue: (value: string | null) => void;
  setAddressLine1Value: (value: string | null) => void;
  setaddressLine2Value: (value: string | null) => void;
  setDistricts: (districts: { label: string; value: string }[]) => void;
  setSchoolName: (schools: { label: string; value: string }[]) => void;
  setOnSelectecFieldValues: (values: any) => void;
  setDate: (date: Date | null) => void;
  setAge: (age: string) => void;
  refetch: () => void;
  isLoggedIn: boolean;
  keyboardEdit: boolean;
}

const Relationships = [
  { label: 'Son', value: 'Son' },
  { label: 'Daughter', value: 'Daughter' },
  { label: 'Grandson', value: 'Grandson' },
  { label: 'Granddaughter', value: 'Granddaughter' },
  { label: 'Nephew', value: 'Nephew' },
  { label: 'Niece', value: 'Niece' },
];

const schoolType = [
  { label: 'Charter', value: 'charter' },
  { label: 'Child Care', value: 'childcare' },
  { label: 'Private', value: 'private' },
  { label: 'Public', value: 'public' },
];






const UpdateChildForm: React.FC<UpdateChildFormProps> = ({
  userId,
  addNewChild,
  editChildId,
  findIndexInChildernList,
  getChildMembersResponse,
  setAddChildStatus,
  setAddNewChild,
  setEditChildId,
  setChildUpdatedInSession,
  setEnableMainButtonStatus,
  setFindIndexInChildernList,
  setStateValue,
  setSchoolTypeValue,
  setDistrictsValue,
  setSchoolNameValue,
  setAddressLine1Value,
  setaddressLine2Value,
  setDistricts,
  setSchoolName,
  setOnSelectecFieldValues,
  setDate,
  setAge,
  refetch,
  isLoggedIn,
  keyboardEdit,
}) => {
  const formRef = useRef<FormikProps<any>>(null);
  const [date, setLocalDate] = useState<Date | null>(null);
  const [openDate, setOpenDate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [schoolNameLoading, setSchoolNameLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [stateValue, setLocalStateValue] = useState<string | null>(null);
  const [schoolTypeValue, setLocalSchoolTypeValue] = useState<string | null>(null);
  const [districtsValue, setLocalDistrictsValue] = useState<string | null>(null);
  const [schoolNameValue, setLocalSchoolNameValue] = useState<string | null>(null);
  const [addressLine1Value, setLocalAddressLine1Value] = useState<string | null>(null);
  const [addressLine2Value, setLocalAddressLine2Value] = useState<string | null>(null);
  const [districts, setLocalDistricts] = useState<{ label: string; value: string }[]>([]);
  const [schoolName, setLocalSchoolName] = useState<{ label: string; value: string }[]>([]);
  const [userSelectedDistrict, setUserSelectedDistrict] = useState<boolean>(false); // New state to track user district selection

  const [childMemberEnrollment] = useChildMemberEnrollmentMutation();
  const { data: statesResponse, isLoading: statesLoading } = useGetStatesQuery();
  const [fetchDistricts] = useGetDistrictsMutation();
  const [fetchSchoolName] = useGetSchoolNameMutation();
  const [fetchAddress, { isLoading: addressLoading }] = useGetAddressMutation();
  const [deleteCoMemberChild] = useDeleteChildMemberMutation();

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };

  const states = React.useMemo(() =>
    Array.isArray(statesResponse)
      ? statesResponse.map(state => ({
          label: state.state_name,
          value: state.state_code,
        }))
      : [],
    [statesResponse]
  );

  const debouncedFetchDistricts = React.useCallback(
    debounce((params: { stateCode: string; schoolType: string }) => {
      setDistrictsLoading(true);
      fetchDistricts(params)
        .unwrap()
        .then(response => {
          const formattedDistricts = Array.isArray(response)
            ? response.map((district: any) => ({
                label: district.district_name || district.city || district.label || String(district),
                value: district.district_id || district.city || district.value || String(district),
              }))
            : [];
          setLocalDistricts(formattedDistricts);
          setDistricts(formattedDistricts);

          if (!addNewChild && findIndexInChildernList !== null && getChildMembersResponse?.childData?.[findIndexInChildernList]) {
            const child = getChildMembersResponse.childData[findIndexInChildernList];
            const districtValue = child.district_id || child.city;
            const districtLabel = child.district_name || child.city;

            if (districtValue && districtLabel && params.schoolType === child.school_type?.toLowerCase()) {
              const districtExists = formattedDistricts.some(
                d => d.value === districtValue || d.label === districtLabel
              );
              if (!districtExists) {
                const updatedDistricts = [
                  ...formattedDistricts,
                  { label: districtLabel, value: districtValue },
                ];
                setLocalDistricts(updatedDistricts);
                setDistricts(updatedDistricts);
              }
              // Only set district value if not already set by user
              if (!userSelectedDistrict) {
                formRef.current?.setFieldValue('district', districtLabel);
              }
            }
          }

          if (formattedDistricts.length === 0) {
            setLocalDistricts([{ label: 'No districts available', value: '' }]);
            setDistricts([{ label: 'No districts available', value: '' }]);
            showToast('No districts found for the selected state and school type.', 'orange');
          }
        })
        .catch(err => {
          console.error('Districts API Error:', err);
          setLocalDistricts([{ label: 'Error loading districts', value: '' }]);
          setDistricts([{ label: 'Error loading districts', value: '' }]);
          formRef.current?.setFieldValue('district', '');
          const errorMessage = err?.data?.message || err?.message || 'Failed to load districts. Please try again.';
          showToast(errorMessage, 'red');
        })
        .finally(() => {
          setDistrictsLoading(false);
        });
    }, 500),
    [fetchDistricts, addNewChild, findIndexInChildernList, getChildMembersResponse, setDistricts, userSelectedDistrict]
  );

  // Initialize state, school type, and district for editing
  useEffect(() => {
    if (!addNewChild && findIndexInChildernList !== null && getChildMembersResponse?.childData?.[findIndexInChildernList]) {
      const child = getChildMembersResponse.childData[findIndexInChildernList];
      const matchedState = states.find(
        s => s.label.toLowerCase() === child.state_name?.toLowerCase()
      );

      // Set state and school type values
      setLocalStateValue(matchedState?.value || null);
      setStateValue(matchedState?.value || null);
      setLocalSchoolTypeValue(child.school_type?.toLowerCase() || null);
      setSchoolTypeValue(child.school_type?.toLowerCase() || null);
      formRef.current?.setFieldValue('district', child.district_name || child.city || '');
      formRef.current?.setFieldValue('schoolName', child.school_name || '');

      // Pre-fill school name and address as fallback
      setLocalAddressLine1Value(child.address_line_1 || '');
      setAddressLine1Value(child.address_line_1 || '');
      setLocalAddressLine2Value(child.address_line_2 || '');
      setaddressLine2Value(child.address_line_2 || '');
    } else if (addNewChild) {
      // Reset fields for adding a new child
      setLocalDistrictsValue(null);
      setDistrictsValue(null);
      setLocalDistricts([]);
      setDistricts([]);
      setLocalSchoolNameValue(null);
      setSchoolNameValue(null);
      setLocalSchoolName([]);
      setSchoolName([]);
      setLocalAddressLine1Value(null);
      setAddressLine1Value(null);
      setLocalAddressLine2Value(null);
      setaddressLine2Value(null);
      setLocalStateValue(null);
      setStateValue(null);
      setLocalSchoolTypeValue(null);
      setSchoolTypeValue(null);
      setUserSelectedDistrict(false); // Reset user selection state
      formRef.current?.setFieldValue('district', '');
      formRef.current?.setFieldValue('schoolName', '');
    }
  }, [findIndexInChildernList, getChildMembersResponse, states, addNewChild, setStateValue, setSchoolTypeValue, setDistrictsValue, setSchoolNameValue, setAddressLine1Value, setaddressLine2Value, setDistricts, setSchoolName]);

  // Fetch districts when state and school type are set
  useEffect(() => {
    if (stateValue && schoolTypeValue) {
      debouncedFetchDistricts({
        stateCode: stateValue,
        schoolType: schoolTypeValue,
      });
    } else {
      setLocalDistricts([]);
      setDistricts([]);
      setLocalDistrictsValue(null);
      setDistrictsValue(null);
      setLocalSchoolNameValue(null);
      setSchoolNameValue(null);
      setLocalSchoolName([]);
      setSchoolName([]);
      setLocalAddressLine1Value(null);
      setAddressLine1Value(null);
      setLocalAddressLine2Value(null);
      setaddressLine2Value(null);
      formRef.current?.setFieldValue('district', '');
      formRef.current?.setFieldValue('schoolName', '');
      setUserSelectedDistrict(false);
    }
  }, [stateValue, schoolTypeValue, debouncedFetchDistricts]);

  // Fetch schools when user selects a district
  const fetchSchools = useCallback(() => {
    const child = findIndexInChildernList !== null ? getChildMembersResponse?.childData?.[findIndexInChildernList] : null;
    const effectiveDistrictValue = userSelectedDistrict ? districtsValue : child?.district_id || child?.city;

    if (stateValue && schoolTypeValue && effectiveDistrictValue && userSelectedDistrict) {
      setSchoolNameLoading(true);
      fetchSchoolName({
        stateCode: stateValue,
        schoolType: schoolTypeValue,
        schoolCity: effectiveDistrictValue,
      })
        .unwrap()
        .then(response => {
          const formattedSchools = Array.isArray(response)
            ? response.map((school: any) => ({
                label: school.school_name,
                value: school.school_id,
              }))
            : [];

          setLocalSchoolName(formattedSchools);
          setSchoolName(formattedSchools);

          if (!addNewChild && child?.school_id && child?.school_name && !userSelectedDistrict) {
            const matchedSchool = formattedSchools.find(
              s => s.value === child.school_id
            );
            if (!matchedSchool) {
              formattedSchools.push({ label: child.school_name, value: child.school_id });
              setLocalSchoolName(formattedSchools);
              setSchoolName(formattedSchools);
            }
          }

          if (formattedSchools.length === 0) {
            setLocalSchoolNameValue(null);
            setSchoolNameValue(null);
            formRef.current?.setFieldValue('schoolName', '');
            setLocalAddressLine1Value('');
            setAddressLine1Value('');
            setLocalAddressLine2Value('');
            setaddressLine2Value('');
            showToast('No schools found for the selected district.', 'orange');
          }
        })
        .catch(err => {
          console.error('fetchSchoolName error:', err);
          if (!addNewChild && child?.school_id && child?.school_name) {
            setLocalSchoolName([{ label: child.school_name, value: child.school_id }]);
            setSchoolName([{ label: child.school_name, value: child.school_id }]);
            setLocalSchoolNameValue(child.school_id);
            setSchoolNameValue(child.school_id);
            formRef.current?.setFieldValue('schoolName', child.school_name);
            setLocalAddressLine1Value(child.address_line_1 || '');
            setAddressLine1Value(child.address_line_1 || '');
            setLocalAddressLine2Value(child.address_line_2 || '');
            setaddressLine2Value(child.address_line_2 || '');
          } else {
            setLocalSchoolName([]);
            setSchoolName([]);
            setLocalSchoolNameValue(null);
            setSchoolNameValue(null);
            formRef.current?.setFieldValue('schoolName', '');
            setLocalAddressLine1Value('');
            setAddressLine1Value('');
            setLocalAddressLine2Value('');
            setaddressLine2Value('');
          }
          showToast('Failed to load schools. Using existing data if available.', 'red');
        })
        .finally(() => {
          setSchoolNameLoading(false);
        });
    }
  }, [
    stateValue,
    schoolTypeValue,
    districtsValue,
    userSelectedDistrict,
    addNewChild,
    findIndexInChildernList,
    getChildMembersResponse,
    fetchSchoolName,
    fetchAddress,
    setSchoolName,
    setSchoolNameValue,
    setAddressLine1Value,
    setaddressLine2Value,
  ]);

  // Trigger fetchSchools only when user selects a district
  useEffect(() => {
    if (userSelectedDistrict && stateValue && schoolTypeValue && districtsValue) {
      fetchSchools();
    }
  }, [userSelectedDistrict, stateValue, schoolTypeValue, districtsValue, fetchSchools]);

  const saveData = async () => {
    const schoolTypeVal = addNewChild
      ? formRef.current?.values.schoolType || ''
      : schoolTypeValue || '';
    const schoolCity =
      schoolTypeVal === 'public'
        ? districtsValue || ''
        : formRef.current?.values.district || '';

    const data = {
      userId: userId,
      firstName: formRef.current?.values.firstName?.trim() || '',
      lastName: formRef.current?.values.lastName?.trim() || '',
      dateOfBirth: formRef.current?.values.dateOfBirth
        ? moment(formRef.current.values.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD')
        : '',
      relationShip: formRef.current?.values.relationship || '',
      schoolState: addNewChild ? stateValue || '' : stateValue || '',
      schoolType: schoolTypeVal,
      schoolCity,
      schoolName: addNewChild ? schoolNameValue || '' : schoolNameValue || '',
      editChildId: editChildId ?? 0,
    };

    try {
      setLoading(true);
      const response = await childMemberEnrollment(data).unwrap();
      setChildUpdatedInSession(true);
      setEnableMainButtonStatus(true);
      showToast(response?.message, '#14AE5C');
      setLoading(false);
      setAge('');
      setAddChildStatus(false);
      setAddNewChild(false);
      setEditChildId(null);
      setFindIndexInChildernList(null);
      setLocalStateValue(null);
      setStateValue(null);
      setLocalSchoolTypeValue(null);
      setSchoolTypeValue(null);
      setLocalDistrictsValue(null);
      setDistrictsValue(null);
      setLocalSchoolNameValue(null);
      setSchoolNameValue(null);
      setLocalAddressLine1Value(null);
      setAddressLine1Value(null);
      setLocalAddressLine2Value(null);
      setaddressLine2Value(null);
      setLocalDistricts([]);
      setDistricts([]);
      setLocalSchoolName([]);
      setSchoolName([]);
      setUserSelectedDistrict(false);
      setOnSelectecFieldValues({
        firstName: '',
        lastName: '',
        dob: '',
        age: '',
        state: '',
        city: '',
        schoolType: '',
        relationship: '',
        districts: '',
        schoolName: '',
        addressLine1: '',
        addressLine2: '',
      });
      formRef.current?.resetForm();
      refetch();
    } catch (error) {
      setLoading(false);
      // console.log('Child Member Enrollment Error:', error);
      showToast(
        error?.data?.errors?.join('\n') || error?.data?.message || 'Something went wrong',
        'red'
      );
    }
  };

  const validationSchema = Yup.object().shape({
    firstName: Yup.string()
      .required('First Name is required')
      .max(20, 'First Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'First Name should contain only alphabets'),
    lastName: Yup.string()
      .required('Last Name is required')
      .max(20, 'Last Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'Last Name should contain only alphabets'),
    dateOfBirth: Yup.string()
      .required('Date of Birth is required')
      .test('is-valid-date', 'Date must be in MM-DD-YYYY format and valid', value => {
        return moment(value, 'MM-DD-YYYY', true).isValid();
      })
      .test('not-in-future', 'Date of Birth cannot be in the future', value => {
        const date = moment(value, 'MM-DD-YYYY', true);
        return date.isValid() && date.isSameOrBefore(moment(), 'day');
      })
      .test('under-18', 'You must be under 18 years old', value => {
        const date = moment(value, 'MM-DD-YYYY', true);
        return date.isValid() && moment().diff(date, 'years') < 18;
      }),
    relationship: Yup.string().required('Relationship is required'),
    state: Yup.string().optional(),
    schoolType: Yup.string().optional(),
    schoolName: Yup.string().optional(),
    district: Yup.string().optional(),
  });

  const initialValues = React.useMemo(() => ({
    firstName: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.child_first_name || '',
    lastName: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.child_last_name || '',
    dateOfBirth: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.child_birthday
        ? moment(
            getChildMembersResponse?.childData?.[findIndexInChildernList]?.child_birthday
          ).format('MM-DD-YYYY')
        : '',
    relationship: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.relationship || '',
    state: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.state_name || '',
    schoolType: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.school_type || '',
    schoolName: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.school_name || '',
    district: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.district_name || '',
    age: addNewChild
      ? ''
      : getChildMembersResponse?.childData?.[findIndexInChildernList]?.age || '',
  }), [addNewChild, findIndexInChildernList, getChildMembersResponse]);

  return (
    <>
      <Formik
        innerRef={formRef}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={values => console.log(values)}
        validateOnChange={true}
        validateOnBlur={false}
        validateOnMount
        enableReinitialize={true}
      >
        {({
          handleChange,
          handleBlur,
          values,
          errors,
          touched,
          setFieldValue,
          setValues,
          isValid,
        }) => (
          <>
            <DatePicker
              maximumDate={new Date()}
              minimumDate={
                new Date(
                  new Date().getFullYear() - 18,
                  new Date().getMonth(),
                  new Date().getDate()
                )
              }
              modal
              open={openDate}
              date={date ? new Date(date) : new Date()}
              mode="date"
              onConfirm={(selectedDate: Date) => {
                const formattedDate = moment(selectedDate).format('MM-DD-YYYY');
                setLocalDate(selectedDate);
                setDate(selectedDate);
                setOpenDate(false);
                setValues(prev => ({
                  ...prev,
                  dateOfBirth: formattedDate,
                  age: moment().diff(moment(selectedDate), 'years').toString(),
                }));
              }}
              onCancel={() => {
                setOpenDate(false);
              }}
            />
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            >
              <ScrollView
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1 }}
              >
                <View
                  style={{
                    borderRadius: 14,
                    backgroundColor: colors.white,
                    padding: 16,
                  }}
                >
                  <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                    <MaterialComIcons
                      name="account-group-outline"
                      size={22}
                      color={colors.primary}
                    />
                    <CustomText
                      text="Child Member Details"
                      fontSize={fontSize.xl}
                      fontWeight={'bold'}
                      style={{ marginLeft: 10 }}
                    />
                  </View>
                  <View style={styles.customBottomBorder} />
                  <FloatingLabelInput
                    label="First Name"
                    onChangeText={text => {
                      setFieldValue('firstName', text);
                    }}
                    onBlur={handleBlur('firstName')}
                    value={values.firstName}
                    showAsterisk
                    error={touched.firstName && errors.firstName ? errors.firstName : undefined}
                    editable={isLoggedIn ? keyboardEdit : true}
                    backgroundColor={!isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'}
                  />
                  <FloatingLabelInput
                    label="Last Name"
                    onChangeText={text => {
                      setFieldValue('lastName', text);
                    }}
                    onBlur={handleBlur('lastName')}
                    value={values.lastName}
                    showAsterisk
                    error={touched.lastName && errors.lastName ? errors.lastName : undefined}
                    editable={isLoggedIn ? keyboardEdit : true}
                    backgroundColor={!isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'}
                  />
                  <FloatingLabelInput
                    label="Date of Birth"
                    onChangeText={(text) => {
                      const digitsOnly = text.replace(/\D/g, '');
                      let formatted = digitsOnly;
                      if (digitsOnly.length >= 3 && digitsOnly.length <= 4) {
                        formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2)}`;
                      } else if (digitsOnly.length >= 5) {
                        formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
                      }
                      if (formatted.length === 10) {
                        let [mm, dd, yyyy] = formatted.split('-');
                        if (parseInt(yyyy) < 100) {
                          yyyy = (2000 + parseInt(yyyy)).toString();
                          formatted = `${mm}-${dd}-${yyyy}`;
                        }
                        const parsed = moment(formatted, 'MM-DD-YYYY', true);
                        const today = moment();
                        if (parsed.isValid()) {
                          if (parsed.isAfter(today, 'day')) {
                            setValues({ ...values, dateOfBirth: formatted, age: '' });
                            formRef.current?.setFieldError('dateOfBirth', 'Date of birth cannot be in the future');
                          } else {
                            setValues({
                              ...values,
                              dateOfBirth: formatted,
                              age: moment().diff(parsed, 'years').toString(),
                            });
                            formRef.current?.setFieldError('dateOfBirth', '');
                          }
                        } else {
                          setValues({ ...values, dateOfBirth: formatted, age: '' });
                          formRef.current?.setFieldError('dateOfBirth', 'Invalid date format');
                        }
                      } else {
                        setValues({ ...values, dateOfBirth: formatted, age: '' });
                        formRef.current?.setFieldError('dateOfBirth', '');
                      }
                    }}
                    onBlur={handleBlur('dateOfBirth')}
                    value={values.dateOfBirth ?? ''}
                    showAsterisk
                    icon="calendar-blank-outline"
                    iconColor={'#808080'}
                    keyboardType="numeric"
                    maxLength={10}
                    onPressIcon={() => setOpenDate(true)}
                    error={touched.dateOfBirth && errors.dateOfBirth ? errors.dateOfBirth : undefined}
                    editable={isLoggedIn ? keyboardEdit : true}
                    backgroundColor={!isLoggedIn ? 'white' : keyboardEdit ? 'white' : '#D9D9D9'}
                  />
                  <FloatingLabelInput
                    label="Age"
                    onChangeText={() => null}
                    value={values.age}
                    editable={false}
                    backgroundColor={colors.black_light3}
                  />
                  <View style={styles.dropdownContainer}>
                    <CustomText
                      text="Relationship"
                      fontSize={fontSize.lg}
                      color={colors.black}
                      showAsterisk
                      style={{ marginVertical: 10 }}
                    />
                    <CustomDropDown
                      data={Relationships}
                      value={values.relationship}
                      selectedItem={item => {
                        setFieldValue('relationship', item.value);
                      }}
                      placeholder="Eg. Son, Daughter, etc..."
                      disabled={isLoggedIn ? !keyboardEdit : false}
                    />
                    {touched.relationship && errors.relationship && (
                      <Text style={{ color: 'red', marginTop: 5 }}>
                        {errors.relationship}
                      </Text>
                    )}
                  </View>
                  <View style={styles.dropdownContainer}>
                    <CustomText
                      text="State"
                      fontSize={fontSize.lg}
                      color={colors.black}
                      style={{ marginVertical: 10 }}
                    />
                    <CustomDropDown
                      data={states || []}
                      value={values.state}
                      selectedItem={item => {
                        setLocalStateValue(item.value);
                        setStateValue(item.value);
                        setFieldValue('state', item.label);
                        setLocalSchoolTypeValue(null);
                        setSchoolTypeValue(null);
                        setLocalDistrictsValue(null);
                        setDistrictsValue(null);
                        setLocalDistricts([]);
                        setDistricts([]);
                        setLocalSchoolNameValue(null);
                        setSchoolNameValue(null);
                        setLocalSchoolName([]);
                        setSchoolName([]);
                        setLocalAddressLine1Value(null);
                        setAddressLine1Value(null);
                        setLocalAddressLine2Value(null);
                        setaddressLine2Value(null);
                        setUserSelectedDistrict(false);
                        formRef.current?.setFieldValue('schoolType', '');
                        formRef.current?.setFieldValue('district', '');
                        formRef.current?.setFieldValue('schoolName', '');
                      }}
                      placeholder="Select State Name"
                      disabled={isLoggedIn ? !keyboardEdit : false}
                    />
                    {touched.state && errors.state && (
                      <Text style={{ color: 'red', marginTop: 5 }}>
                        {errors.state}
                      </Text>
                    )}
                  </View>
                  <View style={styles.dropdownContainer}>
                    <CustomText
                      text="School Type"
                      fontSize={fontSize.lg}
                      color={colors.black}
                      style={{ marginVertical: 10 }}
                    />
                    <CustomDropDown
                      data={schoolType}
                      value={values.schoolType}
                      selectedItem={item => {
                        setLocalSchoolTypeValue(item.value);
                        setSchoolTypeValue(item.value);
                        setFieldValue('schoolType', item.label);
                        setLocalDistrictsValue(null);
                        setDistrictsValue(null);
                        setLocalDistricts([]);
                        setDistricts([]);
                        setLocalSchoolNameValue(null);
                        setSchoolNameValue(null);
                        setLocalSchoolName([]);
                        setSchoolName([]);
                        setLocalAddressLine1Value(null);
                        setAddressLine1Value(null);
                        setLocalAddressLine2Value(null);
                        setaddressLine2Value(null);
                        setUserSelectedDistrict(false);
                        formRef.current?.setFieldValue('district', '');
                        formRef.current?.setFieldValue('schoolName', '');
                      }}
                      placeholder="Select School Type"
                      disabled={isLoggedIn ? !keyboardEdit : false}
                    />
                    {touched.schoolType && errors.schoolType && (
                      <Text style={{ color: 'red', marginTop: 5 }}>
                        {errors.schoolType}
                      </Text>
                    )}
                  </View>
                  <View style={styles.dropdownContainer}>
                    <CustomText
                      text="District / City"
                      color={colors.black}
                      fontSize={fontSize.lg}
                      style={{ marginVertical: 10 }}
                    />
                    <CustomDropDown
                      data={districts || []}
                      value={values.district}
                      selectedItem={item => {
                        const selectedValue = schoolTypeValue === 'public' ? item.value : item.label;
                        setLocalDistrictsValue(selectedValue);
                        setDistrictsValue(selectedValue);
                        setFieldValue('district', item.label);
                        setUserSelectedDistrict(true); // Mark district as user-selected
                        setLocalSchoolNameValue(null);
                        setSchoolNameValue(null);
                        setLocalSchoolName([]);
                        setSchoolName([]);
                        setLocalAddressLine1Value(null);
                        setAddressLine1Value(null);
                        setLocalAddressLine2Value(null);
                        setaddressLine2Value(null);
                        formRef.current?.setFieldValue('schoolName', '');
                      }}
                      placeholder={districtsLoading ? 'Loading districts...' : 'Select District Name'}
                      disabled={isLoggedIn ? !keyboardEdit : false || districtsLoading}
                      loading={districtsLoading}
                    />
                    {touched.district && errors.district && (
                      <Text style={{ color: 'red', marginTop: 5 }}>
                        {errors.district}
                      </Text>
                    )}
                  </View>
                  <View style={styles.dropdownContainer}>
                    <CustomText
                      text="School Name"
                      color={colors.black}
                      fontSize={fontSize.lg}
                      style={{ marginVertical: 10 }}
                    />
                    <CustomDropDown
                      data={schoolName || []}
                      value={values.schoolName}
                      selectedItem={item => {
                        setLocalSchoolNameValue(item.value);
                        setSchoolNameValue(item.value);
                        setFieldValue('schoolName', item.label);
                        fetchAddress({ id: item.value })
                          .unwrap()
                          .then(response => {
                            setLocalAddressLine1Value(response?.data?.address_line_1 ?? '');
                            setAddressLine1Value(response?.data?.address_line_1 ?? '');
                            setLocalAddressLine2Value(response?.data?.address_line_2 ?? '');
                            setaddressLine2Value(response?.data?.address_line_2 ?? '');
                          })
                          .catch(err => {
                            setLocalAddressLine1Value('');
                            setAddressLine1Value('');
                            setLocalAddressLine2Value('');
                            setaddressLine2Value('');
                            console.error('Error fetching address:', err);
                          });
                      }}
                      placeholder={
                        schoolNameLoading 
                          ? 'Loading schools...' 
                          : schoolName.length === 0 
                            ? 'No schools available' 
                            : 'Select School Name'
                      }
                      disabled={isLoggedIn ? !keyboardEdit : false || schoolNameLoading || schoolName.length === 0}
                      loading={schoolNameLoading}
                    />
                    {touched.schoolName && errors.schoolName && (
                      <Text style={{ color: 'red', marginTop: 5 }}>
                        {errors.schoolName}
                      </Text>
                    )}
                  </View>
                  <FloatingLabelInput
                    label={addressLoading ? 'Loading address...' : 'Address Line 1'}
                    value={addressLine1Value ?? ''}
                    onChangeText={() => {}}
                    editable={false}
                    backgroundColor={colors.black_light3}
                    isDisable={true}
                  />
                  <FloatingLabelInput
                    label={addressLoading ? 'Loading address...' : 'Address Line 2'}
                    value={addressLine2Value ?? ''}
                    onChangeText={() => {}}
                    editable={false}
                    backgroundColor={colors.black_light3}
                    isDisable={true}
                  />
                  <CustomText
                    text="The service provided by eREC is independent and not associated with any school or child care provider. Only schools with active accounts will be electronically updated by eREC."
                    color={colors.black}
                    style={{ marginVertical: 10 }}
                  />
                  <CustomText
                    text="*Indicates a required field"
                    color={colors.primary}
                    style={{ marginVertical: 10 }}
                  />
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
            {(!isLoggedIn || keyboardEdit) && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
              >
                <MainCustomButton
                  title="Go Back"
                  backgroundColor={colors.white}
                  onPress={() => setAddChildStatus(false)}
                  style={styles.CustomButton1Style}
                  textStyle={{ color: colors.black }}
                  icon="arrow-back"
                  iconColor={colors.black}
                />
                <MainCustomButton
                  title="Save & Continue"
                  backgroundColor={colors.primary}
                  onPress={() => saveData()}
                  style={styles.CustomButton2Style}
                  disabled={!isValid}
                />
              </View>
            )}
          </>
        )}
      </Formik>
      <ToastComponent
        bgColor={customBgColor}
        icon1="checkmark-circle-outline"
        icon2="close"
        message={toastMessage}
        visible={toastVisible}
        onClose={() => setToastVisible(false)}
      />
    </>
  );
};




const styles = StyleSheet.create({
  customBottomBorder: {
    width: '100%',
    height: 2,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
  dropdownContainer: {
    paddingBottom: 14,
  },
  CustomButton1Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '42%',
  },
  CustomButton2Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
});

export default UpdateChildForm;