import React from "react";
import { Alert, Dimensions, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import GradientBackground from "../../../../components/GradientBackground";
import { useNavigation } from "@react-navigation/native";
import CustomText from "../../../../components/CustomText";
import { colors } from "../../../../themes/theme";
import { Icon } from "react-native-elements";
import GlobalAccordionComponent from "../../../../components/GlobalAccordionComponent";
import SchoolInfoDetails from "../../component/school-info-details";
import { useFormik } from "formik";
import GroupAdminInfoDetails from "../../component/group-admin-info-details";
import KeyboardAvoidingScrollView from "../../../../components/KeyboardAvoidingScrollView";
import { addSchoolInfoDetailSchema } from "../../../../validation-schema";
import Accordion from "../../../../components/Accordion";
import { useState } from "react";
import MainCustomButton from "../../../../components/mainButtonComponents/MainCustomButton";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCreateSchoolInfoMutation } from "../../../../api/Groupendpoints/Schoolsapi";
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../../utils/utils';
import LoaderComponent from "../../../../components/LoaderComponent";
import { useToast } from '../../../../contexts/ToastContext';

const AddNewSchoolInfo: React.FC = () => {
    const { showToast } = useToast();
    const [createSchoolInfo, { isLoading }] = useCreateSchoolInfoMutation();
    const navigation = useNavigation();
    const [expanded, setExpanded] = useState({
        schoolList: false,
        Addschoolgrp: false,
    });


    const formik = useFormik({
        initialValues: {
            schoolName: "",
            addressLine1: "",
            addressLine2: "",
            state: "",
            city: "",
            zipCode: "",
            zipCodeExt: "",
            primaryPhone: "",
            secondaryPhone: "",
            faxNumber: "",
            websiteUrl: "",
            // Group Admin Info ---
            firstName: "",
            lastName: "",
            emailAndUser: "",
            adminPrimaryPhone: "",
            adminSecondaryPhone: "",
            password: "",
            confirmPassword: "",
            groupAdminCheckStatus: false,
            selectedStateValues: "",
        },
        validationSchema: addSchoolInfoDetailSchema,
        validateOnMount: true,
        validateOnChange: true,
        validateOnBlur: true,
        onSubmit: async (values) => {

            try {
                const payload = {
                    schoolname: values.schoolName,
                    address_line1: values.addressLine1,
                    address_line2: values.addressLine2,
                    primary_zip_1: values.zipCode,
                    primary_zip_2: values.zipCodeExt,
                    // primary_state: values.state,
                    primary_state: values.selectedStateValues,
                    primary_city: values.city,
                    primary_phone: values.primaryPhone,
                    secondary_phone: values.secondaryPhone,
                    fax_number: values.faxNumber,
                    web_url: values.websiteUrl,
                    admin_first_name: values.firstName,
                    admin_last_name: values.lastName,
                    email: values.emailAndUser,
                    admin_primary_phone: values.adminPrimaryPhone,
                    admin_secondary_phone: values.adminSecondaryPhone,
                    notify_login: values.groupAdminCheckStatus ? 1 : 0,
                };

                const response = await createSchoolInfo(payload).unwrap();
                if (response?.status === "success") {
                    showToast({ message: "School created successfully!", type: "success" });
                    navigation.goBack();
                } else {
                    showToast({ message: response?.message || "Failed to create school", type: "error" });
                }
            } catch (error) {
                console.error("Creation failed:", error);
                showToast({ message: error.data?.message || "Failed to create school", type: "error" });
            }

        },
    });


    return (
        <View style={styles.container}>
            <GradientBackground>
                <View style={styles.container}>
                    <View style={styles.headerContainer}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon type={'material'} name={"arrow-back"} size={30} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            fontSize={18}
                            fontWeight={"bold"}
                            color={colors.black}
                            style={{ marginLeft: 12 }}
                            text={"Schools"}
                        />
                    </View>
                    <ScrollView
                        style={{ flex: 1 }}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ padding: 16 }}
                    >
                        <KeyboardAvoidingScrollView>
                            <View style={{ flex: 1 }}>
                                <Accordion title={"School Information"} icon={"school-outline"} isExpanded={expanded.schoolList}
                                    onToggle={() =>
                                        setExpanded(prev => ({ ...prev, schoolList: !prev.schoolList }))
                                    }>
                                    <View style={styles.horizontalLine} />
                                    <View style={styles.accordionContainer}>
                                        <SchoolInfoDetails formik={formik} isEditable={true} />

                                    </View>
                                </Accordion>

                                <Accordion title={"School Group Administrator Information"} icon={"account-outline"} isExpanded={expanded.Addschoolgrp}
                                    onToggle={() =>
                                        setExpanded(prev => ({ ...prev, Addschoolgrp: !prev.Addschoolgrp }))
                                    } >
                                    <View style={styles.horizontalLine} />
                                    <View style={styles.accordionContainer}>
                                        <GroupAdminInfoDetails formik={formik} isEditable={true} />
                                    </View>
                                </Accordion>
                            </View>

                        </KeyboardAvoidingScrollView>

                    </ScrollView>
                    <View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 15 }}>
                            <MainCustomButton
                                title="Cancel"
                                backgroundColor={colors.white}
                                onPress={() => navigation.goBack()}
                                style={styles.CustomButton1Style}
                                textStyle={{ color: colors.black }}
                            />
                            <MainCustomButton
                                title="Save & Continue"
                                backgroundColor={colors.primary}

                                style={styles.CustomButton2Style}
                                onPress={() => {
                                    // console.log("Button pressed");
                                    // console.log("Form isValid:", formik.isValid);
                                    // console.log("Form errors:", formik.errors);
                                    formik.handleSubmit();
                                }}
                                disabled={!formik.isValid || !formik.dirty}
                                loading={isLoading}
                            />
                        </View>
                    </View>
                </View>
                <LoaderComponent visible={isLoading} />
            </GradientBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 16,
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
    },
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
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        marginTop: 40,
    },
    accordionContainer: {
        // flex: 1,
        marginTop: 16,
        backgroundColor: colors.white,
    },
    checkbox: {
        width: 24,
        height: 24,
        marginRight: 10,
    },
});

export default AddNewSchoolInfo;