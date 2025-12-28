import React from "react";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { StyleSheet, View,TouchableOpacity,Text } from "react-native";
import FloatingLabelInput from "../../../components/FloatingLabelInput";
import { FormikProps } from "formik";
import { colors } from "../../../themes/theme";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Icon } from "react-native-elements";
import CustomText from "../../../components/CustomText";
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../utils/utils';

interface FormValues {
    firstName: string;
    lastName: string;
    emailAndUser: string;
    adminPrimaryPhone: string;
    adminSecondaryPhone: string;
    password: string;
    confirmPassword: string;
    schoolName: string;
    groupAdminCheckStatus: boolean;
    // School Info
    addressLine1?: string;
    addressLine2?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    zipCodeExt?: string;
    primaryPhone?: string;
    secondaryPhone?: string;
    faxNumber?: string;
    websiteUrl?: string;
}

interface GroupAdminInfoDetailsProps {
    formik: FormikProps<FormValues>;
    isEditable?: boolean;
}


const GroupAdminInfoDetails: React.FC<GroupAdminInfoDetailsProps> = ({
    formik,
    isEditable = false
}) => {


    const navigation = useNavigation();

    // Mock data for dropdowns - replace with your actual data
    const states = [
        { label: "California", value: "CA" },
        { label: "New York", value: "NY" },
        // Add more states as needed
    ];

    const countries = [
        { label: "United States", value: "US" },
        { label: "Canada", value: "CA" },
        // Add more countries as needed
    ];

     const [tcStatus, setTcStatus] = useState(true);
    return (
        <View style={styles.container}>
            <FloatingLabelInput
                showAsterisk
                 isDisable={!isEditable}
                 backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                label="Group Admin First Name"
              
               
               onChangeText={(text) => {
                    formik.handleChange("firstName")(text);
                    formik.setFieldTouched('firstName', true, true);
                }}
                onBlur={formik.handleBlur("firstName")}
                value={formik.values.firstName}
                keyboardType="default"
                maxLength={20}
                error={
                    formik.touched.firstName && formik.errors.firstName
                        ? formik.errors.firstName
                        : undefined
                }
            />
            <FloatingLabelInput
                showAsterisk
                label="Last Name"
                isDisable={!isEditable}
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
             
                 onChangeText={(text) => {
                    formik.handleChange("lastName")(text);
                    formik.setFieldTouched('lastName', true, true);
                }}
                onBlur={formik.handleBlur("lastName")}
                value={formik.values.lastName}
                 maxLength={20}
                keyboardType="default"
                error={
                    formik.touched.lastName && formik.errors.lastName
                        ? formik.errors.lastName
                        : undefined
                }
            />
            <FloatingLabelInput
                label="Email/username"
                 isDisable={!isEditable}
                 backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                showAsterisk             
                onChangeText={(text) => {
                    formik.handleChange("emailAndUser")(text);
                    formik.setFieldTouched('emailAndUser', true, true);
                }}
                onBlur={formik.handleBlur("emailAndUser")}
                value={formik.values.emailAndUser}
                keyboardType="default"
                error={
                    formik.touched.emailAndUser && formik.errors.emailAndUser
                        ? formik.errors.emailAndUser
                        : undefined
                }
            />

            <FloatingLabelInput
                isContact
                showAsterisk
                isDisable={!isEditable}
                icon="contacts-outline"
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                label="Primary phone number"
              
                 onChangeText={(text) => {
                    const formatted = formatEnteredPhoneNumber(text);
                    formik.setFieldValue("adminPrimaryPhone", formatted);
                }}
                onBlur={formik.handleBlur("adminPrimaryPhone")}
                value={formik.values.adminPrimaryPhone}
                keyboardType="phone-pad"
                error={
                    formik.touched.adminPrimaryPhone && formik.errors.adminPrimaryPhone
                        ? formik.errors.adminPrimaryPhone
                        : undefined
                }
            />

            <FloatingLabelInput
                isContact
                isDisable={!isEditable}
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                icon="contacts-outline"
                label="Secondary Phone Number"
              
                onChangeText={(text) => {
                    const formatted = formatEnteredPhoneNumber(text);
                    formik.setFieldValue("adminSecondaryPhone", formatted);
                }}
                onBlur={formik.handleBlur("adminSecondaryPhone")}
                value={formik.values.adminSecondaryPhone}
                keyboardType="phone-pad"
                error={
                    formik.touched.adminSecondaryPhone && formik.errors.adminSecondaryPhone
                        ? formik.errors.adminSecondaryPhone
                        : undefined
                }
            />

            {/* <FloatingLabelInput
                isPassword
                isDisable={!isEditable}
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                label="Set Password"
                
                placeholder="Enter Set Password"
                onChangeText={formik.handleChange("password")}
                onBlur={formik.handleBlur("password")}
                value={formik.values.password}
                // keyboardType="phone-pad"
                error={
                    formik.touched.password && formik.errors.password
                        ? formik.errors.password
                        : undefined
                }
            />

            <FloatingLabelInput
                isPassword
                 isDisable={!isEditable}
                 backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                label="Confirm Password"
                placeholder="Enter Confirm Password"
                
                onChangeText={formik.handleChange("confirmPassword")}
                onBlur={formik.handleBlur("confirmPassword")}
                value={formik.values.confirmPassword}
                keyboardType="url"
                error={
                    formik.touched.confirmPassword && formik.errors.confirmPassword
                        ? formik.errors.confirmPassword
                        : undefined
                }
            /> */}

            <View style={styles.checkBoxContainer}>
                {/* <Icon   
                    size={29}
                    name={
                        !formik.values.groupAdminCheckStatus 
                        ? "checkbox-blank-outline" : "checkbox-marked"
                    }
                    type={"material-community"}
                    color={colors.primary}
                    containerStyle={{ marginRight: 2 }}
                    onPress={() => {
                        formik.setFieldValue("groupAdminCheckStatus", !formik.values.groupAdminCheckStatus);
                    }}
                /> */}
             
                <TouchableOpacity 
                onPress={() => isEditable && setTcStatus(!tcStatus)} 
                style={styles.checkbox}
                disabled={!isEditable}
                >
                <MaterialIcons
                    name={tcStatus ? 'check-box' : 'check-box-outline-blank'}
                    size={24}
                    color={tcStatus ? colors.primary : (!isEditable ? colors.black_light2a : colors.black_light2)}
                />
                </TouchableOpacity>
                  <CustomText
                                                                 text="Notify the School Admin to login to the eREC account"
                                                                 color={colors.black_light2}
                                                                 fontSize={16}
                                                             />
              
            </View>

            <Text style={styles.requiredFieldText}>
                *Indicates a required field
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // flex: 1,
    },
    zipCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '50%',
    },
    dashStyle: {
        marginHorizontal: 8,
        fontSize: 18,
        alignSelf: 'center'
    },
    requiredFieldText:{
        fontSize: 15,
        color: colors.primary,
        marginTop: 10,
        marginBottom: 10,
    },
     checkbox: {
        width: 24,
        height: 24,
        marginRight: 10,
    },
    checkBoxContainer: {
        flexDirection: "row",
        marginVertical: 10,
    },
    checkBoxTextStyle: {
        fontSize: 16,
        color: colors.black,
        marginLeft: 8,
        fontWeight: "500",
    },
});

export default GroupAdminInfoDetails;