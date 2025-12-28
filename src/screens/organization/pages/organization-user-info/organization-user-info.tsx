import React from 'react';
import {
    View,
    TouchableOpacity,
    ViewStyle,
    StyleSheet,
    TextStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFormik } from 'formik';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../../navigation/RootStack';
import GradientBackground from '../../../../components/GradientBackground';
import CustomText from '../../../../components/CustomText';
import { colors } from '../../../../themes/theme';
import FloatingLabelInput from '../../../../components/FloatingLabelInput';
import KeyboardAvoidingScrollView from '../../../../components/KeyboardAvoidingScrollView';
import GlobalAccordionComponent from '../../../../components/GlobalAccordionComponent';
import MainCustomButton from '../../../../components/mainButtonComponents/MainCustomButton';
import { OrganizationUserInfoValSchema } from '../../../../validation-schema';
import { useNavigation } from '@react-navigation/native';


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



const OrganizationUserInfo: React.FC = () => {


    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();



    const formik = useFormik({
        initialValues: {
            firstName: '',
            lastName: '',
            email: '',
            primaryContact: '',
            secondaryContact: '',
            homeContact: '',
            setPassword: '',
            confirmPassword: '',
            organizationName: 'First Union Bank'
        },
        validateOnBlur: true,
        validateOnMount: true,
        validateOnChange: true,
        enableReinitialize: true,
        validationSchema: OrganizationUserInfoValSchema,
        onSubmit: (values) => {
            // console.log("@@@ DistrictUserInfoValSchema =====>>>>>>",values);
            handleOnSubmit(values);
        },
    });




    const handleOnSubmit = (values: any) => {
        const data = {
            dateOfBirth: values.dateOfBirth,
            Addressline1: values.Addressline1,
            homeNo: values.homeNo,
            zipCode: values.zipCode,
            city: values.city,
            state: values.state,
            mobileNo: values.mobileNo,
            workNo: values.workNo,
        };
    };


    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={{
                    flexDirection: 'row',
                    marginBottom: 10,
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <View style={{
                        flexDirection: 'row',
                        marginBottom: 10,
                        alignItems: 'center',
                    }}>
                        <TouchableOpacity
                            style={{ padding: 5 }}
                            onPress={() => navigation.goBack()}
                        >
                            {/* @ts-ignore */}
                            <Icon name="arrow-back" size={22} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            text="Organization Enrollment"
                            fontWeight={'bold'}
                            color={colors.black}
                            fontSize={18}
                        />
                    </View>
                    <View style={{
                        flexDirection: 'row',
                        marginBottom: 10,
                        alignItems: 'center',
                    }}>
                        <TouchableOpacity style={{ padding: 5 }}>
                            {/* <MaterialCommunityIcons name="clipboard-edit-outline" size={22} color={colors.primary} /> */}
                        </TouchableOpacity>
                    </View>
                </View>

                <KeyboardAvoidingScrollView>
                    <View style={styles.districtNameContainer}>
                        <FloatingLabelInput
                                isDisable={false}
                                label={"Organization Name"}
                                backgroundColor={'#D9D9D9'}
                                onChangeText={formik.handleChange('organizationName')}
                                onBlur={formik.handleBlur('organizationName')}
                                value={formik.values.organizationName}
                                showAsterisk
                                error={
                                    formik.touched.organizationName && formik.errors.organizationName
                                        ? formik.errors.organizationName
                                        : undefined
                                }
                            />
                    </View>
 
                    <GlobalAccordionComponent
                        iconeSize={30}
                        collapsedStatus={false}
                        onChange={() => formik.resetForm()} 
                        title={"My User Information"}
                        icon={"alert-circle-outline"}
                        horizontalLine
                    >
                        <>
                            <FloatingLabelInput
                                label="Group Admin First Name"
                                onChangeText={formik.handleChange('firstName')}
                                onBlur={formik.handleBlur('firstName')}
                                value={formik.values.firstName}
                                showAsterisk
                                error={
                                    formik.touched.firstName && formik.errors.firstName
                                        ? formik.errors.firstName
                                        : undefined
                                }
                            />
                            <FloatingLabelInput
                                label="Last Name"
                                onChangeText={formik.handleChange('lastName')}
                                onBlur={formik.handleBlur('lastName')}
                                value={formik.values.lastName}
                                showAsterisk
                                error={
                                    formik.touched.lastName && formik.errors.lastName
                                        ? formik.errors.lastName
                                        : undefined
                                }
                            />
                            <FloatingLabelInput
                                label="Email/Username"
                                onChangeText={formik.handleChange('email')}
                                onBlur={formik.handleBlur('email')}
                                value={formik.values.email}
                                showAsterisk
                                error={
                                    formik.touched.email && formik.errors.email
                                        ? formik.errors.email
                                        : undefined
                                }
                            />
                            <FloatingLabelInput
                                isContact
                                label="Primary Phone Number"
                                onChangeText={formik.handleChange('primaryContact')}
                                onBlur={formik.handleBlur('primaryContact')}
                                value={formik.values.primaryContact}
                                icon="contacts-outline"
                                showAsterisk
                                error={
                                    formik.touched.primaryContact && formik.errors.primaryContact
                                        ? formik.errors.primaryContact
                                        : undefined
                                }
                                keyboardType="numeric"
                            />

                            <FloatingLabelInput
                                isContact
                                label="Secondary Phone Number"
                                onChangeText={formik.handleChange('secondaryContact')}
                                onBlur={formik.handleBlur('secondaryContact')}
                                value={formik.values.secondaryContact}
                                icon="contacts-outline"
                                error={
                                    formik.touched.secondaryContact && formik.errors.secondaryContact
                                        ? formik.errors.secondaryContact
                                        : undefined
                                }
                                keyboardType="numeric"
                            />

                            <FloatingLabelInput
                                showAsterisk
                                label="Set Password"
                                onChangeText={formik.handleChange('setPassword')}
                                onBlur={formik.handleBlur('setPassword')}
                                value={formik.values.setPassword}
                                error={
                                    formik.touched.setPassword && formik.errors.setPassword
                                        ? formik.errors.setPassword
                                        : undefined
                                }
                                isPassword
                                maxLength={6}
                            />

                            <FloatingLabelInput
                                showAsterisk
                                label="Confirm Password"
                                onChangeText={formik.handleChange('confirmPassword')}
                                onBlur={formik.handleBlur('confirmPassword')}
                                value={formik.values.confirmPassword}
                                error={
                                    formik.touched.confirmPassword && formik.errors.confirmPassword
                                        ? formik.errors.confirmPassword
                                        : undefined
                                }
                                isPassword
                                maxLength={6}
                            />

                            <CustomText
                                text="*Indicates a required field"
                                color={colors.primary}
                                style={{ marginVertical: 10 }}
                            />
                        </>
                    </GlobalAccordionComponent>

                    <View style={{ position: 'absolute', bottom: 0, zIndex: 99999, flex: 1, width: "100%" }}>
                        <View style={{
                            zIndex: -1,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            flex: 1,
                        }}>
                            <MainCustomButton
                                icon="arrow-back"
                                title="Go Back"
                                iconColor={colors.black}
                                backgroundColor={colors.white}
                                onPress={() => { }}
                                style={styles.CustomButton1Style}
                                textStyle={{ color: colors.black }}
                            />
                            <MainCustomButton
                                title="Save & Continue"
                                backgroundColor={colors.primary}
                                onPress={formik.handleSubmit}
                                style={styles.CustomButton2Style}
                                // disabled={!formik.isValid}
                            />
                        </View>
                    </View>
                </KeyboardAvoidingScrollView>
            </View>
        </GradientBackground>
    );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        marginTop: 30
    } as ViewStyle,

    leftComponentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    loginFormContainer: {
        marginTop: 20,
        // paddingHorizontal: 10,
        // height: height,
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
        width: '42%',
    },
    CustomButton2Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        width: '52%',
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
    // Dropdown style
    dropdownContainer: {
        // backgroundColor: 'white',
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
        // margin: 16,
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
        opacity: 0.5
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
    textContainer: {
        //   flex: 1,
    },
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
    // contact list style
    contactItem: {
        padding: 12,
        marginVertical: 8,
        backgroundColor: colors.primary,
        borderRadius: 8,
        borderWidth: 1,
        // borderColor: colors.primary,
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
    districtNameContainer:{
        marginBottom: 10,
        paddingVertical: 10,
        paddingHorizontal: 22,
        backgroundColor: '#fff',
        borderRadius: 20,
    }
});




export default OrganizationUserInfo;


