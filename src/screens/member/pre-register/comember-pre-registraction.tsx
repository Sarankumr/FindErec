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
import moment from 'moment';
import { FormikProps, useFormik } from 'formik';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';

import { RootState } from '../../../store/store';
import { useToast } from '../../../contexts/ToastContext';
import StorageService from '../../../utils/storageService';
import CustomCheckbox from '../../../components/custom-checkbox';
import RadioSelector from '../../../components/radio-selection';
import CustomText from '../../../components/CustomText';
import { colors, fontSize } from '../../../themes/theme';
import Accordion from '../../../components/Accordion';
import CustomDropDown from '../../../components/CustomDropDown';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import DateOfBirthInput from '../../../components/date-of-birth-input';
import { CoMemberRegistrationFormValues } from '../../../typings/pre-register-interface';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { useGetCitiesMutation, useGetStatesQuery } from '../../../api/endpoints/locationApi';
import { removeComemberContactNumber, resetContactNumber, selectContact } from '../../contact/contact-utils/contact-utils';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import { usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import InputCountyCodePicker from '../../../components/country-picker/input-county-code-picker';
import { saveEnrollmentResponse, setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import { CoMemberPreRegistrationSchema } from '../../../validation-schema/comember/comember-validation';
import { useCoMemberEnrollmentMutation, useDeleteCoMemberMutation, useGetcoMemberEnrollmentDetailsQuery, useLazyGetcoMemberEnrollmentDetailsQuery } from '../../../api/endpoints/coMemberEnrollmentApi';
import { Modal } from '../../homeScreens/component/CustomAlert';



const CoMemberPreRegistration: React.FC = () => {



    const { t } = useTranslation();
    const isFocused = useIsFocused();
    const { showToast } = useToast();
    const dispatch = useDispatch();
    const comember = `screens.comember`;
    const navigation = useNavigation();

    const formikRef = useRef<FormikProps<any>>(null);

    const [userId, setUserId] = useState<number | null>(null);
    const [isFormInitialized, setIsFormInitialized] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState({
        comember: true,
        security: false,
        address: false,
        contacts: false,
    });

    const { isLoggedIn, token } = useSelector((state: RootState) => state.auth);
    const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const checkContactNumberList = useSelector((state: RootState) => state.auth.checkContactNumberList);



    // query mutations and queries
    const [coMemberEnrollment, { isLoading: isComeberLoading }] = useCoMemberEnrollmentMutation();
    const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
    const [fetchCities, { data: citiesResponse, isLoading: citiesLoading }] = useGetCitiesMutation();
    const { data: statesResponse, isLoading: statesLoading } = useGetStatesQuery(undefined, { skip: false });
    const [fetchSecondaryCities, { data: secondaryCitiesResponse, isLoading: secondaryCitiesLoading, }] = useGetCitiesMutation();
    const [deleteCoMember, { data: deleteData, isLoading: isdeleteLoading }] = useDeleteCoMemberMutation();
    const { data, isLoading: isComberLoading, isSuccess, refetch: getComemberDetails } = useGetcoMemberEnrollmentDetailsQuery(undefined as any, {
        skip: !token && !userId,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true
    });


    useEffect(() => {
        const fetchUserId = async () => {
            const storedUserId = await StorageService.getUserId();
            if (storedUserId) {
                setUserId(storedUserId);
            }
        };
        fetchUserId();
    }, []);

    // memo to find the comemeber details ---
    const findeCoMemberDetails = useMemo(() => {
        if (data?.data?.coMemberData !== null) return data?.data?.coMemberData ?? dashboardDetails?.coMemberData ?? null;
        return null;
    }, [dashboardDetails?.coMemberData, data?.data]);

    // memo to find the member details ---
    const findeMemberDetails = useMemo(() => {
        return data?.data?.memberData ?? dashboardDetails?.memberInfo ?? null;
    }, [dashboardDetails, data?.data?.memberData]);

    // finde member primary and secondary address --
    const { hasPrimaryAddress, hasSecondaryAddress, hasSecondaryContact } = useMemo(() => {
        const memberData = data?.data?.memberData ?? dashboardDetails?.memberInfo;
        const coMemberData = data?.data?.coMemberData;
        if (!memberData) return { hasPrimaryAddress: false, hasSecondaryAddress: false, hasSecondaryContact: false };
        const hasSecondaryAddress = memberData?.secondary_address_line_1 || memberData?.secondary_address_line_2 || memberData?.secondary_city || memberData?.secondary_state_code || (memberData?.secondary_zip?.split('-')?.[0] ?? '');
        const hasPrimaryAddress = memberData?.primary_address_line_1 || memberData?.primary_address_line_2 || memberData?.primary_city || memberData?.primary_state_code || (memberData?.primary_zip?.split('-')?.[0] ?? '');
        const hasSecondaryContact = coMemberData?.secondary_phone_home || coMemberData?.secondary_phone_mobile || coMemberData?.secondary_phone_work;
        return { hasPrimaryAddress: !!hasPrimaryAddress, hasSecondaryAddress: !!hasSecondaryAddress, hasSecondaryContact: !!hasSecondaryContact };
    }, [data?.data?.memberData, dashboardDetails, findeCoMemberDetails, data?.data?.coMemberData]);


    // get primary & secondary state and city fetch --
    const { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList } = useMemo(() => {
        if (!statesResponse) {
            return { PrimaryStateData: [], PrimaryCityDataList: null, SecondaryCityDataList: null };
        }
        // Map the state and city data to the desired format for the dropdowns --
        const PrimaryStateData = statesResponse.map(state => ({ label: state.state_name, value: state.state_code, otherData: state }));
        const PrimaryCityDataList = citiesResponse?.map(city => ({ label: city.label, value: city.value, otherData: city })) ?? null;
        const SecondaryCityDataList = secondaryCitiesResponse?.map(city => ({ label: city.label, value: city.value, otherData: city })) ?? null;
        return { PrimaryStateData, PrimaryCityDataList, SecondaryCityDataList };
    }, [statesResponse, citiesResponse, secondaryCitiesResponse]);


    const ValidationSchema = useMemo(() => CoMemberPreRegistrationSchema, [navigation, t, isFocused]);


    const triggerGetCoMemberDetails = useCallback(() => {
        getComemberDetails();
    }, [getComemberDetails]);

    useEffect(() => {
        if (token) {
            triggerGetCoMemberDetails();
        }
    }, [token, triggerGetCoMemberDetails]);

    const genderButtons = [
        { id: '1', label: t(`${comember}.male`), value: 'Male' },
        { id: '2', label: t(`${comember}.female`), value: 'Female' },
        { id: '3', label: t(`${comember}.others`), value: 'Others' },
    ];

    const AuthorizedPickup = [
        { id: '0', label: t(`${comember}.yes`), value: 'yes' },
        { id: '1', label: t(`${comember}.no`), value: 'no' },
    ];

    const Relationships = [
        { label: t('relation_dropdown.Aunt'), value: 'Aunt' },
        { label: t('relation_dropdown.Attorney'), value: 'Attorney' },
        { label: t('relation_dropdown.Brother'), value: 'Brother' },
        { label: t('relation_dropdown.Brother-in-Law'), value: 'Brother-in-Law' },
        { label: t('relation_dropdown.Daughter'), value: 'Daughter' },
        { label: t('relation_dropdown.Doctor-Family'), value: 'Doctor-Family' },
        { label: t('relation_dropdown.Doctor-Pediatrician'), value: 'Doctor-Pediatrician' },
        { label: t('relation_dropdown.Doctor-Private'), value: 'Doctor-Private' },
        { label: t('relation_dropdown.Father'), value: 'Father' },
        { label: t('relation_dropdown.Father-in-Law'), value: 'Father-in-law' },
        { label: t('relation_dropdown.Friend'), value: 'Friend' },
        { label: t('relation_dropdown.Grandfather'), value: 'Grandfather' },
        { label: t('relation_dropdown.Grandmother'), value: 'Grandmother' },
        { label: t('relation_dropdown.Manager/Supervisor'), value: 'Manager/Supervisor' },
        { label: t('relation_dropdown.Mother'), value: 'Mother' },
        { label: t('relation_dropdown.Mother-in-Law'), value: 'Mother-in-Law' },
        { label: t('relation_dropdown.Other'), value: 'Other' },
        { label: t('relation_dropdown.Relative'), value: 'Relative' },
        { label: t('relation_dropdown.Neighbor'), value: 'Neighbor' },
        { label: t('relation_dropdown.Partner'), value: 'Partner' },
        { label: t('relation_dropdown.Sister'), value: 'Sister' },
        { label: t('relation_dropdown.Sister-in-Law'), value: 'Sister-in-Law' },
        { label: t('relation_dropdown.Son'), value: 'Son' },
        { label: t('relation_dropdown.Son-in-Law'), value: 'Son-in-Law' },
        { label: t('relation_dropdown.Spouse'), value: 'Spouse' },
        { label: t('relation_dropdown.Uncle'), value: 'Uncle' },
    ];

    // Initialize form with empty values
    const getInitialValues = (): CoMemberRegistrationFormValues => ({
        firstName: '',
        lastName: '',
        gender: '',
        pickup: '1',
        dateOfBirth: '',
        age: '',
        email: '',
        cmLoginStatus: false,
        rltToMember: '',
        rltToCoMember: '',
        setPassword: '',
        confirmPassword: '',
        tcStatus: false,
        passwordVisible: false,
        confirmPasswordVisible: false,
        addressLine1: '',
        addressLine2: '',
        state: '',
        stateCode: '',
        city: '',
        cityCode: '',
        zipcode: '',
        zipcode2: '',
        showSecondaryAddress: false,
        secondaryAddressLine1: '',
        secondaryAddressLine2: '',
        secondaryState: '',
        secondaryStateCode: '',
        secondaryCity: '',
        secondaryCityCode: '',
        secondaryZipcode: '',
        secondaryZipcode2: '',
        showSecondaryContact: false,
        showSecondaryNumbers: false,
        // Contact Details & Primary Contacts ---
        homeContact: '',
        mobileContact: '',
        workContact: '',
        primaryPhoneCountry: 'US',
        primaryPhoneDialcode: '1',
        primaryWorkCountry: 'US',
        primaryWorkDialcode: '1',
        primaryHomeCountry: 'US',
        primaryHomeDialcode: '1',
        // Contact Details & Secondary Contacts ---
        secondaryHomeContact: '',
        secondaryMobileContact: '',
        secondaryWorkContact: '',
        secondaryWorkCountry: 'US',
        secondaryWorkDialcode: '1',
        secondaryMobileCountry: 'US',
        secondaryMobileDialcode: '1',
        secondaryHomeCountry: 'US',
        secondaryHomeDialcode: '1',
        isHomeContactValid: false,
        isAccountCreated: false,
        setSacode: '',
        confirmSacode: '',
        isDeleteModalVisible: false,
        sameAsMemberPrimaryAddess: false,
        sameAsMemberSecondaryAddess: false,
    });

    const formikHook = useFormik({
        innerRef: formikRef,
        validateOnBlur: true,
        validateOnChange: true,
        validateOnMount: false,
        validationSchema: ValidationSchema,
        initialValues: getInitialValues(),
        onSubmit: async (values: CoMemberRegistrationFormValues) => {
            // Handle form submission
            console.log('Form Values:', values);
            setLoading(true);
            try {
                const apiBoday = {
                    firstName: values?.firstName,
                    lastName: values?.lastName,
                    gender: genderButtons.find((gender) => gender.value === values.gender)?.value ?? '',
                    dob: moment(values?.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
                    co_member_can_pick_children: values.pickup,
                    co_member_relationship: values?.rltToCoMember,
                    member_relationship: values?.rltToMember,
                    primary_address_1: values?.addressLine1,
                    primary_address_2: values?.addressLine2,
                    primary_state_name: values.state,
                    primary_state: values.stateCode,
                    secondary_state: values?.secondaryStateCode,
                    secondary_city: values?.secondaryCity,
                    primary_city: values?.city,
                    primary_zip_1: values?.zipcode,
                    primary_zip_2: values?.zipcode2,
                    same_as_primary: values.sameAsMemberPrimaryAddess ? 1 : 0,
                    secondary_zip_1: values?.secondaryZipcode,
                    secondary_zip_2: values?.secondaryZipcode2,
                    email: values?.email,
                    confirm_password: values?.confirmPassword,
                    same_as_secondary: values.sameAsMemberSecondaryAddess ? 1 : 0,
                    secondary_address_1: values?.secondaryAddressLine1,
                    secondary_address_2: values?.secondaryAddressLine2,
                    password: values?.setPassword,
                    // userId: userId,
                    access_code: values?.setSacode,
                    confirm_access_code: values?.confirmSacode,

                    // phone numbers
                    primary_number_home: values?.homeContact || '',
                    primary_number_mobile: values?.mobileContact || '',
                    primary_number_work: values?.workContact || '',
                    secondary_phone: values?.secondaryHomeContact || '',
                    secondary_phone_mobile: values?.secondaryMobileContact || '',
                    secondary_number_work: values?.secondaryWorkContact || '',

                    // only send country + dialcode if number is present
                    primary_number_home_country: values?.homeContact ? values?.primaryHomeCountry : '',
                    primary_number_home_dialcode: values?.homeContact ? values?.primaryHomeDialcode : '',
                    primary_number_mobile_country: values?.mobileContact ? values?.primaryPhoneCountry : '',
                    primary_number_mobile_dialcode: values?.mobileContact ? values?.primaryPhoneDialcode : '',
                    primary_number_work_country: values?.workContact ? values?.primaryWorkCountry : '',
                    primary_number_work_dialcode: values?.workContact ? values?.primaryWorkDialcode : '',
                    secondary_number_home_country: values?.secondaryHomeContact ? values?.secondaryHomeCountry : '',
                    secondary_number_home_dialcode: values?.secondaryHomeContact ? values?.secondaryHomeDialcode : '',
                    secondary_number_mobile_country: values?.secondaryMobileContact ? values?.secondaryMobileCountry : '',
                    secondary_number_mobile_dialcode: values?.secondaryMobileContact ? values?.secondaryMobileDialcode : '',
                    secondary_number_work_country: values?.secondaryWorkContact ? values?.secondaryWorkCountry : '',
                    secondary_number_work_dialcode: values?.secondaryWorkContact ? values?.secondaryWorkDialcode : '',
                };
                console.log('Form Values: apiBoday', apiBoday);
                const response = await coMemberEnrollment(apiBoday as any).unwrap();
                if ((response as any)?.status === 'success') {
                    dispatch(saveEnrollmentResponse(values));
                    dispatch(setMemberDashboardDetails({ ...dashboardDetails, coMemberData: (response as any).data?.coMemberData, }));
                    // Add contact numbers if available
                    if (checkContactNumberList?.length > 0) {
                        try {
                            const userID = await StorageService.getUserId();
                            const addContactResponse = await addContact({
                                userId: userID,
                                apibody: { mobile_contacts: JSON.stringify(checkContactNumberList) },
                            }).unwrap();
                        } catch (addContactError) {
                            console.error('addContact API failed:', addContactError);
                        }
                    }
                    showToast({ type: 'success', message: response?.message ?? 'Enrollment successful' });
                    setLoading(false);
                    (navigation as any).navigate('childMember', { actionStatus: 'skip' });
                } else {
                    setLoading(false);
                    showToast({ type: 'error', message: response?.message ?? 'Enrollment failed' });
                }
            } catch (error) {
                setLoading(false);
                console.error('Form validation failed:', error);
                const errData = (error as any)?.data;
                showToast({ type: 'error', message: errData?.errors?.[0] ?? errData?.message ?? 'An error occurred during enrollment' });
            }
        },
    });

    // Main useEffect for form initialization
    useEffect(() => {
        if (isDeleting) return;
        if (data?.data?.coMemberData && !isFormInitialized) {
            const coMemberData = data.data.coMemberData;
            const memberData = data.data.memberData;

            console.log('Initializing form with coMemberData:', coMemberData);

            const initialValues: CoMemberRegistrationFormValues = {
                firstName: coMemberData?.first_name ?? '',
                lastName: coMemberData?.last_name || '',
                gender: genderButtons.find(btn => btn.value === coMemberData?.gender)?.id || '',
                pickup: coMemberData?.co_member_can_pick_children || '1',
                dateOfBirth: coMemberData?.birthday ? moment(coMemberData.birthday).format('MM-DD-YYYY') : '',
                age: coMemberData?.age || '',
                email: coMemberData?.email ?? '',
                cmLoginStatus: false,
                rltToMember: memberData?.member_rel_co || '',
                rltToCoMember: memberData?.co_member_rel || '',
                setPassword: '',
                confirmPassword: '',
                tcStatus: false,
                passwordVisible: false,
                confirmPasswordVisible: false,
                addressLine1: coMemberData?.primary_address_line_1 || '',
                addressLine2: coMemberData?.primary_address_line_2 || '',
                state: coMemberData?.primary_state_name || '',
                stateCode: coMemberData?.primary_state_code || '',
                city: coMemberData?.primary_city || '',
                cityCode: coMemberData?.primary_city_code || coMemberData?.primary_city || '',
                zipcode: coMemberData?.primary_zip?.split('-')[0] || '',
                zipcode2: coMemberData?.primary_zip?.split('-')[1] || '',
                showSecondaryAddress: !!(coMemberData?.secondary_address_line_1 || coMemberData?.secondary_address_line_2),
                secondaryAddressLine1: coMemberData?.secondary_address_line_1 || '',
                secondaryAddressLine2: coMemberData?.secondary_address_line_2 || '',
                secondaryState: coMemberData?.secondary_state_name || '',
                secondaryStateCode: coMemberData?.secondary_state_code || '',
                secondaryCity: coMemberData?.secondary_city || '',
                secondaryCityCode: coMemberData?.secondary_city_code || coMemberData?.secondary_city || '',
                secondaryZipcode: coMemberData?.secondary_zip?.split('-')[0] || '',
                secondaryZipcode2: coMemberData?.secondary_zip?.split('-')[1] || '',
                showSecondaryContact: false,
                showSecondaryNumbers: false,
                // Contact Details
                homeContact: coMemberData?.primary_phone_home || '',
                mobileContact: coMemberData?.primary_phone_mobile || '',
                workContact: coMemberData?.primary_phone_work || '',
                primaryPhoneCountry: coMemberData?.phone_mobile_country || 'US',
                primaryPhoneDialcode: coMemberData?.phone_mobile_dial_code || '1',
                primaryWorkCountry: coMemberData?.phone_work_country || 'US',
                primaryWorkDialcode: coMemberData?.phone_work_dial_code || '1',
                primaryHomeCountry: coMemberData?.phone_home_country || 'US',
                primaryHomeDialcode: coMemberData?.phone_home_dial_code || '1',
                // Secondary Contacts
                secondaryHomeContact: coMemberData?.secondary_phone_home || '',
                secondaryMobileContact: coMemberData?.secondary_phone_mobile || '',
                secondaryWorkContact: coMemberData?.secondary_phone_work || '',
                secondaryWorkCountry: coMemberData?.secondary_work_country || 'US',
                secondaryWorkDialcode: coMemberData?.secondary_work_dial_code || '1',
                secondaryMobileCountry: coMemberData?.secondary_mobile_country || 'US',
                secondaryMobileDialcode: coMemberData?.secondary_mobile_dial_code || '1',
                secondaryHomeCountry: coMemberData?.secondary_home_country || 'US',
                secondaryHomeDialcode: coMemberData?.secondary_home_dial_code || '1',
                isHomeContactValid: coMemberData ? true : false,
                isAccountCreated: false,
                setSacode: '',
                confirmSacode: '',
                isDeleteModalVisible: false,
                sameAsMemberPrimaryAddess: coMemberData?.same_as_member === "1",
                sameAsMemberSecondaryAddess: coMemberData?.same_as_member_secondary === "1",
            };

            formikHook.setValues(initialValues);
            setIsFormInitialized(true);

            // Handle address synchronization
            if (coMemberData?.same_as_member === "1" && memberData?.primary_state_code) {
                fetchCities({ stateCode: memberData.primary_state_code });
            }

            if (coMemberData?.same_as_member_secondary === "1" && memberData?.secondary_state_code) {
                fetchSecondaryCities({ stateCode: memberData.secondary_state_code });
            }
        }
    }, [data?.data?.coMemberData, data?.data?.memberData, isFormInitialized]);

    // Handle city data when it arrives for primary address
    useEffect(() => {
        if (PrimaryCityDataList && data?.data?.coMemberData?.same_as_member === "1" && isFormInitialized) {
            const { primary_city } = data.data.memberData || {};
            if (primary_city) {
                const filterPrimaryCity = PrimaryCityDataList?.filter((item) => item.label === primary_city);
                if (filterPrimaryCity?.[0]?.value) {
                    formikHook.setFieldValue('cityCode', filterPrimaryCity[0].value);
                    formikHook.setFieldValue('city', primary_city);
                }
            }
        }
    }, [PrimaryCityDataList, data?.data?.coMemberData?.same_as_member, isFormInitialized]);

    // Handle city data when it arrives for secondary address
    useEffect(() => {
        if (SecondaryCityDataList && data?.data?.coMemberData?.same_as_member_secondary === "1" && isFormInitialized) {
            const { secondary_city } = data.data.memberData || {};
            if (secondary_city) {
                const filterSecondaryCity = SecondaryCityDataList?.filter((item) => item.label === secondary_city);
                if (filterSecondaryCity?.[0]?.value) {
                    formikHook.setFieldValue('secondaryCityCode', filterSecondaryCity[0].value);
                    formikHook.setFieldValue('secondaryCity', secondary_city);
                }
            }
        }
    }, [SecondaryCityDataList, data?.data?.coMemberData?.same_as_member_secondary, isFormInitialized]);

    useEffect(() => {
        if ((data as any)?.status === 'success') {
            dispatch(setMemberDashboardDetails({
                ...dashboardDetails,
                memberInfo: data?.data?.memberData,
                coMemberData: data?.data?.coMemberData ?? null
            }));
        };
    }, [data?.data?.coMemberData]);

    const _onDeleteComember = async () => {
        try {
            setIsDeleting(true);
            const co_member_id = findeCoMemberDetails?.co_member_id;
            const user_id = data?.data?.memberData?.user_id;

            if (!co_member_id || !user_id) return showToast({ message: 'User/comember id is not fetching', type: 'error' });

            const response = await deleteCoMember({ comemberID: co_member_id, userId: user_id }).unwrap();
            if ((response as any)?.status === 'success') {
                // Explicitly reset form to fresh initial values so all fields are cleared
                formikHook.resetForm({ values: getInitialValues() });
                setIsFormInitialized(false);
                // Also remove comember contact numbers from server-side contact list and re-sync
                try {
                    const resetContactNumberResponse = await removeComemberContactNumber();
                    await addContact({
                        userId: userId,
                        apibody: { mobile_contacts: JSON.stringify(resetContactNumberResponse) },
                    }).unwrap();
                } catch (e) {
                    console.error('Failed to sync contact numbers after deleting comember:', e);
                }

                // Clear dashboard coMemberData so UI reflects deletion
                try {
                    dispatch(setMemberDashboardDetails({ ...dashboardDetails, coMemberData: null }));
                } catch (e) {
                    console.warn('Failed to clear dashboard coMemberData:', e);
                }

                if (typeof getComemberDetails === 'function') {
                    await getComemberDetails();
                }

                showToast({ message: response?.message ?? "Co-member deleted successfully.", type: 'success' });
            } else {
                showToast({ message: response?.message ?? 'Failed to delete co-member.', type: 'error' })
            };
        } catch (err: any) {
            showToast({ message: err?.message ?? 'Failed to delete co-member.', type: 'error' })
        } finally {
            setIsDeleting(false);
        }
    };

    const onFetchMemberPrimaryAddress = (isChecked: boolean = false) => {
        const { primary_address_line_1, primary_address_line_2, primary_city, primary_state_code, primary_state, primary_zip } = findeMemberDetails || {};
        const findPrimaryState = PrimaryStateData.filter((item) => item.value.toLowerCase() === primary_state_code?.toLowerCase())
        try {
            if (isChecked) {
                formikHook.setValues((prevValues) => ({
                    ...prevValues,
                    addressLine1: primary_address_line_1 || '',
                    addressLine2: primary_address_line_2 || '',
                    state: findPrimaryState[0]?.label || '',
                    stateCode: primary_state_code || '',
                    city: primary_city || '',
                    cityCode: primary_city || '',
                    zipcode: primary_zip?.split('-')?.[0] || '',
                    zipcode2: primary_zip?.split('-')?.[1] || '',
                    sameAsMemberPrimaryAddess: true
                }));
            } else {
                formikHook.setValues((prevValues) => ({
                    ...prevValues,
                    addressLine1: '',
                    addressLine2: '',
                    state: '',
                    stateCode: '',
                    city: '',
                    cityCode: '',
                    zipcode: '',
                    zipcode2: '',
                    sameAsMemberPrimaryAddess: false
                }));
            }
        } catch (err) {
            console.error('Error setting primary address:', err);
        }
    };

    const onFetchMemberSecondaryAddress = (isChecked: boolean = false, isSecondaryAddess: boolean = false) => {
        const { secondary_address_line_1, secondary_address_line_2, secondary_city, secondary_state_code, secondary_zip } = findeMemberDetails || {};
        const findPrimaryState = PrimaryStateData.filter((item) => item?.value?.toLowerCase() === secondary_state_code?.toLowerCase())
        try {
            if (isChecked) {
                formikHook.setValues((prevValues) => ({
                    ...prevValues,
                    secondaryAddressLine1: secondary_address_line_1 || '',
                    secondaryAddressLine2: secondary_address_line_2 || '',
                    secondaryState: findPrimaryState[0]?.label || '',
                    secondaryStateCode: secondary_state_code || '',
                    secondaryCity: secondary_city || '',
                    secondaryCityCode: secondary_city || '',
                    secondaryZipcode: secondary_zip?.split('-')?.[0] || '',
                    secondaryZipcode2: secondary_zip?.split('-')?.[1] || '',
                    sameAsMemberSecondaryAddess: true,
                    ...(isSecondaryAddess ? { showSecondaryAddress: true } : {}),
                }));
            } else {
                formikHook.setValues((prevValues) => ({
                    ...prevValues,
                    secondaryAddressLine1: '',
                    secondaryAddressLine2: '',
                    secondaryState: '',
                    secondaryStateCode: '',
                    secondaryCity: '',
                    secondaryCityCode: '',
                    secondaryZipcode: '',
                    secondaryZipcode2: '',
                    sameAsMemberSecondaryAddess: false
                }));
            }
        } catch (err) {
            console.error('Error setting primary address:', err);
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <PageBackgroundProvider
                showHeader={true}
                isPreRegister={true}
                hideBackIcone={{
                    isVisible: true,
                    onPress: () => {
                        if (isPreRegister) navigation.navigate('MemberPreRegistration' as never);
                        else navigation.goBack();
                    }
                }}
                title={t(`${comember}.member_enrollment`)}
                subtitle={{
                    isVisible: true,
                    textStyle: {
                        color: colors.primary,
                        fontWeight: '600',
                        fontSize: fontSize.base
                    },
                    text: t("last_page_update", { currentStep: 2, lastStep: 9 }),
                }}
                showDelete={data?.data?.coMemberData ? true : false}
                onDelete={() => { formikHook.setFieldValue('isDeleteModalVisible', true) }}
                isLoading={loading || isdeleteLoading || addContactLoading || isComeberLoading || isComberLoading}
            >
                <View style={styles.container}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ flex: 1 }}
                        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
                    >
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: 40 }}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={{ marginTop: 10, paddingHorizontal: 16, }}>
                                <Accordion
                                    title={t(`${comember}.comember_accordion1`)}
                                    icon="account-group-outline"
                                    isExpanded={expanded.comember}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, comember: !prev.comember }))}
                                >
                                    <View style={{ gap: 2 }}>
                                        <FloatingLabelInput
                                            label={t(`${comember}.first_name`)}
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
                                            label={t(`${comember}.last_name`)}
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
                                                label={t(`${comember}.gender`)}
                                                value={formikHook?.values.gender}
                                                onChange={(genderId) => {
                                                    console.log('@@@@ RadioSelector =====>>>>', genderId)
                                                    formikHook.setFieldValue('gender', genderId);
                                                }}
                                                error={formikHook.touched.gender && formikHook.errors.gender ? formikHook.errors.gender : undefined}
                                                touched={formikHook.touched.gender}
                                            />
                                        </View>

                                        <DateOfBirthInput
                                            label={t(`${comember}.date_of_birth`)}
                                            value={formikHook.values.dateOfBirth}
                                            editable={true}
                                            onDateChange={(formattedDate, age) => {
                                                formikHook.setFieldValue('dateOfBirth', formattedDate);
                                                formikHook.setFieldValue('age', age);
                                            }}
                                            onBlur={formikHook.handleBlur('dateOfBirth')}
                                            error={formikHook.touched.dateOfBirth ? (formikHook.errors.dateOfBirth as string | undefined) : undefined}
                                            errorMessage={formikHook.touched.dateOfBirth && formikHook.errors.dateOfBirth ? (formikHook.errors.dateOfBirth as string) : ''}
                                        />

                                        <FloatingLabelInput
                                            label={t(`${comember}.age`)}
                                            onChangeText={() => null}
                                            value={formikHook.values.age}
                                            editable={false}
                                            backgroundColor={colors.black_light3}
                                            floatBackGroundColor={colors.white}
                                        />

                                        <View style={{ marginVertical: 10 }}>
                                            <RadioSelector
                                                showAsterisk
                                                label={t(`${comember}.authorized_pick_up`)}
                                                value={formikHook?.values.pickup}
                                                onChange={value => { formikHook.setFieldValue('pickup', value); }}
                                                error={formikHook.touched.pickup && formikHook.errors.pickup ? formikHook.errors.pickup : undefined}
                                                options={AuthorizedPickup}
                                                touched={formikHook.touched.pickup}
                                            />
                                        </View>

                                        <View style={{ marginTop: 15, marginBottom: 10, gap: 25 }}>
                                            <CustomDropDown
                                                showAsterisk
                                                label={t(`${comember}.comember_relationship`)}
                                                data={Relationships as any}
                                                value={formikHook.values.rltToCoMember}
                                                selectedItem={item => {
                                                    formikHook.setFieldValue('rltToCoMember', item.value);
                                                }}
                                                placeholder={t(`${comember}.eg_brother_sister`)}
                                                disabled={false}
                                                errorMsg={formikHook.touched.rltToCoMember && formikHook.errors.rltToCoMember ? formikHook.errors.rltToCoMember : null}
                                            />

                                            <CustomDropDown
                                                showAsterisk
                                                label={t(`${comember}.member_relationship`)}
                                                data={Relationships as any}
                                                value={formikHook.values.rltToMember}
                                                selectedItem={item => {
                                                    formikHook.setFieldValue('rltToMember', item.value);
                                                }}
                                                placeholder={t(`${comember}.eg_brother_sister`)}
                                                disabled={false}
                                                errorMsg={formikHook.touched.rltToMember && formikHook.errors.rltToMember ? formikHook.errors.rltToMember : null}
                                            />
                                        </View>

                                        <FloatingLabelInput
                                            label={t(`${comember}.email/username`)}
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

                                        <View style={{ marginTop: 10, marginBottom: 20 }}>
                                            <CustomCheckbox
                                                checked={formikHook.values.cmLoginStatus}
                                                onToggle={(status) => formikHook.setFieldValue('cmLoginStatus', status)}
                                                details={t(`${comember}.create_login`)}
                                            />

                                            {formikHook.values.cmLoginStatus ? (
                                                <FloatingLabelInput
                                                    label={t(`${comember}.set_password`)}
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
                                            ) : isLoggedIn ? (
                                                <View>
                                                    <CustomText text={t(`${comember}.set_password`)} fontSize={fontSize.lg} color={colors.black} style={{ marginTop: 16, marginBottom: 10 }} />
                                                    <Text style={{ color: '#E38E08', fontSize: fontSize.base }}>
                                                        {t(`${comember}.password_update`)}
                                                    </Text>
                                                </View>
                                            ) : null}
                                            <CustomText text={t(`${comember}.required_fields`)} color={colors.primary} style={{ marginVertical: 20 }} />
                                        </View>
                                    </View>
                                </Accordion>

                                {/* Address Information */}
                                <Accordion
                                    title={t(`${comember}.address_information`)}
                                    icon="map-marker-outline"
                                    isExpanded={expanded.address}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, address: !prev.address }))}
                                >
                                    <View style={{ gap: 2 }}>
                                        <CustomText
                                            text={t(`${comember}.primary_address`)}
                                            color={colors.primary}
                                            fontSize={fontSize.lg}
                                            style={{ marginTop: 16 }}
                                        />
                                        {hasPrimaryAddress && (
                                            <View style={{ marginTop: 10 }}>
                                                <CustomCheckbox
                                                    checked={formikHook.values.sameAsMemberPrimaryAddess}
                                                    details={t(`${comember}.same_as_member`)}
                                                    onToggle={(status) => {
                                                        console.log('@@@@ sameAsMemberPrimaryAddess ====>>>>>>', status)
                                                        onFetchMemberPrimaryAddress(status);
                                                    }}
                                                    alignItems={'center'}
                                                />
                                            </View>
                                        )}
                                        <FloatingLabelInput
                                            label={t(`${comember}.address_line1`)}
                                            onChangeText={formikHook.handleChange('addressLine1')}
                                            onBlur={formikHook.handleBlur('addressLine1')}
                                            value={formikHook.values.addressLine1}
                                            error={
                                                formikHook.touched.addressLine1 && formikHook.errors.addressLine1
                                                    ? formikHook.errors.addressLine1
                                                    : undefined
                                            }
                                            editable={!formikHook.values.sameAsMemberPrimaryAddess}
                                            isDisable={!formikHook.values.sameAsMemberPrimaryAddess}
                                            backgroundColor={formikHook.values.sameAsMemberPrimaryAddess ? '#D9D9D9' : 'white'}
                                        />
                                        <FloatingLabelInput
                                            label={t(`${comember}.address_line2`)}
                                            onChangeText={formikHook.handleChange('addressLine2')}
                                            onBlur={formikHook.handleBlur('addressLine2')}
                                            value={formikHook.values.addressLine2}
                                            error={
                                                formikHook.touched.addressLine2 && formikHook.errors.addressLine2
                                                    ? formikHook.errors.addressLine2
                                                    : undefined
                                            }
                                            editable={!formikHook.values.sameAsMemberPrimaryAddess}
                                            isDisable={!formikHook.values.sameAsMemberPrimaryAddess}
                                            backgroundColor={formikHook.values.sameAsMemberPrimaryAddess ? '#D9D9D9' : 'white'}
                                        />
                                        <View style={[{ marginBottom: 10, marginTop: 10 }]}>
                                            <CustomDropDown
                                                showAsterisk
                                                data={(PrimaryStateData ?? []) as any}
                                                value={formikHook.values.state}
                                                selectedItem={item => {
                                                    formikHook.setFieldValue('stateCode', item.value);
                                                    formikHook.setFieldValue('state', item.label);
                                                    formikHook.setFieldValue('city', '');
                                                    fetchCities({ stateCode: item.value });
                                                }}
                                                placeholder={t(`${comember}.placeholder_state_name`)}
                                                disabled={formikHook.values.sameAsMemberPrimaryAddess}
                                                label={t(`${comember}.state`)}
                                                errorMsg={formikHook.touched.state && formikHook.errors.state ? formikHook.errors.state : null}
                                                loading={statesLoading}
                                            />
                                        </View>
                                        <View style={[{ marginBottom: 10, marginTop: 10 }]}>
                                            <CustomDropDown
                                                showAsterisk
                                                loading={citiesLoading}
                                                data={(PrimaryCityDataList ?? []) as any}
                                                label={t(`${comember}.city`)}
                                                value={formikHook.values.city}
                                                disabled={formikHook.values.state === '' || formikHook.values.sameAsMemberPrimaryAddess}
                                                selectedItem={item => { formikHook.setFieldValue('city', item.label); }}
                                                errorMsg={formikHook.touched.city && formikHook.errors.city ? formikHook.errors.city : null}
                                                placeholder={formikHook.values.state === '' ? t(`${comember}.select_state_first`) : t(`${comember}.placeholder_city_name`)}
                                            />
                                        </View>
                                        <View style={styles.zipCodeContainer}>
                                            <View style={{ flex: 1 }}>
                                                <FloatingLabelInput
                                                    showAsterisk
                                                    label={t(`${comember}.zip_code`)}
                                                    onChangeText={formikHook.handleChange('zipcode')}
                                                    onBlur={formikHook.handleBlur('zipcode')}
                                                    value={formikHook.values.zipcode}
                                                    keyboardType="numeric"
                                                    maxLength={5}
                                                    editable={!formikHook.values.sameAsMemberPrimaryAddess}
                                                    isDisable={!formikHook.values.sameAsMemberPrimaryAddess}
                                                    backgroundColor={formikHook.values.sameAsMemberPrimaryAddess ? '#D9D9D9' : 'white'}
                                                    error={
                                                        formikHook.touched.zipcode && formikHook.errors.zipcode
                                                            ? formikHook.errors.zipcode
                                                            : undefined
                                                    }
                                                />
                                            </View>
                                            <View style={{ marginHorizontal: 8, width: 10, justifyContent: 'center', alignItems: 'center' }}>
                                                <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                                    -
                                                </Text>
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <FloatingLabelInput
                                                    label={t(`${comember}.zip_code`)}
                                                    onChangeText={formikHook.handleChange('zipcode2')}
                                                    onBlur={formikHook.handleBlur('zipcode2')}
                                                    value={formikHook.values.zipcode2}
                                                    keyboardType="number-pad"
                                                    maxLength={4}
                                                    error={
                                                        formikHook.touched.zipcode2 && formikHook.errors.zipcode2
                                                            ? formikHook.errors.zipcode2
                                                            : undefined
                                                    }
                                                    editable={!formikHook.values.sameAsMemberPrimaryAddess}
                                                    isDisable={!formikHook.values.sameAsMemberPrimaryAddess}
                                                    backgroundColor={formikHook.values.sameAsMemberPrimaryAddess ? '#D9D9D9' : 'white'}
                                                />
                                            </View>
                                        </View>

                                        {/* Secondary Address Section */}
                                        {formikHook.values.showSecondaryAddress && (
                                            <View>
                                                <View style={styles.secondaryAddressHeader}>
                                                    <CustomText
                                                        text={t(`${comember}.secondary_address`)}
                                                        color={colors.primary}
                                                        fontSize={fontSize.lg}
                                                        style={{ marginTop: 10, marginBottom: 10 }}
                                                    />
                                                </View>
                                                {hasSecondaryAddress && (
                                                    <View style={{ marginTop: 10 }}>
                                                        <CustomCheckbox
                                                            checked={formikHook.values.sameAsMemberSecondaryAddess}
                                                            details={t(`${comember}.same_as_member_secondary_address`)}
                                                            onToggle={(status) => {
                                                                onFetchMemberSecondaryAddress(status);
                                                            }}
                                                            alignItems={'center'}
                                                        />
                                                    </View>
                                                )}
                                                <FloatingLabelInput
                                                    label={t(`${comember}.address_line1`)}
                                                    onChangeText={formikHook.handleChange('secondaryAddressLine1')}
                                                    onBlur={formikHook.handleBlur('secondaryAddressLine1')}
                                                    value={formikHook.values.secondaryAddressLine1}
                                                    error={
                                                        formikHook.touched.secondaryAddressLine1 &&
                                                            formikHook.errors.secondaryAddressLine1
                                                            ? formikHook.errors.secondaryAddressLine1
                                                            : undefined
                                                    }
                                                    editable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                    isDisable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                    backgroundColor={formikHook.values.sameAsMemberSecondaryAddess ? '#D9D9D9' : 'white'}
                                                />
                                                <FloatingLabelInput
                                                    label={t(`${comember}.address_line2`)}
                                                    onChangeText={formikHook.handleChange('secondaryAddressLine2')}
                                                    onBlur={formikHook.handleBlur('secondaryAddressLine2')}
                                                    value={formikHook.values.secondaryAddressLine2}
                                                    error={
                                                        formikHook.touched.secondaryAddressLine2 &&
                                                            formikHook.errors.secondaryAddressLine2
                                                            ? formikHook.errors.secondaryAddressLine2
                                                            : undefined
                                                    }
                                                    editable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                    isDisable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                    backgroundColor={formikHook.values.sameAsMemberSecondaryAddess ? '#D9D9D9' : 'white'}
                                                />
                                                <View style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                                    <CustomDropDown
                                                        showAsterisk
                                                        label={t(`${comember}.state`)}
                                                        data={[...(PrimaryStateData ?? [])] as any}
                                                        value={formikHook.values.secondaryState}
                                                        selectedItem={item => {
                                                            formikHook.setFieldValue('secondaryStateCode', item.value);
                                                            formikHook.setFieldValue('secondaryState', item.label);
                                                            formikHook.setFieldValue('secondaryCity', '');
                                                            fetchSecondaryCities({ stateCode: item.value });
                                                        }}
                                                        placeholder={t(`${comember}.placeholder_state_name`)}
                                                        disabled={formikHook.values.sameAsMemberSecondaryAddess}
                                                        errorMsg={formikHook.touched.secondaryState && formikHook.errors.secondaryState ? formikHook.errors.secondaryState : null}
                                                    />
                                                </View>

                                                <View style={[styles.dropdownContainer, { marginTop: 10 }]}>
                                                    <CustomDropDown
                                                        showAsterisk
                                                        loading={secondaryCitiesLoading}
                                                        label={t(`${comember}.city`)}
                                                        data={(SecondaryCityDataList ?? []) as any}
                                                        value={formikHook.values.secondaryCity}
                                                        selectedItem={item => { formikHook.setFieldValue('secondaryCity', item.label); }}
                                                        placeholder={formikHook.values.secondaryState === '' ? t(`${comember}.select_state_first`) : t(`${comember}.placeholder_city_name`)}
                                                        disabled={formikHook.values.secondaryState === '' || formikHook.values.sameAsMemberSecondaryAddess}
                                                        errorMsg={formikHook.touched.secondaryCity && formikHook.errors.secondaryCity ? formikHook.errors.secondaryCity : null}
                                                    />
                                                </View>
                                                <View style={styles.zipCodeContainer}>
                                                    <View style={{ flex: 1 }}>
                                                        <FloatingLabelInput
                                                            showAsterisk
                                                            label={t(`${comember}.zip_code`)}
                                                            onChangeText={formikHook.handleChange('secondaryZipcode')}
                                                            onBlur={formikHook.handleBlur('secondaryZipcode')}
                                                            value={formikHook.values.secondaryZipcode}
                                                            keyboardType="number-pad"
                                                            maxLength={5}
                                                            editable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                            isDisable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                            backgroundColor={formikHook.values.sameAsMemberSecondaryAddess ? '#D9D9D9' : 'white'}
                                                            error={formikHook.touched.secondaryZipcode && formikHook.errors.secondaryZipcode ? formikHook.errors.secondaryZipcode : undefined}
                                                        />
                                                    </View>
                                                    <View style={{ marginHorizontal: 8, width: 10, justifyContent: 'center', alignItems: 'center' }}>
                                                        <Text style={{ fontSize: fontSize.xl, textAlign: 'center', color: colors.black }}>
                                                            -
                                                        </Text>
                                                    </View>
                                                    <View style={{ flex: 1 }}>
                                                        <FloatingLabelInput
                                                            label={t(`${comember}.zip_code`)}
                                                            onChangeText={formikHook.handleChange('secondaryZipcode2')}
                                                            onBlur={formikHook.handleBlur('secondaryZipcode2')}
                                                            value={formikHook.values.secondaryZipcode2}
                                                            keyboardType={"number-pad"}
                                                            maxLength={4}
                                                            editable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                            isDisable={!formikHook.values.sameAsMemberSecondaryAddess}
                                                            backgroundColor={formikHook.values.sameAsMemberSecondaryAddess ? '#D9D9D9' : 'white'}
                                                            error={formikHook.touched.secondaryZipcode2 && formikHook.errors.secondaryZipcode2 ? formikHook.errors.secondaryZipcode2 : undefined}
                                                        />
                                                    </View>
                                                </View>
                                            </View>
                                        )}

                                        {/* Add/Remove Secondary Address Button */}
                                        <TouchableOpacity
                                            onPress={() => {
                                                const isClosing = formikHook.values.showSecondaryAddress;
                                                formikHook.setFieldValue('showSecondaryAddress', !isClosing, true);
                                                if (isClosing) {
                                                    formikHook.setFieldValue('secondaryAddressLine1', '', true);
                                                    formikHook.setFieldValue('secondaryAddressLine2', '', true);
                                                    formikHook.setFieldValue('secondaryCity', '', true);
                                                    formikHook.setFieldValue('secondaryZipcode', '', true);
                                                    formikHook.setFieldValue('secondaryZipcode2', '', true);
                                                    formikHook.setFieldValue('secondaryState', '', true);
                                                    formikHook.setFieldValue('secondaryStateCode', '', true);
                                                    formikHook.setFieldValue('secondaryCityCode', '', true);
                                                    formikHook.setFieldTouched('secondaryAddressLine1', false);
                                                    formikHook.setFieldTouched('secondaryAddressLine2', false);
                                                    formikHook.setFieldTouched('secondaryCity', false);
                                                    formikHook.setFieldTouched('secondaryZipcode', false);
                                                    formikHook.setFieldTouched('secondaryZipcode2', false);
                                                    formikHook.setFieldTouched('secondaryState', false);
                                                    formikHook.setFieldTouched('secondaryStateCode', false);
                                                    resetContactNumber({ id: 'comember_secondary_mobile' });
                                                    resetContactNumber({ id: 'comember_secondary_work' });
                                                    resetContactNumber({ id: 'comember_secondary_home' });
                                                }
                                            }}>
                                            <CustomText
                                                text={
                                                    formikHook?.values.showSecondaryAddress
                                                        ? t(`${comember}.removeSecondaryAddress`)
                                                        : t(`${comember}.addSecondaryAddress`)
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
                                            text={t(`${comember}.required_fields`)}
                                            color={colors.primary}
                                            style={{ marginVertical: 20 }}
                                        />
                                    </View>
                                </Accordion>

                                {/* Contact Information */}
                                <Accordion
                                    title={t(`${comember}.contact_details`)}
                                    icon="account-box-outline"
                                    isExpanded={expanded.contacts}
                                    isDividerVisible={true}
                                    onToggle={() => setExpanded(prev => ({ ...prev, contacts: !prev.contacts }))}>
                                    <View style={{ gap: 2 }}>

                                        <CustomText
                                            text={t(`${comember}.primary_numbers`)}
                                            color={colors.primary}
                                            fontSize={fontSize.lg}
                                            fontWeight={'bold'}
                                            style={{ marginTop: 10, marginBottom: 10 }}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryHomeCountry}
                                            label={t(`${comember}.home_contact_number`)}
                                            defaultValue={formikHook.values.homeContact}
                                            contactID={"comember_secondary_home"}
                                            onChange={(value) => {
                                                if (value?.isValid) formikHook.setFieldError('homeContact', '');
                                                else formikHook.setFieldError("homeContact", value?.errorMsg);
                                                formikHook.setFieldValue('homeContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryHomeCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryHomeDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('homeContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, countyDetails: value.country }, 'comember_secondary_home');
                                                } else {
                                                    resetContactNumber({ id: 'comember_secondary_home' })
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value?.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.homeContact && formikHook.errors.homeContact ? formikHook.errors.homeContact : null}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryPhoneCountry}
                                            label={t(`${comember}.mobile_contact_number`)}
                                            defaultValue={formikHook.values.mobileContact}
                                            contactID="comember_secondary_work"
                                            onChange={(value) => {
                                                console.log('@@@@@ InputCountyCodePicker ====>>>>>', value)
                                                if (value.isValid) formikHook.setErrors({ ...formikHook.errors, mobileContact: '' });
                                                else formikHook.setErrors({ ...formikHook.errors, mobileContact: value.errorMsg });
                                                formikHook.setFieldValue('mobileContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryPhoneCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryPhoneDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('mobileContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_work');
                                                } else {
                                                    resetContactNumber({ id: 'comember_secondary_work' });
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.mobileContact && formikHook.errors.mobileContact ? formikHook.errors.mobileContact : null}
                                        />

                                        <InputCountyCodePicker
                                            defaultCountry={formikHook.values.primaryWorkCountry}
                                            label={t(`${comember}.work_contact_number`)}
                                            defaultValue={formikHook.values.workContact}
                                            contactID="comember_primary_work"
                                            onChange={(value) => {
                                                if (value.isValid) formikHook.setErrors({ ...formikHook.errors, workContact: '' });
                                                else formikHook.setErrors({ ...formikHook.errors, workContact: value.errorMsg });
                                                formikHook.setFieldValue('workContact', value?.phoneNumber);
                                                formikHook.setFieldValue('primaryWorkCountry', value?.country?.cca2);
                                                formikHook.setFieldValue('primaryWorkDialcode', value?.countyCode);
                                                formikHook.setFieldTouched('workContact', true, false);
                                                if (value?.contactData) {
                                                    selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_primary_work');
                                                } else {
                                                    resetContactNumber({ id: 'comember_primary_work' });
                                                }
                                                formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                            }}
                                            disable={false}
                                            errorMsg={formikHook.touched.workContact && formikHook.errors.workContact ? formikHook.errors.workContact : null}
                                        />

                                        {/* Required Field Indicator ---- */}
                                        <CustomText
                                            text={t(`${comember}.any_one_number`)}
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
                                                    // normalize dialcode field names used elsewhere
                                                    formikHook.setFieldValue('secondaryHomeDialcode', '1');
                                                    formikHook.setFieldValue('secondaryWorkDialcode', '1');
                                                    formikHook.setFieldValue('secondaryMobileDialcode', '1');
                                                    resetContactNumber({ id: 'comember_secondary_home' });
                                                    resetContactNumber({ id: 'comember_secondary_work' });
                                                    resetContactNumber({ id: 'comember_secondary_mobile' });
                                                }
                                            }}>
                                            <CustomText
                                                text={
                                                    formikHook.values.showSecondaryNumbers
                                                        ? t(`${comember}.removeSecondaryNumber`)
                                                        : t(`${comember}.addSecondaryNumber`)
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
                                                        text={t(`${comember}.secondary_numbers`)}
                                                        color={colors.black}
                                                        fontSize={fontSize.lg}
                                                        fontWeight={'bold'}
                                                        style={{ marginTop: 10, marginBottom: 10 }}
                                                    />
                                                </View>

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryHomeCountry}
                                                    label={t(`${comember}.home_contact_number`)}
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
                                                            selectContact({ ...value?.contactData, countyDetails: value.country }, 'comember_secondary_home');
                                                        } else {
                                                            resetContactNumber({ id: 'comember_secondary_home' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryHomeContact && formikHook.errors.secondaryHomeContact ? formikHook.errors.secondaryHomeContact : null}
                                                />

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryMobileCountry}
                                                    label={t(`${comember}.mobile_contact_number`)}
                                                    defaultValue={formikHook.values.secondaryMobileContact}
                                                    contactID={"comember_secondary_mobile"}
                                                    onChange={(value) => {
                                                        if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, secondaryMobileContact: '' });
                                                        else formikHook.setErrors({ ...formikHook.errors, secondaryMobileContact: value?.errorMsg });
                                                        formikHook.setFieldValue('secondaryMobileContact', value?.phoneNumber);
                                                        formikHook.setFieldValue('secondaryMobileCountry', value?.country?.cca2);
                                                        formikHook.setFieldValue('secondaryMobileDialCode', value?.countyCode);
                                                        formikHook.setFieldTouched('secondaryMobileContact', true, false);
                                                        if (value?.contactData) {
                                                            selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_mobile');
                                                        } else {
                                                            resetContactNumber({ id: 'comember_secondary_mobile' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryMobileContact && formikHook.errors.secondaryMobileContact ? formikHook.errors.secondaryMobileContact : null}
                                                />

                                                <InputCountyCodePicker
                                                    defaultCountry={formikHook.values.secondaryWorkCountry}
                                                    label={t(`${comember}.work_contact_number`)}
                                                    defaultValue={formikHook.values.secondaryWorkContact}
                                                    contactID={"comember_secondary_work"}
                                                    onChange={(value) => {
                                                        if (value?.isValid) formikHook.setErrors({ ...formikHook.errors, secondaryWorkContact: '' });
                                                        else formikHook.setErrors({ ...formikHook.errors, secondaryWorkContact: value?.errorMsg });
                                                        formikHook.setFieldValue('secondaryWorkContact', value?.phoneNumber);
                                                        formikHook.setFieldValue('secondaryWorkCountry', value?.country?.cca2);
                                                        formikHook.setFieldValue('secondaryWorkDialCode', value?.countyCode);
                                                        formikHook.setFieldTouched('secondaryWorkContact', true, false);
                                                        if (value?.contactData) {
                                                            selectContact({ ...value?.contactData, ...{ selectedCountyDetails: value?.country } }, 'comember_secondary_work');
                                                        } else {
                                                            resetContactNumber({ id: 'comember_secondary_work' })
                                                        }
                                                        formikHook.setFieldValue('isHomeContactValid', value.isValid);
                                                    }}
                                                    disable={false}
                                                    errorMsg={formikHook.touched.secondaryWorkContact && formikHook.errors.secondaryWorkContact ? formikHook.errors.secondaryWorkContact : null}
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
                                    onPress: () => {
                                        if (isPreRegister) navigation.navigate('MemberPreRegistration');
                                        else navigation.goBack();
                                    },
                                    label: t(`${comember}.go_back`),
                                },
                                {
                                    id: 2,
                                    type: 'solid',
                                    onPress: formikHook.handleSubmit,
                                    label: t(`${comember}.save_continue`),
                                    disabled: !formikHook.isValid || !formikHook.values.isHomeContactValid,
                                },
                                {
                                    id: 3,
                                    type: 'outline',
                                    onPress: () => navigation.navigate('childMember', { actionStatus: 'skip' }),
                                    label: t(`${comember}.skip_for_now`),
                                }
                            ]}
                        />
                    </View>
                </View>
                <Modal
                    modalType={'info'}
                    visible={formikHook.values.isDeleteModalVisible}
                    title={'Delete Co-member'}
                    body={'Are you sure you want to delete this co-member?'}
                    onClose={() => formikHook.setFieldValue('isDeleteModalVisible', false)}
                    actions={[
                        { label: 'Cancel', onPress: () => formikHook.setFieldValue('isDeleteModalVisible', false), type: 'default' },
                        { label: 'Yes, Delete', onPress: () => { formikHook.setFieldValue('isDeleteModalVisible', false); _onDeleteComember() } },
                    ]}
                />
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

export default CoMemberPreRegistration;