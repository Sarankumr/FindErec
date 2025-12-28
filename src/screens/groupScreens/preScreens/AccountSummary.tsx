import React, {useEffect, useState} from 'react';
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
import GradientBackground from '../../../components/GradientBackground';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {colors} from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import FloatingLabelInput from '../../../components/FloatingLabelInput';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import {useDispatch} from 'react-redux';
import {AppDispatch} from '../../../redux/store/store';
import {setToken} from '../../../store/authSlice';
import {useGetPlanPromotionListsQuery} from '../../../api/endpoints/groupPlanPromotionApi';
import {useGetStatesQuery} from '../../../api/endpoints/locationApi';
import CustomDropDown from '../../../components/CustomDropDown';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthGroupStackParamList } from '../../../navigation/groupNavigations/PreGroupStackNavigation';
import { useNavigation } from '@react-navigation/native';
import { useUpdateGroupAccountMutation } from '../../../api/endpoints/groupUpdateAccountDetailApi';
import { useGetGroupAccountDetailsQuery } from '../../../api/endpoints/groupGetAccountDetailApi';

const AccountSummary = ({navigation}) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [Schoolname, setSchoolname] = useState('');
  const [showPlanList, setShowPlanList] = useState(false);
  const [dropDownData, setDropDownData] = useState([]);

  const [optionValue, setOptionValue] = useState('');
  const [price, setPrice] = useState('');
  const [billId, setBillId] = useState('');

  const dispatch = useDispatch<AppDispatch>();

      const groupNavigation =
        useNavigation<NativeStackNavigationProp<AuthGroupStackParamList>>();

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

  const plans = [
    {id: 'plan_1000', label: 'Plan 1000 for 1000 members'},
    {id: 'plan_100', label: 'Plan for 100 members'},
  ];


  const handlePlanSelect = plan => {
    setSelectedPlan(plan);
    setShowPlanList(false);
  };

  // useEffect(() => {
  //   dispatch(
  //     setToken(
  //       'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwOi8vZmluZGVyZWMuYXp1cmV3ZWJzaXRlcy5uZXQvYXBpL2xvZ2luIiwiaWF0IjoxNzUwMDM0ODAzLCJleHAiOjE3NTAxMjEyMDMsIm5iZiI6MTc1MDAzNDgwMywianRpIjoibWlWdGEyb1JrR2J1S3RWcSIsInN1YiI6Ijk4MyIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.aZY0yL0wcmeJVEERS9TChNeJZ3oWdq_Tdvy1usQCewM',
  //     ),
  //   );
  // }, [dispatch]);

  // Get Account Summary Data API start

  const {
    data: groupAccountDetails,
    isLoading: groupAccountDetailsLoading,
    error: groupAccountDetailsError,
    isSuccess: isGroupAccountDetailsSuccess,
    refetch: refetchGroupAccountDetails,
  } = useGetGroupAccountDetailsQuery(
    undefined,
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    },
  );

  useEffect(() => {
    if (isGroupAccountDetailsSuccess) {
      console.log('company_id:', groupAccountDetails?.data?.getGroupAccount?.company_id,
      'ref_id:', groupAccountDetails?.data?.getGroupAccount?.ref_id,
      'account_type:', groupAccountDetails?.data?.getGroupAccount?.account_type,
      'status:', groupAccountDetails?.data?.getGroupAccount?.status,
      'plan_id:', groupAccountDetails?.data?.getGroupAccount?.plan_id,
      'new_school_status:', groupAccountDetails?.data?.getGroupAccount?.new_school_status,
      'final_registration:', groupAccountDetails?.data?.getGroupAccount?.final_registration,);
      // You can handle the fetched data here if needed
    }
  }, [isGroupAccountDetailsSuccess, groupAccountDetails]);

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

  useEffect(() => {
    if (selectedOption) {
      setOptionValue('');
                                          setPrice('');
                                          setBillId('');
      refetch();
    }
  }, [selectedOption, refetch]);

  useEffect(() => {
    // console.log('Fetched data:', data);
 const dropdownOptions = data?.data?.options.map(option => ({
  label: `${option.plan_name} for - max. ${option.no_of_member} Members - $ ${option.annual_price}`,
  value: option.bill_id,
  price: option.annual_price,
}));
    setDropDownData(dropdownOptions || []);
  }, [isSuccess, data]);

  // console.log('DropDown Data:', dropDownData);

      const [updateGroupAccount, { data: updatedData, isLoading: isUpdateLoading }] = useUpdateGroupAccountMutation();


  const continuePayHandler = async() => {
    // console.log('billID', billId);
// console.log('pressed')
    const data = {
      action: 'pay_now',
      option: selectedOption === '0' ? 'plan' : 'promotion',
      plan_promo_id: billId,
    }
  try {
    const response = await updateGroupAccount(data).unwrap();

    if(response?.status === 'success') {
        groupNavigation.navigate('PaymentSummary', {
  upgradePlanIdSession: response?.data?.upgradePlanIdSession,
  accountExpriedSession: response?.data?.accountExpriedSession,
  oldPlanTypeSession: response?.data?.oldPlanTypeSession,
});
    }
    // console.log('Update Response:', response?.status);
    // groupNavigation.navigate('PaymentSummary');

  } catch (error) {
    // console.log('ERRORRRRR', error)
    const errorMsg = error.message ?? "Failed to delete co-member.";
    // showToast(errorMsg, 'red');
  }
};
  

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <HeaderMenuLogo />
        <View style={{flex: 1, paddingHorizontal: 15}}>
          <View style={{flexDirection: 'row', justifyContent: 'flex-start'}}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={30} color={colors.primary} />
            </TouchableOpacity>
            <CustomText
              style={{marginLeft: 12}}
              text="School Enrollment"
              fontSize={18}
              fontWeight="bold"
              color={colors.black}
            />
          </View>

          <View style={styles.smallCard}>
            <FloatingLabelInput
              label="School Name"
              value={'Schoolname'}
              showAsterisk
              editable={false}
              backgroundColor={colors.black_light3}
            />
          </View>

          <ScrollView contentContainerStyle={{flexGrow: 1, paddingBottom: 150}}>
            <View style={styles.cardContainer}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 8,
                }}>
                {/* <Icon name="book" size={26} color={colors.primary} style={{ marginRight: 10 }} /> */}
                <Image
                  source={require('../../../assets/icons/plan.png')}
                  style={{width: 24, height: 24, marginRight: 10}}
                />
                <CustomText
                  text="Select Account Plan/promotion"
                  fontSize={18}
                  fontWeight="bold"
                  color={colors.black}
                  showAsterisk
                />
              </View>
               
              {options.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    selectedOption === option.id && styles.selectedOption,
                    // selectedOption && selectedOption !== option.id && styles.mutedOption,
                  ]}
                  onPress={() => {
                    // if (selectedOption === option.id) {
                    //   setSelectedOption(null);
                    // } else {
                    setSelectedOption(option.id);
                    // }
                  }}
                  // disabled={selectedOption && selectedOption !== option.id}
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

                  <View style={{flex: 1}}>
                    <CustomText
                      text={option.label}
                      fontSize={16}
                      fontWeight="bold"
                      style={{marginBottom: 4}}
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
              {/* {console.log('selectedOption', selectedOption)} */}
              {selectedOption && (
                <View style={styles.extraInputsContainer}>
                  <Text style={styles.Textques}>
                    {selectedOption == '0'
                      ? 'Tell us how many members you wish to add in eRec?'
                      : 'Select the Promotion period from the below list '}
                  </Text>

                  {/* Plans Dropdown */}
                  {/* <FloatingLabelInput
                    label="Select your plan"
                    // style={styles.inputlabel}
                    icon="chevron-down"
                    value={selectedPlan}
                    editable={false}
                    onPressIcon={() => setShowPlanList(!showPlanList)}
                  /> */}
                  <CustomDropDown
                                        data={dropDownData || []}
                                        value={optionValue}
                                        selectedItem={item => {
                                          setOptionValue(item.label);
                                          setPrice(item.price);
                                          setBillId(item.value);
                                          {
                                            // console.log('statevalue==>>>', item);
                                          }
                                        }}
                                        placeholder="Select your plan"
                                      />

                  {showPlanList && (
                    <View style={styles.dropdownList}>
                      <ScrollView nestedScrollEnabled style={{maxHeight: 150}}>
                        {plans.map(plan => (
                          <TouchableOpacity
                            key={plan.id}
                            style={styles.dropdownOption}
                            onPress={() => handlePlanSelect(plan.label)}>
                            <Text style={styles.dropdownOptionText}>
                              {plan.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}

                  <FloatingLabelInput
                    label={`$${price}`}
                    editable={false}
                    backgroundColor={colors.black_light3}
                  />
                </View>
              )}
              <Text style={styles.errorText}>*Indicates a required Field</Text>
            </View>
          </ScrollView>
          <View style={{paddingTop: 10}}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}>
              <MainCustomButton
                title="Go Back"
                backgroundColor={colors.white}
                onPress={() => {
                  null;
                }}
                style={styles.CustomButton1Style}
                textStyle={{color: colors.black}}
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
              onPress={() =>
                navigation.navigate('childMember', {actionStatus: 'skip'})
              }
              style={styles.CustomButton3Style}
              textStyle={{color: colors.black}}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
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
    shadowOffset: {width: 0, height: 2},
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
    borderColor: colors.black_light2a,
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
    borderColor: colors.black_light2,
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
  },
});

export default AccountSummary;
