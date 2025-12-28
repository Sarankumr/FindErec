import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useIsFocused, useNavigation } from '@react-navigation/native';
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




const MemberPostRegistration: React.FC = () => {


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
        { id: '1', label: t(`${member}.yes`), value: 'yes' },
        { id: '2', label: t(`${member}.no`), value: 'no' },
    ];

    const { token } = useSelector((state: RootState) => state.auth);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);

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
    const { data: data, refetch, } = useGetMemberEnrollmentDetailsQuery(token ?? {}, {
        skip: !token,
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });

    console.log('@@@@@@@@@ useGetMemberEnrollmentDetailsQuery ====>>>>>>>', token, data);


    const { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList } = useMemo(() => {
        if (!statesResponse) {
            return { PrimaryStateData: [], PrimaryCityDataList: null, SecondaryCityDataList: null };
        }
        // Map the state and city data to the desired format for the dropdowns
        const PrimaryStateData = statesResponse.map(state => ({ label: state.state_name, value: state.state_code, otherData: state }));
        const PrimaryCityDataList = citiesResponse?.map(city => ({ label: city.label, value: city.value, otherData: city })) ?? null;
        const SecondaryCityDataList = secondaryCitiesResponse?.map(city => ({ label: city.label, value: city.value, otherData: city })) ?? null;
        return { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList };
    }, [statesResponse, citiesResponse, secondaryCitiesResponse]);

    const findeMemberDetails = useMemo(() => data?.data?.member ?? dashboardDetails?.memberInfo, [dashboardDetails?.memberInfo, data?.data?.member]);

    const { hasSecondaryContact, hasSecondaryAddress } = useMemo(() => {
        const memberData = data?.data?.member ?? dashboardDetails?.memberInfo;
        if (!memberData) return { hasSecondaryContact: false, hasSecondaryAddress: false };
        const hasSecondaryContact = memberData?.secondary_phone_home || memberData?.secondary_phone_mobile || memberData?.secondary_phone_work;
        const hasSecondaryAddress = memberData?.secondary_address_line_1 || memberData?.secondary_address_line_2 || memberData?.secondary_city || memberData?.secondary_state_code || memberData.secondary_state_name || (memberData?.secondary_zip?.split('-')?.[0] ?? '');
        return { hasSecondaryContact: !!hasSecondaryContact, hasSecondaryAddress: !!hasSecondaryAddress };
    }, [data?.data?.member, dashboardDetails]);



    useEffect(() => {
        if (data?.status === 'SUCCESS' && data?.data?.member) {
            dispatch(setMemberDashboardDetails(prev => ({
                ...prev,
                memberInfo: data.data.member,
                updatedAt: Date.now()
            })));
        }
    }, [data?.status, data?.data?.member, dispatch]);



    useEffect(() => {
        const memberInfo = data?.data?.member ?? dashboardDetails?.memberInfo ?? {}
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
        const memberInfo = data?.data?.member ?? dashboardDetails?.memberInfo ?? {};
        const { secondary_phone_home, secondary_phone_mobile, secondary_phone_work } = memberInfo;
        if (hasSecondaryAddress) {
            formikRef.current?.setFieldValue('showSecondaryAddress', true, false);
        }
        const hasSecPhones = hasSecondaryContact || (secondary_phone_home || secondary_phone_mobile || secondary_phone_work);
        if (hasSecPhones) {
            formikRef.current?.setFieldValue('showSecondaryNumbers', true, false);
        }
    }, [hasSecondaryAddress, hasSecondaryContact, data?.data?.member, dashboardDetails]);



    const ValidationSchema = useMemo(() => MemberPreRegistrationSchema, [navigation, t, isFocused]);

    const formikHook = useFormik({
        innerRef: formikRef,
        validateOnBlur: true,
        validateOnChange: true,
        validationSchema: ValidationSchema,
        initialValues: {
            firstName: findeMemberDetails?.first_name || '',
            lastName: findeMemberDetails?.last_name || '',
            gender: genderButtons.find(btn => btn.value?.toLocaleLowerCase() === findeMemberDetails?.gender?.toLocaleLowerCase())?.id || '',
            dateOfBirth: findeMemberDetails?.birthday ? moment(findeMemberDetails?.birthday).format('MM-DD-YYYY') : '',
            age: findeMemberDetails?.age || '',
            email: findeMemberDetails?.email || '',
            pickup: findeMemberDetails?.member_can_pick_children ?? '0',
            setPassword: '',
            confirmPassword: '',
            tcStatus: true,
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
            secondaryState: data?.data?.member?.secondary_state_name ?? '',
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
            isHomeContactValid: true,
            isAccountCreated: true,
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
                const response = await memberEnrollment(apiBoday).unwrap();
                if (response?.status === 'success') {
                    dispatch(saveSubmittedFormValues(values));
                    dispatch(setMemberDashboardDetails({ ...dashboardDetails, memberInfo: response?.data?.memberData, }));
                    // Add contact numbers if available
                    if (checkContactNumberList?.length > 0) {
                        try {
                            const addContactResponse = await addContact({
                                userId: response?.data?.userId ?? '1234567890',
                                apibody: { mobile_contacts: JSON.stringify(checkContactNumberList) },
                            }).unwrap();
                        } catch (addContactError) {
                            console.error('addContact API failed:', addContactError);
                        }
                    }
                    formikHook.setFieldValue('onEditForm', false);
                    showToast({ type: 'success', message: response?.message ?? 'Enrollment successful' });
                    setLoading(false);
                } else {
                    setLoading(false);
                    showToast({ type: 'error', message: response?.message ?? 'Enrollment failed' });
                }
            } catch (error) {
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
        };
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

    console.log('@@@@@ findeMemberDetails =======>>>>>', findeMemberDetails, formikHook.values.state);
    return (
        <View style={{ flex: 1 }}>
            <PageBackgroundProvider
                showHeader={true}
                isPreRegister={false}
                hideBackIcone={{
                    isVisible: true,
                    onPress: () => { navigation.goBack(); }
                }}
                title={t(`${member}.member_enrollment`)}
                isLoading={loading || isMemberLoading || addContactLoading}
                isEditIcone={!formikHook.values.onEditForm}
                onEditAction={() => { formikHook.setFieldValue("onEditForm", true); }}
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
                            <View style={{marginTop: 10, paddingHorizontal: 16, }}>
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
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
                                        />

                                        <View style={{ marginVertical: 10 }}>
                                            <RadioSelector
                                                options={genderButtons}
                                                label={t(`${member}.gender`)}
                                                value={formikHook?.values.gender}
                                                onChange={(genderId) => { formikHook.setFieldValue('gender', genderId); }}
                                                error={formikHook.touched.gender && formikHook.errors.gender ? formikHook.errors.gender : undefined}
                                                touched={formikHook.touched.gender}
                                                disabled={!formikHook.values.onEditForm}
                                            />
                                        </View>

                                        <DateOfBirthInput
                                            label={t(`${member}.date_of_birth`)}
                                            value={formikHook.values.dateOfBirth}
                                            onDateChange={(formattedDate, age) => {
                                                formikHook.setFieldValue('dateOfBirth', formattedDate);
                                                formikHook.setFieldValue('age', age);
                                            }}
                                            onBlur={formikHook.handleBlur('dateOfBirth')}
                                            error={formikHook.touched.dateOfBirth && formikHook.errors.dateOfBirth}
                                            errorMessage={
                                                formikHook.touched.dateOfBirth && formikHook.errors.dateOfBirth
                                                    ? formikHook.errors.dateOfBirth
                                                    : ''
                                            }
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            isDisable={formikHook.values.onEditForm}
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? '#fff' : '#D9D9D9'}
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
                                                disabled={!formikHook.values.onEditForm}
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
                                            isDisable={formikHook.values.onEditForm}
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            isDisable={formikHook.values.onEditForm}
                                            editable={formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            isDisable={!formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            isDisable={!formikHook.values.onEditForm}
                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                disabled={!formikHook.values.onEditForm}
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
                                                disabled={formikHook.values.state === '' || !formikHook.values.onEditForm}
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
                                                    isDisable={!formikHook.values.onEditForm}
                                                    backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                    isDisable={!formikHook.values.onEditForm}
                                                    backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                    isDisable={!formikHook.values.onEditForm}
                                                    backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                    isDisable={!formikHook.values.onEditForm}
                                                    backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                            fetchSecondaryCities({ stateCode: item.value });
                                                        }}
                                                        placeholder={t(`${member}.placeholder_state_name`)}
                                                        disabled={!formikHook.values.onEditForm}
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
                                                        selectedItem={item => { formikHook.setFieldValue('secondaryCity', item.label); }}
                                                        placeholder={formikHook.values.secondaryState === '' ? t(`${member}.select_state_first`) : t(`${member}.placeholder_city_name`)}
                                                        disabled={formikHook.values.secondaryState === '' || !formikHook.values.onEditForm}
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
                                                            isDisable={!formikHook.values.onEditForm}
                                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                                            isDisable={!formikHook.values.onEditForm}
                                                            backgroundColor={formikHook.values.onEditForm ? 'white' : '#D9D9D9'}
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
                                            disable={!formikHook.values.onEditForm}
                                            errorMsg={formikHook.touched.homeContact && formikHook.errors.homeContact ? formikHook.errors.homeContact : null}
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
                                            disable={!formikHook.values.onEditForm}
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
                                            disable={!formikHook.values.onEditForm}
                                            errorMsg={formikHook.touched.workContact && formikHook.errors.workContact ? formikHook.errors.workContact : null}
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
                                                    disable={!formikHook.values.onEditForm}
                                                    errorMsg={formikHook.touched.secondaryHomeContact && formikHook.errors.secondaryHomeContact ? formikHook.errors.secondaryHomeContact : null}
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
                                                    disable={!formikHook.values.onEditForm}
                                                    errorMsg={formikHook.touched.secondaryMobileContact && formikHook.errors.secondaryMobileContact ? formikHook.errors.secondaryMobileContact : null}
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
                                                    disable={!formikHook.values.onEditForm}
                                                    errorMsg={formikHook.touched.secondaryWorkContact && formikHook.errors.secondaryWorkContact ? formikHook.errors.secondaryWorkContact : null}
                                                />
                                            </View>
                                        )}
                                    </View>
                                </Accordion>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                    {formikHook.values.onEditForm && (
                        <PageBagroundAppFooter
                            actions={[
                                {
                                    id: 1,
                                    type: 'outline',
                                    onPress: () => navigation.goBack(),
                                    label: t(`${member}.cancel`),
                                },
                                {
                                    id: 2,
                                    type: 'solid',
                                    onPress: formikHook.handleSubmit,
                                    label: t(`${member}.save`),
                                    disabled: !formikHook.values.isHomeContactValid
                                },
                            ]}
                        />
                    )}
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

export default MemberPostRegistration;