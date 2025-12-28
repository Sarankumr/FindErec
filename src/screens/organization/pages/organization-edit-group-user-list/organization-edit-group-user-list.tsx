import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Pressable
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AntDesignIcone from 'react-native-vector-icons/AntDesign';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../../../themes/theme';
import GradientBackground from '../../../../components/GradientBackground';
import CustomText from '../../../../components/CustomText';
import MainCustomButton from '../../../../components/mainButtonComponents/MainCustomButton';
import FloatingLabelInput from '../../../../components/FloatingLabelInput';
import CustomDropDown from '../../../../components/CustomDropDown';
import { useFormik } from 'formik';
import { organizationEditGroup } from '../../../../validation-schema/organization-edit-group/organization-edit-group';

const OrganizationEditGropUserList: React.FC = () => {

    const plans = [
        { id: 'plan_1000', label: 'Plan 1000 for 1000 members' },
        { id: 'plan_100', label: 'Plan for 100 members' },
    ];

    const roles = [
        { id: 'foreman', label: 'Foreman' },
        { id: 'executive', label: 'Executive' },
    ];

    const formik = useFormik({
        initialValues: {
            firstName: '',
            lastName: '',
            title: '',
            role: '',
            phone: '',
            extension: '',
            notifyCheck: false,
            resetAdminPassword: '',
            confirmAdminPassword: ''
        },
        validationSchema: organizationEditGroup,
        onSubmit: (values) => {
            // console.log('Form Submitted:', values);
            // Your submission logic here (API call, etc.)
        },
    });


    return (
        <GradientBackground>
            {/* <View style={styles.topheader}>
                <Image source={require('../../../../assets/images/logoerec.png')} style={styles.logo} />
                <Icon name={"menu"} size={30} color={colors.primary} />
            </View> */}
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => { }}>
                        <Icon name={"arrow-back"} size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText text={"Administrators"} fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                </View>

                <View style={{ flexDirection: 'row', gap: 15 }}>
                    <AntDesignIcone name={"delete"} size={30} color={colors.primary} />
                    <MaterialComIcons name={"square-edit-outline"} size={30} color={colors.primary} />
                </View>
            </View>
            <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
            >

                <View style={styles.card}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MaterialComIcons name={"account-outline"} size={30} color='brown' />
                        <CustomText text={"Administrator Information"} fontSize={18} fontWeight="bold" color={colors.black} style={{ marginLeft: 6 }} />
                    </View>

                    <View style={styles.innerContainer}>
                        <FloatingLabelInput
                            showAsterisk
                            label={"Admin First Name"}
                            value={formik.values.firstName}
                            onChangeText={formik.handleChange('firstName')}
                            onBlur={formik.handleBlur('firstName')}
                            error={formik.touched.firstName && formik.errors.firstName ? formik.errors.firstName : undefined}
                        />

                        <FloatingLabelInput
                            showAsterisk
                            label={"Last Name"}
                            value={formik.values.lastName}
                            onChangeText={formik.handleChange('lastName')}
                            onBlur={formik.handleBlur('lastName')}
                            error={formik.touched.lastName && formik.errors.lastName ? formik.errors.lastName : undefined}
                        />

                        <View style={{ paddingVertical: 10, marginTop: 5 }}>
                            <CustomDropDown
                                data={plans}
                                label={"Title"}
                                showAsterisk={true}
                                value={formik.values.title}
                                placeholder={"E.g. Assistant-Executive..."}
                                selectedItem={(data) => formik.setFieldValue('title', data.label)}
                                errorMsg={formik.touched.title && formik.errors.title ? formik.errors.title : undefined}
                            />
                        </View>

                        <View style={{ paddingVertical: 10, marginTop: 5 }}>
                            <CustomDropDown
                                data={roles}
                                showAsterisk={true}
                                label={"Make user as Primary Admin"}
                                value={formik.values.role}
                                placeholder={"E.g. Foreman..."}
                                selectedItem={(data) => formik.setFieldValue('role', data.label)}
                                errorMsg={formik.touched.role && formik.errors.role ? formik.errors.role : undefined}
                            />
                        </View>

                        <FloatingLabelInput
                            showAsterisk
                            label={"Work contact number"}
                            value={formik.values.phone}
                            icon="contacts-outline"
                            onChangeText={formik.handleChange('phone')}
                            onBlur={formik.handleBlur('phone')}
                            error={formik.touched.phone && formik.errors.phone ? formik.errors.phone : undefined}
                        />

                        <FloatingLabelInput
                            label={"Extension"}
                            value={formik.values.extension}
                            onChangeText={formik.handleChange('extension')}
                        />

                        <FloatingLabelInput
                            showAsterisk
                            label="Reset Admin Password"
                            value={formik.values.resetAdminPassword}
                            onChangeText={formik.handleChange('resetAdminPassword')}
                            onBlur={formik.handleBlur('resetAdminPassword')}
                            error={formik.touched.resetAdminPassword && formik.errors.resetAdminPassword ? formik.errors.resetAdminPassword : undefined}
                        />

                        <FloatingLabelInput
                            showAsterisk
                            label="Confirm Admin Password"
                            value={formik.values.confirmAdminPassword}
                            onChangeText={formik.handleChange('confirmAdminPassword')}
                            onBlur={formik.handleBlur('confirmAdminPassword')}
                            error={formik.touched.confirmAdminPassword && formik.errors.confirmAdminPassword ? formik.errors.confirmAdminPassword : undefined}
                        />


                        <Pressable 
                            style={styles.checkContainerStyle}
                            onPress={() => formik.setFieldValue('notifyCheck', !formik.values.notifyCheck)}
                        >
                            <MaterialComIcons name={!formik.values.notifyCheck ? 'checkbox-blank-outline' : 'checkbox-marked'} size={30} color={colors.primary} />
                            <Text style={styles.notifyTestStyle}>Notify the Admin about the new changes</Text>
                        </Pressable>

                        <Text style={styles.errorText}>*Indicates a required Field</Text>

                        {/* You can add a submit button below */}
                        <View style={styles.btnContainerStyle}>
                            <MainCustomButton
                                title={"Cancel"}
                                backgroundColor={colors.white}
                                onPress={() => { }}
                                style={styles.CustomButton1Style}
                                textStyle={{ color: colors.black }}
                                iconColor={colors.black}
                            />
                            <MainCustomButton
                                title={"Save & Continue"}
                                backgroundColor={colors.primary}
                                onPress={() => { formik.handleSubmit() }}
                                style={styles.CustomButton2Style}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 60,
        marginHorizontal: 16,
        marginBottom: 10
    },
    headerText: {
        marginLeft: 10,
        marginTop: 2
    },
    topheader: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginTop: 60,
        marginHorizontal: 16,
    },
    logo: {
        marginRight: 17,
        width: '50%',
        height: '100%',
        resizeMode: 'cover',
    },
    paypal: {
        width: 60,
        height: 20,
        marginTop: 5,
        marginLeft: 5,
    },
    card: {
        marginBottom: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    rowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'flex-start',
        justifyContent: 'flex-start'
    },
    filterTextStyle: {
        textAlign: 'left',
        fontSize: 17,
        fontWeight: '500',
        width: '40%',
        marginTop: 10,
        justifyContent: 'center',
        color: colors.black_light2,
    },
    filterContStyle: {
        width: '100%',
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
        marginHorizontal: 10,
        justifyContent: 'center'
    },
    filterDropdownStyle: {
        height: 40,
        width: '60%',
        padding: 10,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderBottomWidth: 1,
        marginRight: 20,
        borderColor: colors.black_light2a,
    },
    btnContainerStyle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 0,
    },
    btnStyle: {
        borderRadius: 10,
        paddingVertical: 15,
    },
    btnTextStyle: {
        color: colors.white,
        fontSize: 18,
        fontWeight: '600'
    },
    innerContainer: {
        gap: 0
    },
    errorText: {
        color: colors.primary,
        fontSize: 14,
        marginTop: 5,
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
    notifyTestStyle:{
        color: colors.black,
        fontSize: 16,
        fontWeight: '500',
        marginTop: 5,
    },
    checkContainerStyle:{
        flexDirection: 'row',
        gap: 10,
        marginVertical: 15,
        width: '100%'
    }
});

export default OrganizationEditGropUserList;