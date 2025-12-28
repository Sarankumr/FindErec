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
import GradientBackground from '../../components/GradientBackground';
import { colors, fontSize } from '../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import IoniconMC from 'react-native-vector-icons/MaterialCommunityIcons';
import MainCustomButton from '../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store/store';
import CustomModal from '../../components/CustomModal';
import { ppData, tcData } from '../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Image } from 'react-native';
import { IndividualStackParamList } from '../../navigation/IndividualStack';
import StorageService from '../../utils/storageService';
import { useGetAccountSummaryQuery } from '../../api/endpoints/accountSummaryApi';
import CustomTable, { TableHeader } from '../../components/table/custom-table';
import { Divider } from 'react-native-elements';
import HeaderMenuLogo from '../../components/HeaderMenuLogo';
import { statusBarHeight } from '../../utils/utils';
import { t } from 'i18next';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';


const PaymentScreen = () => {

  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();

  const [userId, setUserId] = useState<number | null>(null);
  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>([]);
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);
  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [age, setAge] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');


  // Function to close the modal
  const closeModal = () => {
    setIsModalVisible(false);
  };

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

  const {
    data: getAccountSummaryResponse,
    error: accountSummaryError,
    isLoading: accountSummaryLoading,
    refetch,
  } = useGetAccountSummaryQuery(
    { userId },
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    },
  );


  useEffect(() => {
    if (getAccountSummaryResponse) {
      setAccountSummaryResponse(getAccountSummaryResponse);
    }
  }, [getAccountSummaryResponse]);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );


  const PaymentSummery: TableHeader[] = [
    {
      id: 1,
      title: t('payment.details'),
      key: 'details',
      rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10, width: '100%' }
    },
    {
      id: 2,
      title: t('payment.over_info'),
      key: 'info',
      rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10 },
      rowTextStyle: { textAlign: 'left' }
    },
  ];

  const firstAndLastName = `${accountSummaryResponse?.memberInfo?.first_name ?? ''} ${accountSummaryResponse?.memberInfo?.last_name ?? ''}`;
  const totalMenber = (accountSummaryResponse?.childMemberData?.length > 0 ? accountSummaryResponse?.childMemberData?.length : 0) + (accountSummaryResponse?.coMemberData ? 1 : 0) + 1;

  return (
    <PageBackgroundProvider
      showHeader
      isPreRegister={!isLoggedIn}
      hideBackIcone={{ isVisible: true, onPress: () => navigation.goBack() }}
      title={isLoggedIn ? t('payment.my_account') : t('payment.member_enrollment')}
    >
      <View style={styles.container}>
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
                text={t('payment.title')}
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
                  { id: 1, rowValues: ['Member Name', firstAndLastName] },
                  { id: 2, rowValues: ['Payment Purpose', 'Membership Subscription'] },
                  { id: 3, rowValues: ['Purchase Price', `$ ${accountSummaryResponse?.item?.annual_price}`] },
                  { id: 4, rowValues: [`Tax (${accountSummaryResponse?.item?.salesTax}%)`, `$ ${accountSummaryResponse?.item?.totalTax}`] },
                  { id: 5, rowValues: [`Processing Fee (${accountSummaryResponse?.item?.processingFee}%)`, `$ ${accountSummaryResponse?.item?.proCharges}`] },
                  { id: 6, rowValues: [`Total`, `$ ${accountSummaryResponse?.item?.price}`] },
                  { id: 7, rowValues: ['Payment Types', {
                        id: 1,
                        value: '',
                        transformerContent: () => (
                          <View style={{
                            flexDirection: 'row',
                            justifyContent: 'flex-start',
                            alignItems: 'center',
                            width: '100%',
                            minHeight: 50
                          }}>
                            <Image
                              resizeMode="center"
                              source={require('../../assets/images/paymentTypes/payment_type.png')}
                              style={{
                                width: 140,
                                height: 30,
                              }}
                            />
                          </View>
                        ),
                      }
                    ],
                  },
                ]}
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
              <Text style={{ color: colors.black, fontSize: fontSize.sm, fontWeight: '500' }}>{t('payment.amountDue')}</Text>
              <Text style={{ color: colors.black, fontSize: fontSize.sm, fontWeight: '500' }}>$ {accountSummaryResponse?.item?.price}</Text>
            </View>
            <View>
              <CustomText
                style={{ textAlign: 'center', marginVertical: 14 }}
                text={t('payment.selectMethod')}
                fontSize={fontSize.base}
              />
            </View>
            <TouchableOpacity
              style={styles.paypalButton}
              onPress={() => navigation.navigate('PaypalScreen', { buttonClicked: 'paypal' })}>
              <Image
                source={require('../../assets/images/paypal.png')}
                style={{ width: '100%', height: 30 }}
              />
            </TouchableOpacity>

            {/* Card Payment Button */}
            <TouchableOpacity style={styles.cardButton} onPress={() => navigation.navigate('PaypalScreen', { buttonClicked: 'card' })}>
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
                source={require('../../assets/images/patpal_imag.png')}
                style={{ width: 50, height: 30, top: 2 }}
              />
            </View>
            <MainCustomButton
              title={t('payment.goBack')}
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
    </PageBackgroundProvider>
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

export default PaymentScreen;
