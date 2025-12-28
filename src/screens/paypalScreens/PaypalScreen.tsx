import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { IndividualStackParamList } from '../../navigation/IndividualStack';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import CustomText from '../../components/CustomText';
import { colors } from '../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import StorageService from '../../utils/storageService';
import { useGetAccountSummaryQuery } from '../../api/endpoints/accountSummaryApi';
import LoaderComponent from '../../components/LoaderComponent';
import ToastComponent from '../../components/toast/ToastComponent';
import { useToast } from '../../contexts/ToastContext';
import { useCapturePaymentMutation, useCreatePaymentMutation } from '../../api/endpoints/memberEmergencyContactApi';
import { SafeAreaView } from 'react-native-safe-area-context';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';

const PaypalScreen = () => {
  const route = useRoute();
  const { showToast } = useToast();
  const { buttonClicked } = route.params || {};

  const [approvalUrl, setApprovalUrl] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [showWebView, setShowWebView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);


  const navigation =
    useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();

  // API START -------------------------------------------------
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
    refetch,
  } = useGetAccountSummaryQuery(
    { userId },
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      skip: !userId,
    },
  );

  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>([]);

  useEffect(() => {
    if (getAccountSummaryResponse) {
      setAccountSummaryResponse(getAccountSummaryResponse);
    }
  }, [getAccountSummaryResponse]);

  useFocusEffect(
    useCallback(() => {
      userId && refetch();
    }, [refetch]),
  );

  // API END <-------------------------------------------------
  const [createPayment] = useCreatePaymentMutation();
  const [capturePayment] = useCapturePaymentMutation();

  const handleCreatePayment = async () => {
    try {
      const data = await createPayment({
        userId: userId,
        amount: accountSummaryResponse?.item?.price ?? 0,
        description: "Member Payment",
        mode: buttonClicked,
      }).unwrap();

      setOrderId(data.order_id);
      setApprovalUrl(data.approval_url);
      setShowWebView(true);
    } catch (error) {
      showToast({
        message: "Error creating payment. Please try again.",
        type: "error",
        timeOut: 3000,
      });
      console.error("Error creating payment:", JSON.stringify(error));
    }
  };


  const handleCapturePayment = async () => {
    try {
      const data = await capturePayment({
        userId: userId,
        order_id: orderId,
      }).unwrap();

      // console.log("Payment captured successfully:", data);
      showToast({
        message: "Payment Successful",
        type: "success",
        timeOut: 5000,
      });
      navigation.navigate("accountSummary");
    } catch (error) {
      console.error("Error capturing payment:", error);
      Alert.alert("Error", "Payment capture failed");
    }
  };

  // Handle PayPal redirects
  const handleUrlChange = (url: string) => {
    if (url.includes('paypal/return')) {
      setShowWebView(false);
      setApprovalUrl('');
      handleCapturePayment();
      return false;
    }

    if (url.includes('paypal/cancel')) {
      setShowWebView(false);
      setApprovalUrl('');
      navigation.navigate('accountSummary');
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (userId && accountSummaryResponse) {
      handleCreatePayment();
    }
  }, [userId, accountSummaryResponse]);

  if (approvalUrl && showWebView) {
    return (
      <View style={{ flex: 1 }}>
        <PageBackgroundProvider
          showHeader
          isLoading={loading}
          hideBackIcone={{ isVisible: true, onPress: () => navigation.goBack() }}
          title={'Back'}
        >
          <WebView
            source={{ uri: approvalUrl }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            cacheEnabled={false}
            originWhitelist={['*']}
            mixedContentMode="always"
            style={loading ? styles.hidden : styles.webView}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            // iOS
            onNavigationStateChange={
              Platform.OS === 'ios'
                ? (navState) => handleUrlChange(navState.url)
                : undefined
            }
            // Android
            onShouldStartLoadWithRequest={
              Platform.OS === 'android'
                ? (request) => handleUrlChange(request.url)
                : undefined
            }
          />
        </PageBackgroundProvider>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {loading && !showWebView ? <LoaderComponent visible={loading} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  hidden: { width: 0, height: 0 },
  webView: { flex: 1, width: '100%' },
});

export default PaypalScreen;
