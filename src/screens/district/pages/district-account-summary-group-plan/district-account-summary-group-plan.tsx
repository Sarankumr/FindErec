import React, { useState } from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    Text,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import GradientBackground from '../../../../components/GradientBackground';
import CustomText from '../../../../components/CustomText';
import { colors } from '../../../../themes/theme';
import FloatingLabelInput from '../../../../components/FloatingLabelInput';
import MainCustomButton from '../../../../components/mainButtonComponents/MainCustomButton';
import { useFormik } from 'formik';
import CustomDropDown from '../../../../components/CustomDropDown';
import { DistrictAccountSummarySchema } from '../../../../validation-schema/account-summary/account-summary';



const DistrictAccountSummaryGroupPlan = ({ navigation }) => {





    const options = [
        {
          id: 'group_plan',
          label: 'Group Plan',
          description:
            'Group Plans are based on the total number of members you expect within your organization. Select the maximum number of memberships, including student body and workers. Then upgrade to a plan at any time.',
        },
        {
          id: 'promotion',
          label: 'Promotion',
          description:
            'Not sure yet? For a limited time and limited number of memberships, you can try eREC on a trial basis. Then upgrade to a plan at any time.',
        },
      ];
    

    const plans = [
        { id: 'plan_1000', label: 'Plan 1000 for 1000 members' },
        { id: 'plan_100', label: 'Plan for 100 members' },
    ];

    const formik = useFormik({
        initialValues: {
            districtName: '',
            accountType: '',
            accountTypeId: '',
            accountPlan: '',
            accountMemberPrice: '',
            isSelectedMember: false,
        },
        validationSchema: DistrictAccountSummarySchema,
        onSubmit: values => {
            // console.log('Form values:', values);
            navigation.navigate('Payment');
        },
    });

    const handleOnSubmit = (values) => {
        // console.log('Form values:', values);
        // Perform any additional actions with the form values
    }


    return (
        <GradientBackground>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={{ flex: 1, padding: 15 }}>
                    <View style={styles.topheader}>
                        <Image source={require('../../../../assets/images/logoerec.png')} style={styles.logo} />
                        <Icon name="menu" size={30} color={colors.primary} style={styles.hamburgerIcon} />
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', marginTop: 10 }}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon name="arrow-back" size={30} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            style={{ marginLeft: 12 }}
                            text="Account Summary"
                            fontSize={18}
                            fontWeight="bold"
                            color={colors.black}
                        />
                    </View>

                    <View style={styles.smallCard}>
                        <FloatingLabelInput
                            showAsterisk
                            label="District Name"
                            value={formik.values.districtName}
                            backgroundColor="#D9D9D9"
                            onChangeText={formik.handleChange('districtName')}
                            onBlur={formik.handleBlur('districtName')}
                            error={formik.touched.districtName && formik.errors.districtName ? formik.errors.districtName : undefined}
                            placeholder="Enter School Name"
                            maxLength={50}
                        />
                    </View>
                    <View style={{}}>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ flexGrow: 1, paddingBottom: 500 }}>
                            <View style={styles.cardContainer}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                                    <Icon name="book" size={26} color={colors.primary} style={{ marginRight: 10 }} />
                                    <CustomText
                                        text="Select Account Plan/promotion"
                                        fontSize={18}
                                        fontWeight="bold"
                                        color={colors.black}
                                        showAsterisk
                                    />
                                </View>
                                {options.map((option) => (
                                    <TouchableOpacity
                                        key={option.id}
                                        style={[
                                            styles.optionCard,
                                            formik.values.accountTypeId === option.id && styles.selectedOption,
                                            formik.values.accountTypeId && formik.values.accountTypeId !== option.id && styles.mutedOption,
                                        ]}
                                        onPress={() => {
                                            formik.setFieldValue('accountType', option.label);
                                            if (formik.values.accountTypeId === option.id) {
                                                formik.setFieldValue('accountTypeId', null);
                                            } else {
                                                formik.setFieldValue('accountTypeId', option.id);
                                            }
                                        }}
                                        disabled={(formik.values.accountTypeId && formik.values.accountTypeId !== option.id) ? true : false}
                                    >
                                        <View
                                            style={[
                                                styles.radioOuter,
                                                formik.values.accountTypeId === option.id && styles.radioOuterSelected,
                                                formik.values.accountTypeId && formik.values.accountTypeId !== option.id && styles.mutedRadioOuter,
                                            ]}
                                        >
                                            {formik.values.accountTypeId === option.id && <View style={styles.radioInner} />}
                                        </View>

                                        <View style={{ flex: 1 }}>
                                            <CustomText
                                                text={option.label}
                                                fontSize={16}
                                                fontWeight="bold"
                                                style={{ marginBottom: 4 }}
                                                color={formik.values.accountTypeId && formik.values.accountTypeId !== option.id ? colors.gray : colors.black}
                                            />
                                            <CustomText
                                                text={option.description}
                                                fontSize={14}
                                                color={formik.values.accountTypeId && formik.values.accountTypeId !== option.id ? colors.lightGray : colors.gray}
                                            />
                                        </View>
                                    </TouchableOpacity>
                                ))}

                                {formik.values.accountTypeId && (
                                    <View style={styles.extraInputsContainer}>
                                        <Text style={styles.Textques}>
                                            Tell us how many members you wish to add in eRec?
                                            <Text style={{ color: colors.error }}> * </Text>
                                        </Text>

                                        {/* Plans Dropdown */}
                                        <CustomDropDown
                                            label="Select your plan"
                                            data={plans}
                                            selectedItem={(data) => {
                                                formik.setFieldValue('accountPlan', data.label);
                                            }}
                                            value={formik.values.accountPlan}
                                            errorMsg={formik.touched.accountPlan && formik.errors.accountPlan ? formik.errors.accountPlan : undefined}
                                        />

                                        <FloatingLabelInput
                                            label="Membership Pricing"
                                            value={formik.values.accountMemberPrice}
                                            onChangeText={formik.handleChange('accountMemberPrice')}
                                            onBlur={formik.handleBlur('accountMemberPrice')}
                                            error={formik.touched.accountMemberPrice && formik.errors.accountMemberPrice ? formik.errors.accountMemberPrice : undefined}
                                            placeholder="Enter Membership Price"
                                            keyboardType="numeric"
                                            maxLength={10}
                                            isDisable={false}
                                            backgroundColor="#D9D9D9"
                                        />
                                    </View>
                                )}
                                <Text style={styles.errorText}>*Indicates a required Field</Text>
                            </View>
                        </ScrollView>
                    </View>

                    <View style={[styles.buttonContainer]}>
                        <MainCustomButton
                            title="Go Back"
                            backgroundColor={colors.white}
                            onPress={() => navigation.goBack()}
                            style={styles.CustomButton1Style}
                            textStyle={{ color: colors.black }}
                            icon="arrow-back"
                            iconColor={colors.black}
                        />
                        <MainCustomButton
                            title="Continue to Payment"
                            backgroundColor={colors.primary}
                            style={styles.CustomButton2Style}
                            onPress={() => navigation.navigate('Payment')}
                        />
                    </View>

                    {formik.values.accountTypeId && (
                        <View style={styles.payLaterButtonContainer}>
                            <MainCustomButton
                                title="Pay Later"
                                backgroundColor={colors.white}
                                style={styles.payLaterButton}
                                textStyle={{ color: colors.black }}
                                onPress={() => navigation.navigate('Payment')}
                            />
                        </View>
                    )}
                </View>
            </KeyboardAvoidingView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    smallCard: {
        paddingHorizontal: 16,
        marginVertical: 10,
        backgroundColor: '#f9f9f9',
        paddingBottom: 15,
        padding: 7,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        justifyContent: 'center',
    },
    dropdownList: {
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 0.7,
        borderColor: colors.black_light2,
        marginTop: 10,
    },
    dropdownOption: {
        padding: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.black_light2a,
    },
    dropdownOptionText: {
        fontSize: 16,
        color: colors.black,
    },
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
    cardContainer: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    inputlabel: {
        borderRadius: 10,
        borderWidth: 0.8,
        borderColor: 'grey',
        width: '95%',
        paddingBottom: 23,
        // marginTop:12,
        alignItems: 'center',
        textAlign: 'left',
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 15,
        borderWidth: 0.7,
        borderColor: colors.black_light3,
        borderRadius: 8,
        marginVertical: 9,
        backgroundColor: 'white',
    },
    selectedOption: {
        borderColor: colors.primary,
        backgroundColor: colors.lightBlue,
    },
    mutedOption: {
        opacity: 0.5,
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: colors.gray,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    radioOuterSelected: {
        borderColor: colors.primary,
    },
    mutedRadioOuter: {
        borderColor: colors.lightGray,
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.primary,
    },
    extraInputsContainer: {
        marginTop: 15,

    },
    buttonContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 70,
        paddingVertical: 15,
        paddingHorizontal: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    CustomButton1Style: {
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 0.7,
        borderColor: colors.black_light2a,
        width: '42%',
    },
    CustomButton2Style: {
        paddingVertical: 12,
        borderRadius: 10,
        width: '52%',
    },
    payLaterButtonContainer: {
        position: 'absolute',
        bottom: 12,
        left: 0,
        right: 0,
        paddingHorizontal: 15,
        paddingBottom: 15,
    },
    payLaterButton: {
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 0.7,
        marginTop: 7,
        borderColor: colors.black_light2a,
        width: '100%',
    },
    errorText: {
        color: colors.primary,
        fontSize: 14,
        marginTop: 5,
    },
    Textques: {
        fontSize: 17,
    },
});

export default DistrictAccountSummaryGroupPlan;