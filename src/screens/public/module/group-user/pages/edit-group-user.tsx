import React, { useCallback, useEffect, useState } from 'react';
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
import AntDesignIcone from 'react-native-vector-icons/AntDesign';
import { useRoute, RouteProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useToast } from '../../../../../contexts/ToastContext';
import { RootState } from '../../../../../store/store';
import { useDeleteGroupApiMutation, useEditNewGroupApiMutation, useGetAdminGroupUsersListApiQuery } from '../../../../../api/endpoints/public-api/groupUserListApi';
import CustomText from '../../../../../components/CustomText';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import CustomDropDown from '../../../../../components/CustomDropDown';
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../../../utils/utils';
import { colors } from '../../../../../themes/theme';
import { Modal } from '../../../../homeScreens/component/CustomAlert';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import LoaderComponent from '../../../../../components/LoaderComponent';
import GradientBackground from '../../../../../components/GradientBackground';
import { useGetGroupUsersListApiQuery } from '../../../../../api/Groupendpoints/Admingetapi';
import { PublicSchoolAddGroup } from '../../../../../validation-schema/publicschool-add-group/publicschool-add-group';


const EditGroupUser: React.FC = () => {

    const navigation = useNavigation();
    const { showToast } = useToast();
    const dashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
    const [keyboardEdit, setKeyboardEdit] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);

    const route = useRoute<RouteProp<{ params: { userData: any } }, 'params'>>();
    const { userData } = route.params;
    // console.log('userData ===>>>>>>', userData);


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
        validateOnMount: true,
        validateOnChange: true,
        validateOnBlur: true,
        enableReinitialize: true,
    });
    const [tcStatus, setTcStatus] = useState(false);

    const { data, isLoading, isSuccess, isFetching, refetch } = useGetAdminGroupUsersListApiQuery({
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
        continuePreviousData: true,
    });
    const [editNewGroupApi, { isLoading: isAddMemberLoading }] = useEditNewGroupApiMutation()
    const [deleteGroupApi, { isLoading: isDeleteGroupLoading }] = useDeleteGroupApiMutation()


    // console.log('relationshipOptions', data);

    const relationshipOptions = data?.data?.relationshipDropdown?.map((item) => ({ id: item.key, label: item.value })) ?? [];
    const roles = data?.data?.roleList?.map((item) => ({ id: item.role_id, label: item.role_name })) ?? [];

    useEffect(() => {
        if (userData) {
            formik.setValues({
                firstName: userData.first_name || '',
                lastName: userData.last_name || '',
                title: userData.title || '',
                role: userData.role_name || '',
                eRecroleId: userData.role_id || '',
                phone: userData.phone || '',
                extension: userData.ext || '',
                email: userData.email || ''
            });
            setTcStatus(userData.notify_login === '1');
        }
    }, [userData]);

    const onHandleSubmitApiCall = async (values: any) => {
        try {
            const ApiBody = {
                groupId: dashboardData.getGroupAccount.company_id,
                firstName: values.firstName,
                lastName: values.lastName,
                title: values.title,
                erecrole: values.eRecroleId,
                primary_phone: values.phone,
                extension: values.extension,
                email: values.email,
                notify_login: tcStatus ? 1 : 0,
                editUserId: userData?.user_id, // Assuming userData contains the user ID to edit
            }
            // console.log('@@@@@@  api bopday onHandleSubmitApiCall ======>>>>>>>', ApiBody)

            const responce = await editNewGroupApi(ApiBody).unwrap();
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

    const onHandleDeleteGroupApi = async () => {
        setDeleteModalVisible(false)
        try {
            // console.log('@@@@@@ onHandleDeleteGroupApi ======>>>>>>>', userData.user_id);
            const responce = await deleteGroupApi(userData.user_id);
            // console.log('@@@@@@ onHandleDeleteGroupApi ======>>>>>>>', responce)
            if (responce.data.status === 'success') {
                navigation.goBack();
                showToast({ message: responce?.data.message, type: 'success' })
            } else {
                showToast({ message: responce?.data.message ?? 'Something went wrong!', type: 'error' })
            }
        } catch (error) {
            showToast({ message: error?.data?.message, type: 'error' })
        }
    }

    useFocusEffect(
        useCallback(() => {
            setKeyboardEdit(false); // Reset on screen focus
        }, [])
    );

    return (
        <View style={{ flex: 1 }}>
            <GradientBackground>
                <View style={{ marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight, flex: 1 }}>
                    <View style={styles.header}>
                        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                            <TouchableOpacity onPress={() => { navigation.goBack() }}>
                                <Icon name={"arrow-back"} size={30} color={colors.primary} />
                            </TouchableOpacity>
                            <CustomText text={"Group User"} fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                        </View>
                        {!keyboardEdit && (
                            <View style={{ flexDirection: 'row', gap: 15 }}>
                                <TouchableOpacity onPress={() => setDeleteModalVisible(true)}>
                                    <AntDesignIcone name={"delete"} size={26} color={colors.primary} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setKeyboardEdit(true)}>
                                    <MaterialComIcons name={"square-edit-outline"} size={26} color={colors.primary} />
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                    <KeyboardAvoidingView
                        style={{ flex: 1 }}
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    >
                        <ScrollView
                            keyboardShouldPersistTaps={'handled'}
                            // keyboardDismissMode={'on-drag'}
                            bounces={false}
                            style={{ flex: 1 }}
                            contentContainerStyle={styles.container}
                            showsVerticalScrollIndicator={false}
                        >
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
                                        error={formik.errors.firstName}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                    />

                                    <FloatingLabelInput
                                        showAsterisk
                                        label={"Last Name"}
                                        value={formik.values.lastName}
                                        onChangeText={formik.handleChange('lastName')}
                                        onBlur={formik.handleBlur('lastName')}
                                        error={formik.touched.lastName && formik.errors.lastName ? formik.errors.lastName : undefined}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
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
                                            disabled={!keyboardEdit}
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
                                            disabled={!keyboardEdit}
                                        />
                                    </View>

                                    <FloatingLabelInput
                                        isContact
                                        showAsterisk
                                        icon="contacts-outline"
                                        label="Primary Phone number"
                                        value={formik.values.phone}
                                        onChangeText={(text) => {
                                            const formatted = formatEnteredPhoneNumber(text);
                                            formik.setFieldValue('phone', formatted);
                                        }}
                                        onBlur={formik.handleBlur('phone')}
                                        error={formik.touched.phone && formik.errors.phone ? formik.errors.phone : undefined}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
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
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                    />

                                    <FloatingLabelInput
                                        showAsterisk
                                        label="Email/Username"
                                        value={formik.values.email}
                                        onChangeText={formik.handleChange('email')}
                                        onBlur={formik.handleBlur('email')}
                                        error={formik.touched.email && formik.errors.email ? formik.errors.email : undefined}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                    />
                                    <View style={styles.agreementContainer}>
                                        <TouchableOpacity
                                            onPress={() => setTcStatus(!tcStatus)}
                                            style={styles.checkbox}
                                            disabled={!keyboardEdit}
                                        >
                                            <MaterialIcons
                                                name={tcStatus ? 'check-box' : 'check-box-outline-blank'}
                                                size={24}
                                                color={
                                                    !keyboardEdit
                                                        ? '#D9D9D9' // ✅ dim color if disabled
                                                        : tcStatus
                                                            ? colors.primary
                                                            : colors.black_light2
                                                }
                                            />
                                        </TouchableOpacity>
                                        <CustomText
                                            text="Notify the admin about the new changes"
                                            color={colors.black_light2}
                                            fontSize={16}
                                        />
                                    </View>

                                    <Text style={styles.errorText}>*Indicates a required Field</Text>
                                </View>

                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                    {keyboardEdit && (
                        <View style={styles.btnContainerStyle}>
                            <MainCustomButton
                                title={"Cancel"}
                                backgroundColor={colors.white}
                                onPress={() => { navigation.goBack() }}
                                style={styles.CustomButton1Style}
                                textStyle={{ color: colors.black }}
                                iconColor={colors.black}
                            />
                            <MainCustomButton
                                title={"Save"}
                                backgroundColor={formik.isValid ? colors.primary : colors.black_light2}
                                onPress={formik.handleSubmit}
                                style={styles.CustomButton2Style}
                                disabled={!formik.isValid}
                            />
                        </View>
                    )}
                </View>

                <Modal
                    visible={deleteModalVisible}
                    title={'Are you Sure?'}
                    modalType={'info'}
                    body={
                        <Text style={{ fontSize: 14, textAlign: 'center', color: colors.black, marginBottom: 10 }}>
                            Deleting the Group User{' '}
                            <Text style={{ fontWeight: 'bold' }}>
                                {userData?.first_name} {userData?.last_name}
                            </Text>{' '}
                            will permanently remove the user data and all the access to eREC
                        </Text>
                    }
                    actions={[
                        { label: 'Cancel', onPress: () => setDeleteModalVisible(false) },
                        { label: 'Yes, Delete', onPress: onHandleDeleteGroupApi, type: 'default' },
                    ]}
                    onClose={() => { }}
                />
                <LoaderComponent visible={isAddMemberLoading || isDeleteGroupLoading || isLoading} />
            </GradientBackground>
        </View>
    );

};

const styles = StyleSheet.create({
    container: {
        // flexGrow: 1,
        paddingVertical: 20,
        paddingHorizontal: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginTop: 15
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
        alignSelf: 'center'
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
        paddingBottom: 19,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 40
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
        // paddingHorizontal: 0,
        position: 'absolute',
        bottom: 10,
        alignItems: 'center',
        alignContent: 'center',
        // marginLeft: 20,
        gap: 10,
        // zIndex: 10,
        paddingHorizontal: 15,
        backgroundColor: 'white',
        marginBottom: Platform.OS === 'ios' ? 5 : 5
        // zIndex: 999999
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
        width: '50%',
        flex: 1,
    },
    CustomButton2Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        width: '50%',
        flex: 1,
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
        marginTop: 5
    },
});


export default EditGroupUser;