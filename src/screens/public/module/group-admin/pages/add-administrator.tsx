import { View, Text, SafeAreaView, TouchableOpacity, ViewStyle, StyleSheet, TextStyle, Switch, Platform, PermissionsAndroid, ScrollView, Keyboard } from 'react-native';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import GradientBackground from '../../../../../components/GradientBackground';
import { colors } from '../../../../../themes/theme';
import CustomText from '../../../../../components/CustomText';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import KeyboardAvoidingScrollView from '../../../../../components/KeyboardAvoidingScrollView';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../../../../../navigation/RootStack';
import CustomDropDown from '../../../../../components/CustomDropDown';
import { useCreateAdminUserMutation } from '../../../../../api/Groupendpoints/Admingetapi';
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../../../utils/utils';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { useToast } from '../../../../../contexts/ToastContext';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store/store';

const Primary = [
    { label: 'Yes', value: 'Yes' },
    { label: 'No', value: 'No' },
];

const Administratorcreatenew: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { showToast } = useToast();
    const formRef = useRef<FormikProps<any>>(null);
    const [tcStatus, setTcStatus] = useState(true);
    const [createAdminUser, { isLoading }] = useCreateAdminUserMutation();
    const adminDropdownData = useSelector((state: RootState) => state.groupAdmin.adminAdministratorDropdownList);

    const titleDropdownList = useMemo(() => {
        return Array.isArray(adminDropdownData)
            ? adminDropdownData.map((tdList) => ({
                label: tdList.key,
                value: tdList.value,
            }))
            : [];
    }, [adminDropdownData]);


    useEffect(() => {
        const start = Date.now();
        return () => console.log(' Screen load time:', Date.now() - start, 'ms');
    }, []);

    const validationSchema = Yup.object().shape({
        firstName: Yup.string()
            .required('First Name is required')
            .max(20, 'First Name should not be more than 20 characters')
            .matches(/^[A-Za-z\s-]+$/, 'Only text is allowed'),
        lastName: Yup.string()
            .required('Last Name is required')
            .max(20, 'Last Name should not be more than 20 characters')
            .matches(/^[A-Za-z\s-]+$/, 'Only text is allowed'),
        extension: Yup.string()
            // .required('Extension is required')
            .max(8, 'Extension cannot be more than 8 characters')
            .matches(/^\d+$/, 'Only numbers are allowed'),
        email: Yup.string()
            .required('Email is required')
            .email('Please enter a valid email address'),
       
        setPassword: Yup.string()
            .nullable()
            .min(12, 'Password must be exactly 12 characters')
            .max(12, 'Password must be exactly 12 characters'),
        confirmPassword: Yup.string()
            .nullable()
            .oneOf([Yup.ref('setPassword'), null], 'Passwords must match'),
         Title: Yup.string().required('Title is required'), 
    homeContact: Yup.string()
        .required('Work Contact is required')
        .test(
            'valid-phone',
            'Must be a valid 10-digit number',
            function (value) {
                if (!value) return false;
                const cleaned = value.replace(/\D/g, '');
                return cleaned.length === 10;
            },
        ),
        state: Yup.string().nullable(),
        enableAccessCoMember: Yup.string().nullable(),
    });

    const handleCreateAdmin = async (values: any) => {
        if (!tcStatus) {
            showToast({ message: 'Please agree to notify the admin.', type: 'error' });
            return;
        }

        try {
            const newAdminData = {
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                title: values.Title ?? '',
                primary_admin: values.state === 'Yes' ? '1' : '0',
                primary_phone: values.homeContact ?? '',
                extension: values.extension ?? '',
                enable_access_comember: values.enableAccessCoMember === 'Yes' ? '1' : '0',
                // password: values.setPassword ?? '', 
            };


            // console.log("admin data", newAdminData);

            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Request timed out")), 30000)
            );

            const response = await Promise.race([
                createAdminUser(newAdminData).unwrap(),
                timeoutPromise,
            ]);

            // console.log('Submitting data:', newAdminData);

            // console.log('API Response:', response);

            if (response.status === 'success') {
                showToast({ message: response.message, type: 'success' });
                navigation.goBack();
            } else {
                showToast({ message: response.message ?? 'Something went wrong!', type: 'error' });
            }
        } catch (error: any) {
            console.error('Error creating admin:', error);

            if (error.message === 'Request timed out') {
                showToast({ message: 'Request timed out. Please try again.', type: 'error' });
            } else if (error?.data?.message) {
                showToast({ message: error.data.message, type: 'error' });
            } else {
                showToast({ message: 'Something went wrong!', type: 'error' });
            }
        }
    };

    return (
        <GradientBackground>
            <View style={styles.container}>
                <View
                    style={{
                        flexDirection: 'row',
                        marginBottom: 10,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                         marginTop: 30
                    }}>
                    <View style={{ flexDirection: 'row',  alignItems: 'center' }}>
                        <TouchableOpacity style={{ padding: 5 }} onPress={() => navigation.goBack()}>
                            <MaterialIcons name="arrow-back" size={26} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText text="Administrators" fontWeight={'bold'} color={colors.black} fontSize={18} />
                    </View>
                </View>
                <Formik
                    innerRef={formRef}
                    initialValues={{
                        firstName: '',
                        lastName: '',
                        email: '',
                        homeContact: '',
                        extension: '',
                        Title: '',
                        state: 'No',
                        enableAccessCoMember: 'No',
                        setPassword: '',
                        confirmPassword: '',
                    }}
                    validationSchema={validationSchema}
                    onSubmit={handleCreateAdmin}
                    validateOnMount={true}
                    validateOnChange={true} 
                    validateOnBlur={true}
                    enableReinitialize>
                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        errors,
                        touched,
                        setFieldValue,
                        validateForm,
                        setTouched,
                        isValid,
                        isSubmitting,
                    }) => (
                        <View style={{ flex: 1 }}>
                            <KeyboardAvoidingScrollView>
                                <View>
                                    <View
                                        style={{
                                            marginVertical: 12,
                                            paddingVertical: 10,
                                            paddingHorizontal: 16,
                                            backgroundColor: colors.white,
                                            borderRadius: 10,
                                        }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                                            <TouchableOpacity
                                                style={{ padding: 5 }}
                                                onPress={() => navigation.navigate('Administratoruser')}>
                                                <MaterialIcons name="person" size={26} color={colors.primary} style={{ marginRight: 8 }} />
                                            </TouchableOpacity>
                                            <CustomText
                                                text="Administrator Information"
                                                fontWeight={'bold'}
                                                color={colors.black}
                                                fontSize={18}
                                            />

                                        </View>
                                        <View style={styles.horizontalLine} />
                                        <FloatingLabelInput
                                            label="Admin First Name"
                                            onChangeText={(text) => {
                                                handleChange('firstName')(text);
                                                setTouched({ ...touched, firstName: true }); 
                                            }}
                                            onBlur={handleBlur('firstName')}
                                            value={values.firstName}
                                            height={52}
                                            maxLength={20}
                                            showAsterisk
                                            error={touched.firstName && errors.firstName ? errors.firstName : undefined}
                                        />
                                        <FloatingLabelInput
                                            label="Last Name"
                                            onChangeText={(text) => {
                                                handleChange('lastName')(text);
                                                setTouched({ ...touched, lastName: true });
                                            }}
                                            onBlur={handleBlur('lastName')}
                                            value={values.lastName}
                                            height={52}
                                            showAsterisk
                                            error={touched.lastName && errors.lastName ? errors.lastName : undefined}
                                        />
                                        <FloatingLabelInput
                                            label="Email/Username"
                                              onChangeText={(text) => {
                                                    handleChange('email')(text);
                                                    setTouched({ ...touched, email: true });
                                                }}
                                            onBlur={handleBlur('email')}
                                            value={values.email}
                                            height={52}
                                            showAsterisk
                                            error={touched.email && errors.email ? errors.email : undefined}
                                        />
                                        <View style={{ marginTop: 10 }} />
                                        <CustomDropDown
                                            data={titleDropdownList}
                                            selectedItem={(item) => {
                                                setFieldValue('Title', item.value);
                                            }}
                                            placeholder="Select Title"
                                            value={values.Title}
                                            label="Title"
                                            showAsterisk
                                        />
                                        <View style={{ marginTop: 20 }} />
                                        <CustomDropDown
                                            data={Primary}
                                            selectedItem={(item) => {
                                                setFieldValue('state', item.value);
                                            }}
                                            placeholder="Select Primary Admin"
                                            value={values.state}
                                            label="Make Primary Admin"
                                            showAsterisk
                                            isSearchVisible={false}
                                        />
                                        <FloatingLabelInput
                                            isContact
                                            label="Work Contact Number"
                                            onChangeText={(text) => setFieldValue('homeContact', formatEnteredPhoneNumber(text))}
                                            onBlur={handleBlur('homeContact')}
                                            value={values.homeContact}
                                            icon="contacts-outline"
                                            showAsterisk
                                            onPressIcon={() => { }}
                                            height={52}
                                            error={touched.homeContact && errors.homeContact ? errors.homeContact : undefined}
                                            keyboardType="numeric"
                                        />
                                        <FloatingLabelInput
                                            label="Extension"
                                            onChangeText={(text) => {
                                                const numericText = text.replace(/\D/g, '');
                                                setFieldValue('extension', numericText);
                                            }}
                                            onBlur={handleBlur('extension')}
                                            value={values.extension}
                                            height={52}
                                            maxLength={8}
                                            keyboardType="numeric" // Show numeric keyboard
                                            error={touched.extension && errors.extension ? errors.extension : undefined}
                                        />


                                        {/* <FloatingLabelInput
                                            label="Reset Admin Password"
                                            onChangeText={handleChange('setPassword')}
                                            onBlur={handleBlur('setPassword')}
                                            value={values.setPassword}
                                             height={52}
                                            error={touched.setPassword && errors.setPassword ? errors.setPassword : undefined}
                                            isPassword
                                            maxLength={12}
                                        />
                                        <FloatingLabelInput
                                            label="Confirm Admin Password"
                                            height={52}
                                            onChangeText={handleChange('confirmPassword')}
                                            onBlur={handleBlur('confirmPassword')}
                                            value={values.confirmPassword}
                                            maxLength={12}
                                            error={touched.confirmPassword && errors.confirmPassword ? errors.confirmPassword : undefined}
                                            isPassword
                                        /> */}
                                        <View style={styles.agreementContainer}>
                                            <TouchableOpacity onPress={() => setTcStatus(!tcStatus)} style={styles.checkbox}>
                                                <MaterialIcons
                                                    name={tcStatus ? 'check-box' : 'check-box-outline-blank'}
                                                    size={24}
                                                    color={tcStatus ? colors.primary : colors.black_light2}
                                                />
                                            </TouchableOpacity>
                                            <CustomText
                                                text="Notify the admin about the new changes"
                                                color={colors.black_light2}
                                                fontSize={16}
                                            />
                                        </View>
                                        <CustomText
                                            text="*Indicates a required field"
                                            color={colors.primary}
                                            style={{ marginVertical: 20 }}
                                        />
                                    </View>
                                </View>

                            </KeyboardAvoidingScrollView>
                            <View style={{ marginBottom: Platform.OS === 'ios' ? 20 : 5 }}>
                                <View style={{  flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <MainCustomButton
                                        title="Cancel"
                                        backgroundColor={colors.white}
                                        onPress={() => navigation.goBack()}
                                        style={styles.CustomButton1Style}
                                        textStyle={{ color: colors.black }}
                                    />
                                    <MainCustomButton
                                        title="Save"
                                        backgroundColor={colors.primary}
                                        onPress={() => handleSubmit()}
                                        style={styles.CustomButton2Style}
                                        disabled={!isValid || isSubmitting}
                                    />
                                </View>
                            </View>
                        </View>
                    )}
                </Formik>
            </View>
            <LoaderComponent visible={isLoading} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10,
    } as ViewStyle,
    leftComponentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    loginFormContainer: {
        marginTop: 20,
    },
    CustomButtonStyle: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
    },
    accordion: {
        marginBottom: 20,
    } as ViewStyle,
    input: {
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 10,
        paddingHorizontal: 8,
    } as TextStyle,
    error: {
        color: 'red',
    } as TextStyle,
    CustomButton1Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        width: '48%',
    },
    CustomButton2Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        width: '48%',
    },
    CustomButton3Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        width: '100%',
    },
    CustomButton4Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        width: '100%',
    },
    radioButtonContainer: {
        marginTop: 8,
    },
    radioContainer: {
        marginTop: 8,
        paddingVertical: 20,
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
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
        paddingVertical: 16,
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
    },
    icon: {
        marginRight: 5,
    },
    item: {
        padding: 17,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textItem: {
        flex: 1,
        fontSize: 16,
    },
    radioButtonSelected: {
        borderColor: colors.primary,
        borderWidth: 2,
    },
    radioButtonUnSelected: {
        opacity: 0.5,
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
    errorText: {
        color: '#FF7F7F',
        fontSize: 14,
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.black,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    selectedCircle: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
    },
    textContainer: {},
    radioLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    description: {
        fontSize: 14,
        color: '#666',
        marginTop: 3,
    },
    contactItem: {
        padding: 12,
        marginVertical: 8,
        backgroundColor: colors.primary,
        borderRadius: 8,
        borderWidth: 1,
        elevation: 2,
    },
    contactName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.white,
    },
    listContainer: {
        paddingBottom: 16,
    },
    detailsContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    separator: {
        height: 1,
        backgroundColor: '#ccc',
    },
    switchContainer: {
        padding: 16,
        marginBottom: 10,
    },
    optionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    optionText: {
        fontSize: 16,
        color: colors.black,
        flexShrink: 1,
    },
});

export default Administratorcreatenew;