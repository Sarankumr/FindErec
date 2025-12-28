import React, { useState, useEffect, useMemo } from 'react';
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
  Image,
  Alert
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import IoniconMC from 'react-native-vector-icons/MaterialCommunityIcons';
import { Divider } from 'react-native-elements';
import CustomTable, { TableHeader } from '../../../components/table/custom-table';
import { AuthGroupStackParamList } from '../../../navigation/groupNavigations/PreGroupStackNavigation';
import StorageService from '../../../utils/storageService';
import { useGetPaymentSummaryQuery } from '../../../api/endpoints/groupGetPaymentSummaryApi';
import GradientBackground from '../../../components/GradientBackground';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { colors, fontSize } from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomModal from '../../../components/CustomModal';
import { statusBarHeight } from '../../../utils/utils';
import { ppData, tcData } from '../../../data/agreementData';
import LoaderComponent from '../../../components/LoaderComponent';
import ToastComponent from '../../../components/toast/ToastComponent';
import WebView from 'react-native-webview';
import { useGroupPaypalCreateMutation } from '../../../api/endpoints/groupPaypalCreateApi';
import { useGroupPaypalCaptureMutation } from '../../../api/endpoints/groupPaypalCaptureApi';
import { IMAGES } from '../../../assets';
import { useDispatch } from 'react-redux';
import { loginState, setToken } from '../../../store/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal } from '../../homeScreens/component/CustomAlert';

import { setDistrictType } from '../../../api/Groupendpoints/Stateslice';
import { useToast } from '../../../contexts/ToastContext';



// Define table headers outside component to prevent redefinition
const PAYMENT_SUMMARY_HEADERS: TableHeader[] = [
  {
    id: 1,
    title: 'Details',
    key: 'details',
    rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10, width: '100%' },
  },
  {
    id: 2,
    title: 'Overview Information',
    key: 'info',
    rowContainerStyle: { alignItems: 'flex-start', paddingStart: 10 },
    rowTextStyle: { textAlign: 'left' },
  },
];

type RouteParams = {
  upgradePlanIdSession: string;
  accountExpriedSession: boolean;
  oldPlanTypeSession: string;
};

const PreePaymentSummary: React.FC = () => {

  const route = useRoute<any>();
  const dispatch = useDispatch();
  const { showToast: globalToast } = useToast();

  const { upgradePlanIdSession, accountExpriedSession, oldPlanTypeSession } = route.params as RouteParams;
  const navigation = useNavigation<NativeStackNavigationProp<AuthGroupStackParamList>>();

  const [userId, setUserId] = useState<number | null>(null);
  const [modalState, setModalState] = useState<{ visible: boolean; type: 'pp' | 'tc' | '' }>({ visible: false, type: '' });
  const [approvalUrl, setApprovalUrl] = useState('');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [showWebView, setShowWebView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastState, setToastState] = useState<{ visible: boolean; message: string; bgColor: string }>({
    visible: false,
    message: '',
    bgColor: '',
  });
  const [isModalVisible, setModalVisible] = useState(false);
  const [isAlertActionArray, setIsAlertActionArray] = useState({
    alertType: '',
    title: '',
    body: '',
    action: [{ label: '', onPress: () => { }, type: 'default', }]
  })

  // Fetch user ID
  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


// useEffect(() => {
//   const groupType = paymentSummaryData?.data?.getCompany?.account_type;
//   if (groupType === 'district') {
//     dispatch(setDistrictType('district'));
//   }
// }, [paymentSummaryData, dispatch]);

  const {
    data: paymentSummaryData,
    isLoading,
    error,
    isSuccess,
  } = useGetPaymentSummaryQuery(
    { upgradePlanIdSession, accountExpriedSession, oldPlanTypeSession },
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    }
  );

  // console.log("Account Type from API:", paymentSummaryData?.data?.getCompany?.account_type);

// useEffect(() => {
//   const groupType = paymentSummaryData?.data?.getCompany?.account_type;
//   if (groupType === 'district') {
//     dispatch(setDistrictType('district'));
//   }
// }, [paymentSummaryData, dispatch]);

  // PayPal APIs
  const [groupPaypalCreate, { isLoading: isUpdateLoading }] = useGroupPaypalCreateMutation();
  const [groupPaypalCapture, { isLoading: isCaptureLoading }] = useGroupPaypalCaptureMutation();

  // Log payment summary data and handle errors
  useEffect(() => {
    if (isSuccess && paymentSummaryData) {
      // console.log('Payment Summary Data:', paymentSummaryData.data);
    }
    if (error) {
      onUpdateTheAlertData('error');

    }
  }, [isSuccess, paymentSummaryData, error]);

  useEffect(() => {
  const groupType = paymentSummaryData?.data?.getCompany?.account_type;
  if (groupType === 'district') {
    dispatch(setDistrictType('district'));
  }
}, [paymentSummaryData, dispatch]);

  // Memoized formatted name
  const titleName = useMemo(() => {
    const groupType = paymentSummaryData?.data?.getCompany?.account_type;
    const schoolTypes = ['charter', 'childcare', 'college', 'private', 'public'];
    if (schoolTypes.includes(groupType)) return 'School Name';
    if (groupType === 'district') return 'District Name';
    if (groupType === 'group') return 'Organization Name';
    return 'N/A';
  }, [paymentSummaryData]);

  // Memoized table data
  const tableData = useMemo(
    () => [
      { id: 1, rowValues: [titleName, paymentSummaryData?.data?.getCompany?.name || 'N/A'] },
      { id: 2, rowValues: ['Plan/Promotion', paymentSummaryData?.data?.planDetail?.plan_name || 'N/A'] },
      {
        id: 3,
        rowValues: ['Purchase Price', `$${paymentSummaryData?.data?.item?.annual_price ?? '0.00'}`],
      },
      {
        id: 4,
        rowValues: [
          `Tax (${paymentSummaryData?.data?.item?.salesTax ?? '0'}%)`,
          `$ ${paymentSummaryData?.data?.item?.totalTax ?? '0.00'}`,
        ],
      },
      {
        id: 5,
        rowValues: [
          `Processing Fee (${paymentSummaryData?.data?.item?.processingFee ?? '0'}%)`,
          `$ ${paymentSummaryData?.data?.item?.proCharges ?? '0.00'}`,
        ],
      },
      {
        id: 6,
        rowValues: ['Sub total', `$ ${paymentSummaryData?.data?.item?.price ?? '0.00'}`],
      },
      {
        id: 7,
        rowValues: [
          'Total Amount to Pay',
          {
            id: 'total-amount',
            value: '',
            transformerContent: () => (
              <Text style={{ color: 'green', fontWeight: 'bold' }}>
                $ {paymentSummaryData?.data?.item?.price ?? '0.00'}
              </Text>
            ),
          },
        ],
      },
      {
        id: 8,
        rowValues: [
          'Payment Types',
          {
            id: 1,
            value: '',
            transformerContent: () => (
              <View style={{ flexDirection: 'row', justifyContent: 'flex-start' }}>
                <Image
                  resizeMode="contain"
                  source={IMAGES.PaymentType}
                  style={{ width: '90%', height: 24, marginRight: 10 }}
                />
              </View>
            ),
          },
        ],
      },
    ],
    [paymentSummaryData, titleName]
  );


  const closeModal = () => {
    setModalState({ visible: false, type: '' });
  };

  const showToast = (message: string, bgColor: string) => {
    setToastState({ visible: true, message, bgColor });
  };

  const createPayment = async (mode: 'normal' | 'card') => {
    setLoading(true);
    const data = {
      upgrade_plan_id: paymentSummaryData?.data?.upgrade_plan_id,
      amountToPay: paymentSummaryData?.data?.item?.price,
      proRateAmount: 0,
      deposit: 0,
      mode,
    };
    setLoading(true);
    try {
      // console.log('@@@@@@ apiboday ====>>>>>', data)
      const response = await groupPaypalCreate(data).unwrap();
      if (response?.status === 'success') {
        setOrderId(response.order_id);
        setApprovalUrl(response.approval_url);
        setShowWebView(true);
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      showToast(error.data.message || 'Failed to initiate payment.', 'red');
    } finally {
      setLoading(false);
    }
  };

  const onUpdateTheAlertData = (type: "success" | "error" = 'success') => {
    if (type === 'success') {
      setIsAlertActionArray({
        alertType: 'success',
        title: 'Payment Successful!',
        body: 'Your payment has been processed.',
        action: [
          {
            label: 'Cancel',
            onPress: handleCancel,
          },
          {
            type: 'default',
            label: `Ok`,
            onPress: async () => {
              const token = await AsyncStorage.getItem('token');
              dispatch(setToken(token));
              dispatch(loginState())
            },
          },
        ]
      });
    } else {
      setIsAlertActionArray({
        alertType: type,
        title: 'Error',
        body: "Failed to fetch payment summary. Please try again.",
        action: [
          {
            label: 'Cancel',
            onPress: handleCancel,
          },
          {
            type: 'default',
            label: `Ok`,
            onPress: handleCancel,
          },
        ]
      });
    }
    setModalVisible(true);
  }

  const capturePayment = async () => {
    const data = {
      upgrade_plan_id: 0,
      orderID: orderId,
      payStatus: 'newPlan',
      accountExpried: accountExpriedSession,
      oldPlanType: oldPlanTypeSession,
    };
    setLoading(true);
    try {
      const response = await groupPaypalCapture(data).unwrap();
      if (response?.status === 'success') {
        // onUpdateTheAlertData('success');
        const token = await AsyncStorage.getItem('token');
        dispatch(setToken(token));
        dispatch(loginState())
        showToast('Payment Successful!\nYour payment has been processed.', 'red');
        globalToast({ message: 'Payment Successful!\nYour payment has been processed.', type: 'success', timeOut: 8000})
      }
    } catch (error) {
      console.error('Error capturing payment:', error);
      showToast(error.message || 'Failed to capture payment.', 'red');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigationStateChange = (navState: { url: string }) => {
    if (navState.url.includes('paypal/return')) {
      setShowWebView(false);
      setApprovalUrl('');
      capturePayment();
    } else if (navState.url.includes('paypal/cancel')) {
      setShowWebView(false);
      setApprovalUrl('');
    }
  };

  if (showWebView && approvalUrl) {
    return (
      <>
        <View style={styles.headerContainer}>
          <View style={[styles.headerContent,{
            marginTop: Platform.OS === 'ios' ? 10 : statusBarHeight + 10,
          }]}>
            <TouchableOpacity style={styles.backButton} onPress={() => { setShowWebView(false); }}>
              <Icon name="arrow-back" size={22} color={colors.primary} />
            </TouchableOpacity>
            <CustomText text="Back" fontWeight="bold" color={colors.black} fontSize={fontSize.xl} />
          </View>
        </View>
        <WebView
          source={{ uri: approvalUrl }}
          startInLoadingState={true}
          // onLoadStart={() => setLoading(true)}
          // onLoadEnd={() => setLoading(false)}
          style={loading ? styles.hidden : styles.webView}
          onNavigationStateChange={handleNavigationStateChange}
        />
        {loading && <LoaderComponent visible={loading} />}
        <ToastComponent
          bgColor={toastState.bgColor}
          icon1="checkmark-circle-outline"
          icon2="close"
          message={toastState.message}
          visible={toastState.visible}
          onClose={() => setToastState({ ...toastState, visible: false })}
        />
      </>
    );
  }

  const handleCancel = () => {
    setModalVisible(false);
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
    // case "college/university":
      return "College / University Enrollment";
    case "organization":
      return "Organization Enrollment";
    case "district":
      return "District Enrollment";
    default:
      return "Enrollment"; // fallback
  }
};

  
  return (
    <GradientBackground>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <View style={styles.header}>
          <HeaderMenuLogo />
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={22} color={colors.primary} />
            </TouchableOpacity>
            <CustomText 
            text={getEnrollmentLabel(paymentSummaryData?.data?.getCompany?.account_type)}
            fontWeight="bold" color={colors.black} fontSize={fontSize.xl} />
          </View>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.paymentSummaryContainer}>
            <View style={styles.sectionHeader}>
              <IoniconMC name="currency-usd" size={22} color={colors.primary} />
              <CustomText
                text="Payment Summary"
                color={colors.black}
                fontSize={fontSize.lg}
                fontWeight="bold"
                style={styles.sectionTitle}
              />
            </View>
            <Divider style={styles.divider} />
            <CustomTable tableData={tableData} loading={isLoading} tableHead={PAYMENT_SUMMARY_HEADERS} />
            <View style={styles.amountDueContainer}>
              <Text style={styles.amountDueText}>Amount Due:</Text>
              <Text style={styles.amountDueText}>${paymentSummaryData?.data?.item?.price || 'N/A'}</Text>
            </View>
            <CustomText style={styles.paymentMethodText} text="Select Payment Method:" fontSize={fontSize.base} />
            <TouchableOpacity style={styles.paypalButton} onPress={() => createPayment('normal')}>
              <Image source={IMAGES.Paypal} style={styles.paypalImage} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardButton} onPress={() => createPayment('card')}>
              <Icon name="card-outline" size={22} color={colors.white} />
              <CustomText
                style={styles.cardButtonText}
                text="Debit or Credit Card"
                color={colors.white}
                fontWeight="bold"
                fontSize={fontSize.lg}
              />
            </TouchableOpacity>
            <View style={styles.poweredByContainer}>
              <CustomText
                style={styles.poweredByText}
                text="Powered by"
                color={colors.black_light2a}
                fontWeight="bold"
                fontSize={fontSize['2xs']}
              />
              <Image source={IMAGES.PaypalType} style={styles.poweredByImage} />
            </View>
            <MainCustomButton
              title="Go Back"
              backgroundColor={colors.white}
              onPress={() => navigation.goBack()}
              style={styles.goBackButton}
              textStyle={styles.goBackButtonText}
              icon="arrow-back"
              iconColor={colors.black}
            />
          </View>
        </ScrollView>
        {loading && <LoaderComponent visible={loading} />}
        <ToastComponent
          bgColor={toastState.bgColor}
          icon1="checkmark-circle-outline"
          icon2="close"
          message={toastState.message}
          visible={toastState.visible}
          onClose={() => setToastState({ ...toastState, visible: false })}
        />
      </KeyboardAvoidingView>
      <CustomModal visible={modalState.visible} onClose={closeModal}>
        <View style={styles.modalHeader}>
          <CustomText
            text={modalState.type === 'pp' ? 'Privacy Policy' : 'Terms and Conditions'}
            color={colors.primary}
            fontSize={fontSize.lg}
            fontWeight="bold"
          />
          <TouchableOpacity onPress={closeModal}>
            <Icon name="close-circle" size={22} color={colors.black} />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.modalContent}>
          {(modalState.type === 'pp' ? ppData : tcData).map((item, index) => (
            <CustomText
              key={index}
              text={'point' in item ? item.point : item.heading}
              color={colors.black}
              fontSize={'point' in item ? fontSize.base : fontSize.lg}
              fontWeight={'point' in item ? 'normal' : 'bold'}
              style={styles.modalText}
            />
          ))}
        </ScrollView>
      </CustomModal>
      {isModalVisible && (
        <Modal
          visible={isModalVisible}
          transparent
          title={isAlertActionArray.title}
          body={isAlertActionArray.body}
          onClose={() => setModalVisible(false)}
          onRequestClose={() => setModalVisible(false)}
          actions={isAlertActionArray.action}
        />
      )}
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  } as ViewStyle,
  header: {
    marginTop: Platform.OS === 'ios' ? 0 : 0,
  },
  headerContainer: {
    padding: 16,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
    backgroundColor: colors.white,
  },
  headerContent: {
    flexDirection: 'row',
  
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 0 : statusBarHeight + 10,
    bottom: Platform.OS === 'ios' ? 0 : statusBarHeight - 15 ,
  },
  backButton: {
    padding: 5,
  },
  paymentSummaryContainer: {
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: colors.white,
    padding: 20,
    
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    marginLeft: 10,
  },
  divider: {
    marginVertical: 14,
  },
  amountDueContainer: {
    flexDirection: 'row',
    backgroundColor: colors.black_light3,
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  amountDueText: {
    color: colors.black,
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
  paymentMethodText: {
    textAlign: 'left',
    marginVertical: 14,
  },
  paypalButton: {
    alignItems: 'center',
    backgroundColor: '#FFC439',
    paddingVertical: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  paypalImage: {
    width: '100%',
    height: 30,
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.black,
    paddingVertical: 18,
    borderRadius: 6,
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardButtonText: {
    marginLeft: 10,
  },
  poweredByContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  poweredByText: {
    marginLeft: 10,
    fontStyle: 'italic',
  },
  poweredByImage: {
    width: 50,
    height: 30,
    top: 2,
  },
  goBackButton: {
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
  },
  goBackButtonText: {
    color: colors.black,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
    borderRadius: 10,
    borderColor: colors.black_light,
    borderWidth: 1,
    padding: 10,
    marginTop: 10,
  },
  modalText: {
    marginTop: 10,
  },
  hidden: {
    width: 0,
    height: 0,
  },
  webView: {
    flex: 1,
    width: '100%',
  },
});

export default PreePaymentSummary;