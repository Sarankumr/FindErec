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
import { colors, fontSize } from '../../../themes/theme';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import CustomText from '../../../components/CustomText';
import CustomDropDown from '../../../components/CustomDropDown';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import {
    useChildMemberEnrollmentMutation,
    useDeleteChildMemberMutation,
    useGetChildMembersQuery,
} from '../../../api/endpoints/childMemberEnrollmentApi';
import {
    useGetDistrictsMutation,
    useGetStatesQuery,
} from '../../../api/endpoints/locationApi';
import { useGetSchoolNameMutation, useGetAddressMutation } from '../../../api/endpoints/schoolNameApi';
import { DrawerActions, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { useToast } from '../../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { Modal } from '../../homeScreens/component/CustomAlert';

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



const EditChildMemberDetailsScreen = () => {
    const { t } = useTranslation();
    const editchild = `screens.editchild`;
    const route = useRoute();
    const { showToast } = useToast();
    const { userDetails = {}, userId = null, actionStatus = 'edit' } = route?.params || {};

    const { isLoggedIn } = useSelector((state: RootState) => state.auth);
    const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
    const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';

    const formRef = useRef<FormikProps<ValueProps>>(null);
    const [actionType, setActionType] = useState<ActionTypePros>('add');
    const [onEditButton, setEditButton] = useState(false);
    const [editChildId, setEditChildId] = useState<number | null>(null);
    const [date, setDate] = useState<Date | null>(null);
    const [openDate, setOpenDate] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isAlertVisible, setAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [stateValue, setStateValue] = useState<string>('');
    const [districtsValue, setDistrictsValue] = useState<string | null>(null);
    const [schoolTypeValue, setSchoolTypeValue] = useState<string | null>(null);
    const [schoolNameValue, setSchoolNameValue] = useState<string | null>(null);
    const [addressLine1Value, setAddressLine1Value] = useState<string | null>(null);
    const [addressLine2Value, setAddressLine2Value] = useState<string | null>(null);
    const [districts, setDistricts] = useState<{ label: string; value: string }[]>([]);
    const [schoolName, setSchoolName] = useState<{ label: string; value: string }[]>([]);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

    const { data: statesResponse, isLoading: statesLoading } = useGetStatesQuery();
    const [fetchDistricts, { data: districtsResponse, isLoading: districtsLoading, error: districtsError }] = useGetDistrictsMutation();
    const [fetchSchoolName, { data: schoolNameResponse, isLoading: schoolNameLoading, error: schoolNameError }] = useGetSchoolNameMutation();
    const [fetchAddress, { isLoading: addressLoading }] = useGetAddressMutation();
    const [childMemberEnrollment] = useChildMemberEnrollmentMutation();
    const [deleteChildMember, { isLoading: isDeleteLoading }] = useDeleteChildMemberMutation();
    
    const states = useMemo(() => Array.isArray(statesResponse)
        ? statesResponse.map(state => ({
            label: state.state_name,
            value: state.state_code,
        }))
        : [],
        [statesResponse]
    );
    const { data: childMembers, refetch } = useGetChildMembersQuery(userId);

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

    useEffect(() => {
        if (userDetails) {
            setActionType('edit');
            setEditButton(actionStatus === 'update' ? isLoggedIn ? false : true : false);
            setEditChildId(userDetails?.child_id);
            setStateValue(userDetails?.state_code);
            setSchoolTypeValue(userDetails?.school_type?.toLowerCase());
            setDistrictsValue(userDetails?.district_id || userDetails?.city);
            setSchoolNameValue(userDetails?.school_id || null);
            setAddressLine1Value(userDetails?.address_line_1 || '');
            setAddressLine2Value(userDetails?.address_line_2 || '');
            if (userDetails?.state_code && userDetails?.school_type) {
                fetchDistricts({
                    stateCode: userDetails?.state_code,
                    schoolType: userDetails?.school_type?.toLowerCase()
                })
                    .unwrap()
                    .then((result) => {
                        setDistricts(result);
                        const checkCityOrSchool = userDetails?.district_id ?? userDetails?.city
                        if (userDetails?.state_code && userDetails?.school_type && checkCityOrSchool) {
                            fetchSchoolName({
                                stateCode: userDetails?.state_code,
                                schoolType: userDetails?.school_type?.toLowerCase(),
                                schoolCity: checkCityOrSchool,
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
                                    if (userDetails?.school_id) {
                                        setAddressLine1Value('Loading address...');
                                        setAddressLine2Value('Loading address...');
                                        fetchAddress({ id: userDetails?.school_id })
                                            .unwrap()
                                            .then(response => {
                                                setAddressLine1Value(response?.data?.address_line_1 || '');
                                                setAddressLine2Value(response?.data?.address_line_2 || '');
                                            })
                                            .catch(err => {
                                                setAddressLine1Value('');
                                                setAddressLine2Value('');
                                            });
                                    }
                                })
                                .catch((diserror) => {
                                    setSchoolName([])
                                })
                        }
                    })
                    .catch((error) => { setDistricts([]) })
            }
        } else {
            setActionType('add');
        }
    }, [userDetails, fetchDistricts, fetchSchoolName, fetchAddress]);




    const handleDelete = async () => {
        if (!editChildId) {
            setAlertMessage("No child selected for deletion.");
            setAlertVisible(true);
            showToast({ message: "No child selected for deletion.", type: 'error' });
            return;
        }
        try {
            setLoading(true);
            const response = await deleteChildMember({ childID: editChildId, userID: userId }).unwrap();
            if (response?.status === "success") {
                // Clear current displayed children
                // Refetch fresh child data
                await refetch();
                showToast({ message: response.message, type: 'success' });
                if (isLoggedIn) {
                    navigation.navigate('childMember', { actionStatus: "finish" });
                } else {
                    navigation.goBack();
                }
            } else {
                showToast({ message: response?.message, type: 'error' });
            }
        } catch (error) {
            showToast({ message: error?.data?.message || "Failed to delete child.", type: 'error' });
        } finally {
            setLoading(false);
        }
    };




    const saveData = async (values: ValueProps) => {
        setLoading(true);
        const apiBody = {
            userId: userId || null,
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            dateOfBirth: moment(values.dateOfBirth, 'MM-DD-YYYY').format('YYYY-MM-DD'),
            relationShip: values.relationship,
            schoolState: stateValue ?? '',
            schoolType: schoolTypeValue ?? '',
            schoolCity: schoolTypeValue === 'public' ? (districtsValue ?? userDetails?.city ?? '') : values.district,
            schoolName: schoolNameValue ?? '',
            editChildId: editChildId ?? null,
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
            showToast({ message: error?.data?.message || 'Failed to save child.', type: 'error' });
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

    const initialValues = useMemo(() => {
        const normalizedSchoolType = userDetails?.school_type?.toLowerCase() || '';

        // Map to uppercase label from schoolType array, with special handling for college
        let schoolTypeValue = '';
        if (normalizedSchoolType === 'college') {
            schoolTypeValue = 'COLLEGE/UNIVERSITY';
        } else {
            const matchedItem = schoolType.find(s => s.value.toLowerCase() === normalizedSchoolType);
            schoolTypeValue = matchedItem?.label || normalizedSchoolType.toUpperCase() || '';
        }

        return {
            firstName: userDetails?.child_first_name || '',
            lastName: userDetails?.child_last_name || '',
            dateOfBirth: userDetails?.child_birthday
                ? moment(userDetails.child_birthday).format('MM-DD-YYYY')
                : '',
            relationship: userDetails?.relationship || '',
            state:
                states.find(s => s.value === userDetails?.state_code)?.label ||
                userDetails?.state_name ||
                '',
            schoolType: schoolTypeValue,
            schoolName: userDetails?.school_name || '',
            district: userDetails?.district_name ?? userDetails?.city ?? '',
            age: userDetails?.age || '',
        };
    }, [userDetails, states, schoolType]);


    return (
        <PageBackgroundProvider
            showHeader
            title={!isLoggedIn ? t(`${editchild}.member_enrollment`) : t(`${editchild}.child_member`)}
            isPreRegister={!isLoggedIn}
            isLoading={isDeleteLoading || loading}
            hideBackIcone={{
                isVisible: true,
                onPress: () => {
                    if (isLoggedIn) {
                        navigation.navigate('childMember')
                    } else {
                        navigation.goBack();
                    }
                }
            }}
            showDelete={true}
            isEditIcone={!onEditButton}
            onDelete={() => { setIsDeleteModalVisible(true) }}
            subtitle={{
                isVisible: !isLoggedIn,
                text: t("last_page_update", { currentStep: 3, lastStep: 9 }),
                textStyle: {
                    fontWeight: '600',
                    fontSize: fontSize.base,
                    color: last_page_updated?.includes('child') ? colors.primary : colors.primary,
                },
            }}
            onEditAction={() => { setEditButton(true) }}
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
                    {({ handleChange,
                        handleBlur,
                        values,
                        errors,
                        touched,
                        setFieldValue,
                        setFieldTouched,
                        isValid,
                    }) => (
                        <View style={{ flex: 1 }}>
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
                                        <CustomText text={t(`${editchild}.child_member`)} fontSize={fontSize.xl} fontWeight="bold" style={{ marginLeft: 10 }} />
                                    </View>

                                    <View style={styles.customBottomBorder} />
                                    <CustomText text={t(`${editchild}.child_para1`)} fontSize={fontSize.lg} fontWeight="regular" style={{ marginVertical: 10 }} />
                                    <FloatingLabelInput
                                        label={t(`${editchild}.first_name`)}
                                        onChangeText={handleChange('firstName')}
                                        onBlur={handleBlur('firstName')}
                                        value={values.firstName}
                                        showAsterisk
                                        error={touched.firstName && errors.firstName}
                                        editable={onEditButton}
                                        backgroundColor={actionType === 'edit' && !onEditButton ? '#D9D9D9' : 'white'}
                                    />
                                    <FloatingLabelInput
                                        label={t(`${editchild}.last_name`)}
                                        onChangeText={handleChange('lastName')}
                                        onBlur={handleBlur('lastName')}
                                        value={values.lastName}
                                        showAsterisk
                                        error={touched.lastName && errors.lastName}
                                        editable={onEditButton}
                                        backgroundColor={actionType === 'edit' && !onEditButton ? '#D9D9D9' : 'white'}
                                    />

                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${editchild}.relationship`)} fontSize={fontSize.lg} color={colors.black} showAsterisk style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={Relationships}
                                            value={values.relationship}
                                            selectedItem={item => setFieldValue('relationship', item.value)}
                                            placeholder={t(`${editchild}.relationship_placeholder`)}
                                            disabled={actionType === 'edit' && !onEditButton}
                                        />
                                        {touched.relationship && errors.relationship && (
                                            <Text style={styles.errorText}>{errors.relationship}</Text>
                                        )}
                                    </View>

                                    <FloatingLabelInput
                                        label={t(`${editchild}.date_of_birth`)}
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
                                        onPressIcon={() => {
                                            if (!isLoggedIn || onEditButton) {
                                                setOpenDate(true);
                                            }
                                        }}
                                        error={touched.dateOfBirth && errors.dateOfBirth} // Ensure error display is tied to touched and errors
                                        editable={onEditButton}
                                        backgroundColor={actionType === 'edit' && !onEditButton ? '#D9D9D9' : 'white'}
                                    />
                                    <FloatingLabelInput
                                        label={t(`${editchild}.age`)}
                                        value={values.age}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />


                                    <View style={{ height: 5, backgroundColor: colors.primary, width: '100%', marginTop: 10, marginBottom: 15 }}></View>

                                    <View style={styles.sectionHeader}>
                                        <MaterialComIcons name="account-group-outline" size={22} color={colors.primary} />
                                        <CustomText text={t(`${editchild}.connect_child`)} fontSize={fontSize.xl} fontWeight="bold" style={{ marginLeft: 10 }} />
                                    </View>
                                    <CustomText text={t(`${editchild}.child_para2`)} fontSize={fontSize.lg} fontWeight="regular" style={{ marginLeft: 2, marginVertical: 10 }} />
                                    {(actionType !== 'update' || actionStatus === 'update') && onEditButton && (
                                        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                                            <Text
                                                style={{
                                                    color: colors.primary, // replace with colors.primary
                                                    textDecorationLine: "underline",
                                                    fontSize: 16,
                                                }}
                                                onPress={handleRemoveSchool}
                                            >
                                                {t(`${editchild}.remove_school`)}
                                            </Text>
                                        </View>
                                    )}

                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${editchild}.state`)} fontSize={fontSize.lg} color={colors.black} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={states}
                                            value={values.state}
                                            selectedItem={item => {
                                                setStateValue(item.value);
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
                                            loading={statesLoading}
                                            placeholder={statesLoading ? 'Loading states...' : 'Select State Name'}
                                            disabled={actionType === 'edit' && !onEditButton}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${editchild}.school_type`)} fontSize={fontSize.lg} color={colors.black} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={schoolType}
                                            value={values.schoolType}
                                            selectedItem={item => {
                                                setSchoolTypeValue(item.value);
                                                setFieldValue('schoolType', item.label);
                                                setDistrictsValue(null);
                                                setSchoolNameValue(null);
                                                setDistricts([]);
                                                setSchoolName([]);
                                                setFieldValue('district', '');
                                                setFieldValue('schoolName', '');
                                                setAddressLine1Value('');
                                                setAddressLine2Value('');
                                                fetchDistricts({ stateCode: stateValue, schoolType: item.value, }).unwrap()
                                                    .then((result) => { setDistricts(result); })
                                            }}
                                            loading={schoolNameLoading}
                                            placeholder={schoolNameLoading ? 'Loading school...' : 'Select School Type'}
                                            disabled={actionType === 'edit' && !onEditButton}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${editchild}.district_city`)} color={colors.black} fontSize={fontSize.lg} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={districts}
                                            value={values.district}
                                            selectedItem={item => {
                                                setDistrictsValue(schoolTypeValue === 'public' ? item.value : item.label);
                                                setFieldValue('district', item.label);
                                                setSchoolNameValue(null);
                                                setSchoolName([]);
                                                setFieldValue('schoolName', '');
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
                                            placeholder={schoolTypeValue === 'public' ? 'Select District Name' : schoolTypeValue !== 'public' ? 'Select City' : districtsLoading ? 'Loading districts...' : districts.length === 0 ? 'No districts available' : 'Select District Name'}
                                            disabled={actionType === 'edit' && !onEditButton}
                                        />
                                    </View>
                                    <View style={styles.dropdownContainer}>
                                        <CustomText text={t(`${editchild}.school_name`)} color={colors.black} fontSize={fontSize.lg} style={{ marginVertical: 10 }} />
                                        <CustomDropDown
                                            data={schoolName}
                                            value={values.schoolName}
                                            selectedItem={item => {
                                                setSchoolNameValue(item.value);
                                                setFieldValue('schoolName', item.label);
                                                setAddressLine1Value('Loading...');
                                                setAddressLine2Value('Loading...');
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
                                            placeholder={schoolNameLoading ? 'Loading schools...' : schoolName.length === 0 ? 'No schools available' : 'Select School Name'}
                                            disabled={actionType === 'edit' && !onEditButton}
                                        />
                                    </View>
                                    <FloatingLabelInput
                                        label={addressLoading ? t(`${editchild}.loading_address`) : t(`${editchild}.address_one`)}
                                        value={addressLine1Value || ''}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />
                                    <FloatingLabelInput
                                        label={addressLoading ? t(`${editchild}.loading_address`) : t(`${editchild}.address_two`)}
                                        value={addressLine2Value || ''}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />
                                    <CustomText
                                        text={t(`${editchild}.service_provided_erec`)}
                                        color={colors.black}
                                        style={{ marginVertical: 10 }}
                                    />
                                    <CustomText
                                        text={t(`${editchild}.required_fields`)}
                                        color={colors.primary}
                                        style={{ marginVertical: 10 }}
                                    />
                                </View>
                            </ScrollView>
                            {(actionType !== 'update' || actionStatus === 'update') && onEditButton && (
                                <View style={styles.buttonContainer}>
                                    <PageBagroundAppFooter
                                        actions={[
                                            {
                                                id: 1,
                                                type: 'outline',
                                                icon: 'arrow-back',
                                                onPress: () => {
                                                    resetForm();
                                                    if (isLoggedIn) {
                                                        navigation.navigate('childMember')
                                                    } else {
                                                        navigation.goBack();
                                                    }
                                                },
                                                label: t(`${editchild}.go_back`)
                                            },
                                            {
                                                id: 2,
                                                type: 'solid',
                                                disabled: !isValid,
                                                label: t(`${editchild}.save_continue`),
                                                onPress: () => {
                                                    setLoading(true);
                                                    formRef.current?.submitForm()
                                                },
                                            },
                                        ]}
                                    />
                                </View>
                            )}
                        </View>
                    )}
                </Formik>
                <Modal
                    modalType={'info'}
                    visible={isDeleteModalVisible}
                    title={'Delete Child Member'}
                    body={'Are you sure you want to delete this Child Member?'}
                    onClose={() => { setIsDeleteModalVisible(false);  }}
                    actions={[
                        { label: 'Cancel', onPress: () => setIsDeleteModalVisible(false), type: 'default' },
                        { label: 'Yes, Delete', onPress: () => { setIsDeleteModalVisible(false); handleDelete(); } },
                    ]}
                />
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
        width: '40%',
        justifyContent: 'flex-end',
        alignItems: 'center',
        top: 9,
        alignSelf: 'center'
        // backgroundColor: 'red'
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
        backgroundColor: '#E8E8E8',
    },
    dropdownContainer: {
        paddingBottom: 14,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    CustomButton1Style: {
        marginTop: 20,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        width: '42%',
    },
    CustomButton2Style: {
        marginTop: 20,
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
        gap: 15,
        marginTop: 20
    }
});

export default EditChildMemberDetailsScreen;