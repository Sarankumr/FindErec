import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    KeyboardAvoidingView
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFormik } from 'formik';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { useToast } from '../../../../../contexts/ToastContext';
import { RootState } from '../../../../../store/store';
import { useAddNewGroupApiMutation, useGetAdminGroupUsersListApiQuery } from '../../../../../api/endpoints/public-api/groupUserListApi';
import GradientBackground from '../../../../../components/GradientBackground';
import { colors } from '../../../../../themes/theme';
import CustomText from '../../../../../components/CustomText';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import CustomDropDown from '../../../../../components/CustomDropDown';
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../../../utils/utils';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { PublicSchoolAddGroup } from '../../../../../validation-schema/publicschool-add-group/publicschool-add-group';
import { Button } from 'react-native-elements';

const AddNewGroupUser: React.FC = () => {

    const navigation = useNavigation()
    const { showToast } = useToast()
    const dashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);


    const formik = useFormik({
        initialValues: {
            firstName: '',
            lastName: '',
            title: '',
            role: '',
            eRecroleId: '',
            phone: '',
            extension: '',
            email: ''
        },
        validationSchema: PublicSchoolAddGroup,
        onSubmit: (values) => {
            // console.log('Form Submitted:', values);
            onHandleSubmitApiCall(values);
            // Your submission logic here (API call, etc.)
        },
        validateOnChange: true,
        validateOnBlur: true,
    });


    const [tcStatus, setTcStatus] = useState(true);

    const { data, isLoading, isSuccess, isFetching, refetch } = useGetAdminGroupUsersListApiQuery({
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
        continuePreviousData: true,
    });
    const [addNewGroupUser, { isLoading: isAddMemberLoading }] = useAddNewGroupApiMutation()

    const relationshipOptions = data?.data?.relationshipDropdown?.map((item) => ({ id: item.key, label: item.value })) ?? [];
    const roles = data?.data?.roleList?.map((item) => ({ id: item.role_id, label: item.role_name })) ?? [];


    const onHandleSubmitApiCall = async (values: any) => {
        try {
            const ApiBody = {
                groupId: dashboardData?.getGroupAccount?.company_id,
                firstName: values.firstName,
                lastName: values.lastName,
                title: values.title,
                erecrole: values.eRecroleId,
                primary_phone: values.phone,
                extension: values.extension,
                email: values.email,
                notify_login: tcStatus ? 1 : 0
            }
            // console.log('@@@@@@  api bopday onHandleSubmitApiCall ======>>>>>>>', ApiBody)

            const responce = await addNewGroupUser(ApiBody).unwrap();
            // console.log('@@@@@@ onHandleSubmitApiCall ======>>>>>>>', responce)
            if (responce.status === 'success') {
                navigation.goBack();
                showToast({ message: responce?.message, type: 'success' })
            } else {
                showToast({ message: responce?.message ?? 'Something went wrong!', type: 'error' })
            }
        } catch (error) {
            showToast({ message: error?.data?.message, type: 'error' })
        }
    }
    return (
        <View style={{ flex: 1 }}>
            <GradientBackground>
                <View style={styles.pageContainer}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => { navigation.goBack() }}>
                            <Icon name={"arrow-back"} size={30} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText text={"Group User"} fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                    </View>

                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={styles.container}>
                        <View style={styles.card}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <MaterialComIcons name={"account-outline"} size={30} color='brown' />
                                <CustomText text={"Group User Information"} fontSize={18} fontWeight="bold" color={colors.black} style={{ marginLeft: 6 }} />
                            </View>
                            <View style={styles.horizontalLine} />

                            <View style={styles.innerContainer}>
                                <FloatingLabelInput
                                    showAsterisk
                                    label={"Group User First Name"}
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
                                        data={relationshipOptions}
                                        label={"Title"}
                                        showAsterisk={true}
                                        value={formik.values.title}
                                        placeholder={"E.g. Assistant-Administrative..."}
                                        selectedItem={(data) => formik.setFieldValue('title', data.label)}
                                        errorMsg={formik.touched.title && formik.errors.title ? formik.errors.title : undefined}
                                    />
                                </View>

                                <View style={{ paddingVertical: 10, marginTop: 5 }}>
                                    <CustomDropDown
                                        data={roles}
                                        showAsterisk={true}
                                        label={"eREC Role"}
                                        value={formik.values.role}
                                        placeholder={"E.g. Transportation Staff..."}
                                        selectedItem={(data) => {
                                            formik.setFieldValue('role', data.label)
                                            formik.setFieldValue('eRecroleId', data.id)
                                        }}
                                        errorMsg={formik.touched.role && formik.errors.role ? formik.errors.role : undefined}
                                    />
                                </View>

                                <FloatingLabelInput
                                    isContact
                                    showAsterisk
                                    icon="contacts-outline"
                                    label="Primary Phone number"
                                    keyboardType={'number-pad'}
                                    value={formik.values.phone}
                                    onChangeText={(text) => {
                                        const formatted = formatEnteredPhoneNumber(text);
                                        formik.setFieldValue('phone', formatted);
                                    }}
                                    onBlur={formik.handleBlur('phone')}
                                    error={formik.touched.phone && formik.errors.phone ? formik.errors.phone : undefined}
                                />

                                <FloatingLabelInput
                                    label="Extension"
                                    keyboardType={'number-pad'}
                                    value={formik.values.extension}
                                    onChangeText={(text) => {
                                        // Allow only digits and max 8 characters
                                        const filteredText = text.replace(/[^0-9]/g, '').slice(0, 8);
                                        formik.setFieldValue('extension', filteredText);
                                    }}
                                    onBlur={formik.handleBlur('extension')}
                                    error={formik.touched.extension && formik.errors.extension ? formik.errors.extension : undefined}
                                    maxLength={8}
                                />

                                <FloatingLabelInput
                                    showAsterisk
                                    label="Email/Username"
                                    value={formik.values.email}
                                    keyboardType={'email-address'}
                                    onChangeText={formik.handleChange('email')}
                                    onBlur={formik.handleBlur('email')}
                                    error={formik.touched.email && formik.errors.email ? formik.errors.email : undefined}
                                />

                                <View style={styles.agreementContainer}>
                                    <TouchableOpacity
                                        onPress={() => setTcStatus(!tcStatus)}
                                        style={styles.checkbox}>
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

                                <Text style={styles.errorText}>*Indicates a required Field</Text>
                                {/* You can add a submit button below */}
                            </View>

                        </View>
                    </ScrollView>
                    </KeyboardAvoidingView>
                    <View style={styles.btnContainerStyle}>
                        <Button
                            title={"Cancel"}
                            onPress={() => { navigation.goBack() }}
                            containerStyle={styles.CustomButton1Style}
                            buttonStyle={styles.cancelBtnStyle}
                            titleStyle={{ color: colors.black }}
                        />
                        <Button
                            title={"Save"}
                            onPress={() => {
                                if (formik.isValid && formik.dirty) formik.handleSubmit();
                            }}
                            containerStyle={styles.CustomButton2Style}
                            buttonStyle={[
                                styles.saveBtnStyle,
                                {
                                    borderColor: formik.isValid && formik.dirty ? colors.primary : colors.black_light2,
                                    backgroundColor: formik.isValid && formik.dirty ? colors.primary : colors.black_light2,
                                }
                            ]}
                            titleStyle={{ color: colors.white }}
                        />

                    </View>
                </View>
            </GradientBackground>
            <LoaderComponent visible={isAddMemberLoading || isLoading} />
        </View>
    );
};

const styles = StyleSheet.create({
    pageContainer: {
        flex: 1,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight + 10,
    },
    container: {
        flexGrow: 1,
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    header: {
        flexDirection: 'row',
        // justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginTop: 30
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
    headerText: {
        marginLeft: 10,
    },
    topheader: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginTop: 60,
        marginHorizontal: 16,
        // marginBottom: 10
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
        // alignItems:'center'
        marginLeft: 5,
    },
    card: {
        marginVertical: 19,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 50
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
        // flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        alignContent: 'center',
        gap: 10,
        paddingTop: 10,
        paddingHorizontal: 15,
        backgroundColor: '#FAF3F5',
        marginBottom: Platform.OS === 'ios' ? 20 : 5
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
        // marginTop: 20,
        marginBottom: 10,
        // paddingVertical: 16,
        borderRadius: 10,
        borderColor: colors.black_light2,
        width: '50%',
        flex: 1,
        backgroundColor: colors.white,
    },
    CustomButton2Style: {
        // marginTop: 20,
        marginBottom: 10,
        // paddingVertical: 16,
        borderRadius: 10,
        width: '50%',
        flex: 1,

    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
        marginTop: 5
    },
    saveBtnStyle: {
        backgroundColor: colors.primary,
        borderRadius: 10,   
        height: 55,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    cancelBtnStyle: {
        borderColor: colors.black_light2,
        borderWidth: 1,
        color: colors.black,
        backgroundColor: colors.white,
        borderRadius: 10,
        height: 55,
    },
});


export default AddNewGroupUser;