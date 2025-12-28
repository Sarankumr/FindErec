import { View, Text, TouchableOpacity, ViewStyle, StyleSheet, TextStyle, Switch, Platform, PermissionsAndroid, ScrollView, Keyboard } from 'react-native'
import React, { useMemo, useRef, useState } from 'react'
import GradientBackground from '../../../../../components/GradientBackground'
import { colors } from '../../../../../themes/theme'
import CustomText from '../../../../../components/CustomText';
import { Formik, FormikProps } from 'formik';
import KeyboardAvoidingScrollView from '../../../../../components/KeyboardAvoidingScrollView';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../../../navigation/RootStack';
import { useRoute, useNavigation } from '@react-navigation/native';
import CustomDropDown from '../../../../../components/CustomDropDown';
import { useDeleteAdminUserApiMutation, useEditAdminUserMutation } from '../../../../../api/Groupendpoints/Admingetapi';
import Toast from 'react-native-toast-message';
import { Modal as CustomAlertModal } from '../../../../homeScreens/component/CustomAlert';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useToast } from '../../../../../contexts/ToastContext';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store/store';
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../../../utils/utils';
import { administratorValidationSchema } from '../../../../../validation-schema/administrator/administrator';


type ValueProps = {
    title: string;
    firstName: string;
    lastName: string;
    email: string;
    homeContact: string;
    extension: string;
    admin: string;

};


const Primary = [
    { label: 'Yes', value: 'Yes' },
    { label: 'No', value: 'No' }
];


const Administratordelupdate: React.FC = () => {
    const [editAdminUser, { isLoading: isEditingAdmin }] = useEditAdminUserMutation();
    const [deleteAdminUserApi, { isLoading: isDeleteLoading }] = useDeleteAdminUserApiMutation();
    const { showToast } = useToast()
    const route = useRoute();
    const formRef = useRef<FormikProps<ValueProps>>(null);
    const userDetails = route.params?.userDetails;

    // console.log('Edit user:', userDetails);
    const [isEditing, setIsEditing] = useState(false);
    const [keyboardEdit, setKeyboardEdit] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [tcStatus, setTcStatus] = useState(false);

    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();


    const adminDropdownData = useSelector((state: RootState) => state.groupAdmin.adminAdministratorDropdownList);

    const titleDropdownList = useMemo(() => {
        return Array.isArray(adminDropdownData)
            ? adminDropdownData.map((tdList) => ({
                label: tdList.key,
                value: tdList.value,
            }))
            : [];
    }, [adminDropdownData]);


    const handleCancelPress = () => {
       setKeyboardEdit(false); 
       navigation.goBack(); 
    };


    const onHandleDeleteAdminApi = async () => {
        try {
            if (!userDetails?.user_id) {
                Toast.show({
                    type: 'error',
                    text1: 'Error',
                    text2: 'User ID is missing.',
                });
                return;
            }
            const response = await deleteAdminUserApi(userDetails.user_id).unwrap();
            if (response.status === "success") {
                showToast({ message: 'Profile deleted successfully', type: 'success' });
                setDeleteModalVisible(false);
                navigation.goBack();
            } else {
                showToast({ message: response.message ?? 'Failed to delete profile', type: 'error' });
                // console.log("API returned unsuccessful response", response);
            }
        } catch (error) {
            showToast({ message: error?.data?.message || 'Failed to delete profile', type: 'error' });
        }
    };


    const handleEditToggle = () => {
  setKeyboardEdit(!keyboardEdit);
  if (!keyboardEdit) {
    setTcStatus(true);
    // 🔁 Force revalidation when edit mode starts
    setTimeout(() => {
      formRef.current?.validateForm();
    }, 0);
  }
  if (keyboardEdit) {
    formRef.current?.handleSubmit();
  }
};



    const handleSubmit = async (values: any) => {
        try {
            const editData = {
                editUserId: userDetails?.user_id,
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                title: values.title,
                primary_admin: values.admin === "Yes" ? "1" : "0",
                primary_phone: values.homeContact,
                extension: values.extension,
                enable_access_comember: values.enableAccessCoMember === "Yes" ? "1" : "0",
            };

            const response = await editAdminUser(editData).unwrap();

            if (response.status === "success") {
                // console.log("Success", editData);
                navigation.goBack();
                showToast({ message: 'Profile updated successfully', type: 'success' });
            } else {
                showToast({ message: response?.message ?? 'Failed to update profile', type: 'error' });
                // console.log("API returned unsuccessful response", response);
            }
        } catch (error) {
            // console.log("Error editing data", error);
            showToast({ message: 'Profile Updation Error', type: 'error' });
        }
    };

 

    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={{
                    flexDirection: 'row',
                    // marginBottom: 15,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 20
                }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}>
                        <TouchableOpacity
                            style={{ padding: 5 }}
                            onPress={() => navigation.goBack()}
                        >
                            <MaterialIcons name="arrow-back" size={26} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            text="Administrators"
                            fontWeight={'bold'}
                            color={colors.black}
                            fontSize={18}
                        />
                    </View>
                    {!keyboardEdit && (
                        <View style={{
                            flexDirection: 'row',
                            marginBottom: 10,
                            alignItems: 'center',
                            gap: 10,
                        }}>
                            {userDetails?.primary_admin === "0" && (
                                <TouchableOpacity
                                    style={{ padding: 5 }} onPress={() => setDeleteModalVisible(true)}
                                >
                                    <AntDesign name="delete" size={26} color={colors.primary} />
                                </TouchableOpacity>)}

                            <TouchableOpacity
                                style={{ marginLeft: Platform.OS === 'ios' ? 0 : 0, marginRight: 5 }}
                                onPress={handleEditToggle}
                            >
                                <MaterialComIcons name="square-edit-outline" size={26} color={colors.primary} />
                            </TouchableOpacity>

                        </View>
                    )}
                </View>
                <Formik
                    innerRef={formRef}
                    initialValues={{
                        firstName: userDetails?.first_name || '',
                        lastName: userDetails?.last_name || '',
                        email: userDetails?.email || '',
                        homeContact: userDetails?.phone || '',
                        extension: userDetails?.ext || '',
                        title:  userDetails?.title || '',
                        admin: userDetails?.primary_admin === "1" ? "Yes" : "No",
                        enableAccessCoMember: "0",
                    }}
                    validationSchema={administratorValidationSchema}
                    onSubmit={handleSubmit}
                    validateOnMount
                    validateOnBlur={true}
                    validateOnChange={true} 
                    enableReinitialize>
                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        setTouched,
                        errors,
                        touched,
                        setFieldValue,
                        isValid,
                    }) => (
                        <>
                            <KeyboardAvoidingScrollView>

                                <View style={{
                                    padding: 16,
                                    // marginVertical:16,
                                    backgroundColor: colors.white,
                                    borderRadius: 10,
                                    marginVertical: 25,
                                }}>
                                    <View style={{
                                        flexDirection: 'row',
                                        marginBottom: 10,
                                        alignItems: 'center',
                                    }}>
                                        <View style={{ padding: 5 }}>
                                            <MaterialIcons name="person" size={26} color={colors.primary} style={{ marginRight: 8 }} />
                                        </View>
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
                                        showAsterisk
                                        inputStyle={{ backgroundColor: !isEditing ? colors.black_light2a : colors.white }}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        error={
                                            touched.firstName && errors.firstName
                                                ? errors.firstName
                                                : undefined
                                        }
                                    />
                                    <FloatingLabelInput
                                        label="Last Name"
                                         onChangeText={(text) => {
                                            handleChange('lastName')(text);
                                            setTouched({ ...touched, lastName: true });
                                        }}
                                        onBlur={handleBlur('lastName')}
                                        value={values.lastName}
                                        showAsterisk
                                        inputStyle={{ backgroundColor: !isEditing ? colors.black_light2a : colors.white }}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        error={
                                            touched.lastName && errors.lastName
                                                ? errors.lastName
                                                : undefined
                                        }
                                    />
                                  
                                       <FloatingLabelInput
                                            label="Email/Username"
                                            onChangeText={(text) => {
                                                handleChange('email')(text);
                                                setTouched({ ...touched, email: true });
                                            }}
                                            onBlur={handleBlur('email')}
                                            value={values.email}
                                            showAsterisk
                                            editable={keyboardEdit}
                                            backgroundColor={keyboardEdit ? 'white' : '#D9D9D9'}
                                            error={touched.email && errors.email ? errors.email : undefined}
                                            
                                            />
                                            
                                    <View style={{ marginTop: 10 }} />
                                    <CustomDropDown
                                        data={titleDropdownList}
                                        selectedItem={(item) => {
                                            setFieldValue('title', item.value);
                                            setTouched({ ...touched, title: true });
                                            setTimeout(() => {
                                                formRef.current?.validateForm();
                                            }, 0);
                                        }}
                                        showAsterisk
                                        label='Title'
                                        placeholder="Select title"
                                        value={values.title}
                                        disabled={!keyboardEdit}
                                    />


                                    <View style={{ marginTop: 15 }} />
                                    <CustomDropDown
                                        data={Primary}
                                        selectedItem={(item) => {
                                            setFieldValue('admin', item.value);
                                        }}
                                        showAsterisk
                                        label='Make Primary Admin'
                                        placeholder="Select Primary Admin"
                                        value={values.admin}
                                        disabled={!keyboardEdit}
                                    />
                                    <View style={{ marginTop: 10 }} />
                                    <FloatingLabelInput
                                        isContact
                                        label="Work Contact Number"
                                        onChangeText={(text) => {
                                            setFieldValue('homeContact', formatEnteredPhoneNumber(text));
                                            setTouched({ ...touched, homeContact: true });
                                        }}
                                        onBlur={handleBlur('homeContact')}
                                        value={values.homeContact}
                                        icon="contacts-outline"
                                        showAsterisk
                                        inputStyle={{ backgroundColor: !isEditing ? colors.black_light2a : colors.white }}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        onPressIcon={() => { }}
                                        error={
                                            touched.homeContact && errors.homeContact
                                                ? errors.homeContact
                                                : undefined
                                        }
                                        keyboardType="numeric"
                                    />
                                    <FloatingLabelInput
                                        label="Extension"
                                        // onChangeText={handleChange('extension')}
                                        onChangeText={(text) => {
                                                const numericText = text.replace(/\D/g, '');
                                                setFieldValue('extension', numericText);
                                            }}
                                        onBlur={handleBlur('extension')}
                                        value={values.extension}
                                        keyboardType="numeric"
                                        maxLength={8}
                                        editable={keyboardEdit}
                                        backgroundColor={
                                            keyboardEdit
                                                ? 'white'
                                                : '#D9D9D9'
                                        }
                                        inputStyle={{ backgroundColor: !isEditing ? colors.black_light2a : colors.white }}
                                        error={
                                            touched.extension && errors.extension
                                                ? errors.extension
                                                : undefined
                                        }
                                    />


                                    {keyboardEdit && (
                                        <View style={styles.agreementContainer}>
                                            <TouchableOpacity
                                                onPress={() => setTcStatus(!tcStatus)}
                                                style={styles.checkbox}>
                                                <MaterialIcons
                                                    name={
                                                        tcStatus ? 'check-box' : 'check-box-outline-blank'
                                                    }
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
                                    )}
                                    <CustomText
                                        text="*Indicates a required field"
                                        color={colors.primary}
                                        style={{ marginVertical: 20 }}
                                    />
                                </View>

                                <CustomAlertModal
                                    visible={deleteModalVisible}
                                    title="Are you Sure?"
                                    body={
                                        <View style={{ marginHorizontal: 20, marginBottom: 10 }}>
                                            <Text style={{ fontSize: 16, color: colors.black, textAlign: 'center' }}>
                                                Deleting the Admin User{' '}
                                                <Text style={{ fontWeight: 'bold' }}>
                                                    {userDetails?.first_name} {userDetails?.last_name}
                                                </Text>{' '}
                                                will permanently remove the user data and all access to eREC.
                                            </Text>
                                        </View>
                                    }
                                    actions={[
                                        { label: 'Cancel', onPress: () => setDeleteModalVisible(false) },
                                        { label: 'Yes, Delete', onPress: onHandleDeleteAdminApi, type: 'default' },
                                    ]}
                                    onClose={() => setDeleteModalVisible(false)}
                                />

                            </KeyboardAvoidingScrollView>
                            {keyboardEdit ? (
                                <View style={{ marginBottom: Platform.OS === 'ios' ? 20 : 5 }}>
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                    }}>
                                        <MainCustomButton
                                            title="Cancel"
                                            backgroundColor={colors.white}
                                            onPress={handleCancelPress}
                                            style={styles.CustomButton1Style}
                                            textStyle={{ color: colors.black }}
                                        />
                                        <MainCustomButton
                                            title="Save"
                                            backgroundColor={colors.primary}
                                            onPress={() => handleSubmit(values)}
                                            style={styles.CustomButton2Style}
                                            disabled={!isValid || isEditingAdmin || !keyboardEdit}

                                        // disabled={!isValid}
                                        />
                                    </View>
                                </View>
                            ) : null}
                        </>
                    )}
                </Formik>
            </View>
            <LoaderComponent visible={isDeleteLoading || isEditingAdmin} />
        </GradientBackground>
    )
}

const styles = StyleSheet.create({
    disabledInputWrapper: {
        backgroundColor: colors.black_light,
        borderRadius: 8,
        overflow: 'hidden',
    },
    container: {
        flex: 1,
        paddingHorizontal: 10,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10,
    } as ViewStyle,
    leftComponentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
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

export default Administratordelupdate