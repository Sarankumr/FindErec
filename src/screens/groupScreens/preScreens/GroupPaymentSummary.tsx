import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import IoniconMC from 'react-native-vector-icons/MaterialCommunityIcons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../redux/store/store';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Image } from 'react-native';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import StorageService from '../../../utils/storageService';
import { useGetAccountSummaryQuery } from '../../../api/endpoints/accountSummaryApi';
import CustomTable, { TableHeader } from '../../../components/table/custom-table';
import { Divider } from 'react-native-elements';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { statusBarHeight } from '../../../utils/utils';
import { useGetPaymentSummaryQuery } from '../../../api/endpoints/groupGetPaymentSummaryApi';
import { Alert } from 'react-native';
import { AuthGroupStackParamList } from '../../../navigation/groupNavigations/PreGroupStackNavigation';


const GroupPaymentSummary = () => {

  const route = useRoute();
  const { upgradePlanIdSession, accountExpriedSession, oldPlanTypeSession } = route.params;

  const navigation = useNavigation<NativeStackNavigationProp<AuthGroupStackParamList>>();

  const [userId, setUserId] = useState<number | null>(null);
  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>([]);
  const isLoggedIn = useSelector((state: RootState) => state.auth);
  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [age, setAge] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');


  // Function to close the modal
  const closeModal = () => {
    setIsModalVisible(false);
  };

  const schoolTypes = ['charter', 'childcare', 'college', 'private', 'public'];

  function getFormattedName(groupType: string) {
    if (schoolTypes.includes(groupType)) {
      return 'School Name';
    } else if (groupType === 'district') {
      return 'District Name';
    } else if (groupType === 'group') {
      return 'Organization Name';
    }
  }

  // API START ------------------------------------------------->

  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);

  //  payment summary api
  const {
    data: getPaymentSummaryData,
    isLoading,
    error: Error,
    isSuccess: getPaymentSummaryDataSuccess,
    refetch: refetchPaymentSummary,
  } = useGetPaymentSummaryQuery(
    { upgradePlanIdSession, accountExpriedSession, oldPlanTypeSession },
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    },
  );

  useEffect(() => {
    if (getPaymentSummaryDataSuccess && getPaymentSummaryData) {
      // console.log('Payment Summary Data:', getPaymentSummaryData?.data);
      const result = getFormattedName(getPaymentSummaryData?.data?.getCompany?.account_type);
      // console.log('Formatted Name:', result);
    }
  }, [getPaymentSummaryDataSuccess, getPaymentSummaryData]);

  // payment summary api end 




  // useFocusEffect(
  //   useCallback(() => {
  //     refetch();
  //   }, [refetch]),
  // );


  const PaymentSummery: TableHeader[] = [
    {
      id: 1,
      title: 'Details',
      key: 'details',
      rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10, width: '100%' }
    },
    {
      id: 2,
      title: 'Overview Infomation',
      key: 'info',
      rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10 },
      rowTextStyle: { textAlign: 'left' }
    },
  ];

  const firstAndLastName = `${accountSummaryResponse?.memberInfo?.first_name ?? ''} ${accountSummaryResponse?.memberInfo?.last_name ?? ''}`;
  const totalMenber = (accountSummaryResponse?.childMemberData?.length > 0 ? accountSummaryResponse?.childMemberData?.length : 0) + (accountSummaryResponse?.coMemberData ? 1 : 0) + 1;


  //Table dynamic data

  const titleName = getFormattedName(getPaymentSummaryData?.data?.getCompany?.account_type);
  const valueName = getPaymentSummaryData?.data?.getCompany?.name || 'N/A';
  const planName = getPaymentSummaryData?.data?.planDetail?.plan_name || 'N/A';
  const purchasePrice = getPaymentSummaryData?.data?.item?.annual_price || 'N/A';
  const tax = getPaymentSummaryData?.data?.item?.totalTax || 'N/A';
  const processingFee = getPaymentSummaryData?.data?.item?.proCharges || 'N/A';
  const subTotal = getPaymentSummaryData?.data?.item?.price || 'N/A';
  const totalAmountToPay = getPaymentSummaryData?.data?.item?.price || 'N/A';

  return (
    <>
      <DatePicker
        maximumDate={new Date()}
        minimumDate={new Date('1950-01-01')}
        modal
        open={openDate}
        date={date}
        mode="date"
        onConfirm={(selectedDate: any) => {
          // console.log(selectedDate);
          setOpenDate(false);
          setDate(selectedDate);
          setAge(moment().diff(moment(selectedDate), 'years').toString());
        }}
        onCancel={() => {
          setOpenDate(false);
        }}
      />
      <CustomModal visible={isModalVisible} onClose={closeModal}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={modalType === 'pp' ? 'Privacy Policy' : 'Terms and Condition'}
            color={colors.primary}
          />
          <TouchableOpacity onPress={() => closeModal()}>
            <Ionicon name="close-circle" size={22} color={colors.black} />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flex: 1,
            borderRadius: 10,
            borderColor: colors.black_light,
            borderWidth: 1,
            padding: 10,
            marginTop: 10,
          }}>
          <ScrollView>
            {(modalType === 'pp' ? ppData : tcData).map((item, index) => (
              <View key={index}>
                {Object.keys(item)[0] === 'point' ? (
                  <CustomText
                    text={item.point}
                    color={colors.black}
                    fontSize={fontSize.base}
                    style={{ marginTop: 10 }}
                  />
                ) : (
                  <CustomText
                    text={item.heading}
                    color={colors.black}
                    fontSize={fontSize.lg}
                    style={{ marginTop: 10 }}
                    fontWeight={'bold'}
                  />
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </CustomModal>

      <GradientBackground>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}>
          {isLoggedIn ? (
            <View
              style={{
                marginTop:
                  Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
              }}></View>
          ) : (
            <HeaderMenuLogo />
          )}
          <View style={styles.container}>
            <View
              style={{
                flexDirection: 'row',
                marginBottom: 10,
                alignItems: 'center',
              }}>
              <TouchableOpacity
                style={{ padding: 5 }}
                onPress={() => navigation.goBack()}>
                <Icon name="arrow-back" size={22} color={colors.primary} />
              </TouchableOpacity>
              <CustomText
                text="Member Enrollment"
                fontWeight={'bold'}
                color={colors.black}
                fontSize={fontSize.xl}
              />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.paymentSummaryContainer}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <IoniconMC
                    name={'currency-usd'}
                    size={22}
                    color={colors.primary}
                  />
                  <CustomText
                    text="Payment Summary"
                    color={colors.black}
                    fontSize={fontSize.lg}
                    fontWeight={'bold'}
                    style={{ marginLeft: 10 }}
                  />
                </View>
                <Divider style={{ marginTop: 18, marginBottom: 14 }} />

                <View>
                  <CustomTable
                    tableData={[
                      { id: 1, rowValues: [titleName, valueName] },
                      { id: 2, rowValues: ['Plan/Promotion', planName] },
                      { id: 3, rowValues: ['Purchase Price', purchasePrice] },
                      { id: 4, rowValues: [`Tax (${getPaymentSummaryData?.data?.item?.salesTax}%)`, tax] },
                      { id: 5, rowValues: [`Processing Fee (${getPaymentSummaryData?.data?.item?.processingFee}%)`, processingFee] },
                      { id: 6, rowValues: [`Sub total`, subTotal] },
                      { id: 7, rowValues: [`Total Amount to Pay`, totalAmountToPay] },
                      {
                        id: 8,
                        rowValues: [
                          'Payment Types',
                          {
                            id: 1,
                            value: '',
                            transformerContent: () => (
                              <View style={{ flexDirection: 'row', justifyContent: 'flex-start' }}>
                                <Image resizeMode="contain" source={require('../../../assets/images/paymentTypes/payment_type.png')} style={{ width: '90%', height: 24, marginRight: 10 }} />
                              </View>
                            ),
                          }
                        ],
                      },
                    ]}
                    loading={isLoading}
                    tableHead={PaymentSummery}
                  />
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    backgroundColor: colors.black_light3,
                    justifyContent: 'space-between',
                    padding: 10,
                    borderRadius: 10,
                  }}>
                  <Text style={{ color: colors.black, fontSize: fontSize.sm, fontWeight: '500' }}>Amount Due:</Text>
                  <Text style={{ color: colors.black, fontSize: fontSize.sm, fontWeight: '500' }}>${getPaymentSummaryData?.data?.item?.price}</Text>
                </View>
                <View>
                  <CustomText
                    style={{ textAlign: 'left', marginVertical: 14 }}
                    text="Select Payment Method:"
                    fontSize={fontSize.base}
                  />
                </View>
                <TouchableOpacity
                  style={styles.paypalButton}
                  onPress={() => navigation.navigate('PaypalScreen', { upgrade_plan_id: getPaymentSummaryData?.data?.upgrade_plan_id, amountToPay: getPaymentSummaryData?.data?.item?.price, proRateAmount: getPaymentSummaryData?.data?.proRateDetail, deposit: getPaymentSummaryData?.data?.item?.depositAmount, mode: 'normal', accountExpried: accountExpriedSession, oldPlanType: oldPlanTypeSession })}>
                  <Image
                    source={require('../../../assets/images/paypal.png')}
                    style={{ width: '100%', height: 30 }}
                  />
                </TouchableOpacity>

                {/* Card Payment Button */}
                <TouchableOpacity style={styles.cardButton} onPress={() => navigation.navigate('PaypalScreen', { upgrade_plan_id: getPaymentSummaryData?.data?.upgrade_plan_id, amountToPay: getPaymentSummaryData?.data?.item?.price, proRateAmount: getPaymentSummaryData?.data?.proRateDetail, deposit: getPaymentSummaryData?.data?.item?.depositAmount, mode: 'card', accountExpried: accountExpriedSession, oldPlanType: oldPlanTypeSession })}>
                  <Ionicon name="card-outline" size={22} color={colors.white} />
                  <CustomText
                    style={{ textAlign: 'center', marginLeft: 10 }}
                    text="Debit or Credit Card"
                    color={colors.white}
                    fontWeight={'bold'}
                    fontSize={fontSize.lg}
                  />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                  <CustomText
                    style={{ textAlign: 'center', marginLeft: 10, fontStyle: 'italic', }}
                    text="Powered by"
                    color={colors.black_light2a}
                    fontWeight={'bold'}
                    fontSize={fontSize['2xs']}
                  />
                  <Image
                    source={require('../../../assets/images/patpal_imag.png')}
                    style={{ width: 50, height: 30, top: 2 }}
                  />
                </View>
                <MainCustomButton
                  title="Go Back"
                  backgroundColor={colors.white}
                  onPress={() => navigation.goBack()}
                  style={styles.CustomButton1Style}
                  textStyle={{ color: colors.black }}
                  icon="arrow-back"
                  iconColor={colors.black}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </GradientBackground>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  } as ViewStyle,
  paymentSummaryContainer: {
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: 20,
  },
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
    width: '100%',
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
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
  separator: {
    height: 1,
    backgroundColor: '#ccc'
  },
  charCount: {
    textAlign: 'right',
    marginTop: 5,
    fontSize: fontSize.base,
    color: 'gray',
  },
  card: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F8F8F8',
    paddingBottom: 10,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.black_light2a,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  paypalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFC439',
    paddingVertical: 12,
    borderRadius: 6,
    justifyContent: 'center',
    marginBottom: 10,
  },
  paypalText: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: '#005EA6',
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingVertical: 18,
    borderRadius: 6,
    justifyContent: 'center',
    marginBottom: 10,
  },
});

export default GroupPaymentSummary;
