import React from "react";
import { useNavigation } from "@react-navigation/native";
import { StyleSheet, View, Text } from "react-native";
import FloatingLabelInput from "../../../components/FloatingLabelInput";
import CustomDropDown from "../../../components/CustomDropDown";
import { FormikProps } from "formik";
import { colors } from "../../../themes/theme";
import { useDispatch, useSelector } from "react-redux";
import { fetchStates, fetchCities } from '../../../api/Groupendpoints/Stateslice';
import { RootState } from "../../../store/store";
import { useEffect } from "react";
import { formatEnteredPhoneNumber, statusBarHeight } from '../../../utils/utils';
import CustomText from "../../../components/CustomText";
import { Icon } from "react-native-elements";
interface FormValues {
    schoolName: string;
    addressLine1: string;
    addressLine2: string;
    state: string;
    country: string;
    zipCode: string;
    zipCodeExt: string;
    primaryPhone: string;
    secondaryPhone: string;
    faxNumber: string;
    websiteUrl: string;
    city: string;
    // Group Admin Info
    firstName?: string;
    lastName?: string;
    emailAndUser?: string;
    adminPrimaryPhone?: string;
    adminSecondaryPhone?: string;
    password?: string;
    confirmPassword?: string;
    groupAdminCheckStatus?: boolean;
}

interface SchoolInfoDetailsProps {
    formik: FormikProps<FormValues>;
    isEditable?: boolean;
}


const SchoolInfoDetails: React.FC<SchoolInfoDetailsProps> = ({
    formik,
    isEditable = false
}) => {

   const dispatch = useDispatch();
    const { states, cities, loadingCities } = useSelector((state: RootState) => state.states);
    // console.log(states,"States:===>>>>>", cities, loadingCities);

   useEffect(() => {
        dispatch(fetchStates());
    }, [dispatch]);

    
    useEffect(() => {
        if (formik.values.state) {
            dispatch(fetchCities({
                stateCode: formik.values.state,
                optionValue: 'general'
            }));
        }
    }, [dispatch, formik.values.state]);

    const navigation = useNavigation();

    
     const stateOptions = states.map(state => ({
        label: state.state_name,
        value: state.state_code
    }));

   
    const cityOptions = cities.map(city => ({
        label: city.name,
        value: city.name
    }));
// console.log("formik==>>", formik.values)
    return (
        <View style={styles.container}>
           <FloatingLabelInput
            label="School Name"
            showAsterisk
            isDisable={!isEditable}  
            backgroundColor={!isEditable ? colors.black_light3 : "#fff"} 
            onChangeText={(text) => {
                formik.handleChange("schoolName")(text); 
                formik.setFieldTouched('schoolName', true);
            }}
            onBlur={formik.handleBlur("schoolName")}
            value={formik.values.schoolName.toUpperCase()} 
            keyboardType="default"
            error={
                formik.touched.schoolName && formik.errors.schoolName
                    ? formik.errors.schoolName
                    : undefined
            }
        />
            <FloatingLabelInput
                label="Address Line 1"
                showAsterisk
                
                isDisable={!isEditable}  
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"} 
               
                onChangeText={(text) => {
                    formik.handleChange("addressLine1")(text);
                    formik.setFieldTouched('addressLine1', true, true);
                }}
                onBlur={formik.handleBlur("addressLine1")}
                value={formik.values.addressLine1}
                keyboardType="default"
                error={
                    formik.touched.addressLine1 && formik.errors.addressLine1
                        ? formik.errors.addressLine1
                        : undefined
                }
            />
            
            <FloatingLabelInput
                label="Address Line 2"               
                isDisable={!isEditable}  
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"} 
               
                onChangeText={(text) => {
                    formik.handleChange("addressLine2")(text);
                    formik.setFieldTouched('addressLine2', true, true);
                }}
                onBlur={formik.handleBlur("addressLine2")}
                value={formik.values.addressLine2}
                keyboardType="default"
                error={
                    formik.touched.addressLine2 && formik.errors.addressLine2
                        ? formik.errors.addressLine2
                        : undefined
                }
            />

            <View 
                style={{ 
                    height: formik.errors.state ? 110 : 100 
                }}
             >
                <CustomDropDown
                    showAsterisk
                    label="State"
                    disabled={!isEditable}
                    backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                    data={stateOptions}
                    selectedItem={(item) => {
                        formik.setFieldValue("state", item.label); // store code
                        formik.setFieldValue("city", "")
                        formik.setFieldValue("selectedStateValues", item.value); // store code for later use
                    }}
                    // 👇 show label instead of code
                    value={
                        formik.values.state
                    }
                    errorMsg={
                        formik.touched.state && formik.errors.state
                            ? formik.errors.state
                            : undefined
                    }
                />


            </View>
            <View                 
                style={{ 
                    height: formik.errors.country ? 120 : 100 
                }}>
                <CustomDropDown
            showAsterisk
            label="City"
             disabled={!isEditable}
             backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
           
            data={cityOptions}
            selectedItem={(item) => formik.setFieldValue("city", item.value)}
            value={formik.values.city}
            errorMsg={
                formik.touched.city && formik.errors.city
                    ? formik.errors.city
                    : undefined
            }
           
            loading={loadingCities}
        />
            </View>

            <View style={styles.zipCodeContainer}>
                <View style={{ width: '95%' }}>
                    <FloatingLabelInput
                        label="Zipcode"
                        isDisable={!isEditable} 
                        backgroundColor={!isEditable ? colors.black_light3 : "#fff"} 
                        onChangeText={(text) => {
                            formik.handleChange("zipCode")(text);
                            formik.setFieldTouched('zipCode', true, true);
                        }}
                        onBlur={formik.handleBlur("zipCode")}
                        showAsterisk
                        value={formik.values.zipCode}
                        keyboardType="numeric"
                        error={
                            formik.touched.zipCode && formik.errors.zipCode
                                ? formik.errors.zipCode
                                : undefined
                        }
                        maxLength={5}
                    />
                </View>
                <View style={{ justifyContent: 'center', paddingHorizontal: 5 }}>
                        <CustomText text="-" fontSize={20} />
                      </View>
                <View style={{ width: '93%' }}>
                  <FloatingLabelInput
                    maxLength={4}
                    isDisable={!isEditable}
                    backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                    label={"E.g. 0007"}
                   onChangeText={(text) => {
  const numericText = text.replace(/\D/g, '');
  formik.setFieldValue("zipCodeExt", numericText); 
  formik.setFieldTouched('zipCodeExt', true, false);
}}
                    onBlur={formik.handleBlur("zipCodeExt")}
                    value={formik.values.zipCodeExt || ''} 
                    keyboardType="numeric"
                    error={
                        formik.touched.zipCodeExt && formik.errors.zipCodeExt
                            ? formik.errors.zipCodeExt
                            : undefined
                    }
                />
                </View>
            </View>

            <FloatingLabelInput
                isContact
                showAsterisk
                isDisable={!isEditable}  
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"} 
                icon="contacts-outline"
                label="Primary phone number"
              
                 onChangeText={(text) => {
                const formatted = formatEnteredPhoneNumber(text);
                formik.setFieldValue("primaryPhone", formatted);
                formik.setFieldTouched("primaryPhone", true, true);
                
            }}
                onBlur={formik.handleBlur("primaryPhone")}
                value={formik.values.primaryPhone}
                keyboardType="phone-pad"
                error={
                    formik.touched.primaryPhone && formik.errors.primaryPhone
                        ? formik.errors.primaryPhone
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
                formik.setFieldValue("secondaryPhone", formatted);
                formik.setFieldTouched('secondaryPhone', true, true);
            }}
                onBlur={formik.handleBlur("secondaryPhone")}
                value={formik.values.secondaryPhone}
                keyboardType="phone-pad"
                error={
                    formik.touched.secondaryPhone && formik.errors.secondaryPhone
                        ? formik.errors.secondaryPhone
                        : undefined
                }
            />

            <FloatingLabelInput
                label="Fax Number"
               isDisable={!isEditable} 
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
                
                onChangeText={(text) => {
                    const formatted = formatEnteredPhoneNumber(text);
                    formik.setFieldValue("faxNumber", formatted);
                    formik.setFieldTouched('faxNumber', true, true);
                }}
                onBlur={formik.handleBlur("faxNumber")}
                value={formik.values.faxNumber}
                keyboardType="phone-pad"
                maxLength={12}
                error={
                    formik.touched.faxNumber && formik.errors.faxNumber
                        ? formik.errors.faxNumber
                        : undefined
                }
            />
            <FloatingLabelInput
                label="Website URL"
                isDisable={!isEditable}  
                backgroundColor={!isEditable ? colors.black_light3 : "#fff"}
               
                onChangeText={(text) => {
                    formik.handleChange("websiteUrl")(text);
                    formik.setFieldTouched('websiteUrl', true, true);
                }}
                onBlur={formik.handleBlur("websiteUrl")}
                value={formik.values.websiteUrl}
                keyboardType="url"
                error={
                    formik.touched.websiteUrl && formik.errors.websiteUrl
                        ? formik.errors.websiteUrl
                        : undefined
                }
            />
        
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
        marginTop: -15,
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
    }   
});

export default SchoolInfoDetails;