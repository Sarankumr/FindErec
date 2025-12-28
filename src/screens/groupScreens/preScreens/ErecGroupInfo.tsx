import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, FlatList, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors, fontSize } from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomModal from '../../../components/CustomModal';
import CustomDropDown from '../../../components/CustomDropDown';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { ppData, tcData } from '../../../data/agreementData';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStates, fetchDistricts, fetchSchools, fetchCitiesOfDistrict, setSelectedState, setSelectedDistrictId, setSchoolType, fetchOrganizationCities, setDistrictType, clearDistrictType, clearSchools } from "../../../api/Groupendpoints/Stateslice";
import { useSaveErecGroupInfoMutation, useSaveDistrictInfoMutation, useSaveOrganizationInfoMutation, useFindDistrictAndCityIsValidQuery } from '../../../api/Groupendpoints/Erecinfoapi';
import { RootState } from '../../../store/store';
import LoaderComponent from '../../../components/LoaderComponent';
import { useToast } from '../../../contexts/ToastContext';
import { useNavigation } from '@react-navigation/native';
import { districtValidationSchema, organizationValidationSchema, schoolValidationSchema } from '../../../validation-schema/erac-group-info/erac-group-info';
import StorageService from '../../../utils/storageService';
import { setToken, setUserRole } from '../../../store/authSlice';
import { skipToken } from '@reduxjs/toolkit/query';

interface ErecGroupFormValues {
    groupType: string;
    selectedStateID: string;
    state?: string;
    districtsState?: string;
    orgState?: string;
    city?: string;
    districtCity?: string;
    orgCity?: string;
    schoolType?: string;
    schoolName?: string;
    organizationName?: string;
    agreeTerms: boolean;
    agreePrivacy: boolean;
    selectedGroupType: string;
}

export type ErecGroupInfoParams = {
    schoolName: string;
    schoolState: string;
    schoolId?: string;
    schoolType: string;
    schoolCity: string;
    newSchoolStatus: number;
    new_school_name: string;
    apiResponse: any;
};

const options = [
    {
        id: '1',
        label: "School",
        description: "Every second matters. Childcare Centers, Public or Private Schools and Colleges/Universities, make it easy for your student body members to keep you updated with their emergency contact information. Join Now and connect to eREC."
    },
    {
        id: '2',
        label: "District",
        description: "Make it easy for your entire student body to provide you with updated telephone numbers of those that matter most when emergencies arise. Join Now and connect all schools within your district to eREC."
    },
    {
        id: '3',
        label: "Organization",
        description: "When emergencies occur, who needs to be found? Don't get caught with outdated information. Join eREC Now to help your members keep this information updated and readily available when you are in need."
    },
];


const schoolTypes = [
    { label: 'CHARTER', value: 'charter' },
    { label: 'CHILD CARE', value: 'childcare' },
    { label: 'COLLEGE/UNIVERSITY', value: 'college' },
    { label: 'PUBLIC', value: 'public' },
    { label: 'PRIVATE', value: 'private' },
];



const ErecGroupInfo: React.FC = () => {

    const navigation = useNavigation();
    const formRef = useRef<FormikProps<ErecGroupFormValues>>(null);
    const dispatch = useDispatch();
    const { showToast } = useToast();

    const {
        states,
        schools,
        districts,
        districtCities,
        loadingDistrictCities,
        selectedState,
        loadingStates,
        loadingSchools,
        loadingDistricts,
        selectedSchoolType,
        selectedDistrictId,
        organizationCities,
        loadingOrganizationCities,
    } = useSelector((state: RootState) => state.states);

    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [modalType, setModalType] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState(null);
    const [text, setText] = useState('+ Add New School');
    const [showAddNewSchoolField, setShowAddNewSchoolField] = useState(false);
    const [districtApiPayloadId, setDistrictApiPayloadId] = useState<number>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const [saveErecGroupInfo, { isLoading }] = useSaveErecGroupInfoMutation();
    const [saveDistrictInfo] = useSaveDistrictInfoMutation();
    const [saveOrganizationInfo, { isLoading: isLoadingOrganization }] = useSaveOrganizationInfoMutation();
    const { data: findDistrictAndCityIsValid, isLoading: IsValidLoading, isSuccess, isError, refetch: refetchFindDistrictAndCityIsValid } =
        useFindDistrictAndCityIsValidQuery(
            districtApiPayloadId && selectedOption === '2'
                ? { districtId: districtApiPayloadId }
                : skipToken,
            {
                skip: !districtApiPayloadId || selectedOption !== '2',
                refetchOnFocus: true,
                refetchOnMountOrArgChange: true,
            }
        );

    // console.log('findDistrictAndCityIsValid', findDistrictAndCityIsValid, districtApiPayloadId, isError, isSuccess, apiError);

    useEffect(() => {
        if (findDistrictAndCityIsValid && findDistrictAndCityIsValid.status !== 'success') {
            // console.log('findDistrictAndCityIsValid', "useEffect", districtApiPayloadId, selectedOption);
            setApiError(findDistrictAndCityIsValid.message);
        } else {
            setApiError('');
        }
    }, [findDistrictAndCityIsValid, districtApiPayloadId, selectedOption, isSuccess, isError]);


    useEffect(() => {
        if (districtApiPayloadId && selectedOption === '2') {
            refetchFindDistrictAndCityIsValid();
        }
    }, [districtApiPayloadId, selectedOption, refetchFindDistrictAndCityIsValid, isSuccess, isError]);

    useEffect(() => {
        dispatch(fetchStates());
    }, [dispatch]);



    const closeModal = () => {
        setIsModalVisible(false);
        setModalType('');
    };

    useEffect(() => {
        if (selectedState) {
            if (selectedOption === '1' && selectedSchoolType) {
                dispatch(fetchDistricts({
                    stateCode: selectedState,
                    schoolType: selectedSchoolType
                }));
            } else if (selectedOption === '2') {
                dispatch(fetchDistricts({
                    stateCode: selectedState
                }));

            } else if (selectedOption === '3') {
                dispatch(fetchOrganizationCities({ stateCode: selectedState }));
            }
        }
    }, [selectedState, selectedSchoolType, selectedOption, dispatch]);

    const handleSchoolTypeChange = (type: any, setFieldValue: any, setFieldTouched: any) => {
        dispatch(setSchoolType(type.value));
        setFieldValue('schoolType', type.label);
        setFieldValue('city', '');
        setFieldValue('schoolName', '');
        setSelectedSchool(null);
        setShowAddNewSchoolField(false);
        setText('+ Add New School');
        dispatch(clearSchools());
    };


    const getValidationSchema = () => {
        switch (selectedOption) {
            case '1':
                return schoolValidationSchema;
            case '2':
                return districtValidationSchema;
            case '3':
                return organizationValidationSchema;
            default:
                return Yup.object().shape({
                    groupType: Yup.string().required('Group type is required'),
                });
        }
    };

    const handleSchoolSubmit = async (values: ErecGroupFormValues) => {
        try {
            const cityValue = selectedSchoolType === 'public'
                ? selectedDistrictId
                : values.city ?? '';

            const payload = {
                option: 'school',
                schoolType: selectedSchoolType ?? '',
                schoolState: selectedState,
                schoolCity: cityValue,
                schoolName: showAddNewSchoolField ? '' : selectedSchool?.id ?? '',
                newSchoolStatus: showAddNewSchoolField ? 1 : 0,
                new_school_name: showAddNewSchoolField ? values.schoolName : '',
                terms: values.agreeTerms ? 1 : 0,
                privacy: values.agreePrivacy ? 1 : 0,
            };

            // console.log('School Payload:', payload);
            const response = await saveErecGroupInfo(payload).unwrap();

            return {
                apiResponse: response,
                schoolName: showAddNewSchoolField ? values.schoolName : selectedSchool?.name,
                schoolState: selectedState,
                schoolId: selectedSchool?.id ?? '',
                schoolType: selectedSchoolType ?? '',
                schoolCity: cityValue,
                newSchoolStatus: showAddNewSchoolField ? 1 : 0,
                new_school_name: showAddNewSchoolField ? values.schoolName : '',
            };
        } catch (error: any) {
            console.error('School Submit Error:', error);
            throw error;
        }
    };

    const handleDistrictSubmit = async (values: ErecGroupFormValues) => {
        try {
            if (!selectedState || !values.districtCity || !selectedDistrictId) {
                throw new Error('State, District and District ID are required');
            }

            const payload = {
                option: 'district',
                districtState: selectedState,
                districtCity: selectedDistrictId,
                terms: values.agreeTerms ? 1 : 0,
                privacy: values.agreePrivacy ? 1 : 0,
            };

            // console.log('District Payload:', payload);
            const response = await saveDistrictInfo(payload).unwrap();

            return {
                apiResponse: response,
                schoolName: values.districtCity,
                schoolState: selectedState,
                schoolId: selectedDistrictId,
                schoolType: '',
                schoolCity: values.districtCity,
                newSchoolStatus: 0,
                new_school_name: '',
            };
        } catch (error: any) {
            console.error('District Submit Error:', error);
            throw error;
        }
    };

    const handleOrganizationSubmit = async (values: ErecGroupFormValues) => {
        try {
            setApiError(null);
            let result;
            const payload = {
                option: 'group',
                org_name: values.organizationName?.trim(),
                cityName: values.orgCity,
                stateName: values.selectedStateID,
                terms: values.agreeTerms ? 1 : 0,
                privacy: values.agreePrivacy ? 1 : 0,
            };
            // console.log('Organization Payload:', payload);
            const response = await saveOrganizationInfo(payload).unwrap();
            // console.log('Organization Response:', response);
            return {
                apiResponse: response,
                schoolState: values.selectedStateID,
                schoolCity: values.orgCity,
                schoolName: values.organizationName?.trim(),
                schoolId: selectedDistrictId,
                schoolType: 'group',
                newSchoolStatus: 1,
                new_school_name: values.organizationName?.trim(),
            };
        } catch (error: any) {
            console.error('Organization Submit Error:', error);
            throw error;
        }
    };

    const handleContinue = async (values: ErecGroupFormValues) => {
        try {
            setApiError(null);
            let result;

            switch (selectedOption) {
                case '1':
                    result = await handleSchoolSubmit(values);
                    break;
                case '2':
                    result = await handleDistrictSubmit(values);
                    break;
                case '3':
                    result = await handleOrganizationSubmit(values);
                    break;
                default:
                    throw new Error('Invalid group type selected');
            }
            if (result.apiResponse.status === 'success') {
                await AsyncStorage.setItem('schoolType', values.schoolType || '');
                navigation.navigate('MyUserInfo', {
                    ...result,
                    option: selectedOption === '1' ? 'school' : selectedOption === '2' ? 'district' : 'group'
                });
                showToast({ message: result.apiResponse.message, type: 'success' });
            } else {
                showToast({ message: result.apiResponse.message, type: 'error' });
            }
        } catch (error: any) {
            console.error('API Error:', error);
            const errorMsg = error?.data?.error ?? error.message ?? 'Something went wrong!';
            showToast({ message: errorMsg, type: 'error' });
            setApiError(
                error?.data?.message?.includes('already been created')
                    ? `This ${selectedOption === '2' ? 'district' : 'school'} already has an account. Please select another one.`
                    : 'Failed to save information. Please try again.'
            );
        }
    };

    useEffect(() => {
        if (selectedState && selectedSchoolType && selectedDistrictId) {
            dispatch(fetchSchools({
                stateCode: selectedState,
                schoolCity: selectedDistrictId,
                schoolType: selectedSchoolType,
            }));
        } else {
            dispatch(clearSchools());
        }
    }, [selectedDistrictId, selectedState, selectedSchoolType, dispatch]);

    const SchoolInitialValues: ErecGroupFormValues = {
        groupType: '1',
        selectedStateID: '',
        state: '',
        city: '',
        schoolType: '',
        schoolName: '',
        agreeTerms: false,
        agreePrivacy: false,
        selectedGroupType: 'School',
    };

    const DistrictInitialValues: ErecGroupFormValues = {
        groupType: '2',
        selectedStateID: '',
        districtsState: '',
        districtCity: '',
        agreeTerms: false,
        agreePrivacy: false,
        selectedGroupType: 'District',
    };

    const OrganisationInitialValues: ErecGroupFormValues = {
        groupType: '3',
        selectedStateID: '',
        orgState: '',
        orgCity: '',
        organizationName: '',
        agreeTerms: false,
        agreePrivacy: false,
        selectedGroupType: 'Organization',
    };

    const getInitialValues = () => {
        switch (selectedOption) {
            case '1':
                return SchoolInitialValues;
            case '2':
                return DistrictInitialValues;
            case '3':
                return OrganisationInitialValues;
            default:
                return {
                    groupType: '',
                    selectedStateID: '',
                    agreeTerms: false,
                    agreePrivacy: false,
                    selectedGroupType: '',
                };
        }
    };
    const toTitleCase = (str: string) =>
        str
            .toLowerCase()
            .replace(/\b\w/g, char => char.toUpperCase());


    return (
        <GradientBackground>
            <View style={{ flex: 1 }}>
                <Formik
                    innerRef={formRef}
                    initialValues={getInitialValues()}
                    validationSchema={getValidationSchema()}
                    onSubmit={handleContinue}
                    validateOnMount={false}
                    validateOnChange={true}
                    enableReinitialize
                    validateOnBlur
                >
                    {({
                        values,
                        setFieldValue,
                        handleSubmit,
                        handleBlur,
                        setFieldTouched,
                        setFieldError,
                        errors,
                        touched,
                        isValid,
                        dirty,
                        validateForm,
                        resetForm,
                        setTouched
                    }) => {

                        return (
                            <KeyboardAvoidingView
                                style={{ flex: 1 }}
                                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                            >
                                <HeaderMenuLogo />
                                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
                                        <TouchableOpacity onPress={() => navigation.goBack()}>
                                            <Icon name="arrow-back" size={30} color={colors.primary} />
                                        </TouchableOpacity>
                                        <CustomText
                                            style={{ marginLeft: 12 }}
                                            text="eREC Group Info"
                                            fontSize={18}
                                            fontWeight="bold"
                                            color={colors.black}
                                        />
                                    </View>

                                    <ScrollView
                                        contentContainerStyle={{ flexGrow: 1 }}
                                        showsVerticalScrollIndicator={false}
                                    >
                                        <View style={styles.cardContainer}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginTop: 5 }}>
                                                <Icon name="groups" size={30} color={colors.primary} />
                                                <CustomText text="Select the Group Type" fontSize={18} fontWeight="bold" style={{ marginHorizontal: 12 }} showAsterisk />
                                            </View>
                                            <View style={styles.horizontalLine} />
                                            {options.map((option) => (
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    key={option.id}
                                                    style={[
                                                        styles.optionCard,
                                                        selectedOption === option.id && styles.selectedOption,
                                                    ]}
                                                    onPress={() => {
                                                        StorageService.removeUserId();
                                                        if (selectedOption !== option.id) {
                                                            if (option.id === '2') {
                                                                dispatch(setDistrictType('district'));
                                                                dispatch(setSchoolType('district'));
                                                            }
                                                            resetForm({ values: getInitialValues() });
                                                            setSelectedOption(option.id);
                                                            setFieldValue('groupType', option.id);
                                                            setFieldValue('selectedGroupType', option.label);
                                                            setSelectedSchool(null);
                                                            setShowAddNewSchoolField(false);
                                                            setText('+ Add New School');
                                                            setApiError(null);
                                                            dispatch(setToken(null));
                                                            AsyncStorage.removeItem('token');
                                                            dispatch(setUserRole(null));
                                                            setFieldTouched('groupType', true);
                                                            validateForm(getInitialValues())
                                                                .then(() => {
                                                                    // Force revalidation
                                                                    formRef.current?.validateForm();
                                                                });
                                                        }
                                                    }}
                                                >
                                                    <View style={[
                                                        styles.radioOuter,
                                                        selectedOption === option.id && styles.radioOuterSelected,
                                                    ]}>
                                                        {selectedOption === option.id && <View style={styles.radioInner} />}
                                                    </View>
                                                    <View style={styles.textContainer}>
                                                        <CustomText
                                                            text={option.label}
                                                            fontSize={16}
                                                            fontWeight="bold"
                                                            style={{ marginBottom: 10 }}
                                                        />
                                                        <CustomText
                                                            text={option.description}
                                                            style={styles.optiontext}
                                                        />
                                                    </View>
                                                </TouchableOpacity>
                                            ))}
                                            {touched.groupType && errors.groupType && <Text style={styles.errorText}>{errors.groupType}</Text>}

                                            {selectedOption === '1' && (
                                                <View style={styles.extraInputsContainer}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                        <Icon name="school" size={30} color={colors.primary} />
                                                        <CustomText text="School Information" fontSize={18} fontWeight="bold" style={{ marginHorizontal: 12 }} />
                                                    </View>
                                                    <View style={{ marginTop: 5 }}>
                                                        <View style={{ marginTop: 15 }}>
                                                            <CustomDropDown
                                                                label="State"
                                                                showAsterisk
                                                                loading={loadingStates}
                                                                data={states.map(item => ({ label: item.state_name.toUpperCase(), value: item.state_code }))}
                                                                value={values.state?.toUpperCase()}
                                                                selectedItem={(item) => {
                                                                    // console.log('Selected State:', item);
                                                                    setFieldValue('state', item.label);
                                                                    setFieldValue('selectedStateID', item.value);
                                                                    setFieldValue('city', '');
                                                                    setFieldValue('schoolType', '');
                                                                    setFieldValue('schoolName', '');
                                                                    setSelectedSchool(null);
                                                                    setShowAddNewSchoolField(false);
                                                                    setText('+ Add New School');
                                                                    dispatch(setSelectedState({
                                                                        code: item.value,
                                                                        name: item.label,
                                                                    }));
                                                                    dispatch(setSelectedDistrictId(null));
                                                                    dispatch(setSchoolType(''));
                                                                    dispatch(clearSchools());
                                                                }}
                                                                errorMsg={touched.state && errors.state ? errors.state : undefined}
                                                                placeholder="Select State"
                                                                containerStyle={{ marginBottom: 15 }}
                                                            />
                                                        </View>

                                                        <CustomDropDown
                                                            data={schoolTypes}
                                                            value={values.schoolType}
                                                            selectedItem={(item) => {
                                                                handleSchoolTypeChange(item, setFieldValue, setFieldTouched);
                                                            }}
                                                            placeholder="Select school type"
                                                            label="School Type"
                                                            showAsterisk
                                                            errorMsg={touched.schoolType && errors.schoolType ? errors.schoolType : undefined}
                                                            containerStyle={{ marginBottom: 15 }}
                                                        />
                                                        <CustomDropDown
                                                            data={districts.map(d => ({
                                                                label: d.name.toUpperCase(),
                                                                value: d.id,
                                                            }))}
                                                            showAsterisk
                                                            loading={loadingDistricts}
                                                            label="District / City"
                                                            value={values.city}
                                                            selectedItem={(value) => {

                                                                let selectedDistrict;
                                                                if (value.value) {
                                                                    selectedDistrict = districts.find(d => d.id === value.value);
                                                                }
                                                                if (!selectedDistrict && value.label) {
                                                                    selectedDistrict = districts.find(d => d.name.toUpperCase() === value.label.toUpperCase());
                                                                }

                                                                if (!selectedDistrict) return;

                                                                // console.log('selectedDistrict', value, { districts }, { selectedDistrict });
                                                                const label = selectedDistrict.name.toUpperCase();
                                                                const findValue = values.schoolType === 'PRIVATE' ? label : selectedDistrict.id ?? label;
                                                                dispatch(setSelectedDistrictId(findValue));
                                                                setFieldValue('city', label);
                                                                setFieldValue('schoolName', '');
                                                                setSelectedSchool(null);
                                                                setShowAddNewSchoolField(false);
                                                                setText('+ Add New School');
                                                                dispatch(clearSchools());
                                                                setTimeout(() => setFieldTouched('schoolName', false), 0);
                                                                setTimeout(() => setFieldTouched('city', true), 0);

                                                            }}
                                                            placeholder={selectedSchoolType === 'public' ? "Select District" : "Select City"}
                                                            errorMsg={touched.city && errors.city ? errors.city : undefined}
                                                            containerStyle={{ marginBottom: 15 }}
                                                        />

                                                        {showAddNewSchoolField ? (
                                                            <FloatingLabelInput
                                                                label="Enter School Name"
                                                                value={values.schoolName?.toUpperCase()}
                                                                onChangeText={(text) => {
                                                                    setFieldValue('schoolName', text.toUpperCase());
                                                                    setApiError(null);
                                                                    setTimeout(() => setFieldTouched('schoolName', true), 0);
                                                                }}
                                                                error={touched.schoolName && errors.schoolName ? errors.schoolName : undefined}
                                                            />
                                                        ) : (
                                                            <CustomDropDown
                                                                showAsterisk
                                                                loading={loadingSchools}
                                                                label="School Name"
                                                                data={schools.map((school) => ({
                                                                    label: school.school_name.toUpperCase(),
                                                                    value: school.school_id,
                                                                    name: school.school_name,
                                                                }))}
                                                                value={selectedSchool?.name?.toUpperCase()}
                                                                selectedItem={(item) => {
                                                                    if (item.value === null) return;
                                                                    setFieldValue('schoolName', item.name);
                                                                    setSelectedSchool({
                                                                        id: item.value,
                                                                        name: item.name,
                                                                    });
                                                                    setApiError(null);
                                                                    setTimeout(() => setFieldTouched('schoolName', true), 0);
                                                                }}
                                                                placeholder={
                                                                    loadingSchools ? "Loading..." :
                                                                        (selectedState && selectedSchoolType && selectedDistrictId && schools.length === 0)
                                                                            ? "No schools available"
                                                                            : "Select school"
                                                                }
                                                                errorMsg={touched.schoolName && errors.schoolName ? errors.schoolName : undefined}
                                                            //  disabled={loadingSchools}
                                                            />

                                                        )}
                                                    </View>
                                                </View>
                                            )}

                                            {selectedOption === '2' && (
                                                <View style={styles.extraInputsContainer}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                        <Icon name="business-center" size={30} color={colors.primary} />
                                                        <CustomText
                                                            text="District Information"
                                                            fontSize={18}
                                                            fontWeight="bold"
                                                            style={{ marginHorizontal: 12 }}
                                                        />
                                                    </View>

                                                    <View style={{ gap: 20, marginTop: 5 }}>
                                                        <View style={{ marginTop: 15 }}>
                                                            <CustomDropDown
                                                                label="State"
                                                                showAsterisk
                                                                data={states.map(item => ({
                                                                    label: item.state_name,
                                                                    value: item.state_code
                                                                }))}
                                                                value={values.districtsState}
                                                                selectedItem={(item) => {
                                                                    setFieldValue('districtsState', item.label);
                                                                    setFieldValue('selectedStateID', item.value);
                                                                    setFieldValue('districtCity', '');


                                                                    dispatch(setSelectedState({
                                                                        code: item.value,
                                                                        name: item.label,
                                                                    }));
                                                                    dispatch(setSelectedDistrictId(null));
                                                                    dispatch(setSchoolType(''));

                                                                    dispatch(fetchCitiesOfDistrict(item.value))
                                                                        .then(() => {
                                                                            dispatch(clearDistricts());
                                                                        });

                                                                    setTimeout(() => setFieldTouched('districtsState', true), 0);
                                                                }}
                                                                errorMsg={touched.districtsState && errors.districtsState ? errors.districtsState : undefined}
                                                                placeholder="Select State"
                                                            />
                                                        </View>
                                                        <CustomDropDown
                                                            data={districtCities.map(d => ({
                                                                label: d.name,
                                                                value: d.id,
                                                            }))}
                                                            showAsterisk
                                                            loading={loadingDistrictCities || IsValidLoading}
                                                            label="District / City Name"
                                                            value={values.districtCity}
                                                            selectedItem={(value) => {
                                                                const selectedDistrict = districtCities.find(d =>
                                                                    d.id === value.value ||
                                                                    d.name?.toUpperCase() === value.label?.toUpperCase()
                                                                );
                                                                setDistrictApiPayloadId(value.value);
                                                                if (!selectedDistrict) return;

                                                                const label = selectedDistrict.name?.toUpperCase();
                                                                setFieldValue('districtCity', label);
                                                                dispatch(setSelectedDistrictId(selectedDistrict.id));
                                                                setTimeout(() => setFieldTouched('districtCity', true), 0);
                                                            }}
                                                            errorMsg={touched.districtCity && errors.districtCity ? errors.districtCity : undefined}
                                                        />
                                                    </View>
                                                    {apiError && <Text style={styles.errorText}>{findDistrictAndCityIsValid?.message}</Text>}
                                                </View>
                                            )}
                                            {selectedOption === '3' && (
                                                <View style={styles.extraInputsContainer}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                        <Icon name="business-center" size={30} color={colors.primary} />
                                                        <CustomText text="Organization Information" fontSize={18} fontWeight="bold" style={{ marginHorizontal: 12 }} />
                                                    </View>
                                                    <View style={{ gap: 20, marginTop: 5 }}>
                                                        <View style={{ marginTop: 15 }}>
                                                            <CustomDropDown
                                                                label="State"
                                                                showAsterisk
                                                                data={states.map(item => ({ label: item.state_name, value: item.state_code }))}
                                                                value={values.orgState}
                                                                loading={loadingStates}
                                                                selectedItem={(item) => {
                                                                    setFieldValue('orgState', item.label);
                                                                    setFieldValue('selectedStateID', item.value);
                                                                    setFieldValue('orgCity', '');
                                                                    setFieldValue('organizationName', '');
                                                                    dispatch(setSelectedState({
                                                                        code: item.value,
                                                                        name: item.label,
                                                                    }));
                                                                    setTimeout(() => setFieldTouched('orgState', true), 0);
                                                                }}
                                                                errorMsg={touched.orgState && errors.orgState ? errors.orgState : undefined}
                                                                placeholder="Select State"
                                                            />
                                                        </View>

                                                        <CustomDropDown
                                                            data={organizationCities.map(d => ({
                                                                label: d.name,
                                                                value: d.id,
                                                            }))}
                                                            showAsterisk
                                                            label="City Name"
                                                            value={values.orgCity}
                                                            selectedItem={(value) => {
                                                                setFieldValue('orgCity', value.label);
                                                                setFieldValue('organizationName', '');
                                                                setTimeout(() => setFieldTouched('orgCity', true), 0);
                                                            }}
                                                            placeholder="Select City"
                                                            loading={loadingOrganizationCities}
                                                            errorMsg={touched.orgCity && errors.orgCity ? errors.orgCity : undefined}
                                                        />

                                                        <FloatingLabelInput
                                                            showAsterisk
                                                            label="Organization Name"
                                                            value={values.organizationName}
                                                            onChangeText={(text) => {
                                                                setFieldValue('organizationName', text);
                                                                setApiError(null);
                                                                setTimeout(() => setFieldTouched('organizationName', true), 0);
                                                            }}
                                                            onBlur={handleBlur('organizationName')}
                                                            error={touched.organizationName && errors.organizationName ? errors.organizationName : undefined}
                                                            autoCapitalize="none"
                                                        />
                                                    </View>
                                                </View>
                                            )}

                                            {selectedOption === '1' && (
                                                <Text
                                                    style={{
                                                        color: colors.primary,
                                                        textDecorationLine: 'underline',
                                                        marginTop: 25,
                                                        fontSize: 16,
                                                        fontWeight: 'bold',
                                                    }}
                                                    onPress={() => {
                                                        setShowAddNewSchoolField(!showAddNewSchoolField);
                                                        setFieldValue('schoolName', '');
                                                        setText(showAddNewSchoolField ? '+ Add New School' : 'Back');
                                                        setTimeout(() => setFieldTouched('schoolName', false), 0);
                                                        setFieldTouched('schoolName', false);
                                                        setFieldError('schoolName', '');
                                                        setSelectedSchool(null);
                                                    }}
                                                >
                                                    {text}
                                                </Text>
                                            )}

                                            <Pressable
                                                style={styles.termsContainer}
                                                onPress={() => {
                                                    const newValue = !values.agreeTerms;
                                                    setFieldValue('agreeTerms', newValue);
                                                    formRef.current?.validateForm();
                                                    setTimeout(() => setFieldTouched('agreeTerms', true), 0);
                                                }}
                                            >
                                                <View style={[
                                                    styles.checkbox,
                                                    values.agreeTerms && styles.checkboxChecked,
                                                ]}>
                                                    {values.agreeTerms && <Icon name="check" size={16} color="white" />}
                                                </View>
                                                <Text style={styles.termsText}>
                                                    I Agree to eREC's{'\u00A0'}
                                                    <Text
                                                        style={{ color: colors.primary, textDecorationLine: 'underline' }}
                                                        onPress={() => {
                                                            setModalType('tc');
                                                            setIsModalVisible(true);
                                                        }}
                                                    >Terms and Conditions</Text>
                                                </Text>
                                            </Pressable>
                                            {touched.agreeTerms && errors.agreeTerms && <Text style={styles.errorText}>{errors.agreeTerms}</Text>}

                                            <Pressable
                                                style={styles.termsContainer}
                                                onPress={() => {
                                                    const newValue = !values.agreePrivacy;
                                                    setFieldValue('agreePrivacy', newValue);
                                                    formRef.current?.validateForm();
                                                    setTimeout(() => setFieldTouched('agreePrivacy', true), 0);
                                                }}
                                            >
                                                <View style={[
                                                    styles.checkbox,
                                                    values.agreePrivacy && styles.checkboxChecked,
                                                ]}>
                                                    {values.agreePrivacy && <Icon name="check" size={16} color="white" />}
                                                </View>
                                                <Text style={styles.termsText}>
                                                    I Agree to eREC's{'\u00A0'}
                                                    <Text
                                                        style={{ color: colors.primary, textDecorationLine: 'underline' }}
                                                        onPress={() => {
                                                            setModalType('pp');
                                                            setIsModalVisible(true);
                                                        }}
                                                    > Privacy Policy</Text>
                                                </Text>
                                            </Pressable>
                                            {touched.agreePrivacy && errors.agreePrivacy && <Text style={styles.errorText}>{errors.agreePrivacy}</Text>}
                                            <Text style={styles.indicatorText}>*Indicates a required Field</Text>
                                        </View>
                                    </ScrollView>

                                    <CustomModal height="80%" visible={isModalVisible} onClose={closeModal}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                            <CustomText
                                                text={
                                                    modalType === 'pp' ? 'Privacy Policy' : 'Terms and Conditions'
                                                }
                                                color={colors.primary}
                                            />
                                            <TouchableOpacity onPress={() => closeModal()}>
                                                <MaterialComIcons name="close-circle" size={22} color={colors.black} />
                                            </TouchableOpacity>
                                        </View>
                                        <View
                                            style={{
                                                flex: 1,
                                                borderRadius: 10,
                                                borderColor: colors.black_light,
                                                borderWidth: 1,
                                                padding: 10,
                                                marginTop: 10,
                                            }}>
                                            <FlatList
                                                data={modalType === 'pp' ? ppData : tcData}
                                                keyExtractor={(item, index) => index.toString()}
                                                keyboardShouldPersistTaps="handled"
                                                renderItem={({ item }) => {
                                                    const key = Object.keys(item)[0];
                                                    const text = item[key];
                                                    let marginLeft = 10;
                                                    if (key === 'point1') marginLeft = 20;
                                                    if (key === 'point2') marginLeft = 30;

                                                    if (key.startsWith('point')) {
                                                        return (
                                                            <View style={{ flexDirection: 'row', marginLeft }}>
                                                                <Text
                                                                    style={{
                                                                        fontSize: 19,
                                                                        fontWeight: 'bold',
                                                                        color: colors.black,
                                                                        marginRight: 5,
                                                                        marginTop: 6,
                                                                    }}>
                                                                    •
                                                                </Text>
                                                                <CustomText
                                                                    text={text}
                                                                    color={colors.black}
                                                                    fontSize={fontSize.base}
                                                                    style={{ marginTop: 10, marginRight: 20 }}
                                                                />
                                                            </View>
                                                        );
                                                    }

                                                    if (key === 'heading') {
                                                        return (
                                                            <CustomText
                                                                text={text}
                                                                color={colors.black}
                                                                fontSize={fontSize.lg}
                                                                style={{ marginTop: 10 }}
                                                                fontWeight="bold"
                                                            />
                                                        );
                                                    }

                                                    return null;
                                                }}
                                            />
                                        </View>
                                    </CustomModal>
                                    <View style={{ paddingTop: 20 }}>
                                        <MainCustomButton
                                            title="Continue"
                                            backgroundColor="#7A152B"
                                            style={[
                                                styles.CustomButton2Style,
                                                {
                                                    borderColor: isValid && dirty && !apiError ? colors.primary : colors.black_light2a
                                                }
                                            ]}
                                            disabled={!isValid || !dirty || !!apiError}
                                            onPress={() => handleSubmit()}
                                        />
                                    </View>
                                </View>
                            </KeyboardAvoidingView>
                        );
                    }}
                </Formik>
            </View>
            <LoaderComponent visible={isLoading || isLoadingOrganization} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        marginVertical: 14,
        marginBottom: 25,
    },
    horizontalLine: {
        height: 1,
        marginVertical: 5,
        backgroundColor: '#ddd',
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 15,
        borderWidth: 1,
        borderColor: colors.black_light3,
        borderRadius: 8,
        marginTop: 14,
        backgroundColor: 'white',
    },
    textContainer: {
        flex: 1,
        marginTop: 3,
    },
    optiontext: {
        fontSize: 14,
        color: colors.black_light,
        textAlign: 'left',
    },
    selectedOption: {
        borderWidth: 2,
        borderColor: colors.primary,
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: colors.grey,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        marginTop: 5,
    },
    radioOuterSelected: {
        borderColor: colors.primary,
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.primary,
    },
    extraInputsContainer: {
        marginTop: 25,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: colors.black_light2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 25,
    },
    termsText: {
        marginHorizontal: 10,
        fontSize: 14,
        color: colors.black,
        fontWeight: '500',
    },
    errorText: {
        marginTop: 10,
        color: colors.error,
        fontSize: 14,
        marginHorizontal: 5,
    },
    indicatorText: {
        marginTop: 25,
        marginBottom: 10,
        color: colors.primary,
        fontSize: 14,
        fontWeight: '500',
    },
    CustomButton2Style: {
        borderRadius: 8,
        borderWidth: 0.8,
        height: 55,
        // borderColor: colors.primary,
        bottom: 10,
        marginHorizontal: 10,
        marginBottom: Platform.OS === 'ios' ? 30 : 15,
    },
});

export default ErecGroupInfo;