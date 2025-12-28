import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    ViewStyle,
    Text,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import CustomText from '../../../components/CustomText';
import CustomDropDown from '../../../components/CustomDropDown';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import {
    useChildMemberEnrollmentMutation,
    useGetChildMembersQuery,
} from '../../../api/endpoints/childMemberEnrollmentApi';
import {
    useGetDistrictsMutation,
    useGetStatesQuery,
} from '../../../api/endpoints/locationApi';
import { useGetSchoolNameMutation, useGetAddressMutation } from '../../../api/endpoints/schoolNameApi';
import { DrawerActions, useNavigation, useRoute } from '@react-navigation/native';
import { statusBarHeight } from '../../../utils/utils';
import { useToast } from '../../../contexts/ToastContext';
import LoaderComponent from '../../../components/LoaderComponent';
import { useTranslation } from 'react-i18next';
import StorageService from '../../../utils/storageService';
import { t } from 'i18next';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { skipToken } from '@reduxjs/toolkit/query';
import { saveSubmittedFormValues, setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';

type ValueProps = {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    relationship: string;
    state: string;
    schoolType: string;
    schoolName: string;
    district: string;
    age: string;
};

type ActionTypePros = 'add' | 'edit' | 'update';



const AddNewChildMemberDetails = () => {

    const dispatch = useDispatch();
    const { t } = useTranslation();
    const addnewchild = `screens.addnewchild`;

    const memberData = useSelector((state: RootState) => state.memberForm);
    const authData = useSelector((state: RootState) => state.auth);
    // console.log("authdata", authData);
    // console.log("add new", memberData.memberData);
    // Hooks ---
    const route = useRoute();
    const navigation = useNavigation();

    const { showToast } = useToast();
    const { userDetails = {}, userId = null } = route?.params || {};

    const { isLoggedIn, token } = useSelector((state: RootState) => state.auth);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
    const submittedFormValues = useSelector((state: RootState) => state.memberForm.submittedFormValues);
    

    const formRef = useRef<FormikProps<ValueProps>>(null);
    const [actionType, setActionType] = useState<ActionTypePros>('add');
    const [editChildId, setEditChildId] = useState<number | null>(null);
    const [date, setDate] = useState<Date | null>(null);
    const [openDate, setOpenDate] = useState(false);
    const [loading, setLoading] = useState(false);

    const [districtsValue, setDistrictsValue] = useState<string | null>(null);
    const [schoolTypeValue, setSchoolTypeValue] = useState<string | null>(null);
    const [schoolNameValue, setSchoolNameValue] = useState<string | null>(null);
    const [addressLine1Value, setAddressLine1Value] = useState<string | null>(null);
    const [addressLine2Value, setAddressLine2Value] = useState<string | null>(null);
    const [districts, setDistricts] = useState<{ label: string; value: string }[]>([]);
    const [schoolName, setSchoolName] = useState<{ label: string; value: string }[]>([]);

    // RTK hooks ---
    const { data: statesResponse, isLoading: statesLoading } = useGetStatesQuery();
    const [fetchDistricts, { data: districtsResponse, isLoading: districtsLoading, error: districtsError }] = useGetDistrictsMutation();
    const [fetchSchoolName, { data: schoolNameResponse, isLoading: schoolNameLoading, error: schoolNameError }] = useGetSchoolNameMutation();
    const [fetchAddress, { isLoading: addressLoading }] = useGetAddressMutation();
    const [childMemberEnrollment, { isLoading: addChildLoading }] = useChildMemberEnrollmentMutation();
    const [stateValue, setStateValue] = useState<string>(memberData.memberData.primary_stateValue || '');
    
    useEffect(() => {
    // Only fire when BOTH values exist
    if (stateValue && schoolTypeValue) {
        fetchDistricts({
            stateCode: stateValue,
            schoolType: schoolTypeValue,
        })
        .unwrap()
        .then(result => {
            setDistricts(result ?? []);
        })
        .catch(() => setDistricts([]));
    }
}, [stateValue, schoolTypeValue]);

    const { data: getChildMembersResponse, isFetching: getChildMembersIsFetching, isLoading: getChildMembersLoading, refetch, } = useGetChildMembersQuery(userId ? { userId: userId } : skipToken, {
        skip: !token,
        refetchOnFocus: true,
        refetchOnReconnect: true,
    });


    useEffect(() => {
        dispatch(setMemberDashboardDetails({ ...dashboardDetails, memberInfo: getChildMembersResponse?.data?.memberData ?? null }));
    }, [getChildMembersResponse]);
    const schoolType = [
        { label: t('schooltypes.charter'), value: 'charter' },
        { label: t('schooltypes.childcare'), value: 'childcare' },
        { label: t('schooltypes.private'), value: 'private' },
        { label: t('schooltypes.public'), value: 'public' },
        { label: t('schooltypes.college'), value: 'college' },
    ];

    const Relationships = [
        { label: t('relationshipChild.Daughter'), value: 'Daughter' },
        { label: t('relationshipChild.Foster Child'), value: 'Foster Child' },
        { label: t('relationshipChild.Granddaughter'), value: 'Granddaughter' },
        { label: t('relationshipChild.Grandson'), value: 'Grandson' },
        { label: t('relationshipChild.Nephew'), value: 'Nephew' },
        { label: t('relationshipChild.Niece'), value: 'Niece' },
        { label: t('relationshipChild.Son'), value: 'Son' },
        { label: t('relationshipChild.Stepchild'), value: 'Stepchild' },
        { label: t('relationshipChild.Ward'), value: 'Ward' },
    ];



    const states = useMemo(() => Array.isArray(statesResponse)
        ? statesResponse.map(state => ({
            label: state.state_name,
            value: state.state_code,
        }))
        : [],
        [statesResponse]
    );

    const saveData = async (values: ValueProps) => {
        setLoading(true);
        const storedUserId = await StorageService.getUserId();
        const apiBody = {
            userId: storedUserId,
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            relationShip: values.relationship,
            schoolState: stateValue ?? '',
            schoolType: schoolTypeValue ?? '',
            dateOfBirth: moment(values.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
            schoolCity: schoolTypeValue === 'public' ? (districtsValue ?? userDetails?.city ?? '') : values.district,
            schoolName: schoolNameValue ?? '',
            ...(actionType !== 'add' && { editChildId: editChildId ?? null }), // Include editChildId only if not 'add'
        };
        try {
            const response = await childMemberEnrollment(apiBody).unwrap();
            if (response.status === 'success') {
                if (isLoggedIn) {
                    navigation.navigate('childMember', { actionStatus: "finish" })
                } else {
                    navigation.goBack();
                }
                showToast({ message: 'Child saved successfully.', type: 'success' });
                resetForm();
            } else {
                showToast({ message: response?.message || 'Failed to save child.', type: 'error' });
            }
        } catch (error) {
            showToast({ message: error?.data?.errors || 'Failed to save child.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };


    const resetForm = () => {
        setEditChildId(null);
        setStateValue(null);
        setSchoolTypeValue(null);
        setDistrictsValue(null);
        setSchoolNameValue(null);
        setAddressLine1Value(null);
        setAddressLine2Value(null);
        setDistricts([]);
        setSchoolName([]);
        setDate(null);
        formRef.current?.resetForm();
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
            .test('is-valid-date', 'Date must be in MM-DD-YYYY format and valid', value =>
                moment(value, 'MM-DD-YYYY', true).isValid()
            )
            .test('not-in-future', 'Date of Birth cannot be in the future', value =>
                moment(value, 'MM-DD-YYYY', true).isSameOrBefore(moment(), 'day')
            )
            .test('under-18', 'You must be under 18 years old', value =>
                moment().diff(moment(value, 'MM-DD-YYYY', true), 'years') < 18
            ),
        relationship: Yup.string().required('Relationship is required'),
        state: Yup.string().optional(),
        schoolType: Yup.string().optional(),
        schoolName: Yup.string().optional(),
        district: Yup.string().optional(),
    });

    const initialValues = useMemo(() => ({
        firstName: userDetails?.child_first_name || '',
        lastName: userDetails?.child_last_name || '',
        dateOfBirth: userDetails?.child_birthday
            ? moment(userDetails.child_birthday).format('MM-DD-YYYY')
            : '',
        relationship: userDetails?.relationship || '',
        state: states.find(s => s.value === submittedFormValues.state)?.label ?? submittedFormValues.state ?? '',
        schoolType: schoolType.find(s => s.value === userDetails?.school_type)?.label || userDetails?.school_type || '',
        schoolName: userDetails?.school_name || '',
        district: userDetails?.district_name ?? userDetails?.city ?? '',
        age: userDetails?.age || '',
    }), [userDetails, states]);

    useEffect(() => {
    if (initialValues.state && !stateValue) {
        const selectedState = states.find(s => s.label === initialValues.state);
        if (selectedState) {
            setStateValue(selectedState.value);
        }
    }

    if (initialValues.schoolType && !schoolTypeValue) {
        const selectedType = schoolType.find(s => s.label.toUpperCase() === initialValues.schoolType.toUpperCase());
        if (selectedType) {
            setSchoolTypeValue(selectedType.value);
        }
    }
}, [initialValues, states]);


    const handleRemoveSchool = () => {

        formRef.current?.setFieldValue("state", "");
        formRef.current?.setFieldValue("schoolType", "");
        formRef.current?.setFieldValue("district", "");
        formRef.current?.setFieldValue("schoolName", "");

        // clear component-level states
        setStateValue('');
        setSchoolTypeValue('');
        setDistrictsValue(null);
        setSchoolNameValue(null);
        setDistricts([]);
        setSchoolName([]);
        setAddressLine1Value('');
        setAddressLine2Value('');
    };


    const onHandelNavigation = () => {
        if (isLoggedIn) {
            navigation.navigate('childMember');
        } else {
            navigation.goBack();
        }
        resetForm();
        formRef.current?.resetForm();
    };


    return (
        <PageBackgroundProvider
            showHeader
            title={!isLoggedIn ? t(`${addnewchild}.member_enrollment`) : t(`${addnewchild}.child_member`)}
            isPreRegister={!isLoggedIn}
            isLoading={addChildLoading || loading}
            subtitle={{
                isVisible: !isLoggedIn,
                text: t("last_page_update", { currentStep: 3, lastStep: 9 }),
                textStyle: {
                    fontWeight: '600',
                    fontSize: fontSize.base,
                    color: last_page_updated?.includes('child') ? colors.primary : colors.primary,
                },
            }}
            hideBackIcone={{ isVisible: true, onPress: onHandelNavigation }}
        >
            <View style={styles.container}>
                <Formik
                    innerRef={formRef}
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={saveData}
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
                        isValid,
                        dirty,
                        setFieldTouched
                    }) => (
                        <>
                            <DatePicker
                                maximumDate={new Date()}
                                minimumDate={new Date(new Date().getFullYear() - 18, new Date().getMonth(), new Date().getDate())}
                                modal
                                open={openDate}
                                date={date || new Date()}
                                mode="date"
                                onConfirm={(selectedDate) => {
                                    const formattedDate = moment(selectedDate).format('MM-DD-YYYY');
                                    setDate(selectedDate);
                                    setOpenDate(false);
                                    setFieldValue('dateOfBirth', formattedDate);
                                    setFieldValue('age', moment().diff(selectedDate, 'years').toString());
                                    formRef.current?.setFieldTouched('dateOfBirth', true, false);
                                    formRef.current?.validateField('dateOfBirth');
                                }}
                                onCancel={() => setOpenDate(false)}
                            />
                            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, }}>
                                <View style={styles.formContainer}>
                                    <View style={styles.sectionHeader}>
                                        <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                                        <CustomText text={t(`${addnewchild}.child_member`)} fontSize={fontSize.xl} fontWeight="bold" style={{ marginLeft: 10 }} />

                                    </View>
                                    <View style={styles.customBottomBorder} />
                                    <CustomText text={t(`${addnewchild}.child_para1`)} fontSize={fontSize.lg} fontWeight="regular" style={{ marginVertical: 10 }} />
                                    <FloatingLabelInput
                                        label={t(`${addnewchild}.first_name`)}
                                        onChangeText={handleChange('firstName')}
                                        onBlur={handleBlur('firstName')}
                                        value={values.firstName}
                                        showAsterisk
                                        error={touched.firstName && errors.firstName}
                                        editable={actionType !== 'edit'}
                                        backgroundColor={actionType === 'edit' && isLoggedIn ? '#D9D9D9' : 'white'}
                                    />
                                    <FloatingLabelInput
                                        label={t(`${addnewchild}.last_name`)}
                                        onChangeText={handleChange('lastName')}
                                        onBlur={handleBlur('lastName')}
                                        value={values.lastName}
                                        showAsterisk
                                        error={touched.lastName && errors.lastName}
                                        editable={actionType !== 'edit'}
                                        backgroundColor={actionType === 'edit' && isLoggedIn ? '#D9D9D9' : 'white'}
                                    />
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${addnewchild}.relationship`)} fontSize={fontSize.lg} color={colors.black} showAsterisk style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={Relationships}
                                            value={values.relationship}
                                            selectedItem={item => setFieldValue('relationship', item.value)}
                                            placeholder={t(`${addnewchild}.relationship_placeholder`)}
                                            disabled={actionType === 'edit' && isLoggedIn}
                                        />
                                        {touched.relationship && errors.relationship && (
                                            <Text style={styles.errorText}>{errors.relationship}</Text>
                                        )}
                                    </View>
                                    <FloatingLabelInput
                                        label={t(`${addnewchild}.date_of_birth`)}
                                        onChangeText={(text) => {
                                            const digitsOnly = text.replace(/\D/g, '');
                                            let formatted = digitsOnly;
                                            if (digitsOnly.length >= 3 && digitsOnly.length <= 4) {
                                                formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2)}`;
                                            } else if (digitsOnly.length >= 5) {
                                                formatted = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
                                            }
                                            setFieldValue('dateOfBirth', formatted);
                                            setFieldTouched('dateOfBirth', true);
                                            if (formatted.length === 10) {
                                                let [mm, dd, yyyy] = formatted.split('-');
                                                if (parseInt(yyyy) < 100) {
                                                    yyyy = (2000 + parseInt(yyyy)).toString();
                                                    formatted = `${mm}-${dd}-${yyyy}`;
                                                    setFieldValue('dateOfBirth', formatted);
                                                }
                                                const parsed = moment(formatted, 'MM-DD-YYYY', true);
                                                if (parsed.isValid() && !parsed.isAfter(moment(), 'day')) {
                                                    setFieldValue('age', moment().diff(parsed, 'years').toString());
                                                } else {
                                                    setFieldValue('age', '');
                                                }
                                            } else {
                                                setFieldValue('age', '');
                                            }
                                            setTimeout(() => { formRef.current?.validateField('dateOfBirth'); }, 0);
                                        }}
                                        onBlur={() => {
                                            handleBlur('dateOfBirth');
                                            formRef.current?.validateField('dateOfBirth'); // Re-validate on blur
                                        }}
                                        value={values.dateOfBirth}
                                        showAsterisk
                                        icon="calendar-blank-outline"
                                        iconColor="#808080"
                                        keyboardType="numeric"
                                        maxLength={10}
                                        onPressIcon={() => setOpenDate(true)}
                                        error={touched.dateOfBirth && errors.dateOfBirth} // Ensure error display is tied to touched and errors
                                        editable={actionType !== 'edit'}
                                        backgroundColor={actionType === 'edit' && isLoggedIn ? '#D9D9D9' : 'white'}
                                    />
                                    <FloatingLabelInput
                                        label={t(`${addnewchild}.age`)}
                                        value={values.age}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />

                                    <View style={{ height: 6, backgroundColor: colors.primary, width: '100%', marginTop: 10, marginBottom: 15 }}></View>

                                    <View style={styles.sectionHeader}>
                                        <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                                        <CustomText text={t(`${addnewchild}.connect_child`)} fontSize={fontSize.xl} fontWeight="bold" style={{ marginLeft: 10 }} />

                                    </View>
                                    <CustomText text={t(`${addnewchild}.child_para2`)} fontSize={fontSize.lg} fontWeight="regular" style={{ marginLeft: 2, marginVertical: 10 }} />
                                    {(actionType !== 'update') && (
                                        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                                            <Text
                                                style={{
                                                    color: colors.primary, // replace with colors.primary
                                                    textDecorationLine: "underline",
                                                    fontSize: 16,
                                                }}
                                                onPress={handleRemoveSchool}
                                            >
                                                {t(`${addnewchild}.remove_school`)}
                                            </Text>
                                        </View>
                                    )}
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${addnewchild}.state`)} fontSize={fontSize.lg} color={colors.black} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={states}
                                            value={values.state}
                                            selectedItem={item => {
                                                setStateValue(item.value); // Set the value, not the label
                                                setFieldValue('state', item.label);
                                                setDistrictsValue(null);
                                                setSchoolNameValue(null);
                                                setDistricts([]);
                                                setSchoolName([]);
                                                setSchoolTypeValue('');
                                                setFieldValue('district', '');
                                                setFieldValue('schoolName', '');
                                                setFieldValue('schoolType', '');
                                                setAddressLine1Value('');
                                                setAddressLine2Value('');
                                            }}
                                            placeholder={statesLoading ? t(`${addnewchild}.loading_state`) : t(`${addnewchild}.select_state`)}
                                            disabled={actionType === 'edit' && isLoggedIn}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${addnewchild}.school_type`)} fontSize={fontSize.lg} color={colors.black} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={schoolType}
                                            value={values.schoolType.toUpperCase()}
                                            selectedItem={item => {
                                                setSchoolTypeValue(item.value);
                                                setFieldValue('schoolType', item.label);
                                                setDistrictsValue(null);
                                                setSchoolNameValue(null);
                                                setDistricts([]);
                                                setSchoolName([]);
                                                setFieldValue('district', '');
                                                setFieldValue('schoolName', '');
                                                setFieldTouched('schoolType', true);
                                                setAddressLine1Value('');
                                                setAddressLine2Value('');
                                                fetchDistricts({
                                                    stateCode: stateValue,
                                                    schoolType: item.value,
                                                })
                                                    .unwrap()
                                                    .then((result) => { setDistricts(result); })

                                            }}
                                            placeholder={schoolNameLoading ? t(`${addnewchild}.loading_school`) : t(`${addnewchild}.select_school_type`)}
                                            disabled={actionType === 'edit' && isLoggedIn}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${addnewchild}.district_city`)} color={colors.black} fontSize={fontSize.lg} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={districts}
                                            value={values.district}
                                            selectedItem={item => {
                                                setDistrictsValue(schoolTypeValue === 'public' ? item.value : item.label);
                                                setFieldValue('district', item.label);
                                                setSchoolNameValue(null);
                                                setSchoolName([]);
                                                setFieldValue('schoolName', '');
                                                setFieldTouched('district', true);
                                                setAddressLine1Value('');
                                                setAddressLine2Value('');
                                                fetchSchoolName({
                                                    stateCode: stateValue,
                                                    schoolType: schoolTypeValue,
                                                    schoolCity: schoolTypeValue === 'public' ? item.value : item.label,
                                                })
                                                    .unwrap()
                                                    .then((distresult) => {
                                                        const formateResponce = Array.isArray(distresult)
                                                            ? distresult.map(dist => ({
                                                                label: dist.school_name,
                                                                value: dist.school_id,
                                                            }))
                                                            : []
                                                        setSchoolName(formateResponce);
                                                    })
                                                    .catch(() => { setSchoolName([]) })
                                            }}
                                            loading={districtsLoading}
                                            placeholder={schoolTypeValue === 'public' ? 'Select District Name' : schoolTypeValue !== 'public' ? t(`${addnewchild}.select_city`) : districtsLoading ? 'Loading districts...' : districts.length === 0 ? 'No districts available' : 'Select District Name'}
                                            disabled={actionType === 'edit' && isLoggedIn}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${addnewchild}.school_name`)} color={colors.black} fontSize={fontSize.lg} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={schoolName}
                                            value={values.schoolName}
                                            selectedItem={item => {
                                                setSchoolNameValue(item.value);
                                                setFieldValue('schoolName', item.label);
                                                setAddressLine1Value('Loading...');
                                                setAddressLine2Value('Loading...');
                                                setFieldTouched('schoolName', true);
                                                fetchAddress({ id: item.value })
                                                    .unwrap()
                                                    .then(response => {
                                                        setAddressLine1Value(response?.data?.address_line_1 || '');
                                                        setAddressLine2Value(response?.data?.address_line_2 || '');
                                                    })
                                                    .catch(() => {
                                                        setAddressLine1Value('');
                                                        setAddressLine2Value('');
                                                    });
                                            }}
                                            loading={schoolNameLoading}
                                            placeholder={schoolNameLoading ? t(`${addnewchild}.loading_school`) : schoolName.length === 0 ? t(`${addnewchild}.no_schools_available`) : t(`${addnewchild}.select_school_name`)}
                                        />
                                    </View>
                                    <FloatingLabelInput
                                        label={addressLoading ? t(`${addnewchild}.loading_address`) : t(`${addnewchild}.address_one`)}
                                        value={addressLine1Value || ''}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />
                                    <FloatingLabelInput
                                        label={addressLoading ? t(`${addnewchild}.loading_address`) : t(`${addnewchild}.address_two`)}
                                        value={addressLine2Value || ''}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />
                                    <CustomText
                                        text={t(`${addnewchild}.service_provided_erec`)}
                                        color={colors.black}
                                        style={{ marginVertical: 10 }}
                                    />
                                    <CustomText
                                        text={t(`${addnewchild}.required_fields`)}
                                        color={colors.primary}
                                        style={{ marginVertical: 10 }}
                                    />
                                </View>
                            </ScrollView>
                            <View style={styles.buttonContainer}>
                                <PageBagroundAppFooter
                                    actions={[
                                        {
                                            id: 1,
                                            type: 'outline',
                                            onPress: onHandelNavigation,
                                            label: t(`${addnewchild}.go_back`)
                                        },
                                        {
                                            id: 2,
                                            type: 'solid',
                                            label: t(`${addnewchild}.save_continue`),
                                            onPress: () => {
                                                setLoading(true);
                                                formRef.current?.submitForm()
                                            },
                                            disabled: !(isValid && dirty) || loading,
                                        },
                                    ]}
                                />
                            </View>
                        </>
                    )}
                </Formik>
            </View>
        </PageBackgroundProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    } as ViewStyle,
    header: {
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerIcons: {
        flexDirection: 'row',
        width: '20%',
        justifyContent: 'space-between',
    },
    formContainer: {
        borderRadius: 14,
        backgroundColor: colors.white,
        padding: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    customBottomBorder: {
        height: 1,
        backgroundColor: '#ddd',
    },
    dropdownContainer: {
        paddingBottom: 14,
    },
    buttonContainer: {
        // flexDirection: 'row',
        // justifyContent: 'space-between',
    },
    CustomButton1Style: {
        marginTop: 20,
        marginBottom: 30,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        width: '45%',
    },
    CustomButton2Style: {
        marginTop: 20,
        marginBottom: 30,
        paddingVertical: 16,
        borderRadius: 10,
        width: '52%',
    },
    errorText: {
        color: '#FF7F7F',
        fontSize: fontSize.base,
        marginTop: 5,
    },
    arrowConainer: {
        flexDirection: 'row',
        gap: 8,
        // marginTop: 10
        //  marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight 
    }
});

export default AddNewChildMemberDetails;