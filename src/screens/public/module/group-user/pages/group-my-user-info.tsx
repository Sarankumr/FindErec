import React, { useEffect, useState } from 'react';
import { View, Text, Alert, ActivityIndicator, Image, StyleSheet, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useToast } from '../../../../../contexts/ToastContext';
import { useEditUserMutation, useGetUserListQuery } from '../../../../../api/Groupendpoints/postusergetapi';
import GradientBackground from '../../../../../components/GradientBackground';
import { colors } from '../../../../../themes/theme';
import CustomText from '../../../../../components/CustomText';
import Accordion from '../../../../../components/Accordion';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import LoaderComponent from '../../../../../components/LoaderComponent';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import { statusBarHeight } from '../../../../../utils/utils';
import { useDispatch, useSelector } from 'react-redux';
import { setDistrictType } from '../../../../../api/Groupendpoints/Stateslice';
import { RootState } from '../../../../../store/store';

const PostMyUserInfo: React.FC = () => {

    const { showToast } = useToast()
    const navigation = useNavigation();
    const [isSaving, setIsSaving] = useState(false);
    const { data: apiResponse, isLoading } = useGetUserListQuery();

    // console.log(apiResponse, "API Response in Group My User Info");


    const groupAdminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard?.getGroupAccount);
    const groupUserDashboard = useSelector((state: RootState) => state.groupUser.groupDashboard?.getGroupAccount);

    // Access data safely
    const userData = apiResponse?.data?.getPrimaryAdmin;
    const companyData = apiResponse?.data?.getCompany;
    const {
        states,
        cities,
        districtType
    } = useSelector((state: RootState) => state.states);

    // console.log(apiResponse, "$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$4District Type:", districtType);

    const [editUser, { isLoading: isEditing, isSuccess: editSuccess }] = useEditUserMutation();

    const [keyboardEdit, setKeyboardEdit] = useState(false);
    const [Schoolname, setSchoolname] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [primaryPhone, setPrimaryPhone] = useState('');
    const [secondaryPhone, setSecondaryPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [expanded, setExpanded] = useState({
        userinfo: true,
        security: false,
    });



    const formatPhoneNumber = (text) => {
        const cleaned = text.replace(/\D/g, '');

        if (cleaned.length !== 10) return '';

        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
    };

    const validatePrimaryPhone = (text) => {
        const formattedText = formatPhoneNumber(text);

        if (!formattedText) {
            setErrors((prevErrors) => ({ ...prevErrors, primaryPhone: 'Phone number must be 10 digits in format XXX-XXX-XXXX' }));
            setPrimaryPhone(text);
            return;
        }

        setErrors((prevErrors) => ({ ...prevErrors, primaryPhone: '' }));
        setPrimaryPhone(formattedText);
    };

    const validateSecondaryPhone = (text) => {
        const formattedText = formatPhoneNumber(text);

        if (text.length > 0 && !formattedText) {
            setErrors((prevErrors) => ({ ...prevErrors, secondaryPhone: 'Phone number must be 10 digits in format XXX-XXX-XXXX' }));
            setSecondaryPhone(text);
            return;
        }

        setErrors((prevErrors) => ({ ...prevErrors, secondaryPhone: '' }));
        setSecondaryPhone(formattedText);
    };



    const validateFirstName = (text) => {
        if (!/^[A-Za-z\s]*$/.test(text)) {
            setErrors({ ...errors, firstName: 'Only letters are allowed' });
            return;
        }
        if (text.length > 20) {
            setErrors({ ...errors, firstName: 'First name must be less than 20 characters' });
            return;
        }
        setFirstName(text);
        setErrors({ ...errors, firstName: '' });
    };

    const validateLastName = (text) => {
        if (!/^[A-Za-z\s]*$/.test(text)) {
            setErrors({ ...errors, lastName: 'Only letters are allowed' });
            return;
        }
        if (text.length > 20) {
            setErrors({ ...errors, lastName: 'Last name must be less than 20 characters' });
            return;
        }
        setLastName(text);
        setErrors({ ...errors, lastName: '' });
    };


    const validateEmail = (text) => {

        setEmail(text);
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        if (!text) {
            setErrors(prev => ({ ...prev, email: 'Email is required' }));
        } else if (!emailRegex.test(text)) {
            setErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
        } else {
            setErrors(prev => ({ ...prev, email: '' }));
        }
    };

    const validatePassword = (text) => {
        if (text.length > 12) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                password: 'Password cannot exceed 12 characters',
            }));
            return;
        }

        setPassword(text);
        const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9])(?=.*[a-z]).{8,}$/;

        if (!passwordRegex.test(text)) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                password: 'Must have 1 uppercase, 1 lowercase, 1 special character, 1 number, and be at least 8 characters',
            }));
        } else {
            setErrors((prevErrors) => ({ ...prevErrors, password: '' }));
        }
    };



    const validateConfirmPassword = (text) => {
        if (text.length > 12) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                confirmPassword: 'Password cannot exceed 12 characters',
            }));
            return;
        }

        setConfirmPassword(text);

        if (text !== password) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                confirmPassword: 'Passwords do not match',
            }));
        } else {
            setErrors((prevErrors) => ({ ...prevErrors, confirmPassword: '' }));
        }
    };




    const isFormValid =
        firstName &&
        lastName &&
        email &&
        primaryPhone &&
        // password &&
        // confirmPassword &&
        Object.values(errors).every((error) => !error);


    const handleSubmit = async () => {
        if (!isFormValid) {
            showToast({ message: 'Please fill all required fields correctly', type: 'error' });
            return;
        }

        if (password !== confirmPassword) {
            showToast({ message: 'Passwords do not match', type: 'error' });
            return;
        }

        setIsSaving(true);

        let payload;

        if (apiResponse?.data.getCompany.account_type === 'group') {
            payload = {
                admin_org_name: apiResponse?.data?.getCompany?.name,
                first_name: firstName,
                last_name: lastName,
                email,
                primary_phone: primaryPhone,
                secondary_phone: secondaryPhone,
                password,
                confirm_password: confirmPassword,
                erecGroupInfoDataSession: {
                    option: 'group',
                    cityName: groupAdminDashboard?.city ?? groupUserDashboard?.city,
                    stateName: groupAdminDashboard?.state_code ?? groupUserDashboard?.state_code,
                    terms: 1,
                    privacy: 1
                },
                companyDataSession: {
                    account_type: 'group'
                }
            }
        } else if (apiResponse?.data.getCompany.account_type === 'district') {
            payload = {
                admin_org_name: '',
                first_name: firstName,
                last_name: lastName,
                email: email,
                primary_phone: primaryPhone,
                secondary_phone: secondaryPhone || null,
                password: password,
                confirm_password: confirmPassword,
                erecGroupInfoDataSession: {
                    option: 'district',
                    displayDistrictCityName: companyData?.city || '',
                    districtState: companyData?.state || '',
                    districtCity: companyData?.district_id || '',
                    terms: 1,
                    privacy: 1
                },
                companyDataSession: {
                    account_type: 'district'
                }
            };
        } else {
            payload = {
                admin_org_name: apiResponse?.data?.getCompany?.name ?? Schoolname ?? "",
                first_name: firstName,
                last_name: lastName,
                email: email,
                primary_phone: primaryPhone,
                secondary_phone: secondaryPhone || null,
                password: password,
                confirm_password: confirmPassword,
                erecGroupInfoDataSession: {
                    option: 'school',
                    schoolType: companyData?.account_type ?? '',
                    schoolState: companyData?.state ?? '',
                    schoolCity: companyData?.city ?? '',
                    schoolName: Schoolname,
                    newSchoolStatus: Schoolname ? 0 : 1,
                    new_school_name: Schoolname ? '' : '',
                    terms: 1,
                    privacy: 1
                },
                companyDataSession: {
                    account_type: companyData?.account_type,
                    new_school_status: Schoolname ? 0 : 1
                }
            };
        };
        // console.log('Final Payload:', JSON.stringify(payload, null, 2));

        try {
            const result = await editUser(payload).unwrap();
            // console.log('@@@@@@ result editUser ==========>>>>>>>>>>>>', result);
            if (result.status === 'success') {
                showToast({ message: 'Profile updated successfully', type: 'success' });
                navigation.goBack();
            } else {
                showToast({ message: result.message || 'Failed to update profile', type: 'error' });
            }
        } catch (err) {
            console.error('API Error:', err);
            showToast({ message: err?.data?.message || 'Failed to update profile', type: 'error' });
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        if (userData) {
            setFirstName(userData.first_name || '');
            setLastName(userData.last_name || '');
            setEmail(userData.email || '');
            setPrimaryPhone(userData.phone || '');
            setSecondaryPhone(userData.secondary_phone || '');
            setSchoolname(userData.title || '');
        }
    }, [userData]);


    const handleEditToggle = () => {
        setKeyboardEdit(!keyboardEdit);
        if (keyboardEdit) {
            // If turning off edit mode, validate before saving
            handleSave();
        }
    };

    const handleSave = async () => {
        // console.log("Save & Continue clicked!");
        if (!isFormValid) {
            showToast({
                message: 'Please fill all required fields correctly',
                type: 'error'
            });
            return;
        }

        try {
            const result = await editUser({
                first_name: firstName,
                last_name: lastName,
                email: email,
                phone: primaryPhone,
                secondary_phone: secondaryPhone,
                // Include other fields as needed
            }).unwrap();
            if (result.status === 'success') {
                showToast({
                    message: 'Profile updated successfully',
                    type: 'success'
                });
                navigation.goBack();
            } else {
                showToast({
                    message: result.message || 'Failed to update profile',
                    type: 'error'
                });
            }
        } catch (err) {
            showToast({
                message: err.data?.message || 'Failed to update profile',
                type: 'error'
            });
        }
    };


    // console.log('@@@@@@ result apiResponse?.data.getCompany.account_type ==========>>>>>>>>>>>>', apiResponse?.data.getCompany.account_type);

    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 17, marginTop: 30 }}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText
                        style={{ marginLeft: 12 }}
                        text="My User Information"
                        fontSize={18}
                        fontWeight="bold"
                        color={colors.black}
                    />
                    {!keyboardEdit && (
                        <TouchableOpacity
                            style={{ marginLeft: 'auto' }}
                            onPress={handleEditToggle}
                        >
                            <MaterialComIcons
                                name={keyboardEdit ? "content-save" : "square-edit-outline"}
                                size={26}
                                color={colors.primary}
                            />
                        </TouchableOpacity>
                    )}
                </View>

                <View style={{ flex: 1 }}>
                    <KeyboardAvoidingView
                        style={{ flex: 1 }}
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                        <View style={{ flex: 1 }}>
                            <ScrollView
                                style={{ flex: 1 }}
                                // keyboardShouldPersistTaps="handled"
                                keyboardDismissMode="on-drag"
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={{ paddingBottom: 10 }}
                            >
                                <Accordion
                                    title="My User Information"
                                    icon="account-outline"
                                    isExpanded={expanded.userinfo}
                                    onToggle={() =>
                                        setExpanded(prev => ({ ...prev, userinfo: !expanded.userinfo }))
                                    }>

                                    <View style={{ height: 1, backgroundColor: colors.black_light3, marginBottom: 6 }} />

                                    <FloatingLabelInput
                                        label="Group Admin First Name"
                                        value={firstName}
                                        onChangeText={(values) => {
                                            const checkValues = values.replace(/[^A-Za-z\s]/g, '')
                                            validateFirstName(checkValues)
                                        }}
                                        showAsterisk
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        error={errors.firstName}
                                    />

                                    <FloatingLabelInput
                                        label="Last Name"
                                        value={lastName}
                                        onChangeText={(values) => {
                                            const checkValues = values.replace(/[^A-Za-z\s]/g, '')
                                            validateLastName(checkValues)
                                        }}
                                        showAsterisk
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        error={errors.lastName}
                                    />

                                    <FloatingLabelInput
                                        label="Email/Username"
                                        value={email}
                                        onChangeText={validateEmail}
                                        showAsterisk
                                        editable={keyboardEdit}
                                        isDisable={!keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        error={errors.email}
                                    />

                                    <FloatingLabelInput
                                        isContact
                                        label="Primary Phone"
                                        icon='contacts-outline'
                                        value={primaryPhone}
                                        onChangeText={(val) => {
                                            const checkValues = val.replace(/[^0-9]/g, '')
                                            validatePrimaryPhone(checkValues)
                                        }}
                                        keyboardType="phone-pad"
                                        showAsterisk
                                        editable={keyboardEdit}
                                        isDisable={!keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        iconStyle={{ color: colors.black_light, right: 0 }}
                                        error={errors.primaryPhone}
                                    />

                                    <FloatingLabelInput
                                        isContact
                                        label="Secondary Phone"
                                        icon="contacts-outline"
                                        value={secondaryPhone}
                                        onChangeText={validateSecondaryPhone}
                                        keyboardType="phone-pad"
                                        editable={keyboardEdit}
                                        isDisable={!keyboardEdit}
                                        backgroundColor={

                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        iconStyle={{ color: colors.black_light, right: 0 }}
                                        error={errors.secondaryPhone}
                                    />


                                </Accordion>
                                <Accordion
                                    title="Security"
                                    icon="lock-outline"
                                    isExpanded={expanded.security}
                                    onToggle={() =>
                                        setExpanded(prev => ({ ...prev, security: !prev.security }))
                                    }>
                                    <View style={styles.horizontalLine1} />
                                    <View>
                                        <FloatingLabelInput
                                            autoFocus={false}
                                            label="Reset Password"
                                            value={password}
                                            onChangeText={validatePassword}
                                            isPassword
                                            // showAsterisk
                                            editable={keyboardEdit}
                                            isDisable={!keyboardEdit}
                                            backgroundColor={
                                                keyboardEdit
                                                    ? 'white'
                                                    : '#D9D9D9'
                                            }
                                            error={errors.password}
                                        />

                                        <FloatingLabelInput
                                            label="Confirm Password"
                                            value={confirmPassword}
                                            onChangeText={validateConfirmPassword}
                                            isPassword
                                            // showAsterisk
                                            editable={keyboardEdit}
                                            isDisable={!keyboardEdit}
                                            backgroundColor={
                                                keyboardEdit
                                                    ? 'white'
                                                    : '#D9D9D9'
                                            }
                                            error={errors.confirmPassword}
                                        />

                                        <Text style={{ color: colors.primary, marginTop: 10 }}>* Indicates a required field</Text>
                                    </View>
                                </Accordion>
                            </ScrollView>
                            {keyboardEdit && (
                                <View style={styles.btnContainerStyle}>
                                    <MainCustomButton
                                        title="Cancel"
                                        backgroundColor={colors.white}
                                        onPress={() => navigation.goBack()}
                                        style={styles.CustomButton1Style}
                                        textStyle={{ color: colors.black }}
                                    />
                                    <MainCustomButton
                                        title={'Save'}
                                        backgroundColor={isFormValid && keyboardEdit && !isSaving ? colors.primary : colors.black_light}
                                        style={styles.CustomButton2Style}
                                        onPress={handleSubmit}
                                        disabled={!isFormValid || isSaving || !keyboardEdit}
                                    />
                                </View>
                            )}
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </View>
            <LoaderComponent visible={isSaving || isLoading} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        marginTop: 10,
    },
    loaderOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        borderRadius: 10,
    },
    horizontalLine1: {
        height: 1,
        backgroundColor: '#ddd',
    },
    userInfoContainer: {
        padding: 10,
        backgroundColor: colors.white,
        borderRadius: 10,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    CustomButton2Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        flex: 1,
        height: 55,
        width: '48%'
    },
    btnContainerStyle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingBottom: Platform.OS === 'ios' ? 20 : 5,
        alignItems: 'center',
        alignContent: 'center', 
        gap: 10,
        marginHorizontal: 20,
        backgroundColor: '#FAF3F5'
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
        marginVertical: 23,
        backgroundColor: '#f9f9f9',
        paddingBottom: 15,
        padding: 7,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        justifyContent: 'center',
    },

    buttonContainer: {
        zIndex: 1,
        flexDirection: 'row', justifyContent: 'space-between'
    },
    CustomButton1Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        flex: 1,
        height: 55,
        width: '48%'
    },
    backButton: {
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black,
        width: '42%',
    },
    saveButton: {
        paddingVertical: 16,
        borderRadius: 10,
        width: '45%',
    },
    errorText: {
        color: 'red',
        fontSize: 14,
        marginTop: 5,
    },
    container: {
        flex: 1,
        paddingHorizontal: 10,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10,
    }
});

export default PostMyUserInfo;