import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Text,
    Platform,
    KeyboardAvoidingView,
} from 'react-native';
import { Formik, FormikProps, useFormik } from 'formik';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { colors, fontSize } from '../../../themes/theme';
import Accordion from '../../../components/Accordion';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import DateOfBirthInput from '../../../components/date-of-birth-input';
import RadioSelector from '../../../components/radio-selection';
import AgreementCheckbox from '../../../components/aggrement-checkbox';
import CustomText from '../../../components/CustomText';
import CustomDropDown from '../../../components/CustomDropDown';
import { MemberPreRegistrationSchema } from '../../../validation-schema';
import InputCountyCodePicker from '../../../components/country-picker/input-county-code-picker';
import { resetContactNumber, selectContact } from '../../contact/contact-utils/contact-utils';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { useGetCitiesMutation, useGetStatesQuery } from '../../../api/endpoints/locationApi';
import { useGetMemberEnrollmentDetailsQuery, useMemberEnrollmentMutation, usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import moment from 'moment';
import { MemberRegistrationFormValues } from '../../../typings/pre-register-interface';
import { saveSubmittedFormValues, setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import { RootState } from '../../../store/store';
import { useToast } from '../../../contexts/ToastContext';
import { setAppUserCredentials, setToken } from '../../../store/authSlice';
import StorageService from '../../../utils/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { skipToken } from '@reduxjs/toolkit/query';




const MemberPreRegistration: React.FC = () => {


    const { t } = useTranslation();
    const isFocused = useIsFocused();
    const { showToast } = useToast();
    const dispatch = useDispatch();
    const member = `screens.member`;
    const navigation = useNavigation();

    const formikRef = useRef<FormikProps<any>>(null);

    const genderButtons = [
        { id: '1', label: t(`${member}.male`), value: 'male' },
        { id: '2', label: t(`${member}.female`), value: 'female' },
        { id: '3', label: t(`${member}.others`), value: 'others' },
    ];

    const AuthorizedPickup = [
        { id: '0', label: t(`${member}.yes`), value: 'yes' },
        { id: '1', label: t(`${member}.no`), value: 'no' },
    ];

    const { token } = useSelector((state: RootState) => state.auth);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);
    const [userId, setUserId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState({
        member: true,
        security: false,
        address: false,
        contacts: false,
    });


    // query mutations and queries
    const [memberEnrollment, { isLoading: isMemberLoading }] = useMemberEnrollmentMutation();
    const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
    const [fetchCities, { data: citiesResponse, isLoading: citiesLoading }] = useGetCitiesMutation();
    const { data: statesResponse, isLoading: statesLoading } = useGetStatesQuery(undefined, { skip: false });
    const [fetchSecondaryCities, { data: secondaryCitiesResponse, isLoading: secondaryCitiesLoading, }] = useGetCitiesMutation();
    const { data: data, refetch, } = useGetMemberEnrollmentDetailsQuery(undefined as any, {
        skip: (token || userId) ? false : true,
        refetchOnMountOrArgChange: true,
    });

    useFocusEffect(
        useCallback(() => {
            if (token || userId) {
                userId && refetch();
            }
        }, [token, userId])
    )

    useEffect(() => {
        const fetchUserId = async () => {
            const storedUserId = await StorageService.getUserId();
            if (storedUserId) {
                setUserId(storedUserId);
            }
        };
        fetchUserId();
    }, [isFocused]);
    // console.log('@@@@@@@@@ useGetMemberEnrollmentDetailsQuery ====>>>>>>>', token, data);


    const { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList } = useMemo(() => {
        if (!statesResponse) {
            return { PrimaryStateData: [], PrimaryCityDataList: null, SecondaryCityDataList: null };
        }
        // Map the state and city data to the desired format for the dropdowns
    const PrimaryStateData = statesResponse.map((state, idx) => ({ id: idx, label: state.state_name, value: state.state_code, otherData: state }));
    const PrimaryCityDataList = citiesResponse?.map((city, idx) => ({ id: idx, label: city.label, value: city.value, otherData: city })) ?? null;
    const SecondaryCityDataList = secondaryCitiesResponse?.map((city, idx) => ({ id: idx, label: city.label, value: city.value, otherData: city })) ?? null;
        return { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList };
    }, [statesResponse, citiesResponse, secondaryCitiesResponse]);

    const findeMemberDetails = useMemo(() => data?.data?.member ?? null, [dashboardDetails?.memberInfo, data?.data?.member]);

    const { hasSecondaryContact, hasSecondaryAddress } = useMemo(() => {
        const memberData = data?.data?.member ?? dashboardDetails?.memberInfo;
        if (!memberData) return { hasSecondaryContact: false, hasSecondaryAddress: false };
        const hasSecondaryContact = memberData?.secondary_phone_home || memberData?.secondary_phone_mobile || memberData?.secondary_phone_work;
        const hasSecondaryAddress = memberData?.secondary_address_line_1 || memberData?.secondary_address_line_2 || memberData?.secondary_city || memberData?.secondary_state_code || memberData.secondary_state_name || (memberData?.secondary_zip?.split('-')?.[0] ?? '');
        return { hasSecondaryContact: !!hasSecondaryContact, hasSecondaryAddress: !!hasSecondaryAddress };
    }, [data?.data?.member, dashboardDetails]);



    useEffect(() => {
        if (data?.data?.member) {
            dispatch(setMemberDashboardDetails((prev: any) => ({
                memberInfo: data.data.member ?? null,
                updatedAt: Date.now()
            })));
            formikHook.setFieldValue('isAccountCreated', data?.data?.member !== null ? true : false);
            formikHook.setFieldValue('isHomeContactValid', data?.data?.member !== null ? true : false);
        };
    }, [data?.data?.member, dispatch, dashboardDetails?.memberInfo]);





    useEffect(() => {
        const memberInfo = data?.data?.member ?? {}
        if (!memberInfo) return;

        if (memberInfo && memberInfo?.primary_state_code) {
            formikHook.setFieldValue('state', memberInfo?.primary_state_name);
            formikHook.setFieldValue('stateCode', memberInfo?.primary_state_code);
        };
        if (memberInfo && memberInfo?.secondary_state_name) {
            formikHook.setFieldValue('secondaryState', memberInfo?.secondary_state_name);
            formikHook.setFieldValue('secondaryCityCode', memberInfo?.secondary_state_code);
        };
        if (memberInfo && memberInfo?.primary_city) {
            fetchCities({ stateCode: memberInfo?.primary_state_code });
            const findeCityCode = PrimaryCityDataList?.filter((item) => item.label === findeMemberDetails?.primary_city);
            formikHook.setFieldValue('city', memberInfo?.primary_city ?? '');
            formikHook?.setFieldValue('cityCode', findeCityCode?.[0]?.value ?? '');
        };
        if (memberInfo && memberInfo?.secondary_city) {
            fetchSecondaryCities({ stateCode: memberInfo?.secondary_state_code })
            const findeSecondaryCityCode = SecondaryCityDataList?.filter((item) => item.label === findeMemberDetails?.primary_city);
            formikHook?.setFieldValue('secondaryCityCode', findeSecondaryCityCode?.[0]?.value ?? '');
        };
    }, [dashboardDetails?.memberInfo, data?.data?.member]);

    useEffect(() => {
        const memberInfo = data?.data?.member ?? {};
        const { secondary_phone_home, secondary_phone_mobile, secondary_phone_work } = memberInfo;
        if (hasSecondaryAddress) {
            formikRef.current?.setFieldValue('showSecondaryAddress', true, false);
        }
        const hasSecPhones = hasSecondaryContact || (secondary_phone_home || secondary_phone_mobile || secondary_phone_work);
        if (hasSecPhones) {
            formikRef.current?.setFieldValue('showSecondaryNumbers', true, false);
        }
    }, [hasSecondaryAddress, hasSecondaryContact, data?.data?.member, dashboardDetails]);

    // Ensure Formik reflects latest member data when API returns (token/userId flow)
    useEffect(() => {
        const member = data?.data?.member ?? dashboardDetails?.memberInfo ?? null;
        if (!member) return;

        // Build a values object that matches Formik's shape
        const newValues = {
            firstName: member?.first_name || '',
            lastName: member?.last_name || '',
            gender: member?.gender ?? '',
            dateOfBirth: member?.birthday ? moment(member?.birthday).format('MM-DD-YYYY') : '',
            age: member?.age || '',
            email: member?.email || '',
            pickup: member?.member_can_pick_children ?? '0',
            setPassword: '',
            confirmPassword: '',
            tcStatus: formikHook.values.tcStatus ?? true,
            passwordVisible: false,
            confirmPasswordVisible: false,
            addressLine1: member?.primary_address_line_1 || '',
            addressLine2: member?.primary_address_line_2 || '',
            state: member?.primary_state_name ?? '',
            stateCode: member?.primary_state_code ?? '',
            city: member?.primary_city ?? '',
            cityCode: formikHook.values.cityCode || '',
            zipcode: member?.primary_zip?.split('-')?.[0] || '',
            zipcode2: member?.primary_zip?.split('-')?.[1] || '',
            showSecondaryAddress: !!(member?.secondary_address_line_1 || member?.secondary_address_line_2 || member?.secondary_city || member?.secondary_state_code || member?.secondary_state_name || (member?.secondary_zip?.split('-')?.[0] ?? '')),
            secondaryAddressLine1: member?.secondary_address_line_1 || '',
            secondaryAddressLine2: member?.secondary_address_line_2 || '',
            secondaryState: member?.secondary_state_name ?? '',
            secondaryStateCode: member?.secondary_state_code ?? '',
            secondaryCity: member?.secondary_city || '',
            secondaryCityCode: formikHook.values.secondaryCityCode || '',
            secondaryZipcode: member?.secondary_zip?.split('-')?.[0] || '',
            secondaryZipcode2: member?.secondary_zip?.split('-')?.[1] || '',
            showSecondaryContact: formikHook.values.showSecondaryContact ?? false,
            showSecondaryNumbers: !!(member?.secondary_phone_home || member?.secondary_phone_mobile || member?.secondary_phone_work),
            homeContact: member?.primary_phone_home || '',
            mobileContact: member?.primary_phone_mobile || '',
            workContact: member?.primary_phone_work || '',
            primaryPhoneCountry: member?.phone_mobile_country ?? formikHook.values.primaryPhoneCountry,
            primaryPhoneDialcode: member?.phone_mobile_dial_code ?? formikHook.values.primaryPhoneDialcode,
            primaryWorkCountry: member?.phone_work_country ?? formikHook.values.primaryWorkCountry,
            primaryWorkDialcode: member?.phone_work_dial_code ?? formikHook.values.primaryWorkDialcode,
            primaryHomeCountry: member?.phone_home_country ?? formikHook.values.primaryHomeCountry,
            primaryHomeDialcode: member?.phone_home_dial_code ?? formikHook.values.primaryHomeDialcode,
            secondaryHomeContact: member?.secondary_phone_home ?? '',
            secondaryMobileContact: member?.secondary_phone_mobile ?? '',
            secondaryWorkContact: member?.secondary_phone_work ?? '',
            secondaryWorkCountry: member?.secondary_home_country ?? formikHook.values.secondaryWorkCountry,
            secondaryWorkDialcode: member?.secondary_work_dial_code ?? formikHook.values.secondaryWorkDialcode,
            secondaryMobileCountry: member?.secondary_mobile_country ?? formikHook.values.secondaryMobileCountry,
            secondaryMobileDialcode: member?.secondary_mobile_dial_code ?? formikHook.values.secondaryMobileDialcode,
            secondaryHomeCountry: member?.secondary_home_country ?? formikHook.values.secondaryHomeCountry,
            secondaryHomeDialcode: member?.secondary_home_dial_code ?? formikHook.values.secondaryHomeDialcode,
            isHomeContactValid: !!(member?.primary_phone_home || member?.primary_phone_mobile || member?.primary_phone_work),
            isAccountCreated: !!member,
            setSacode: member?.security_code || '',
            confirmSacode: member?.security_code || '',
            onEditForm: formikHook.values.onEditForm ?? false,
        } as any;

        // Update Formik values in a single operation to avoid partial renders
        formikRef.current?.setValues({ ...formikHook.initialValues, ...newValues }, false);
        // Also update touched/validation flags where needed
        if (newValues.showSecondaryAddress) formikRef.current?.setFieldTouched('secondaryAddressLine1', false, false);
        if (newValues.showSecondaryNumbers) formikRef.current?.setFieldTouched('secondaryHomeContact', false, false);
    }, [data?.data?.member, dashboardDetails]);



    const ValidationSchema = useMemo(() => MemberPreRegistrationSchema, [navigation, t, isFocused]);

    const formikHook = useFormik({
        innerRef: formikRef,
        validateOnBlur: true,
        validateOnChange: true,
        validationSchema: ValidationSchema,
        initialValues: {
            firstName: findeMemberDetails?.first_name || '',
            lastName: findeMemberDetails?.last_name || '',
            gender: findeMemberDetails?.gender,
            dateOfBirth: findeMemberDetails?.birthday ? moment(findeMemberDetails?.birthday).format('MM-DD-YYYY') : '',
            age: findeMemberDetails?.age || '',
            email: findeMemberDetails?.email || '',
            pickup: findeMemberDetails?.member_can_pick_children ?? '0',
            setPassword: '',
            confirmPassword: '',
            tcStatus: false,
            passwordVisible: false,
            confirmPasswordVisible: false,
            addressLine1: findeMemberDetails?.primary_address_line_1 || '',
            addressLine2: findeMemberDetails?.primary_address_line_2 || '',
            state: data?.data?.member?.primary_state_name ?? '',
            stateCode: findeMemberDetails?.primary_state_code ?? '',
            city: findeMemberDetails?.primary_city ?? '',
            cityCode: '',
            zipcode: findeMemberDetails?.primary_zip?.split('-')[0] || '',
            zipcode2: findeMemberDetails?.primary_zip?.split('-')[1] || '',
            showSecondaryAddress: !!(findeMemberDetails?.secondary_address_line_1 || findeMemberDetails?.secondary_address_line_2 || findeMemberDetails?.secondary_city || findeMemberDetails?.secondary_state_code || findeMemberDetails?.secondary_state_name || (findeMemberDetails?.secondary_zip?.split('-')?.[0] ?? '')),
            secondaryAddressLine1: findeMemberDetails?.secondary_address_line_1 || '',
            secondaryAddressLine2: findeMemberDetails?.secondary_address_line_2 || '',
            secondaryState: findeMemberDetails?.secondary_state_name ?? '',
            secondaryStateCode: findeMemberDetails?.secondary_state_code ?? '',
            secondaryCity: findeMemberDetails?.secondary_city || '',
            secondaryCityCode: '',
            secondaryZipcode: findeMemberDetails?.secondary_zip?.split('-')[0] || '',
            secondaryZipcode2: findeMemberDetails?.secondary_zip?.split('-')[1] || '',
            showSecondaryContact: false,
            showSecondaryNumbers: !!(findeMemberDetails?.secondary_phone_home || findeMemberDetails?.secondary_phone_mobile || findeMemberDetails?.secondary_phone_work),
            // Contact Details ---
            // Primary Contacts ---
            homeContact: findeMemberDetails?.primary_phone_home || '',
            mobileContact: findeMemberDetails?.primary_phone_mobile || '',
            workContact: findeMemberDetails?.primary_phone_work || '',
            primaryPhoneCountry: findeMemberDetails?.phone_mobile_country ?? 'US',
            primaryPhoneDialcode: findeMemberDetails?.phone_mobile_dial_code ?? '1',
            primaryWorkCountry: findeMemberDetails?.phone_work_country ?? 'US',
            primaryWorkDialcode: findeMemberDetails?.phone_work_dial_code ?? '1',
            primaryHomeCountry: findeMemberDetails?.phone_home_country ?? 'US',
            primaryHomeDialcode: findeMemberDetails?.phone_home_dial_code ?? '1',
            // Secondary Contacts ---
            secondaryHomeContact: findeMemberDetails?.secondary_phone_home ?? '',
            secondaryMobileContact: findeMemberDetails?.secondary_phone_mobile ?? '',
            secondaryWorkContact: findeMemberDetails?.secondary_phone_work ?? '',
            secondaryWorkCountry: findeMemberDetails?.secondary_home_country ?? 'US',
            secondaryWorkDialcode: findeMemberDetails?.secondary_work_dial_code ?? '1',
            secondaryMobileCountry: findeMemberDetails?.secondary_mobile_country ?? 'US',
            secondaryMobileDialcode: findeMemberDetails?.secondary_mobile_dial_code ?? '1',
            secondaryHomeCountry: findeMemberDetails?.secondary_home_country ?? 'US',
            secondaryHomeDialcode: findeMemberDetails?.secondary_home_dial_code ?? '1',
            isHomeContactValid: false,
            isAccountCreated: false,
            setSacode: findeMemberDetails?.security_code || '',
            confirmSacode: findeMemberDetails?.security_code || '',
            onEditForm: false,
        },
        onSubmit: async (values: MemberRegistrationFormValues) => {
            // Handle form submission
            setLoading(true);
            console.log('Form Values:', values);
            try {
                const apiBoday = {
                    firstName: values?.firstName,
                    lastName: values?.lastName,
                    gender: genderButtons.find(btn => btn.id === formikHook.values.gender)?.value || '',
                    dob: moment(values?.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
                    member_can_pick_children: values.pickup || '0',
                    address_line1: values?.addressLine1,
                    address_line2: values?.addressLine2,
                    primary_state_name: values.state,
                    primary_state: values.stateCode,
                    secondary_state: values?.secondaryStateCode,
                    secondary_city: values?.secondaryCity,
                    city: values?.city,
                    zip_code: values?.zipcode,
                    zip_code_secondary: values?.zipcode2,
                    secondary_zip_1: values?.secondaryZipcode,
                    secondary_zip_2: values?.secondaryZipcode2,
                    email: values?.email,
                    confirm_password: values?.confirmPassword,
                    secondary_address_1: values?.secondaryAddressLine1,
                    secondary_address_2: values?.secondaryAddressLine2,
                    password: values?.setPassword,
                    // userId: userId,
                    access_code: values?.setSacode,
                    confirm_access_code: values?.confirmSacode,

                    // phone numbers
                    primary_phone: values?.homeContact || '',
                    primary_phone_mobile: values?.mobileContact || '',
                    primary_number_work: values?.workContact || '',
                    secondary_phone: values?.secondaryHomeContact || '',
                    secondary_phone_mobile: values?.secondaryMobileContact || '',
                    secondary_number_work: values?.secondaryWorkContact || '',

                    // only send country + dialcode if number is present
                    primary_phone_country: values?.homeContact ? values?.primaryHomeCountry : '',
                    primary_phone_dialcode: values?.homeContact ? values?.primaryHomeDialcode : '',
                    primary_phone_mobile_country: values?.mobileContact ? values?.primaryPhoneCountry : '',
                    primary_phone_mobile_dialcode: values?.mobileContact ? values?.primaryPhoneDialcode : '',
                    primary_number_work_country: values?.workContact ? values?.primaryWorkCountry : '',
                    primary_number_work_dialcode: values?.workContact ? values?.primaryWorkDialcode : '',
                    secondary_phone_country: values?.secondaryHomeContact ? values?.secondaryHomeCountry : '',
                    secondary_phone_dialcode: values?.secondaryHomeContact ? values?.secondaryHomeDialcode : '',
                    secondary_phone_mobile_country: values?.secondaryMobileContact ? values?.secondaryMobileCountry : '',
                    secondary_phone_mobile_dialcode: values?.secondaryMobileContact ? values?.secondaryMobileDialcode : '',
                    secondary_number_work_country: values?.secondaryWorkContact ? values?.secondaryWorkCountry : '',
                    secondary_number_work_dialcode: values?.secondaryWorkContact ? values?.secondaryWorkDialcode : '',
                };
                const response: any = await memberEnrollment(apiBoday as any).unwrap();
                if (response?.status === 'success') {
                    dispatch(saveSubmittedFormValues(values));
                    console.log('@@@@@@ memberEnrollment ====>>>>>', response)
                    dispatch(setMemberDashboardDetails({ memberInfo: response?.data?.memberData, }));
                    if (response?.data?.memberData) {
                        await StorageService.saveUserId(response?.data?.memberData?.user_id);
                    }
                    // Save token and userId to storage and redux store
                    if (response?.data && response?.data?.token) {
                        await AsyncStorage.setItem('AUTH_TOKEN', response?.data?.token);
                        dispatch(setToken(response?.data?.token ?? ''));
                        ['setPassword', 'confirmPassword', 'isAccountCreated'].map((item, index) => {
                            formikHook.setFieldValue(item, index === 2 ? true : '');
                        });
                        dispatch(setAppUserCredentials({ email: values?.email, password: values?.setPassword }));
                    };
                    // Add contact numbers if available
                    if (checkContactNumberList?.length > 0) {
                        try {
                            const addContactResponse = await addContact({
                                userId: response?.data?.userId ?? response?.data?.userData?.user_id ?? '1234567890',
                                apibody: { mobile_contacts: JSON.stringify(checkContactNumberList) },
                            }).unwrap();
                        } catch (addContactError) {
                            console.error('addContact API failed:', addContactError);
                        }
                    }
                    showToast({ type: 'success', message: response?.message ?? 'Enrollment successful' });
                    setLoading(false);
                    navigation.navigate('CoMemberPreRegistration' as never);
                } else {
                    setLoading(false);
                    showToast({ type: 'error', message: response?.message ?? 'Enrollment failed' });
                }
            } catch (error: any) {
                setLoading(false);
                console.error('Form validation failed:', error);
                showToast({ type: 'error', message: error?.data?.errors ?? 'An error occurred during enrollment' });
            }
        },
    });

    useEffect(() => {
        if (data?.data?.member && hasSecondaryContact) {
            formikHook.setFieldValue("showSecondaryNumbers", hasSecondaryContact);
        };
        if (data?.data?.member && hasSecondaryAddress) {
            formikHook?.setFieldValue('showSecondaryAddress', hasSecondaryAddress);
        }
    }, [hasSecondaryContact]);

    const toggleSecondaryAddress = () => {
        const isEnabled = formikHook.values.showSecondaryAddress;

        // Toggle flag
        formikHook.setFieldValue('showSecondaryAddress', !isEnabled, false);

        // When turning OFF → clear all secondary fields
        if (isEnabled) {
            const fieldsToClear = [
                'secondaryAddressLine1',
                'secondaryAddressLine2',
                'secondaryState',
                'secondaryStateCode',
                'secondaryCity',
                'secondaryCityCode',
                'secondaryZipcode',
                'secondaryZipcode2',
            ];

            fieldsToClear.forEach((field) => {
                formikHook.setFieldValue(field, '', false); // Prevent validation
                formikHook.setFieldTouched(field, false);   // Remove touched errors
            });
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <PageBackgroundProvider
                showHeader={true}
                isPreRegister={true}
                hideBackIcone={{
                    isVisible: true,
                    disabled: !formikHook.values.isAccountCreated ? false : true,
                    onPress: () => { navigation.goBack(); },
                }}
                title={t(`${member}.member_enrollment`)}
                subtitle={{
                    isVisible: true,
                    textStyle: {
                        color: formikHook.values.isAccountCreated ?? dashboardDetails?.memberInfo
                            ? colors.primary
                            : colors.black,
                        fontWeight: '600',
                        fontSize: fontSize.base
                    },
                    text: t("last_page_update", { currentStep: 1, lastStep: 9 }),
                }}
                isLoading={loading || isMemberLoading || addContactLoading}
            >
                <View style={styles.container}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ flex: 1 }}
                        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0} // adjust if needed
                    >
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: 40 }}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={{ marginTop: 10, paddingHorizontal: 16, }}>
                                <Accordion
                                    title={t(`${member}.member_accordion1`)}
                                    icon="account-group-outline"
                                    isExpanded={expanded.member}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, member: !prev.member }))}
                                >
                                    <View style={{ gap: 2 }}>
                                        <FloatingLabelInput
                                            label={t(`${member}.first_name`)}
                                            onChangeText={formikHook.handleChange('firstName')}
                                            onBlur={formikHook.handleBlur('firstName')}
                                            value={formikHook.values.firstName}
                                            showAsterisk
                                            error={
                                                formikHook.touched.firstName && formikHook.errors.firstName
                                                    ? formikHook.errors.firstName
                                                    : undefined
                                            }
                                            editable={true}
                                            backgroundColor={'white'}
                                        />

                                        <FloatingLabelInput
                                            label={t(`${member}.last_name`)}
                                            onChangeText={formikHook.handleChange('lastName')}
                                            onBlur={formikHook.handleBlur('lastName')}
                                            value={formikHook.values.lastName}
                                            showAsterisk
                                            error={
                                                formikHook.touched.lastName && formikHook?.errors.lastName
                                                    ? formikHook?.errors.lastName
                                                    : undefined
                                            }
                                            editable={true}
                                            backgroundColor={'white'}
                                        />

                                        <View style={{ marginVertical: 10 }}>
                                            <RadioSelector
                                                options={genderButtons}
                                                label={t(`${member}.gender`)}
                                                value={formikHook?.values.gender}
                                                onChange={(genderId) => { formikHook.setFieldValue('gender', genderId); }}
                                                error={formikHook.touched.gender && formikHook.errors.gender ? formikHook.errors.gender : undefined}
                                                touched={formikHook.touched.gender}
                                            />
                                        </View>

                                        <DateOfBirthInput
                                            label={t(`${member}.date_of_birth`)}
                                            value={formikHook.values.dateOfBirth}
                                            editable={true}
                                            onDateChange={(formattedDate, age) => {
                                                formikHook.setFieldValue('dateOfBirth', formattedDate);
                                                formikHook.setFieldValue('age', age);
                                            }}
                                            onBlur={formikHook.handleBlur('dateOfBirth')}
                                            error={
                                                formikHook.touched.dateOfBirth && formikHook.errors.dateOfBirth
                                                    ? formikHook.errors.dateOfBirth
                                                    : ''
                                            }
                                        />


                                        <FloatingLabelInput
                                            label={t(`${member}.age`)}
                                            onChangeText={() => null}
                                            value={formikHook.values.age}
                                            editable={false}
                                            backgroundColor={colors.black_light3}
                                            floatBackGroundColor={colors.white}
                                        />

                                        <FloatingLabelInput
                                            label={t(`${member}.email/username`)}
                                            onChangeText={formikHook.handleChange('email')}
                                            onBlur={formikHook.handleBlur('email')}
                                            value={formikHook.values.email}
                                            keyboardType={"email-address"}
                                            showAsterisk
                                            error={
                                                formikHook.touched.email && formikHook.errors.email
                                                    ? formikHook.errors.email
                                                    : undefined
                                            }
                                            isDisable={false}
                                            editable={true}
                                            backgroundColor={'white'}
                                        />

                                        <View style={{ marginVertical: 10 }}>
                                            <RadioSelector
                                                showAsterisk
                                                label={t(`${member}.authorized_pick_up`)}
                                                value={formikHook?.values.pickup}
                                                onChange={value => { formikHook.setFieldValue('pickup', value); }}
                                                error={formikHook.touched.pickup && formikHook.errors.pickup ? formikHook.errors.pickup : undefined}
                                                options={AuthorizedPickup}
                                                touched={formikHook.touched.pickup}
                                            />
                                        </View>


                                        <FloatingLabelInput
                                            label={t(`${member}.set_password`)}
                                            onPasswordVisible={formikHook.values.passwordVisible}
                                            onChangeText={formikHook.handleChange('setPassword')}
                                            onBlur={formikHook.handleBlur('setPassword')}
                                            value={formikHook.values.setPassword}
                                            showAsterisk={!formikHook.values.isAccountCreated}
                                            error={
                                                formikHook.touched.setPassword && formikHook.errors.setPassword
                                                    ? formikHook.errors.setPassword
                                                    : undefined
                                            }
                                            isPassword
                                            editable={true}
                                            backgroundColor={'white'}
                                        />

                                        <FloatingLabelInput
                                            label={t(`${member}.confirm_password`)}
                                            onPasswordVisible={formikHook.values.confirmPasswordVisible}
                                            onChangeText={formikHook.handleChange('confirmPassword')}
                                            onBlur={formikHook.handleBlur('confirmPassword')}
                                            value={formikHook.values.confirmPassword}
                                            showAsterisk={!formikHook.values.isAccountCreated}
                                            error={
                                                formikHook.touched.confirmPassword && formikHook.errors.confirmPassword
                                                    ? formikHook.errors.confirmPassword
                                                    : undefined
                                            }
                                            isPassword
                                            editable={true}
                                            backgroundColor={'white'}
                                        />

                                        <View>
                                            <AgreementCheckbox
                                                checked={formikHook.values.tcStatus}
                                                onToggle={(status) => formikHook.setFieldValue('tcStatus', status)}
                                                agreementText={t(`${member}.agree_to`)}
                                                links={[
                                                    { text: t(`${member}.terms_and_conditions`), type: 'tc' },
                                                    { text: t(`${member}.disclaimer`), type: 'disclaimer' },
                                                    { text: t(`${member}.privacy_policy`), type: 'pp' },
                                                ]}
                                                separator=", "
                                                lastSeparator={t(`${member}.and`)}
                                                disabled={false}
                                            />
                                            <CustomText text={t(`${member}.required_fields`)} color={colors.primary} style={{ marginVertical: 20 }} />
                                        </View>
                                    </View>
                                </Accordion>

                                {/* Address Information */}
                                <Accordion
                                    title={t(`${member}.address_information`)}
                                    icon="map-marker-outline"
                                    isExpanded={expanded.address}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, address: !prev.address }))}
                                >
                                    <View style={{ gap: 2 }}>
                                        <CustomText
                                            text={t(`${member}.primary_address`)}
                                            color={colors.primary}
                                            fontSize={fontSize.lg}
                                            style={{ marginTop: 16 }}
                                        />
                                        <FloatingLabelInput
                                            label={t(`${member}.address_line1`)}
                                            onChangeText={formikHook.handleChange('addressLine1')}
                                            onBlur={formikHook.handleBlur('addressLine1')}
                                            value={formikHook.values.addressLine1}
                                            // showAsterisk
                                            error={
                                                formikHook.touched.addressLine1 && formikHook.errors.addressLine1
                                                    ? formikHook.errors.addressLine1
                                                    : undefined
                                            }
                                            editable={true}
                                            backgroundColor={'white'}
                                        />
                                        <FloatingLabelInput
                                            label={t(`${member}.address_line2`)}
                                            onChangeText={formikHook.handleChange('addressLine2')}
                                            onBlur={formikHook.handleBlur('addressLine2')}
                                            value={formikHook.values.addressLine2}
                                            error={
                                                formikHook.touched.addressLine2 && formikHook.errors.addressLine2
                                                    ? formikHook.errors.addressLine2
                                                    : undefined
                                            }
                                        />

                                        <View style={[{ marginBottom: 10, marginTop: 10 }]}>
                                            <CustomDropDown
                                                showAsterisk
                                                data={PrimaryStateData ?? []}
                                                value={formikHook.values.state}
                                                selectedItem={item => {
                                                    formikHook.setFieldValue('stateCode', item.value);
                                                    formikHook.setFieldValue('state', item.label);
                                                    formikHook.setFieldValue('city', '');
                                                    fetchCities({ stateCode: item.value });
                                                }}
                                                placeholder={t(`${member}.placeholder_state_name`)}
                                                disabled={false}
                                                label={t(`${member}.state`)}
                                                errorMsg={formikHook.touched.state && formikHook.errors.state ? formikHook.errors.state : null}
                                                loading={statesLoading}
                                            />

                                        </View>
                                        <View style={[{ marginBottom: 10, marginTop: 10 }]}>
                                            <CustomDropDown
                                                showAsterisk
                                                loading={citiesLoading}
                                                data={PrimaryCityDataList ?? []}
                                                label={t(`${member}.city`)}
                                                value={formikHook.values.city}
                                                disabled={formikHook.values.state === ''}
                                                selectedItem={item => { formikHook.setFieldValue('city', item.label); }}
                                                errorMsg={formikHook.touched.city && formikHook.errors.city ? formikHook.errors.city : null}
                                                placeholder={formikHook.values.state === '' ? t(`${member}.select_state_first`) : t(`${member}.placeholder_city_name`)}
                                            />
                                        </View>
                                        <View style={styles.zipCodeContainer}>
                                            <View style={{ flex: 1 }}>
                                                <FloatingLabelInput
                                                    label={t(`${member}.zip_code`)}
                                                    onChangeText={formikHook.handleChange('zipcode')}
                                                    onBlur={formikHook.handleBlur('zipcode')}
                                                    value={formikHook.values.zipcode}
                                                    keyboardType="numeric"
                                                    showAsterisk
                                                    maxLength={5}
                                                    editable={true}
                                                    backgroundColor={'white'}
                                                    error={
                                                        formikHook.touched.zipcode && formikHook.errors.zipcode
                                                            ? formikHook.errors.zipcode
                                                            : undefined
                                                    }
                                                />
                                            </View>
                                            <View style={{ marginHorizontal: 8, width: 10, justifyContent: 'center' }}>
                                                <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                                    -
                                                </Text>
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <FloatingLabelInput
                                                    label={t(`${member}.zip_code`)}
                                                    onChangeText={formikHook.handleChange('zipcode2')}
                                                    onBlur={formikHook.handleBlur('zipcode2')}
                                                    value={formikHook.values.zipcode2}
                                                    keyboardType="number-pad"
                                                    maxLength={4}
                                                    editable={true}
                                                    backgroundColor={'white'}
                                                    error={
                                                        formikHook.touched.zipcode2 && formikHook.errors.zipcode2
                                                            ? formikHook.errors.zipcode2
                                                            : undefined
                                                    }
                                                />
                                            </View>
                                        </View>

                                        {/* Secondary Address Section */}
                                        {formikHook.values.showSecondaryAddress && (
                                            <View>
                                                <View style={styles.secondaryAddressHeader}>
                                                    <CustomText
                                                        text={t(`${member}.secondary_address`)}
                                                        color={colors.primary}
                                                        fontSize={fontSize.lg}
                                                        style={{ marginTop: 10, marginBottom: 10 }}
                                                    />
                                                </View>
                                                <FloatingLabelInput
                                                    label={t(`${member}.address_line1`)}
                                                    onChangeText={formikHook.handleChange('secondaryAddressLine1')}
                                                    onBlur={formikHook.handleBlur('secondaryAddressLine1')}
                                                    value={formikHook.values.secondaryAddressLine1}
                                                    // showAsterisk
                                                    error={
                                                        formikHook.touched.secondaryAddressLine1 &&
                                                            formikHook.errors.secondaryAddressLine1
                                                            ? formikHook.errors.secondaryAddressLine1
                                                            : undefined
                                                    }
                                                    editable={true}
                                                    backgroundColor={'white'}
                                                />
                                                <FloatingLabelInput
                                                    label={t(`${member}.address_line2`)}
                                                    onChangeText={formikHook.handleChange('secondaryAddressLine2')}
                                                    onBlur={formikHook.handleBlur('secondaryAddressLine2')}
                                                    value={formikHook.values.secondaryAddressLine2}
                                                    error={
                                                        formikHook.touched.secondaryAddressLine2 &&
                                                            formikHook.errors.secondaryAddressLine2
                                                            ? formikHook.errors.secondaryAddressLine2
                                                            : undefined
                                                    }
                                                    editable={true}
                                                    backgroundColor={'white'}
                                                />
                                                <View style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                                    <CustomDropDown
                                                        showAsterisk
                                                        label={t(`${member}.state`)}
                                                        data={[...PrimaryStateData ?? []]}
                                                        value={formikHook.values.secondaryState}
                                                        selectedItem={item => {
                                                            formikHook.setFieldValue('secondaryStateCode', item.value);
                                                            formikHook.setFieldValue('secondaryState', item.label);
                                                            formikHook.setFieldValue('secondaryCity', '');
                                                            formikHook.setFieldValue('secondaryCityCode', '');

                                                            fetchSecondaryCities({ stateCode: item.value });
                                                        }}
                                                        placeholder={t(`${member}.placeholder_state_name`)}
                                                        disabled={false}
                                                        errorMsg={formikHook.touched.secondaryState && formikHook.errors.secondaryState ? formikHook.errors.secondaryState : null}
                                                    />
                                                </View>

                                                <View style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                                    <CustomDropDown
                                                        showAsterisk
                                                        loading={secondaryCitiesLoading}
                                                        label={t(`${member}.city`)}
                                                        data={SecondaryCityDataList ?? []}
                                                        value={formikHook.values.secondaryCity}
                                                        selectedItem={item => {
                                                            formikHook.setFieldValue('secondaryCity', item.label);
                                                            formikHook.setFieldValue('secondaryCityCode', item.value);
                                                        }}
                                                        placeholder={formikHook.values.secondaryState === '' ? t(`${member}.select_state_first`) : t(`${member}.placeholder_city_name`)}
                                                        disabled={formikHook.values.secondaryState === ''}
                                                        errorMsg={formikHook.touched.secondaryCity && formikHook.errors.secondaryCity ? formikHook.errors.secondaryCity : null}
                                                    />
                                                </View>
                                                <View style={styles.zipCodeContainer}>
                                                    <View style={{ flex: 1 }}>
                                                        <FloatingLabelInput
                                                            label={t(`${member}.zip_code`)}
                                                            onChangeText={formikHook.handleChange('secondaryZipcode')}
                                                            onBlur={formikHook.handleBlur('secondaryZipcode')}
                                                            value={formikHook.values.secondaryZipcode}
                                                            keyboardType="number-pad"
                                                            showAsterisk
                                                            maxLength={5}
                                                            editable={true}
                                                            backgroundColor={'white'}
                                                            error={formikHook.touched.secondaryZipcode && formikHook.errors.secondaryZipcode ? formikHook.errors.secondaryZipcode : undefined}
                                                        />
                                                    </View>
                                                    <View style={{ marginHorizontal: 8, width: 10, justifyContent: 'center' }}>
                                                        <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                                            -
                                                        </Text>
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <FloatingLabelInput
                                                            label={t(`${member}.zip_code`)}
                                                            onChangeText={formikHook.handleChange('secondaryZipcode2')}
                                                            onBlur={formikHook.handleBlur('secondaryZipcode2')}
                                                            value={formikHook.values.secondaryZipcode2}
                                                            keyboardType={"number-pad"}
                                                            maxLength={4}
                                                            editable={true}
                                                            backgroundColor={'white'}
                                                            error={formikHook.touched.secondaryZipcode2 && formikHook.errors.secondaryZipcode2 ? formikHook.errors.secondaryZipcode2 : undefined}
                                                        />
                                                    </View>
                                                </View>
                                            </View>
                                        )}

                                        {/* Add/Remove Secondary Address Button */}
                                        <TouchableOpacity onPress={toggleSecondaryAddress}>
                                            <CustomText
                                                text={
                                                    formikHook?.values.showSecondaryAddress
                                                        ? t(`${member}.removeSecondaryAddress`)
                                                        : t(`${member}.addSecondaryAddress`)
                                                }
                                                color={colors.primary}
                                                fontSize={fontSize.lg}
                                                fontWeight={'bold'}
                                                style={{
                                                    marginTop: 18,
                                                    textDecorationLine: 'underline',
                                                }}
                                            />
                                        </TouchableOpacity>
                                        {/* Required Field Indicator */}
                                        <CustomText
                                            text={t(`${member}.required_fields`)}
                                            color={colors.primary}
                                            style={{ marginVertical: 20 }}
                                        />
                                    </View>
                                </Accordion>

                                {/* Contact Information */}
                                <Accordion
                                    title={t(`${member}.contact_details`)}
                                    icon="account-box-outline"
                                    isExpanded={expanded.contacts}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, contacts: !prev.contacts }))}>
                                    <View style={{ gap: 2 }}>

                                        <CustomText
                                            text={t(`${member}.primary_numbers`)}
                                            color={colors.primary}
                                            fontSize={fontSize.lg}
                                            fontWeight={'bold'}
                                            style={{ marginTop: 10, marginBottom: 10 }}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryHomeCountry}
                                            label={t(`${member}.home_contact_number`)}
                                            defaultValue={formikHook.values.homeContact}
                                            contactID={"member_primary_home"}
                                            onChange={(value) => {
                                                console.log('@@@@@ InputCountyCodePicker ====>>>>>', value)
                                                if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, homeContact: '' });
                                                else formikHook.setErrors({ ...formikHook.errors, homeContact: value?.errorMsg });
                                                formikHook.setFieldValue('homeContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryHomeCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryHomeDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('homeContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, countyDetails: value.country }, 'member_primary_home');
                                                } else {
                                                    resetContactNumber({ id: 'member_primary_home' })
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value?.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.homeContact && formikHook.errors.homeContact ? formikHook.errors.homeContact : undefined}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryPhoneCountry}
                                            label={t(`${member}.mobile_contact_number`)}
                                            defaultValue={formikHook.values.mobileContact}
                                            contactID="member_primary_mobile"
                                            onChange={(value) => {
                                                console.log('@@@@@ InputCountyCodePicker ====>>>>>', value)
                                                if (value.isValid) formikHook.setErrors({ ...formikHook.errors, mobileContact: '' });
                                                else formikHook.setErrors({ ...formikHook.errors, mobileContact: value.errorMsg });
                                                formikHook.setFieldValue('mobileContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryPhoneCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryPhoneDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('mobileContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_primary_mobile');
                                                } else {
                                                    resetContactNumber({ id: 'member_primary_mobile' });
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.mobileContact && formikHook.errors.mobileContact ? formikHook.errors.mobileContact : null}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryWorkCountry}
                                            label={t(`${member}.work_contact_number`)}
                                            defaultValue={formikHook.values.workContact}
                                            contactID="member_primary_work"
                                            onChange={(value) => {
                                                if (value.isValid) formikHook.setErrors({ ...formikHook.errors, workContact: '' });
                                                else formikHook.setErrors({ ...formikHook.errors, workContact: value.errorMsg });
                                                formikHook.setFieldValue('workContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryWorkCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryWorkDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('workContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_primary_work');
                                                } else {
                                                    resetContactNumber({ id: 'member_primary_work' });
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.workContact && formikHook.errors.workContact ? formikHook.errors.workContact : undefined}
                                        />


                                        {/* Required Field Indicator ---- */}
                                        <CustomText
                                            text={t(`${member}.any_one_number`)}
                                            color={colors.primary}
                                            style={{ paddingTop: 5, paddingBottom: 10 }}
                                        />
                                        {/* Add/Remove Secondary Phone Number Button ---- */}
                                        <TouchableOpacity
                                            onPress={() => {
                                                const newValue = !formikHook.values.showSecondaryNumbers;
                                                formikHook.setFieldValue('showSecondaryNumbers', newValue);

                                                if (!newValue) {
                                                    // Clear all fields when collapsing ----
                                                    formikHook.setFieldValue('secondaryHomeContact', '');
                                                    formikHook.setFieldValue('secondaryMobileContact', '');
                                                    formikHook.setFieldValue('secondaryWorkContact', '');
                                                    formikHook.setFieldValue('secondaryHomeCountry', 'US');
                                                    formikHook.setFieldValue('secondaryWorkCountry', 'US');
                                                    formikHook.setFieldValue('secondaryMobileCountry', 'US');
                                                    formikHook.setFieldValue('secondaryHomeDialCode', '1');
                                                    formikHook.setFieldValue('secondaryWorkDialCode', '1');
                                                    formikHook.setFieldValue('secondaryMobileDialCode', '1');
                                                    resetContactNumber({ id: 'member_secondary_home' });
                                                    resetContactNumber({ id: 'member_secondary_work' });
                                                    resetContactNumber({ id: 'member_secondary_mobile' });
                                                }
                                            }}>
                                            <CustomText
                                                text={
                                                    formikHook.values.showSecondaryNumbers
                                                        ? t(`${member}.removeSecondaryNumber`)
                                                        : t(`${member}.addSecondaryNumber`)
                                                }
                                                color={colors.primary}
                                                fontSize={fontSize.lg}
                                                fontWeight={'bold'}
                                                style={styles.addRemoveContactText}
                                            />
                                        </TouchableOpacity>


                                        {/* Secondary Phone Numbers Section */}
                                        {formikHook.values.showSecondaryNumbers && (
                                            <View style={{ paddingBottom: 10 }}>
                                                <View
                                                    style={styles.secondaryAddressHeader}>
                                                    <CustomText
                                                        text={t(`${member}.secondary_numbers`)}
                                                        color={colors.black}
                                                        fontSize={fontSize.lg}
                                                        fontWeight={'bold'}
                                                        style={{ marginTop: 10, marginBottom: 10 }}
                                                    />
                                                </View>

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryHomeCountry}
                                                    label={t(`${member}.home_contact_number`)}
                                                    defaultValue={formikHook.values.secondaryHomeContact}
                                                    contactID={"member_secondary_home"}
                                                    onChange={(value) => {
                                                        if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, secondaryHomeContact: '' });
                                                        else formikHook.setErrors({ ...formikHook.errors, secondaryHomeContact: value?.errorMsg });
                                                        formikHook.setFieldValue('secondaryHomeContact', value?.phoneNumber);
                                                        formikHook.setFieldValue('secondaryHomeCountry', value?.country?.cca2);
                                                        formikHook.setFieldValue('secondaryHomeDialCode', value?.countyCode);
                                                        formikHook.setFieldTouched('secondaryHomeContact', true, false);
                                                        if (value?.contactData) {
                                                            selectContact({ ...value?.contactData, countyDetails: value.country }, 'member_secondary_home');
                                                        } else {
                                                            resetContactNumber({ id: 'member_secondary_home' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryHomeContact && formikHook.errors.secondaryHomeContact ? formikHook.errors.secondaryHomeContact : undefined}
                                                />

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryMobileCountry}
                                                    label={t(`${member}.mobile_contact_number`)}
                                                    defaultValue={formikHook.values.secondaryMobileContact}
                                                    contactID={"member_secondary_mobile"}
                                                    onChange={(value) => {
                                                        if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, secondaryMobileContact: '' });
                                                        else formikHook.setErrors({ ...formikHook.errors, secondaryMobileContact: value?.errorMsg });
                                                        formikHook.setFieldValue('secondaryMobileContact', value?.phoneNumber);
                                                        formikHook.setFieldValue('secondaryMobileCountry', value?.country?.cca2);
                                                        formikHook.setFieldValue('secondaryMobileDialCode', value?.countyCode);
                                                        formikHook.setFieldTouched('secondaryMobileContact', true, false);
                                                        if (value?.contactData) {
                                                            selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_secondary_mobile');
                                                        } else {
                                                            resetContactNumber({ id: 'member_secondary_mobile' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryMobileContact && formikHook.errors.secondaryMobileContact ? formikHook.errors.secondaryMobileContact : undefined}
                                                />

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryWorkCountry}
                                                    label={t(`${member}.work_contact_number`)}
                                                    defaultValue={formikHook.values.secondaryWorkContact}
                                                    contactID={"member_secondary_work"}
                                                    onChange={(value) => {
                                                        if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, secondaryWorkContact: '' });
                                                        else formikHook.setErrors({ ...formikHook.errors, secondaryWorkContact: value?.errorMsg });
                                                        formikHook.setFieldValue('secondaryWorkContact', value?.phoneNumber);
                                                        formikHook.setFieldValue('secondaryWorkCountry', value?.country?.cca2);
                                                        formikHook.setFieldValue('secondaryWorkDialCode', value?.countyCode);
                                                        formikHook.setFieldTouched('secondaryWorkContact', true, false);
                                                        if (value?.contactData) {
                                                            selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'member_secondary_work');
                                                        } else {
                                                            resetContactNumber({ id: 'member_secondary_work' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryWorkContact && formikHook.errors.secondaryWorkContact ? formikHook.errors.secondaryWorkContact : undefined}
                                                />
                                            </View>
                                        )}
                                    </View>
                                </Accordion>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                    <View style={{ paddingHorizontal: 5 }}>
                        <PageBagroundAppFooter
                            actions={[
                                {
                                    id: 1,
                                    type: 'outline',
                                    icon: 'arrow-back',
                                    justDisabled: formikHook.values.isAccountCreated,
                                    onPress: () => { navigation.goBack(); },
                                    label: t(`${member}.go_back`),
                                },
                                {
                                    id: 2,
                                    type: 'solid',
                                    onPress: formikHook.handleSubmit,
                                    label: t(`${member}.save_continue`),
                                    disabled: !formikHook.isValid || !formikHook.values.tcStatus || !formikHook.values.isHomeContactValid,
                                },
                            ]}
                        />
                    </View>
                </View>
            </PageBackgroundProvider>
        </View >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    radioButtonContainer: {
        marginTop: 8,
    },
    radioButtonContainer1: {
        marginTop: 15,
        paddingBottom: 10,
    },
    dropdownContainer: {
        marginBottom: 10,
    },
    zipCodeContainer: {
        flexDirection: 'row',
        // alignItems: 'center',
    },
    addRemoveContactText: {
        marginTop: 13,
        marginBottom: 18,
        textDecorationLine: 'underline',
    },
    secondaryAddressHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    }
});

export default MemberPreRegistration;