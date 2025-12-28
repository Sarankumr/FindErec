import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import GradientBackground from "../../../../components/GradientBackground";
import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";
import { TouchableOpacity } from "react-native";
import CustomText from "../../../../components/CustomText";
import FloatingLabelInput from "../../../../components/FloatingLabelInput";
import KeyboardAvoidingScrollView from "../../../../components/KeyboardAvoidingScrollView";
import GlobalAccordionComponent from "../../../../components/GlobalAccordionComponent";
import { Dropdown } from "react-native-element-dropdown";
import { colors } from "../../../../themes/theme";
import MainCustomButton from "../../../../components/mainButtonComponents/MainCustomButton";
import { DistrictGeneralInfoValSchema } from "../../../../validation-schema";
import Icon from 'react-native-vector-icons/MaterialIcons';
import Material from 'react-native-vector-icons/MaterialIcons';
import CustomDropDown from "../../../../components/dropdown/CustomDropDown";

type Props = {
    onNext: () => void;
    onPrevious: () => void;
};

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

const Relationships = [
    { label: 'Son', value: 'son' },
    { label: 'Father', value: 'father' },
    { label: 'Mother', value: 'mother' },
];

const States = [
    { label: 'California', value: 'CA' },
    { label: 'Texas', value: 'TX' },
    { label: 'New York', value: 'NY' },
];

const AccountType = [
    { label: 'School - Public', value: 'CA' },
    { label: 'School - Private', value: 'TX' },
    { label: 'Child Care Centres', value: 'NY' },
];

const Cities = [
    { label: 'Los Angeles', value: 'LA' },
    { label: 'Houston', value: 'HOU' },
    { label: 'New York City', value: 'NYC' },
];

const childMemberData = [];


const DistrictGeneralInfo: React.FC<Props> = ({ onNext, onPrevious }) => {


    const navigation = useNavigation();


    // State declarations
    const [stateDatalist, setStateDatalist] = useState([]);
    const [cityDatalist, setCityDatalist] = useState([]);
    const [selectedState, setSelectedState] = useState('');


    // Initial values
    const initialValues = {
        schoolName: '',
        city: '',
        AccTypeValue: '',
        addressLine1: '',
        addressLine2: '',
        state: '',
        zipcode: '',
        number: '',
        secondarynumber: '',
        isSameAsPrimary: true, 
        billingAddressLine1: '',
        billingAddressLine2: '',
        billingState: '',
        billingCity: '',
        billingZipcode: '',
        billingNumber: '',
        faxnumber: '',
        websiteurl: ''
    };



    // Formik hook
    const formik = useFormik({
        initialValues: initialValues,
        validationSchema: DistrictGeneralInfoValSchema,
        onSubmit: values => {
            // If billing address is same as primary, copy those values
            if (values.isSameAsPrimary) {
                values.billingAddressLine1 = values.addressLine1;
                values.billingAddressLine2 = values.addressLine2;
                values.billingState = values.state;
                values.billingCity = values.city;
                values.billingZipcode = values.zipcode;
            }
            // Handle form submission
            handleOnSubmit(values);
        },
        validateOnMount: true,
        validateOnBlur: true,
        enableReinitialize: true
    });


    const handleCheckboxToggle = () => {
        formik.setFieldValue('isSameAsPrimary', !formik.values.isSameAsPrimary);
    };



    const handleOnSubmit = (values: ValueProps) => {
        const data = {
            dateOfBirth: values.dateOfBirth,
            Addressline1: values.Addressline1,
            homeNo: values.homeNo,
            zipCode: values.zipCode,
            city: values.city,
            state: values.state,
            mobileNo: values.mobileNo,
            workNo: values.workNo,
            // Add other fields as needed
        };
        onNext();
    };



    const handleSubmited = async () => {
        await formik.validateForm();
        if (Object.keys(formik.errors || {}).length > 0) {
            // console.log('Validation Errors:', formik.errors);
            return;
        }
        navigation.navigate('Accountsum');
    };

    // API calls
    useEffect(() => { statelist(); }, []);

    // Set default state value
    useEffect(() => {
        if (selectedState) citylist();
    }, [selectedState]);


    const statelist = async () => {
        try {
            const stateresponse = await axios.get('https://finderec.azurewebsites.net/api/states', {
                params: { optionValue: "general" }
            });
            const formatResponse = stateresponse.data.data.map((item: any) => ({
                label: item.state_name,
                value: item.state_code
            }));
            setStateDatalist(formatResponse);
        } catch (error) {
            console.error("Error fetching states:", error);
        }
    };

    const citylist = async () => {
        try {
            const cityresponse = await axios.get('https://finderec.azurewebsites.net/api/cities', {
                params: { optionValue: "general", state: formik.values.state }
            });
            const formatResponse = cityresponse.data.map((item: any) => ({
                label: item.name,
                value: item.name
            }));
            setCityDatalist(formatResponse);
        } catch (error) {
            console.error("Error fetching cities:", error);
        }
    };

    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={styles.topheader}>
                    {/* Header content */}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText
                        style={{ marginLeft: 12 }}
                        text="District Enrollment"
                        fontSize={18}
                        fontWeight="bold"
                        color={colors.black}
                    />
                </View>

                <View style={styles.smallCard}>
                    <FloatingLabelInput
                        showAsterisk
                        label="School Name"
                        value={formik.values.schoolName}
                        backgroundColor="#D9D9D9"
                        onChangeText={formik.handleChange('schoolName')}
                        onBlur={formik.handleBlur('schoolName')}
                        error={formik.touched.schoolName && formik.errors.schoolName ? formik.errors.schoolName : undefined}
                        placeholder="Enter School Name"
                        maxLength={50}
                    />
                </View>

                <KeyboardAvoidingScrollView>
                    {/* General Information Section */}
                    <GlobalAccordionComponent title="General Information" icon="error-outline" horizontalLine>
                        <View>
                            <View style={styles.dropdownContainer}>
                                <CustomDropDown
                                    label={"City"}
                                    showAsterisk
                                    errorMsg={formik.touched.city && formik.errors.city ? formik.errors.city : undefined}
                                    data={cityDatalist}
                                    value={formik.values.city}
                                    placeholder={'Select City...'}
                                    selectedItem={item => {
                                        formik.setFieldValue('city', item.value);
                                    }}
                                />

                                <CustomDropDown
                                    label={"Account Type"}
                                    showAsterisk
                                    errorMsg={formik.touched.AccTypeValue && formik.errors.AccTypeValue ? formik.errors.AccTypeValue : undefined}
                                    data={AccountType}
                                    value={formik.values.AccTypeValue}
                                    placeholder={'Select Account Type...'}
                                    selectedItem={item => {
                                        formik.setFieldValue('AccTypeValue', item.label);
                                    }}
                                />
                            </View>
                        </View>
                    </GlobalAccordionComponent>

                    {/* Primary Address Section */}
                    <GlobalAccordionComponent title="Primary Address" icon="location-pin" horizontalLine>
                        <View style={{}}>
                            <FloatingLabelInput
                                showAsterisk
                                label="Address Line 1"
                                placeholder="Address Line 1"
                                onChangeText={formik.handleChange('addressLine1')}
                                onBlur={formik.handleBlur('addressLine1')}
                                value={formik.values.addressLine1}
                                error={formik.touched.addressLine1 && formik.errors.addressLine1 ? formik.errors.addressLine1 : undefined}
                            />
                            <FloatingLabelInput
                                label="Address Line 2"
                                placeholder="Address Line 2"
                                onChangeText={formik.handleChange('addressLine2')}
                                onBlur={formik.handleBlur('addressLine2')}
                                value={formik.values.addressLine2}
                                error={formik.touched.addressLine2 && formik.errors.addressLine2 ? formik.errors.addressLine2 : undefined}
                            />

                            <View style={styles.dropdownContainer}>
                                <CustomDropDown
                                    label={"State"}
                                    showAsterisk
                                    errorMsg={formik.touched.state && formik.errors.state ? formik.errors.state : undefined}
                                    data={stateDatalist}
                                    value={formik.values.state}
                                    placeholder={'Select State'}
                                    selectedItem={item => {
                                        formik.setFieldValue('state', item.value);
                                    }}
                                />

                                <CustomDropDown
                                    label={"City"}
                                    showAsterisk
                                    errorMsg={formik.touched.city && formik.errors.city ? formik.errors.city : undefined}
                                    data={cityDatalist}
                                    value={formik.values.city}
                                    placeholder={'Select City...'}
                                    selectedItem={item => {
                                        formik.setFieldValue('city', item.value);
                                    }}
                                />
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                                <View style={{ flex: 1 }}>
                                    <FloatingLabelInput
                                        label="Zipcode"
                                        placeholder="0007"
                                        onChangeText={formik.handleChange('zipcode')}
                                        onBlur={formik.handleBlur('zipcode')}
                                        value={formik.values.zipcode}
                                        showAsterisk
                                        error={formik.touched.zipcode ? formik.errors.zipcode : undefined}
                                        keyboardType="numeric"
                                        maxLength={5}
                                    />
                                </View>

                                <View style={{ width: 10, height: 1, backgroundColor: 'black', marginHorizontal: 10 }} />

                                <View style={{ flex: 1 }}>
                                    <FloatingLabelInput
                                        label="E.g. 0007"
                                        onChangeText={() => null}
                                        value=""
                                    />
                                </View>
                            </View>

                            <FloatingLabelInput
                                isContact
                                label="Primary Phone Number"
                                placeholder="(000) 000-0000"
                                onChangeText={formik.handleChange('number')}
                                onBlur={formik.handleBlur('number')}
                                value={formik.values.number}
                                showAsterisk
                                icon="contacts-outline"
                                error={formik.touched.number && formik.errors.number ? formik.errors.number : undefined}
                            />

                            <FloatingLabelInput
                                isContact
                                label="Secondary Phone Number"
                                placeholder="(000) 000-0000"
                                onChangeText={formik.handleChange('secondarynumber')}
                                onBlur={formik.handleBlur('secondarynumber')}
                                value={formik.values.secondarynumber}
                                icon="contacts-outline"
                                error={formik.touched.secondarynumber && formik.errors.secondarynumber ? formik.errors.secondarynumber : undefined}
                            />

                            <CustomText
                                text="*Indicates a required field"
                                color={colors.primary}
                                style={{ marginVertical: 20 }}
                            />
                        </View>
                    </GlobalAccordionComponent>

                    {/* Billing Address Section */}
                    <GlobalAccordionComponent title="Billing Address" icon="attach-money" horizontalLine>
                        <>
                            {!formik.values.isSameAsPrimary && (
                                <>
                                    <FloatingLabelInput
                                        label="Address Line 1"
                                        placeholder="Address Line 1"
                                        onChangeText={formik.handleChange('billingAddressLine1')}
                                        onBlur={formik.handleBlur('billingAddressLine1')}
                                        value={formik.values.billingAddressLine1}
                                        showAsterisk
                                        error={formik.touched.billingAddressLine1 && formik.errors.billingAddressLine1 ? formik.errors.billingAddressLine1 : undefined}
                                    />

                                    <FloatingLabelInput
                                        label="Address Line 2"
                                        placeholder="Address Line 2"
                                        onChangeText={formik.handleChange('billingAddressLine2')}
                                        onBlur={formik.handleBlur('billingAddressLine2')}
                                        value={formik.values.billingAddressLine2}
                                        error={formik.touched.billingAddressLine2 && formik.errors.billingAddressLine2 ? formik.errors.billingAddressLine2 : undefined}
                                    />

                                    <View style={styles.dropdownContainer}>
                                        <CustomDropDown
                                            label={"State"}
                                            showAsterisk
                                            errorMsg={formik.touched.billingState && formik.errors.billingState ? formik.errors.billingState : undefined}
                                            data={stateDatalist}
                                            value={formik.values.billingState}
                                            placeholder={'Select State'}
                                            selectedItem={item => {
                                                formik.setFieldValue('billingState', item.label);
                                            }}
                                        />

                                        <CustomDropDown
                                            label={"City"}
                                            showAsterisk
                                            errorMsg={formik.touched.billingCity && formik.errors.billingCity ? formik.errors.billingCity : undefined}
                                            data={cityDatalist}
                                            value={formik.values.billingCity}
                                            placeholder={'Select City...'}
                                            selectedItem={item => {
                                                formik.setFieldValue('billingCity', item.label);
                                            }}
                                        />
                                    </View>

                                    <View style={{ flexDirection: 'row', width: '50%' }}>
                                        <View style={{ width: '93%' }}>
                                            <FloatingLabelInput
                                                label="Zipcode"
                                                placeholder="0007"
                                                keyboardType="numeric"
                                                maxLength={5}
                                                onChangeText={formik.handleChange('billingZipcode')}
                                                onBlur={formik.handleBlur('billingZipcode')}
                                                value={formik.values.billingZipcode}
                                                showAsterisk
                                                error={formik.touched.billingZipcode && formik.errors.billingZipcode ? formik.errors.billingZipcode : undefined}
                                            />
                                        </View>
                                        <Text style={{ marginHorizontal: 8, fontSize: 18, alignSelf: 'center' }}>-</Text>
                                        <View style={{ width: '93%' }}>
                                            <FloatingLabelInput
                                                label="E.g. 0007"
                                                onChangeText={() => null}
                                                value=""
                                            />
                                        </View>
                                    </View>

                                    <FloatingLabelInput
                                        isContact
                                        label="Phone Number"
                                        placeholder="(000) 000-0000"
                                        onChangeText={formik.handleChange('billingNumber')}
                                        onBlur={formik.handleBlur('billingNumber')}
                                        value={formik.values.billingNumber}
                                        icon="contacts-outline"
                                        error={formik.touched.billingNumber && formik.errors.billingNumber ? formik.errors.billingNumber : undefined}
                                    />
                                </>
                            )}

                            <View style={styles.agreementContainer}>
                                <TouchableOpacity
                                    onPress={handleCheckboxToggle}
                                    style={styles.checkbox}>
                                    <Material
                                        size={24}
                                        name={formik.values.isSameAsPrimary ? 'check-box' : 'check-box-outline-blank'}
                                        color={formik.values.isSameAsPrimary ? colors.primary : colors.black_light2}
                                    />
                                </TouchableOpacity>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <CustomText
                                        text="Same as Primary Address "
                                        color={colors.black_light2}
                                        fontSize={16}
                                    />
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row' }}>
                                <CustomText
                                    text={'OR'}
                                    color={'grey'}
                                    fontSize={16}
                                    fontWeight={'bold'}
                                    style={{ marginTop: 18 }}
                                />
                                <TouchableOpacity
                                    style={{ marginLeft: 10 }}
                                    onPress={handleCheckboxToggle}
                                >
                                    <CustomText
                                        text={'Add New Billing Address'}
                                        color={colors.primary}
                                        fontSize={16}
                                        fontWeight={'bold'}
                                        style={{
                                            marginTop: 18,
                                            textDecorationLine: 'underline',
                                        }}
                                    />
                                </TouchableOpacity>
                            </View>
                        </>
                    </GlobalAccordionComponent>

                    {/* Other Information Section */}
                    <GlobalAccordionComponent title="Other Information" icon="error-outline" horizontalLine>
                        <>
                            <FloatingLabelInput
                                label="Enter Fax Number"
                                onChangeText={formik.handleChange('faxnumber')}
                                placeholder='(000) 000-0000'
                                onBlur={formik.handleBlur('faxnumber')}
                                value={formik.values.faxnumber}
                                error={formik.touched.faxnumber && formik.errors.faxnumber ? formik.errors.faxnumber : undefined}
                            />
                            <FloatingLabelInput
                                label="Enter Website URL"
                                onChangeText={formik.handleChange('websiteurl')}
                                placeholder='https://example.com'
                                onBlur={formik.handleBlur('websiteurl')}
                                value={formik.values.websiteurl}
                                error={formik.touched.websiteurl && formik.errors.websiteurl ? formik.errors.websiteurl : undefined}
                            />
                        </>
                    </GlobalAccordionComponent>
                </KeyboardAvoidingScrollView>

                {/* Buttons */}
                <View>
                    <View style={{ zIndex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
                        <MainCustomButton
                            title={"Cancel"}
                            onPress={onPrevious}
                            backgroundColor={colors.white}
                            style={styles.CustomButton1Style}
                            textStyle={{ color: colors.black }}
                        />
                        <MainCustomButton
                            title={"Save & Continue"}
                            onPress={formik.handleSubmit}
                            backgroundColor={colors.primary}
                            style={styles.CustomButton2Style}
                            // disabled={!formik.isValid}
                        />
                    </View>
                </View>
            </View>
        </GradientBackground>
    );
};



const styles = StyleSheet.create({

    container: {
        flex: 1,
        padding: 16,
    } as ViewStyle,
    topheader: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginVertical: 20,
    },
    logo: {
        marginRight: 17,
        width: '50%',
        height: '100%',
        resizeMode: 'cover',
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
    },
    smallCard: {
        marginVertical: 10,
        backgroundColor: '#f9f9f9',
        paddingBottom: 15,
        padding: 7,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        justifyContent: 'center',
        paddingHorizontal: 17,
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
        gap: 15,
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
        marginVertical: 5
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
});

export default DistrictGeneralInfo;