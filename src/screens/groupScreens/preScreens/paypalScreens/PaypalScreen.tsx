import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { View, Button, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { IndividualStackParamList } from '../../../../navigation/IndividualStack';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import CustomText from '../../../../components/CustomText';
import { colors } from '../../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import StorageService from '../../../../utils/storageService';
import { useGetAccountSummaryQuery } from '../../../../api/endpoints/accountSummaryApi';
import LoaderComponent from '../../../../components/LoaderComponent';
import ToastComponent from '../../../../components/toast/ToastComponent';
import { useGroupPaypalCreateMutation } from '../../../../api/endpoints/groupPaypalCreateApi';
import { useGroupPaypalCaptureMutation } from '../../../../api/endpoints/groupPaypalCaptureApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store/store';

const PaypalScreen = () => {
  const route = useRoute();

  const { upgrade_plan_id, amountToPay, proRateAmount, deposit, mode, accountExpried, oldPlanType } = route.params || {};
  const [approvalUrl, setApprovalUrl] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [showWebView, setShowWebView] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();

  // API START ------------------------------------------------->

  const [userId, setUserId] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');

  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };



  // API END <-------------------------------------------------


  const [groupPaypalCreate, { data: updatedData, isLoading: isUpdateLoading }] = useGroupPaypalCreateMutation();
  const [groupPaypalCapture, { data: capturedData, isLoading: isCaptureLoading }] = useGroupPaypalCaptureMutation();

  const createPayment = async () => {

    const data = {
      upgrade_plan_id: upgrade_plan_id,
      amountToPay: amountToPay,
      proRateAmount: proRateAmount,
      deposit: '0',
      mode: mode,
    }
    // console.log('DATA', data)
    setLoading(true);
    try {
      const response = await groupPaypalCreate(data).unwrap();

      if (response?.status === 'success') {
        setOrderId(response.order_id);
        setApprovalUrl(response.approval_url);
      };
    }

    catch (error) {
      // console.log('ERRORRRRR', error)
      const errorMsg = error.message ?? "Failed to delete co-member.";
      // showToast(errorMsg, 'red');
    }
    // try {
    //   const response = await fetch(
    //     'https://finderec.azurewebsites.net/api/group/paypal/create',
    //     {
    //       method: 'POST',
    //       headers: {
    //         'Content-Type': 'application/json',
    //         Authorization: `Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwOi8vZmluZGVyZWMuYXp1cmV3ZWJzaXRlcy5uZXQvYXBpL2xvZ2luIiwiaWF0IjoxNzQ5NDU1Mzk0LCJleHAiOjE3NDk0NTg5OTQsIm5iZiI6MTc0OTQ1NTM5NCwianRpIjoid2psaXN0MWdGNkpLaGdOTiIsInN1YiI6Ijk4MyIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.7f66kyIHLyUM4dACwIJHFF78Dpv9J31u4xqLb7JFLU0`,
    //       },
    //       body: JSON.stringify({
    //         upgrade_plan_id: 6,
    //         amountToPay: 775.89,
    //         proRateAmount: '0',
    //         deposit: '0',
    //         mode: 'normal',
    //       }),
    //     },
    //   );
    //   const data = await response.json();
    //   console.log(data, 'dataa');
    //   setOrderId(data.order_id);
    //     setApprovalUrl(data.approval_url);

    // } catch (error) {
    //   console.error('Error creating payment:', error);
    // } finally {
    //   setLoading(false);
    // }

  };
  // console.log('userId', userId, orderId);

  const capturePayment = async () => {
    const data = {
      upgrade_plan_id: upgrade_plan_id,
      orderID: orderId,
      payStatus: 'newPlan',
      accountExpried: accountExpried,
      oldPlanType: oldPlanType,
    }
    // console.log('DATA', data)
    setLoading(true);
    try {
      const response = await groupPaypalCapture(data).unwrap();

      // console.log('capture response', response)

      if (response?.status === 'success') {
        Alert.alert('do navigation to home')
      };
    }

    catch (error) {
      // console.log('ERRORRRRR', error)
      const errorMsg = error.message ?? "Failed to delete co-member.";
      // showToast(errorMsg, 'red');
    }
  };

  // Handle PayPal redirects
  const handleNavigationStateChange = navState => {
    // console.log(navState, 'navState');
    // Check if user was redirected back from PayPal
    if (navState.url.includes('paypal/return')) {
      setShowWebView(false);
      setApprovalUrl('');
      capturePayment();
    }

    if (navState.url.includes('paypal/cancel')) {
      setShowWebView(false);
      setApprovalUrl('');
      navigation.goBack();
    }
  };

  useEffect(() => {
    // if(userId && accountSummaryResponse) {
    //   console.log('userId got');
    createPayment();
    // }
  }, []);
  console.log('approvalUrl', approvalUrl);
  if (approvalUrl) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.white }}>
        <View style={{ padding: 16, marginTop: 20, backgroundColor: colors.white }}>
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
              fontSize={18}
            />
          </View>
        </View>
        {loading ? <LoaderComponent visible={loading} /> : null}

        <WebView
          source={{ uri: approvalUrl }}
          onLoadStart={() => setLoading(true)} // Show loader when WebView starts loading
          onLoadEnd={() => setLoading(false)}
          style={loading ? styles.hidden : styles.webView}
          onNavigationStateChange={handleNavigationStateChange}
        // onNavigationStateChange={navState => {
        //   console.log('Navigated to:', navState);

        //   if (navState.url.includes(`https://finderec.azurewebsites.net/api/payment-success`)) {
        //     // const approveLink = data.links.find((link: any) => link.rel === 'approve');
        //     setApprovalUrl(''); // Hide WebView after success
        //     Alert.alert('Payment Successful!');
        //     navigation.navigate('welcomeScreen');
        //   }

        //   if (navState.url.includes('https://finderec.azurewebsites.net/api/cancel-payment')) {
        //     setApprovalUrl(''); // Hide WebView after cancel
        //     navigation.goBack();
        //   }
        // }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {loading && !showWebView ? <LoaderComponent visible={loading} /> : null}

      <ToastComponent
        bgColor={customBgColor}
        icon1="checkmark-circle-outline"
        icon2="close"
        message={toastMessage}
        visible={toastVisible}
        onClose={() => setToastVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  hidden: { width: 0, height: 0 }, // Hide WebView when loading
  webView: { flex: 1, width: '100%' },
});

export default PaypalScreen;