import React, { useEffect, useState } from 'react';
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
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch, RootState } from '../../../store/store';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthGroupStackParamList } from '../../../navigation/groupNavigations/PreGroupStackNavigation';
import { colors } from '../../../themes/theme';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import CustomDropDown from '../../../components/CustomDropDown';
import CustomText from '../../../components/CustomText';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import GradientBackground from '../../../components/GradientBackground';
import { Icon } from 'react-native-elements';
import { useGetGroupAccountDetailsQuery } from '../../../api/endpoints/groupGetAccountDetailApi';
import { useGetPlanPromotionListsQuery } from '../../../api/endpoints/groupPlanPromotionApi';
import { useUpdateGroupAccountMutation } from '../../../api/endpoints/groupUpdateAccountDetailApi';
import { IMAGES } from '../../../assets';
import LoaderComponent from '../../../components/LoaderComponent';
import { useToast } from '../../../contexts/ToastContext';
import { loginState, setToken } from '../../../store/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatCurrency } from '../../../utils/utils';

const PreeAdminAccountSummary = ({ navigation }) => {

    const { showToast } = useToast();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state: RootState) => state.auth.token)
    const groupNavigation = useNavigation<NativeStackNavigationProp<AuthGroupStackParamList>>();

    const [selectedOption, setSelectedOption] = useState(null);
    const [dropDownData, setDropDownData] = useState([]);
    const [optionValue, setOptionValue] = useState('');
    const [price, setPrice] = useState('');
    const [billId, setBillId] = useState('');


    const options = [
        {
            id: '0',
            label: 'Group Plan',
            description:
                'Group Plans are based on the total number of members you expect within your organization. Select the maximum number of memberships, including student body and workers.',
        },
        {
            id: '1',
            label: 'Promotion',
            description:
                'Not sure yet? For a limited time and limited number of memberships, you can try eREC on a trial basis. Then upgrade to a plan at any time.',
        },
    ];

    // Get Account Summary Data API start
    const { data: groupAccountDetails, isLoading: groupADLoading, isSuccess: isGroupAccountDetailsSuccess, refetch: refetchAccDetails, } = useGetGroupAccountDetailsQuery(
        undefined,
        {
            refetchOnFocus: true,
            refetchOnReconnect: true,
            refetchOnMountOrArgChange: true,
        },
    );

    // Get Account Summary Data API end
    const {
        data: data,
        isLoading,
        error: Error,
        isSuccess,
        refetch,
    } = useGetPlanPromotionListsQuery(
        {
            type: selectedOption == '0' ? 'plan' : 'promotion',
            company_id: groupAccountDetails?.data?.getGroupAccount?.company_id,
            ref_id: groupAccountDetails?.data?.getGroupAccount?.ref_id,
            account_type: groupAccountDetails?.data?.getGroupAccount?.account_type,
            status: groupAccountDetails?.data?.getGroupAccount?.status,
            plan_id: groupAccountDetails?.data?.getGroupAccount?.plan_id,
            new_school_status: groupAccountDetails?.data?.getGroupAccount?.new_school_status,
            final_registration: groupAccountDetails?.data?.getGroupAccount?.final_registration,
        },
        {
            skip: !selectedOption,
            refetchOnFocus: true,
            refetchOnReconnect: true,
            refetchOnMountOrArgChange: true,
        },
    );
    const [updateGroupAccount, { data: updatedData, isLoading: isUpdateLoading }] = useUpdateGroupAccountMutation();

// console.log('updateGroupAccount data', data)
    useEffect(() => {
        if (selectedOption) {
            setOptionValue('');
            setPrice('');
            setBillId('');
            refetch();
        }
    }, [selectedOption, refetch]);

    useEffect(() => {
        const dropdownOptions = data?.data?.options.map(option => ({
            label: `${option.plan_name} for - max. ${option.no_of_member} Members - ${formatCurrency(option.annual_price)}`,
            value: option.bill_id,
            price: option.annual_price,
        }));
        setDropDownData(dropdownOptions || []);
    }, [isSuccess, data]);



    const continuePayHandler = async () => {
        // console.log('billID', billId);
        // console.log('pressed')
        const data = {
            action: 'pay_now',
            option: selectedOption === '0' ? 'plan' : 'promotion',
            plan_promo_id: billId,
        }
        try {
            const response = await updateGroupAccount(data).unwrap();
            // console.log('Update Response:', response);
            if (response?.status === 'success') {
                groupNavigation.navigate('PreePaymentSummary', {
                    upgradePlanIdSession: response?.data?.upgradePlanIdSession,
                    accountExpriedSession: response?.data?.accountExpriedSession,
                    oldPlanTypeSession: response?.data?.oldPlanTypeSession,
                });
                showToast({ message: response.message, type: 'success' });
            } else {
                showToast({ message: response.message ?? 'Something went wrong!', type: 'error' });
            }
            // console.log('Update Response:', response?.status);
        } catch (error) {
            // console.log('ERRORRRRR', error)
            showToast({ message: error.data.message ?? 'Something went wrong!', type: 'error' });
        }
    };



    const onHandlePayLaterOption = async () => {
        const data = {
            action: 'pay_later',
            option: selectedOption === '0' ? 'plan' : 'promotion',
            plan_promo_id: billId,
        }
        try {
            const response = await updateGroupAccount(data).unwrap();
            if (response?.status === 'success') {
                const token = await AsyncStorage.getItem('token');
                dispatch(setToken(token));
                dispatch(loginState())
                showToast({ message: 'Login Successful', type: 'success' });
            } else {
                showToast({ message: response.message ?? 'Something went wrong!', type: 'error' });
            }
            // console.log('Update Response:', response?.status);
        } catch (error) {
            // console.log('ERRORRRRR', error)
            showToast({ message: error.data.message ?? 'Something went wrong!', type: 'error' });
        }
    };

    const getEnrollmentLabel = (accountType?: string) => {
        switch (accountType?.toLowerCase()) {
            case "public":
            case "private":
            case "charter":
                return "School Enrollment";
            case "childcare":
                return "Child Care Enrollment";
            case "college":
                return "College / University Enrollment";
            case "organization":
                return "Organization Enrollment";
            case "district":
                return "District Enrollment";
            default:
                return "Enrollment";
        }
    };

    return (
        <GradientBackground>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <HeaderMenuLogo />
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon name="arrow-back" size={30} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            style={{ marginLeft: 12 }}
                            text={getEnrollmentLabel(groupAccountDetails?.data?.getGroupAccount?.account_type)}
                            fontSize={18}
                            fontWeight="bold"
                            color={colors.black}
                        />
                    </View>

                    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
                        <View style={styles.smallCard}>
                            <FloatingLabelInput
                                label="School Name"
                                value={groupAccountDetails?.data?.schoolName ? groupAccountDetails?.data?.schoolName : groupAccountDetails?.data?.getGroupAccount?.name}
                                showAsterisk
                                editable={false}
                                backgroundColor={colors.black_light3}
                                onChangeText={() => { }}
                            />
                        </View>
                        <View style={styles.cardContainer}>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    marginVertical: 8,
                                }}>
                                <Image
                                    source={IMAGES.planImg}
                                    style={{ width: 24, height: 24, marginRight: 10 }}
                                />
                                <CustomText
                                    text="Select Account Plan/Promotion"
                                    fontSize={18}
                                    fontWeight="bold"
                                    color={colors.black}
                                    showAsterisk
                                />
                            </View>
                            <View style={styles.horizontalLine} />

                            {options.map(option => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.optionCard,
                                        selectedOption === option.id && styles.selectedOption,
                                    ]}
                                    onPress={() => { setSelectedOption(option.id); }}
                                >
                                    <View
                                        style={[
                                            styles.radioOuter,
                                            selectedOption === option.id && styles.radioOuterSelected,
                                            selectedOption &&
                                            selectedOption !== option.id &&
                                            styles.mutedRadioOuter,
                                        ]}>
                                        {selectedOption === option.id && (
                                            <View style={styles.radioInner} />
                                        )}
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <CustomText
                                            text={option.label}
                                            fontSize={16}
                                            fontWeight="bold"
                                            style={{ marginBottom: 4 }}
                                            color={
                                                selectedOption && selectedOption !== option.id
                                                    ? colors.gray
                                                    : colors.black
                                            }
                                        />
                                        <CustomText
                                            text={option.description}
                                            fontSize={14}
                                            color={
                                                selectedOption && selectedOption !== option.id
                                                    ? colors.lightGray
                                                    : colors.gray
                                            }
                                        />
                                    </View>
                                </TouchableOpacity>
                            ))}
                            {selectedOption && (
                                <View style={styles.extraInputsContainer}>
                                    <Text style={styles.Textques}>
                                        {selectedOption == '0'
                                            ? 'Tell us how many members you wish to add in eREC?'
                                            : 'Select the Promotion period from the below list '}
                                    </Text>

                                    <CustomDropDown
                                        data={dropDownData || []}
                                        value={optionValue}
                                        selectedItem={item => {
                                            setOptionValue(item.label);
                                            setPrice(item.price);
                                            setBillId(item.value);
                                        }}
                                        loading={isLoading}
                                        placeholder="Select your plan"
                                    />
                                    <View style={{ padding: 5 }} />
                                    <FloatingLabelInput
                                        label="Membership Pricing"
                                        showAsterisk
                                        value={price ? formatCurrency(price) : formatCurrency(0)}
                                        editable={false}
                                        backgroundColor={colors.black_light3}
                                        onChangeText={() => { }}
                                    />
                                </View>
                            )}
                            <Text style={styles.errorText}>*Indicates a required Field</Text>
                        </View>
                    </ScrollView>
                    <View style={{ paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 15 : 5 }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                            }}>
                            <MainCustomButton
                                title="Go Back"
                                backgroundColor={colors.white}
                                onPress={() => { navigation.goBack() }}
                                style={styles.CustomButton1Style}
                                textStyle={{ color: colors.black }}
                                icon="arrow-back"
                                iconColor={colors.black}
                            />
                            <MainCustomButton
                                title="Continue to Pay"
                                backgroundColor={colors.primary}
                                onPress={continuePayHandler}
                                style={styles.CustomButton2Style}
                                disabled={!selectedOption || !optionValue}
                            />
                        </View>
                        <MainCustomButton
                            title="Pay Later"
                            backgroundColor={colors.white}
                            onPress={() => { onHandlePayLaterOption()}}
                            style={styles.CustomButton3Style}
                            textStyle={{ color: (!selectedOption || !optionValue) ? colors.black_light2a : colors.black }}
                            disabled={!selectedOption || !optionValue}
                        />
                    </View>
                </View>
            </KeyboardAvoidingView>
            <LoaderComponent visible={isUpdateLoading || groupADLoading} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    smallCard: {
        marginVertical: 10,
        backgroundColor: '#f9f9f9',
        paddingHorizontal: 15,
        paddingVertical: 7,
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
        backgroundColor: colors.black_light3,
        paddingVertical: 12, // Adjusted padding to prevent shifting
        height: 50, // Fixed height
        textAlign: 'left',
    },

    optionCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 15,
        borderWidth: 2,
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
        paddingVertical: 15,
        paddingHorizontal: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    CustomButton1Style: {
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.black_light2,
        width: '42%',
    },
    CustomButton2Style: {
        paddingVertical: 12,
        borderRadius: 10,
        width: '52%',
    },
    CustomButton3Style: {
        marginTop: 20,
        marginBottom: 10,
        paddingVertical: 16,
        borderRadius: 10,
        borderWidth: 1,
        // borderColor: colors.black_light2,
        width: '100%',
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
        color: colors.black,
        marginBottom: 5
    },
    horizontalLine: {
        height: 1,
        marginVertical: 10,
        backgroundColor: '#ddd',
    }
});

export default PreeAdminAccountSummary;
