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
  Pressable,
  Dimensions,
  Image,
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
import { AppDispatch } from '../../../redux/store/store';
import { RootState } from '../../../store/store';
import GlobalAccordionComponent from '../../../components/GlobalAccordionComponent';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import { WINDOW_WIDTH } from '@gorhom/bottom-sheet';
import {
  basicMembershipData,
  premiumMembershipadditionalData,
  premiumMembershipData,
} from '../../../data/membershipFeatures';
import {
  useGetAccountSummaryScreenQuery,
  useAddAccountSummaryMutation,
  useAccountDeactiveMembershipMutation,
  useAccountActiveMembershipMutation,
  accountSummaryApi,
} from '../../../api/endpoints/accountSummaryApi';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import LoaderComponent from '../../../components/LoaderComponent';
import ToastComponent from '../../../components/toast/ToastComponent';
import DownloadPDF from '../../download-document/download-pdf';
import CustomTable, { fontWithMin, TableHeader, TableRow } from '../../../components/table/custom-table';
import { statusBarHeight } from '../../../utils/utils';
import { API_URLS } from '../../../utils/apiUrls';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import Accordion from '../../../components/Accordion';
import { useTranslation } from 'react-i18next';
import { usePostUpdateContactDetailsMutation } from '../../../api/endpoints/memberEnrollmentApi';
import { skipToken } from '@reduxjs/toolkit/query';
import { useToast } from '../../../contexts/ToastContext';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../../store/MemberPreRegSlice';
import { STORE_SELETCTED_CONTACTS } from '../../contact/contact-utils/contact-utils';
import { MMkvstorage } from '../../../..';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { useCreateSubscriptionMutation, useSuspendPayPalSubscriptionMutation, useCreateDebitSubscriptionMutation, useApproveDebitSubscriptionMutation } from '../../../api/endpoints/autorenewal';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { setPreRegisterStatus } from '../../../store/authSlice';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Something went wrong: {this.state.error?.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

// Custom debounce function with cancel support
const debounce = (func: (...args: any[]) => any, wait: number) => {
  let timeout: NodeJS.Timeout | null = null;
  const debounced = (...args: any[]) => {
    return new Promise((resolve, reject) => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        try {
          const result = func(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, wait);
    });
  };
  debounced.cancel = () => {
    if (timeout) clearTimeout(timeout);
  };
  return debounced;
};

// Reusable feature components
const FeatureList = ({ data, style }: { data: string[]; style?: ViewStyle }) => (
  <View style={style}>
    {data.map((item, index) => (
      <View key={index} style={styles.featureRow}>
        <Ionicon name="checkmark-outline" size={22} color={colors.primary} />
        <Text style={styles.featureText}>{item}</Text>
      </View>
    ))}
  </View>
);

const BasicFeature = () => <FeatureList data={basicMembershipData} style={styles.featureContainer} />;
const PremiumFeature = () => <FeatureList data={premiumMembershipData} style={styles.featureContainer} />;
const PremiumAdditionalFeature = () => <FeatureList data={premiumMembershipadditionalData} style={styles.featureContainer} />;

const { width } = Dimensions.get('window');

const AccountSummaryScreen = () => {

  const { t } = useTranslation();
  const { showToast } = useToast();
  const myaccount = 'screens.myaccount';
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isLoggedIn, token } = useSelector((state: RootState) => state.auth);
  const checkContactNumberList = useSelector((state: RootState) => state.auth.findContactIsUpdate);
  const getAccountSummaryReduxResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.finish_registration) ?? '0';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);


  const [suspendPayPalSubscription] = useSuspendPayPalSubscriptionMutation(); 
  const formRef = useRef<FormikProps<any>>(null);
  const webViewRef = useRef<WebView>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [isAlertModalVisible, setAlertModalVisible] = useState(false);
  const [isFinishUpdateAlert, setFinishUpdateAlert] = useState(false);
  const [isDownloadModalName, setIsDownloadModalName] = useState('eREC Members Card(s)');
  const [isDownloadUrl, setIsDownloadUrl] = useState('');
  const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
  const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState({ list: false });
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [isAlertVisible, setAlertVisible] = useState(false);
  const [connect, setconnect] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [memberData, setMemberData] = useState<TableRow[]>([]);
  const [showSkipConfirmModal, setShowSkipConfirmModal] = useState(false);


  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>();
  const [paymentExpanded, setPaymentExpanded] = useState(true);
  const [createSubscription, { isLoading: subscriptionLoading }] = useCreateSubscriptionMutation();
  const [showWebView, setShowWebView] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState('');
  const [enableFooterButtons, setEnableFooterButtons] = useState(false);

  const [paypalConnected, setPaypalConnected] = useState(false);
  const [debitConnected, setDebitConnected] = useState(false);
  const [isSuspended, setIsSuspended] = useState(false);
  const [debitSubscriptionId, setDebitSubscriptionId] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    visible: boolean;
    action: 'change' | 'suspend' | null;
  }>({ visible: false, action: null });

  const [createDebitSubscription, { isLoading: debitLoading }] = useCreateDebitSubscriptionMutation();
  const [approveDebitSubscription] = useApproveDebitSubscriptionMutation();

  const paymentOptions = [
    {
      id: 'paypal',
      label: '', // Empty label since we're showing images only
      description: '', // Empty description for PayPal
      value: 'paypal',
    },
    {
      id: 'card',
      label: 'Debit or Credit Card',
      // description: 'Pay with debit or credit card',
      value: 'card',
    },
  ];


  const {
    data = {},
    error: accountSummaryError,
    isLoading: accountSummaryLoading,
    isUninitialized,
    refetch,
    isSuccess,
  } = useGetAccountSummaryScreenQuery(undefined, {
    skip: !token,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });

  const [addContact, { isLoading: addContactLoading }] = usePostUpdateContactDetailsMutation();
  const [deactiveMembership, { isLoading: deactivateLoading }] = useAccountDeactiveMembershipMutation();
  const [activateMembership, { isLoading: activateLoading }] = useAccountActiveMembershipMutation();
  const [AddAccountSummary, { isLoading: addAccountSummaryLoading }] = useAddAccountSummaryMutation();

  const getAccountSummaryResponse = data?.data ?? getAccountSummaryReduxResponse ?? {};
  const memberInfoDetail = getAccountSummaryResponse?.memberInfo ?? {};


  useEffect(() => {
    if (getAccountSummaryReduxResponse && isSuccess) {
      dispatch(setMemberDashboardDetails(getAccountSummaryReduxResponse));
      dispatch(setUserAccountSummaryDetails(getAccountSummaryReduxResponse));
    }
  }, [getAccountSummaryReduxResponse]);

  // Fetch userId with mounted flag
  useEffect(() => {
    let mounted = true;
    const fetchUserId = async () => {
      try {
        const storedUserId = await StorageService.getUserId() ?? '123456789';
        if (mounted) {
          if (storedUserId) {
            setUserId(storedUserId ?? 123456789);
          } else {
            // showToast({ message: 'No user ID found', type: 'error' });
            setIsLoading(false);
          }
        }
      } catch (error) {
        if (mounted) {
          console.error('Error fetching userId:', error);
          showToast({ message: 'Failed to fetch user ID', type: 'error' });
          setIsLoading(false);
        }
      }
    };
    fetchUserId();
    return () => {
      mounted = false;
    };
  }, [showToast]);

  // Handle API errors and success
  useEffect(() => {
    if (accountSummaryError) {
      showToast({ message: 'Failed to load account summary', type: 'error' });
      setIsLoading(false);
    }
    if (isSuccess) {
      // console.log('Account summary loaded:', data);
      setIsLoading(false);
    }
  }, [accountSummaryError, isSuccess, data, showToast]);

  // Refetch on focus with debounce and cancel
  useFocusEffect(
    useCallback(() => {
      if (userId) {
        setIsLoading(true);
        const debouncedRefetch = debounce(() => refetch(), 500);
        debouncedRefetch()
          .then(() => setIsLoading(false))
          .catch(() => setIsLoading(false));
        return () => {
          debouncedRefetch.cancel();
        };
      } else {
        setIsLoading(false);
      }
    }, [userId, refetch])
  );

  // const handleNavigation = useCallback(
  //   (screen: string) => {
  //    if (isLoggedIn) {
  //     navigationroute.navigate('Home');
  //   } else if (
  //     getAccountSummaryResponse?.memberInfo?.finish_registration === '0' &&
  //     getAccountSummaryResponse?.memberFee === 0
  //   ) {
  //     navigation.replace('infoSharing');
  //   } else if (memberEnrollmentData?.member?.finish_registration === "0") {
  //     navigation.navigate('infoSharing');
  //   } else if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   } else {
  //     navigationroute.navigate('Home'); // Fallback
  //   }
  //   },
  //   [isLoggedIn, getAccountSummaryResponse, navigation, navigationroute]
  // );
  // const handleNavigation = useCallback(() => {
  //   if (isLoggedIn) {
  //     navigationroute.navigate('Home');      
  //   }
  //   navigation.replace('infoSharing');
  // }, [isLoggedIn, navigationroute, navigation]);

  useEffect(() => {
    const method = getAccountSummaryResponse?.defaultPaymentMethod;

    console.log("CHECKING default_payment_method:", method);
    if (method === 'paypal') {
      setPaypalConnected(true);
      setDebitConnected(false);
      setSelectedPaymentMethod('paypal');
    } else if (method === 'paypal_card') {
      setDebitConnected(true);
      setPaypalConnected(false);
      setSelectedPaymentMethod('card');
    }

  }, [getAccountSummaryResponse]);

  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('infoSharing' as never)
      else navigation.goBack();
    }
  };

  const maskEmail = (email?: string) => {
    if (!email) return '••••••@••••••.com';
    const [name, domain] = email.split('@');
    if (!domain) return email;
    const maskedName = name[0] + '••••' + name.slice(-1);
    const [domainName, ext] = domain.split('.');
    const maskedDomain = domainName[0] + '••••' + domainName.slice(-1);
    return `${maskedName}@${maskedDomain}.${ext}`;
  };

  const toggleMembership = async (activate: boolean) => {
    try {
      const apiBody = { userId };
      const response = activate
        ? await activateMembership(apiBody).unwrap()
        : await deactiveMembership(apiBody).unwrap();
      if (response.status === 'success') {
        refetch();
        showToast({ message: response.message, type: 'success' })
      } else {
        showToast({ message: response.message, type: 'error' })
      }
    } catch (error) {
      showToast({ message: error.message || 'Membership action failed', type: 'error' })
    }
  };



  const registerHandler = async () => {
    const apiBody = {
      action: 'finish_updates',
      userId,
      basic_to_premium: getAccountSummaryResponse?.isBasicToPremium,
      cancel_updates: '',
      plan_group_id: getAccountSummaryResponse?.planGroupId,
      membership_downgraded: getAccountSummaryResponse?.isMembershipDowngraded,
      user_can_downgrade: getAccountSummaryResponse?.isUserCanDowngrade,
      plan_group_id_added_new: getAccountSummaryResponse?.planGroupIdAddedNew,
      plan_group_id_deleted: getAccountSummaryResponse?.planGroupIdDeleted,
      grace_period: getAccountSummaryResponse?.isUserInGracePeriod,
    };

    try {
      setIsLoading(true);
      const response = await AddAccountSummary(apiBody).unwrap();
      if (response?.status === 'success') {
        let selectedContacts = [];
        try {
          const selectedContactsRaw = await MMkvstorage.getStringAsync(STORE_SELETCTED_CONTACTS);
          selectedContacts = selectedContactsRaw ? JSON.parse(selectedContactsRaw) : [];
        } catch (e) {
          console.warn('Failed to parse contacts data:', e);
          // showToast({ message: 'Invalid contacts data', type: 'error' });
          return;
        }
        const addContactResponse = await addContact({ userId: userId, apibody: { mobile_contacts: JSON.stringify(selectedContacts) }, }).unwrap();
        if (addContactResponse.status === 'success') {
          showToast({ message: response?.message ?? 'Contact Added Successfully', type: 'success' });
          dispatch(setPreRegisterStatus(false));
          navigationroute.navigate(isLoggedIn ? 'Home' : 'welcomeScreen');
        } else {
          showToast({ message: addContactResponse?.message ?? 'Contact Added Failed', type: 'error' });
        }
      } else {
        showToast({ message: response?.message ?? 'Contact Added Failed', type: 'error' });
      }
    } catch (error) {
      showErrorAlert(error);
      showToast({ message: error?.message ?? 'Something went wrong', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };
  const openDrawerSafely = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const cancelHandler = async () => {
    const apiBody = {
      action: 'cancel_updates',
      userId,
      basic_to_premium: getAccountSummaryResponse?.isBasicToPremium,
      cancel_updates: 'cancel_updates',
      plan_group_id: getAccountSummaryResponse?.planGroupId,
      membership_downgraded: getAccountSummaryResponse?.isMembershipDowngraded,
      user_can_downgrade: getAccountSummaryResponse?.isUserCanDowngrade,
      plan_group_id_added_new: getAccountSummaryResponse?.planGroupIdAddedNew,
      plan_group_id_deleted: getAccountSummaryResponse?.planGroupIdDeleted,
      grace_period: getAccountSummaryResponse?.isUserInGracePeriod,
    };

    try {
      setIsLoading(true);
      const response = await AddAccountSummary(apiBody).unwrap();
      if (response?.status === 'success') {
        let selectedContacts = [];
        try {
          const selectedContactsRaw = await MMkvstorage.getStringAsync(STORE_SELETCTED_CONTACTS);
          selectedContacts = selectedContactsRaw ? JSON.parse(selectedContactsRaw) : [];
        } catch (e) {
          console.warn('Failed to parse contacts data:', e);
          // showToast({ message: 'Invalid contacts data', type: 'error' });
          return;
        }
        const addContactResponse = await addContact({
          userId: userId,
          apibody: { mobile_contacts: JSON.stringify(selectedContacts) },
        }).unwrap();
        if (addContactResponse.status === 'success') {
          showToast({ message: response?.message ?? 'Updated Successfully', type: 'success' });
          navigationroute.navigate('Home');
        } else {
          showToast({ message: response?.message ?? 'Contact Added Failed', type: 'error' });
        }
      } else {
        showToast({ message: response?.message ?? 'Contact Added Failed', type: 'error' });
      }
    } catch (error) {
      showErrorAlert(error);
      showToast({ message: error?.message ?? 'Something went wrong', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToPay = async () => {
    try {
      setIsLoading(true);
      let selectedContacts = [];
      try {
        const selectedContactsRaw = await MMkvstorage.getStringAsync(STORE_SELETCTED_CONTACTS);
        selectedContacts = selectedContactsRaw ? JSON.parse(selectedContactsRaw) : [];
      } catch (e) {
        console.warn('Failed to parse contacts data:', e);
        // showToast({ message: 'Invalid contacts data', type: 'error' });
        return;
      }
      const addContactResponse = await addContact({ userId: userId, apibody: { mobile_contacts: JSON.stringify(selectedContacts) }, }).unwrap();
      if (addContactResponse?.status === 'success') {
        dispatch(setPreRegisterStatus(false));
        navigation.navigate('paymentScreen');
      } else {
        showToast({ message: addContactResponse?.message ?? 'Contact Added Failed', type: 'error' });
      }
    } catch (error) {
      showErrorAlert(error);
      showToast({ message: error?.message ?? 'Something went wrong', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const showErrorAlert = (error: any) => {
    setAlertTitle(error?.data?.errors ? 'Member Registration Error' : 'Enrollment Error');
    setAlertMessage(error?.data?.errors?.join('\n') || error?.data?.message || 'Something went wrong');
    setAlertVisible(true);
  };

  const getDownloadUrl = useCallback(
    (tabKey?: string) => {
      const baseURL = API_URLS.PDF_BASE_URL;
      return isDownloadModalName === 'School Authorization Form'
        ? `${baseURL}school-autherization-form/${userId}`
        : `${baseURL}member-card/${userId}/${tabKey || 'member'}`;
    },
    [isDownloadModalName, userId]
  );

  const onSelectedTab = useCallback((tabData: any) => {
    setIsDownloadUrl(getDownloadUrl(tabData.key));
  }, [getDownloadUrl]);

  useEffect(() => {
    setIsDownloadUrl(getDownloadUrl());
  }, [getDownloadUrl]);

  const handleDeactivate = () => setAlertModalVisible(false);

  const handleActivate = () => {
    toggleMembership(memberInfoDetail?.enabled === '0');
    setAlertModalVisible(false);
  };

  const openDownloadModal = () => {
    setIsDownloadModalName('eREC Members Card(s)');
    setIsDownloadUrl(getDownloadUrl('member'));
    setIsDownloadModalVisible(true);
  };

  const memberInfo = getAccountSummaryResponse?.memberInfo ?? {};
  console.log("accountsummary", getAccountSummaryResponse)
  const isRegistered = memberInfo?.finish_registration === '1';
  const isEnabled = memberInfo?.enabled === '1';
  const memberType = memberInfo?.member_type ?? '';
  const statusText = isRegistered
    ? `${isEnabled ? 'Active' : 'Inactive'} - ${memberType.charAt(0).toUpperCase() + memberType.slice(1)}`
    : `Inactive - ${memberType.charAt(0).toUpperCase() + memberType.slice(1)}`;

  const memberTableData: TableRow[] = [
    {
      id: 1,
      screenName: 'member',
      rowValues: ['Member', `${memberInfo?.first_name ?? ''} ${memberInfo?.last_name ?? ''}`.trim()],
    },
  ];

  // Add co-member row only if co-member data exists
  if (getAccountSummaryResponse?.coMemberData?.first_name || getAccountSummaryResponse?.coMemberData?.last_name) {
    memberTableData.push({
      id: 2,
      screenName: 'coMember',
      rowValues: [
        'Co-Member',
        `${getAccountSummaryResponse?.coMemberData?.first_name ?? ''} ${getAccountSummaryResponse?.coMemberData?.last_name ?? ''}`.trim(),
      ],
    });
  }

  useEffect(() => {
    // setEnableFooterButtons(true);
    if (getAccountSummaryResponse?.childMemberData) {
      const formattedChildrenData = getAccountSummaryResponse.childMemberData.map((item, index) => ({
        id: index + 1,
        other_data: item,
        rowValues: [`${item.child_first_name ?? ''} ${item.child_last_name ?? ''}`.trim(), item.school_name ?? ''],
      }));
      setMemberData(formattedChildrenData);
    }
  }, [getAccountSummaryResponse]);

  const MemberTable: TableHeader[] = [
    {
      id: 1,
      title: 'Member/Co-Member',
      key: 'member',
      rowContainerStyle: styles.memberRowContainerStyle,
      rowTextStyle: styles.memberRowTextStyle,
    },
    {
      id: 2,
      title: 'Member/Co-Member',
      key: 'member',
      hideRowCell: true,
      renderCell: (rowData, rowIndex) => {
        const rawValue = rowData?.rowValues?.[1];
        const cellValue = typeof rawValue === 'object' && rawValue !== null ? rawValue.value : rawValue;
        if (!cellValue) return <Text style={styles.emptyCellTextStyle}>-</Text>;
        return (
          <Pressable style={styles.fullWidth} onPress={() => navigation.navigate(rowData.screenName)}>
            <Text style={styles.memberStatusRowTextStyle} numberOfLines={1} ellipsizeMode="tail">
              {String(cellValue)}
            </Text>
          </Pressable>
        );
      },
    },
  ];

  const ChilderMemberTable: TableHeader[] = [
    {
      id: 1,
      title: 'Child Name',
      key: 'member',
      rowContainerStyle: styles.memberRowContainerStyle,
      renderCell: (rowData, rowIndex) => {
        const rawValue = rowData?.rowValues?.[0];
        const cellValue = typeof rawValue === 'object' && rawValue !== null ? rawValue.value : rawValue;
        if (!cellValue) return <Text style={styles.emptyCellTextStyle}>-</Text>;
        return (
          <Pressable
            style={styles.fullWidth}
            onPress={() => navigation.navigate('EditChildMember', { userId, actionStatus: 'update', userDetails: rowData?.other_data })}
          >
            <Text style={styles.memberStatusRowTextStyle} numberOfLines={1} ellipsizeMode="tail">
              {String(cellValue)}
            </Text>
          </Pressable>
        );
      },
    },
    { id: 2, title: 'School Name', key: 'member' },
  ];

  const isAnyLoading = isLoading || accountSummaryLoading || addContactLoading || deactivateLoading || activateLoading || addAccountSummaryLoading;

  // Memoized payment status conditions
  const { isPaymentStatusActive, hasFreeMemberFee, isPremiumMemberPaid, hasBasicMemberFee, canDowngradeWithFee, isMembershipDowngraded } = useMemo(() => ({
    isPaymentStatusActive: Number(memberInfoDetail?.finish_registration ?? 0) === 1 && Number(memberInfoDetail?.is_in_grace_period ?? 0) === 1 && Number(memberInfoDetail?.is_modified ?? 0) === 0,
    hasFreeMemberFee: Number(memberInfoDetail?.finish_registration ?? 0) === 0 && Number(getAccountSummaryResponse?.memberFee ?? 0) === 0,
    isPremiumMemberPaid: Number(memberInfoDetail?.finish_registration ?? 0) === 0 && Number(memberInfoDetail?.paid ?? 0) === 1,
    hasBasicMemberFee: Number(memberInfoDetail?.finish_registration ?? 0) === 0 && Number(getAccountSummaryResponse?.memberFee ?? 0) !== 0,
    canDowngradeWithFee:
      Number(memberInfoDetail?.finish_registration ?? 0) === 1 &&
      Number(memberInfoDetail?.is_modified ?? 0) === 1 &&
      Number(getAccountSummaryResponse?.memberFee ?? 0) !== 0 &&
      Number(getAccountSummaryResponse?.isUserCanDowngrade ?? 0) === 1,
    isMembershipDowngraded: Number(memberInfo?.finish_registration ?? 0) === 1 && Number(memberInfo?.is_modified ?? 0) === 1,
  }), [memberInfoDetail, getAccountSummaryResponse?.memberFee, memberInfo]);

  //auto-renewal
  const handleConnectPayPal = async () => {
    try {
      const subscriptionData = {
        member_id: memberInfo?.member_id,
        payment_type: selectedPaymentMethod,
        request_type: 'api'
      };

      const response = await createSubscription(subscriptionData).unwrap();

      if (response.status === 'success' && response.approval_url) {
        webViewRef.current?.clearCache(true);
        setWebViewUrl(response.approval_url);
        setShowWebView(true);
      }
       console.log("paypal response", response.approval_url)
    } catch (error) {
      showToast({
        message: error?.data?.message || 'Failed to connect PayPal',
        type: 'error'
      });
    }
  };

  const handleDebitCardFlow = async () => {
    if (!memberInfo?.member_id) {
      showToast({ message: 'Member ID missing', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        member_id: memberInfo.member_id,
        payment_type: 'paypal_card',
        request_type: 'api',
      };
      console.log("payload debit", payload)
      const response = await createDebitSubscription(payload).unwrap();

      console.log("debit response", response)
      if (response.approval_url && response.subscription_id) {
        setDebitSubscriptionId(response.subscription_id);
        setWebViewUrl(response.approval_url);
        setShowWebView(true);
      }
    } catch (error: any) {
      showToast({ message: error?.data?.message || 'Failed to start debit flow', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

   const suceessCount = useRef(0);
       


   const handleIOSWebViewNavigation = async (navState: any) => {
    const { url, title } = navState;

    console.log('WebView url:', url);
    console.log('WebView title:', title);


    if (url.includes('subscription/return') && url?.toLowerCase().includes('subscription_id')) {
      if (suceessCount.current == 0) {
        suceessCount.current += 1;
        return;
      }
      setShowWebView(false);

      if (debitSubscriptionId) {
        // DEBIT CARD FLOW
        console.log('5. APPROVING DEBIT → ID:', debitSubscriptionId);

        try {
          const payload = {
            subscription_id: debitSubscriptionId,
            payment_type: 'paypal_card',
            member_id: memberInfo.member_id,
            request_type: 'api',
          };

          console.log("approve payload", payload);
          const approveResponse = await approveDebitSubscription(payload).unwrap();
          console.log('6. APPROVAL SUCCESS:', approveResponse);
          setDebitConnected(true);
          setPaypalConnected(false);
          setSelectedPaymentMethod('card');
          setIsSuspended(false);
          setEnableFooterButtons(true);
          showToast({ message: 'Debit card connected!', type: 'success' });
        } catch (error: any) {
          console.log('APPROVAL FAILED:', error);
          showToast({ message: error?.data?.message || 'Approval failed', type: 'error' });
          setDebitSubscriptionId(null);
          return;
        }
      } else {
        setPaypalConnected(true);
        setDebitConnected(false);
        setSelectedPaymentMethod('paypal');
        setIsSuspended(false);
        setEnableFooterButtons(true);
        showToast({ message: 'PayPal connected!', type: 'success' });
      }
      setconnect(true);
      refetch();
      setDebitSubscriptionId(null);
    }

    if (url.includes('cancel') || title?.toLowerCase().includes('cancel')) {
      setShowWebView(false);
      setDebitSubscriptionId(null);
      showToast({ message: 'Cancelled', type: 'error' });
    }
  };

  const handleWebViewNavigation = async (navState: any) => {
    const { url, title } = navState;

    console.log('WebView Navigation:', url);
    // return


    if (url.includes('success') || url.includes('return') || title?.toLowerCase().includes('success')) {
      setShowWebView(false);

      if (debitSubscriptionId) {
        // DEBIT CARD FLOW
        console.log('5. APPROVING DEBIT → ID:', debitSubscriptionId);

        try {
          const payload = {
            subscription_id: debitSubscriptionId,
            payment_type: 'paypal_card',
            member_id: memberInfo.member_id,
            request_type: 'api',
          };

          console.log("approve payload", payload);
          const approveResponse = await approveDebitSubscription(payload).unwrap();
          console.log('6. APPROVAL SUCCESS:', approveResponse);
          setDebitConnected(true);
          setPaypalConnected(false);
          setSelectedPaymentMethod('card');
          setIsSuspended(false);
          setEnableFooterButtons(true);
          showToast({ message: 'Debit card connected!', type: 'success' });
        } catch (error: any) {
          console.log('APPROVAL FAILED:', error);
          showToast({ message: error?.data?.message || 'Approval failed', type: 'error' });
          setDebitSubscriptionId(null);
          return;
        }
      } else {
        setPaypalConnected(true);
        setDebitConnected(false);
        setSelectedPaymentMethod('paypal');
        setIsSuspended(false);
        setEnableFooterButtons(true);
        showToast({ message: 'PayPal connected!', type: 'success' });
      }
      setconnect(true);
      refetch();
      setDebitSubscriptionId(null);
    }

    if (url.includes('cancel') || title?.toLowerCase().includes('cancel')) {
      setShowWebView(false);
      setDebitSubscriptionId(null);
      showToast({ message: 'Cancelled', type: 'error' });
    }
  };


  const handleSuspend = async () => {
    if (!memberInfo?.member_id) {
      showToast({ message: 'Member ID missing', type: 'error' });
      return;
    }

    try {
      console.log("coming")
      const response = await suspendPayPalSubscription(memberInfo.member_id).unwrap();
      console.log("response", response)
      showToast({ message: response.message, type: 'success' });
      setIsSuspended(true);
      setPaypalConnected(true);
      refetch();

    } catch (error: any) {
      const msg = error?.data?.message;
      console.log("msg", msg)

      if (msg?.includes('No active PayPal subscription')) {
        showToast({ message: 'No active subscription to suspend', type: 'info' });
        setPaypalConnected(false);
        refetch();
      } else {
        showToast({ message: msg || 'Failed to suspend', type: 'error' });
      }
    }
  };
  const handleChangePaymentMethod = () => {
    setSelectedPaymentMethod('');
    setPaypalConnected(false);
    setDebitConnected(false);
    setIsSuspended(false);
    setShowWebView(false);
  };
  // const handleSkipPaymentMethod = () => {
  //   setSelectedPaymentMethod(undefined);
  //   setPaypalConnected(false);
  //   setDebitConnected(false);
  //   setIsSuspended(false);
  //   setDebitSubscriptionId(null);
  //   setShowWebView(false);


  //   setEnableFooterButtons(true);

  // };
  const handleSkipPaymentMethod = () => {
    setShowSkipConfirmModal(true);
  };
  const defaultPaymentMethod = getAccountSummaryResponse?.default_payment_method;

   console.log("URL:::::::::", webViewUrl);
  return (
    <ErrorBoundary>

      {showWebView && (
        <View style={styles.webViewContainer}>
          {/* Header */}
          <View style={styles.webViewHeader}>
            <TouchableOpacity
              onPress={() => {
                setShowWebView(false);
                showToast({ message: 'Subscription cancelled', type: 'error' });
              }}
              style={{ padding: 5 }}
            >
              <Ionicon name="arrow-back" size={22} color={colors.primary} />
            </TouchableOpacity>
            <CustomText text="Back" fontWeight="bold" color={colors.black} fontSize={18} />
          </View>

          {/* WebView */}
          <WebView
          key={Date.now()+'webview'}
          ref={webViewRef}
            source={{ uri: webViewUrl }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            cacheEnabled={false}
            thirdPartyCookiesEnabled={false}
            incognito={true}
            originWhitelist={['*']}
            mixedContentMode="always"
            style={styles.webView}

            // iOS: Detect URL change
            onNavigationStateChange={
              Platform.OS === 'ios'
                ? (navState) => handleIOSWebViewNavigation(navState)
                : undefined
            }
            // Android: Detect URL change
            onShouldStartLoadWithRequest={
              Platform.OS === 'android'
                ? (request) => {
                  handleWebViewNavigation({ url: request.url });
                  return true;
                }
                : undefined
            }

            // THIS LINE FIXES iOS
            // useWebKit={true}
          />
        </View>
      )}
      <PageBackgroundProvider
        showHeader
        isPreRegister={!isLoggedIn}
        hideBackIcone={{ isVisible: true, onPress: handleBackPress }}
        subtitle={{
          isVisible: !isLoggedIn,
          text: t("last_step"),
          textStyle: {
            color: Number(last_page_updated) === 1 ? colors.primary : colors.black,
            fontWeight: '600',
            fontSize: fontSize.base
          },
        }}
        title={isLoggedIn ? t(`${myaccount}.my_account`) : t(`${myaccount}.member_enrollment`)}
      >
        <CustomModal visible={isInfoModalVisible} onClose={() => setIsInfoModalVisible(false)}>
          <View style={styles.modalHeader}>
            <CustomText text="Upgrading to Premium is as easy as 1, 2, 3..." color={colors.primary} fontSize={fontSize.lg} />
            <TouchableOpacity onPress={() => setIsInfoModalVisible(false)}>
              <Ionicon name="close-circle" size={22} color={colors.black} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>
              For extra protection, Upgrade now to a <Text style={styles.boldText}>PREMIUM MEMBERSHIP</Text> and allow eREC to keep your children's schools and your participating employers or groups electronically updated with your emergency contact information on your behalf. Your membership fee may be free if your school or group has an active eREC plan or promotion
            </Text>
            {[
              { text: 'Add Groups:', screen: 'groupEmployer', description: 'Obtain your Groups ID number and enter it on the Group/Employer page.' },
              { text: 'Add Schools:', screen: 'childMember', description: 'Add your children and their schools on the Child Member page.' },
              {
                text: 'Add Unlimited Emergency Contacts:',
                screen: 'emergencyContact',
                description: 'Family members, trusted friends and neighbors, doctors, even managers or supervisors can be added as emergency contacts.',
              },
            ].map((item, index) => (
              <View key={index} style={styles.modalItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.modalItemText}>
                  <Text
                    onPress={() => {
                      navigation.navigate(item.screen);
                      setIsInfoModalVisible(false);
                    }}
                    style={styles.linkText}
                  >
                    {item.text}
                  </Text>{' '}
                  {item.description}
                </Text>
              </View>
            ))}
            <Text style={styles.modalFooterText}>
              When emergencies occur, <Text style={styles.boldPrimaryText}>eREC</Text> knows who to find!
            </Text>
          </View>
        </CustomModal>

        <View style={styles.mainContainer}>
          <View style={styles.container}>
            {isAnyLoading ? (
              <View style={styles.accountSummaryLoaderContainer}>
                <LoaderComponent visible={true} enableBackdropColor={false} />
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
              >
                <View style={styles.accountSummaryContainer}>
                  <View style={styles.sectionHeader}>
                    <IoniconMC name="card-account-details-outline" size={22} color={colors.primary} />
                    <CustomText text={t(`${myaccount}.account_summary`)} color={colors.black} fontSize={fontSize.lgPlus} fontWeight="bold" style={styles.sectionTitle} />
                  </View>
                  <View style={styles.customBottomBorder} />
                  <View style={styles.infoRow}>
                    <CustomText text={t(`${myaccount}.member_name`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" style={styles.infoLabel} />
                    <CustomText text={`${memberInfo?.first_name ?? ''} ${memberInfo?.last_name ?? ''}`.trim()} color={colors.black} fontSize={fontSize.md} style={styles.infoValue} />
                  </View>
                  <View style={styles.infoRow}>
                    <CustomText text={t(`${myaccount}.erec_id`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" />
                    <CustomText text={memberInfo?.member_id ?? ''} color={colors.black} fontSize={fontSize.md} />
                  </View>
                  <View style={styles.infoRow}>
                    <CustomText text={t(`${myaccount}.account_status`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" />
                    <CustomText
                      text={statusText}
                      color={isRegistered && isEnabled ? 'green' : 'red'}
                      fontSize={fontSize.md}
                    />
                  </View>
                  <View style={styles.infoRow}>
                    <CustomText text={t(`${myaccount}.effective_date`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" />
                    <CustomText text={memberInfo?.eff_date ?? ''} color={colors.black} fontSize={fontSize.md} />
                  </View>
                  {memberInfo?.renewal_date && (
                    <View style={styles.infoRow}>
                      <CustomText text={t(`${myaccount}.expiration_date`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" />
                      <CustomText text={moment(memberInfo?.renewal_date).format('MM/DD/YYYY')} color={colors.black} fontSize={fontSize.md} />
                    </View>
                  )}
                  <View style={styles.infoRow}>
                    <CustomText text={t(`${myaccount}.balance_due`)} color={colors.black} fontSize={fontSize.md} fontWeight="bold" />
                    <CustomText text={`$${getAccountSummaryResponse?.memberFee ?? 0}`} color={colors.black} fontSize={fontSize.md} />
                  </View>
                  {isLoggedIn && (
                    <>
                      {getAccountSummaryResponse?.memberInfo?.enabled === '1' && (
                        <View style={styles.actionRow}>
                          <CustomText text={t(`${myaccount}.erec_member_card`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" />
                          <MainCustomButton
                            title={t(`${myaccount}.view`)}
                            backgroundColor={colors.white}
                            onPress={openDownloadModal}
                            style={styles.actionButton}
                            textStyle={styles.actionButtonText}
                          />
                        </View>
                      )}
                      {getAccountSummaryResponse?.childMemberData?.length > 0 && (
                        <View style={styles.actionRow}>
                          <CustomText text="School Authorization Form" color={colors.black} fontSize={fontSize.base} fontWeight="bold" />
                          <MainCustomButton
                            title={t(`${myaccount}.view`)}
                            backgroundColor={colors.white}
                            onPress={() => {
                              setIsDownloadModalName('School Authorization Form');
                              setIsDownloadUrl(`${API_URLS.PDF_BASE_URL}school-autherization-form/${userId}`);
                              setIsDownloadModalVisible(true);
                            }}
                            style={styles.actionButton}
                            textStyle={styles.actionButtonText}
                          />
                        </View>
                      )}
                      <View style={styles.actionRow}>
                        <CustomText
                          text={`${isEnabled ? 'De-activate' : 'Activate'} Membership`}
                          color={colors.black}
                          fontSize={fontSize.base}
                          fontWeight="bold"
                        />
                        <MainCustomButton
                          title={isEnabled ? 'De-activate' : 'Activate'}
                          backgroundColor={colors.white}
                          onPress={() => setAlertModalVisible(true)}
                          style={styles.actionButton}
                          textStyle={styles.actionButtonText}
                        />
                      </View>
                    </>
                  )}
                </View>



                {getAccountSummaryResponse?.isTrialPromotion === 1 && (

                  <>

                    <View style={styles.spacer} />


                    <Accordion
                      title={t(`${myaccount}.payment`)}
                      icon="currency-usd"
                      isExpanded={paymentExpanded}
                      onToggle={() => setPaymentExpanded(prev => !prev)}
                    >
                      <View style={styles.horizontalLine} />
                      {!defaultPaymentMethod && (
                        <View style={styles.skipContainer}>
                          <TouchableOpacity onPress={handleSkipPaymentMethod}>
                            <CustomText
                              text="Skip"
                              color={colors.black}
                              fontSize={fontSize.base}
                              fontWeight="regular"
                              style={styles.skipText}
                            />
                          </TouchableOpacity>
                        </View>
                      )}
                      <CustomText
                        text="Select a payment method to enable auto-renewal after the trial period ends"
                        color={colors.black}
                        fontSize={fontSize.base}
                        fontWeight="regular"
                        style={{ marginTop: 20 }}
                      />

                      <View style={styles.radioContainer}>
                        {paymentOptions.map(option => {
                          const isPayPal = option.id === 'paypal';
                          const isCard = option.id === 'card';

                          // Detect which one is already connected from backend
                          const isPayPalConnected = getAccountSummaryResponse?.default_payment_method === 'paypal' || paypalConnected;
                          const isCardConnected = getAccountSummaryResponse?.default_payment_method === 'paypal_card' || debitConnected;

                          // Disable the OTHER option if one is already connected
                          const isDisabled = (isPayPal && isCardConnected) || (isCard && isPayPalConnected);

                          return (
                            <View key={option.id}>
                              <TouchableOpacity
                                style={[
                                  styles.radioButtonContainer,
                                  selectedPaymentMethod === option.id && styles.radioButtonSelected,
                                  isDisabled && { opacity: 0.5 }, // Grey when disabled
                                ]}
                                activeOpacity={isDisabled ? 1 : 0.7}
                                onPress={() => {
                                  if (!isDisabled) {
                                    setSelectedPaymentMethod(option.id);
                                  }
                                }}
                                disabled={isDisabled}
                              >
                                <View
                                  style={
                                    selectedPaymentMethod === option.id
                                      ? styles.radioCircleSelected
                                      : styles.radioCircle
                                  }
                                >
                                  {selectedPaymentMethod === option.id && (
                                    <View style={styles.selectedCircle} />
                                  )}
                                </View>



                                <View style={styles.centeredContent}>
                                  <View style={styles.paymentOptionContent}>
                                    {isPayPal && (
                                      <View style={styles.paymentImagesContainer}>
                                        <Image
                                          source={require('../../../assets/images/paypalboth.png')}
                                          style={styles.paypalboth}
                                        />
                                      </View>
                                    )}
                                    {isCard && (
                                      <View style={styles.cardOptionContent}>
                                        <Ionicon
                                          name="card-outline"
                                          size={24}
                                          color={
                                            selectedPaymentMethod === option.id
                                              ? colors.primary
                                              : colors.black
                                          }
                                          style={styles.cardIcon}
                                        />
                                        <Text style={styles.radioLabel}>{option.label}</Text>
                                      </View>
                                    )}
                                  </View>
                                </View>
                              </TouchableOpacity>

                              {/* PAYPAL CONTENT */}
                              {isPayPal && selectedPaymentMethod === 'paypal' && (
                                <View style={styles.paypalDetailsContainer}>
                                  {!isPayPalConnected ? (
                                    <>
                                      <Text style={styles.paypalTitle}>
                                        Connect your PayPal account to enable automatic renewal
                                      </Text>
                                      <Image source={require('../../../assets/images/paypalboth.png')} style={styles.paypal1both} />
                                      <CustomText
                                        text="You'll be redirected to PayPal to authorize the subscription"
                                        color={colors.black}
                                        fontSize={fontSize.base}
                                        style={styles.paypalSubText}
                                      />
                                      <TouchableOpacity style={styles.connectButton} onPress={handleConnectPayPal}>
                                        <Text style={styles.connectButtonText}>Connect</Text>
                                      </TouchableOpacity>
                                    </>
                                  ) : (
                                    <View style={styles.successBox}>
                                      <CustomText text="PayPal is your default payment method" color={colors.black} fontSize={fontSize.sm} style={styles.paypalSubText} />
                                      <Image source={require('../../../assets/images/paypalboth.png')} style={styles.paypal1both} />
                                      <View style={styles.successMiddle}>
                                        <Text style={styles.maskedEmail}>
                                          {maskEmail(memberInfo.paypal_email || memberInfo.email)}
                                        </Text>
                                      </View>
                                      <View style={[styles.autoRenewBadge, isSuspended && { backgroundColor: '#FFF3E0' }]}>
                                        <Ionicon
                                          name={isSuspended ? 'pause-circle' : 'checkmark-circle'}
                                          size={18}
                                          color={isSuspended ? '#F57C00' : colors.success}
                                        />
                                        <Text style={[styles.autoRenewText, isSuspended && { color: '#F57C00' }]}>
                                          Auto-Renewal {isSuspended ? 'Suspended' : 'Active'}
                                        </Text>
                                      </View>
                                      <View style={styles.successActions}>
                                        {!isSuspended && (
                                          <TouchableOpacity style={styles.btnSuspend} onPress={() => setConfirmModal({ visible: true, action: 'suspend' })}>
                                            <Ionicon name="pause" size={18} color={colors.black} />
                                            <Text style={styles.btnSuspendText}>Suspend</Text>
                                          </TouchableOpacity>
                                        )}
                                        <TouchableOpacity style={styles.btnChange} onPress={() => setConfirmModal({ visible: true, action: 'change' })}>
                                          <Ionicon name="create-outline" size={18} color={colors.white} />
                                          <Text style={styles.btnChangeText}>Change</Text>
                                        </TouchableOpacity>
                                      </View>
                                      <CustomText
                                        text="You will be charged automatically when your trial period ends"
                                        color={colors.black}
                                        fontSize={fontSize.sm}
                                        style={styles.paypalsuspend}
                                      />
                                    </View>
                                  )}
                                </View>
                              )}

                              {/* DEBIT CARD CONTENT */}
                              {isCard && selectedPaymentMethod === 'card' && (
                                <View style={styles.cardDetailsContainer}>
                                  {!isCardConnected ? (
                                    <>
                                      <Text style={styles.cardTitle}>
                                        Connect your debit or credit card as your preferred payment method.
                                      </Text>

                                      <View style={styles.paymentTypeImageWrapper}>
                                        <Text style={styles.paymentTypeLabel}>Payment Method</Text>
                                        <View style={styles.verticalRightBorder} />
                                        <Image
                                          source={require('../../../assets/images/paymentTypes/payment_type.png')}
                                          style={styles.paymentTypeImage}
                                        />
                                      </View>

                                      <TouchableOpacity style={styles.paypalSubscribeButton} onPress={handleDebitCardFlow}>
                                        <Text style={styles.paypalSubscribeText}>PayPal Subscribe</Text>
                                      </TouchableOpacity>

                                      <TouchableOpacity style={styles.debitButton} onPress={handleDebitCardFlow}>
                                        <Ionicon name="card-outline" size={22} color={colors.white} />
                                        <Text style={styles.debitButtonText}>Debit or Credit Card</Text>
                                      </TouchableOpacity>

                                      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                        <CustomText
                                          style={{ textAlign: 'center', marginLeft: 10, fontStyle: 'italic' }}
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
                                      <View style={{ flexDirection: 'row', marginTop: 8 }}>
                                        <Ionicon name="information-circle" size={20} color={colors.black} />
                                        <Text style={styles.noteText}>
                                          $1 verification charge (refunded within 3–5 business days)
                                        </Text>
                                      </View>
                                    </>
                                  ) : (
                                    <View style={styles.successBox}>
                                      <CustomText text="Your debit/credit card is now your default payment method" color={colors.black} fontSize={fontSize.sm} style={styles.paypalSubText} />
                                      <View style={styles.cardIconsRow}>
                                        <Ionicon name="card-outline" size={28} color={colors.black} />
                                        <Text style={styles.cardIconsText}>
                                          •••• •••• •••• {memberInfo?.card_last4 ?? ''}
                                        </Text>
                                      </View>
                                      <View style={styles.successMiddle}>
                                        <Text style={styles.maskedEmail}>
                                          •••• •••• •••• {memberInfo?.card_last4 ?? ''}
                                        </Text>
                                      </View>
                                      <View style={[styles.autoRenewBadge, isSuspended && { backgroundColor: '#FFF3E0' }]}>
                                        <Ionicon
                                          name={isSuspended ? 'pause-circle' : 'checkmark-circle'}
                                          size={18}
                                          color={isSuspended ? '#F57C00' : colors.success}
                                        />
                                        <Text style={[styles.autoRenewText, isSuspended && { color: '#F57C00' }]}>
                                          Auto-Renewal {isSuspended ? 'Suspended' : 'Active'}
                                        </Text>
                                      </View>
                                      <View style={styles.successActions}>
                                        {!isSuspended && (
                                          <TouchableOpacity style={styles.btnSuspend} onPress={() => setConfirmModal({ visible: true, action: 'suspend' })}>
                                            <Ionicon name="pause" size={18} color={colors.black} />
                                            <Text style={styles.btnSuspendText}>Suspend</Text>
                                          </TouchableOpacity>
                                        )}
                                        <TouchableOpacity style={styles.btnChange} onPress={() => setConfirmModal({ visible: true, action: 'change' })}>
                                          <Ionicon name="create-outline" size={18} color={colors.white} />
                                          <Text style={styles.btnChangeText}>Change</Text>
                                        </TouchableOpacity>
                                      </View>
                                      <CustomText
                                        text="You will be charged automatically when your trial period ends"
                                        color={colors.black}
                                        fontSize={fontSize.sm}
                                        style={styles.paypalsuspend}
                                      />
                                    </View>
                                  )}
                                </View>
                              )}
                            </View>
                          );
                        })}
                      </View>
                    </Accordion>

                  </>

                )}
                {getAccountSummaryResponse?.isTrialPromotion !== 1 && <View style={styles.spacer} />}

                <Accordion
                  title={t(`${myaccount}.member_list`)}
                  icon="account-group-outline"
                  isExpanded={expanded.list}
                  onToggle={() => setExpanded((prev) => ({ ...prev, list: !prev.list }))}

                >
                  <View style={styles.horizontalLine} />
                  <View style={styles.tableContainer}>
                    <CustomTable tableData={memberTableData} tableHead={MemberTable} />
                    {memberData?.length > 0 && <CustomTable tableData={memberData} tableHead={ChilderMemberTable} />}
                  </View>
                </Accordion>
                {isLoggedIn && (
                  <>
                    {memberInfo?.member_type === 'basic' ? (
                      <>
                        <View style={styles.benefitsContainer}>
                          <View style={styles.modalHeader}>
                            <CustomText style={styles.upgradePremiumTextStyle} text="Upgrading to Premium is as easy as 1, 2, 3..." color={colors.primary} fontSize={fontSize.lg} />
                          </View>
                          <View style={styles.modalContent}>
                            <Text style={styles.modalText}>
                              For extra protection, Upgrade now to a <Text style={styles.boldText}>PREMIUM MEMBERSHIP</Text> and allow eREC to keep your children's schools and your participating employers or groups electronically updated with your emergency contact information on your behalf. Your membership fee may be free if your school or group has an active eREC plan or promotion
                            </Text>
                            {[
                              { text: 'Add Groups:', screen: 'groupEmployer', description: 'Obtain your Groups ID number and enter it on the Group/Employer page.' },
                              { text: 'Add Schools:', screen: 'childMember', description: 'Add your children and their schools on the Child Member page.' },
                              {
                                text: 'Add Unlimited Emergency Contacts:',
                                screen: 'emergencyContact',
                                description: 'Family members, trusted friends and neighbors, doctors, even managers or supervisors can be added as emergency contacts.',
                              },
                            ].map((item, index) => (
                              <View key={index} style={styles.modalItem}>
                                <Text style={styles.bulletPoint}>•</Text>
                                <Text style={styles.modalItemText}>
                                  <Text
                                    onPress={() => {
                                      navigation.navigate(item.screen);
                                      setIsInfoModalVisible(false);
                                    }}
                                    style={styles.linkText}
                                  >
                                    {item.text}
                                  </Text>{' '}
                                  {item.description}
                                </Text>
                              </View>
                            ))}
                            <Text style={styles.modalFooterText}>
                              When emergencies occur, <Text style={styles.boldPrimaryText}>eREC</Text> knows who to find!
                            </Text>
                          </View>


                        </View>
                        <GlobalAccordionComponent backgroundColor={colors.white} title={t(`${myaccount}.membership_type_benefits`)} icon="bookmark-outline">
                          <View style={styles.membershipContainer}>
                            <View style={styles.membershipHeader}>
                              <CustomText text={t(`${myaccount}.basic_membership`)} color={colors.primary} fontSize={fontSize.lg} />
                              <CustomText text={t(`${myaccount}.free`)} color={colors.black} fontSize={fontSize.lg} style={styles.freeTag} />
                            </View>
                            <CustomText text={t(`${myaccount}.feature_membership`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" />
                            <BasicFeature />
                            <View style={styles.membershipHeader}>
                              <CustomText text={t(`${myaccount}.premium_membership`)} color={colors.primary} fontSize={fontSize.lg} />
                              <View style={styles.premiumTag}>
                                <Text style={styles.premiumTagText}>
                                  $19.99 <Text style={styles.perYearText}>/ year</Text>
                                </Text>
                              </View>
                            </View>
                            <CustomText text={t(`${myaccount}.feature_membership`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" />
                            <PremiumFeature />
                            <CustomText text={t(`${myaccount}.additional_feature`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" style={styles.additionalFeatureTitle} />
                            <PremiumAdditionalFeature />
                          </View>
                        </GlobalAccordionComponent>
                      </>
                    ) : (
                      <GlobalAccordionComponent backgroundColor={colors.white} title={t(`${myaccount}.premium_membership_benefits`)} icon="star-circle-outline">
                        <View style={styles.membershipContainer}>
                          <CustomText text={t(`${myaccount}.feature_membership`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" />
                          <PremiumFeature />
                          <CustomText text={t(`${myaccount}.additional_feature`)} color={colors.black} fontSize={fontSize.base} fontWeight="bold" style={styles.additionalFeatureTitle} />
                          <PremiumAdditionalFeature />
                        </View>
                      </GlobalAccordionComponent>
                    )}
                  </>
                )}
              </ScrollView>
            )}
          </View>
          {!isAnyLoading && (
            <>
              <View style={styles.buttonMainContainer}>
                {hasFreeMemberFee || enableFooterButtons ? (
                  // <View style={styles.buttonRow}>
                  //   <MainCustomButton
                  //     title={t(`${myaccount}.go_back`)}
                  //     backgroundColor={colors.white}
                  //     onPress={handleBackPress}
                  //     style={styles.buttonStyle}
                  //     textStyle={styles.buttonText}
                  //     icon="arrow-back"
                  //     iconColor={colors.black}
                  //   />
                  //   <MainCustomButton
                  //     title={t(`${myaccount}.register`)}
                  //     backgroundColor={colors.success}
                  //     onPress={registerHandler}
                  //     style={styles.registerButtonStyleWide}
                  //   />
                  // </View>
                  <PageBagroundAppFooter
                    actions={[
                      { id: 1, type: 'outline', icon: "arrow-back", onPress: handleBackPress, label: t(`${myaccount}.go_back`) },
                      { id: 2, type: 'finish', label: t(`${myaccount}.register`), onPress: registerHandler, disabled: getAccountSummaryResponse?.isTrialPromotion === 1 && !enableFooterButtons },
                    ]}
                  />
                ) : isPremiumMemberPaid ? (
                  // <View style={styles.buttonRow}>
                  //   <MainCustomButton
                  //     title={t(`${myaccount}.go_back`)}
                  //     backgroundColor={colors.white}
                  //     onPress={() => {
                  // if (isLoggedIn) {
                  //   navigationroute.navigate('HomeScreen');
                  // } else if (navigation.canGoBack()) {
                  //   navigation.goBack();
                  // } else {
                  //   navigationroute.navigate('Home');
                  // }
                  //     }}
                  //     style={styles.buttonStyle}
                  //     textStyle={styles.buttonText}
                  //     icon="arrow-back"
                  //     iconColor={colors.black}
                  //   />

                  //   <MainCustomButton
                  //     title={t(`${myaccount}.register`)}
                  //     backgroundColor={colors.success}
                  //     onPress={registerHandler}
                  //     style={styles.buttonStyleWide}
                  //   />
                  // </View>
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1, type: 'outline', icon: "arrow-back", label: t(`${myaccount}.go_back`),
                        onPress: () => {
                          if (isLoggedIn) {
                            navigationroute.navigate('HomeScreen');
                          } else if (navigation.canGoBack()) {
                            navigation.goBack();
                          } else {
                            navigationroute.navigate('Home');
                          }
                        },
                      },
                      {
                        id: 2, type: 'finish', label: t(`${myaccount}.register`), onPress: registerHandler,
                      },
                    ]}
                  />
                ) : hasBasicMemberFee ? (
                  // <View style={styles.buttonRow}>
                  //   <MainCustomButton
                  //     title={t(`${myaccount}.go_back`)}
                  //     backgroundColor={colors.white}
                  //     onPress={() => {
                  // if (isLoggedIn) {
                  //   navigation.navigate('Home');
                  // } else {
                  //   if (memberEnrollmentData?.member?.finish_registration === "0") {
                  //     navigation.navigate('infoSharing');
                  //   } else {
                  //     navigation.goBack();
                  //   }
                  // }
                  //     }}
                  //     style={styles.buttonStyle}
                  //     textStyle={styles.buttonText}
                  //     icon="arrow-back"
                  //     iconColor={colors.black}
                  //   />
                  //   <MainCustomButton
                  //     title={t(`${myaccount}.continue_to_pay`)}
                  //     backgroundColor={colors.primary}
                  //     onPress={handleContinueToPay}
                  //     style={styles.buttonStyleWide}
                  //   />
                  // </View>
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1, type: 'outline', icon: "arrow-back", label: t(`${myaccount}.go_back`),
                        onPress: () => {
                          if (isLoggedIn) {
                            navigation.navigate('Home');
                          } else {
                            if (isPreRegister) {
                              navigation.navigate('infoSharing');
                            } else {
                              navigation.goBack();
                            }
                          }
                        },
                      },
                      { id: 2, type: 'solid', label: t(`${myaccount}.continue_to_pay`), onPress: handleContinueToPay, },
                    ]}
                  />
                ) : null}
                {isMembershipDowngraded && (
                  <>
                    {/* <View style={styles.buttonRow}>
                    <MainCustomButton
                      title={t(`${myaccount}.cancel`)}
                      backgroundColor={colors.white}
                      onPress={cancelHandler}
                      style={styles.buttonStyle}
                      textStyle={styles.buttonText}
                    />
                    <MainCustomButton
                      title={Number(getAccountSummaryResponse?.memberFee) !== 0 ? t(`${myaccount}.continue_to_pay`) : t(`${myaccount}.finish_update`)}
                      backgroundColor={Number(getAccountSummaryResponse?.memberFee) !== 0 ? colors.primary : colors.success}
                      onPress={() => (Number(getAccountSummaryResponse?.memberFee) !== 0 ? navigation.navigate('paymentScreen') : registerHandler())}
                      style={Number(getAccountSummaryResponse?.memberFee) !== 0 ? styles.buttonStyleWide : styles.registerButtonStyleWide}
                    />
                  </View> */}
                    <PageBagroundAppFooter
                      actions={[
                        {
                          id: 1, type: 'outline', label: t(`${myaccount}.cancel`),
                          onPress: () => {
                            if (isLoggedIn) {
                              navigation.navigate('Home');
                            } else {
                              if (isPreRegister) {
                                navigation.navigate('infoSharing');
                              } else {
                                navigation.goBack();
                              }
                            }
                          },
                        },
                        {
                          id: 2,
                          type: Number(getAccountSummaryResponse?.memberFee) !== 0 ? 'solid' : 'finish',
                          label: Number(getAccountSummaryResponse?.memberFee) !== 0 ? t(`${myaccount}.continue_to_pay`) : t(`${myaccount}.finish_update`),
                          onPress: () => { (Number(getAccountSummaryResponse?.memberFee) !== 0 ? navigation.navigate('paymentScreen') : registerHandler()) },
                        },
                        // @ts-ignore
                        ...(canDowngradeWithFee ? [{ id: 3, hidden: canDowngradeWithFee, type: 'finish', label: t(`${myaccount}.finish_update`), onPress: () => { setFinishUpdateAlert(true); } }] : []),
                      ]}
                    />
                    {/* {canDowngradeWithFee && (
                    <View style={styles.centerButton}>
                      <MainCustomButton
                        title={t(`${myaccount}.finish_update`)}
                        backgroundColor={colors.success}
                        onPress={() => setFinishUpdateAlert(true)}
                        style={styles.buttonStyleFull}
                      />
                    </View>
                  )} */}
                  </>
                )}
                {isPaymentStatusActive && (
                  <View style={styles.centerButton}>
                    <MainCustomButton
                      title={Number(getAccountSummaryResponse?.memberFee) !== 0 ? t(`${myaccount}.continue_to_pay`) : t(`${myaccount}.finish_update`)}
                      backgroundColor={Number(getAccountSummaryResponse?.memberFee) !== 0 ? colors.primary : colors.success}
                      onPress={() => (Number(getAccountSummaryResponse?.memberFee) !== 0 ? navigation.navigate('paymentScreen') : registerHandler())}
                      style={Number(getAccountSummaryResponse?.memberFee) !== 0 ? styles.buttonStyleWide : styles.registerButtonStyleWide}
                    />
                  </View>
                )}
              </View>
            </>
          )}
        </View>
      </PageBackgroundProvider>
      <View>
        <CustomModal visible={isDownloadModalVisible} onClose={() => setIsDownloadModalVisible(false)}>
          <View style={styles.modalHeader}>
            <CustomText text="Download the PDF" color={colors.black} fontSize={fontSize.lg} fontWeight="bold" />
            <TouchableOpacity onPress={() => {
              setIsDownloadModalVisible(false);
              setIsDownloadModalVisible(false)
            }}>
              <Ionicon name="close-circle" size={22} color={colors.black} />
            </TouchableOpacity>
          </View>
          <View style={styles.downloadModalContent}>
            <CustomText text={isDownloadModalName} color={colors.white} fontSize={fontSize.base} fontWeight="bold" />
            <MainCustomButton
              disabled={isAnyLoading}
              title="Download"
              backgroundColor={colors.white}
              onPress={() => {
                setIsDownloadModalVisible(false);
                setIsDownloadPdfModalVisible(true);
              }}
              style={styles.actionButton}
              textStyle={styles.actionButtonText}
            />
          </View>
        </CustomModal>
        <DownloadPDF
          onTabActionOnPress={onSelectedTab}
          isSchool={isDownloadModalName === 'School Authorization Form'}
          isVisible={isDownloadPdfModalVisible}
          onClose={() => setIsDownloadPdfModalVisible(false)}
          PdfURL={isDownloadUrl}
          hasChildData={getAccountSummaryResponse?.childMemberData?.length > 0}
        />
        <CustomAlert
          visible={isAlertModalVisible}
          transparent
          title={t(`${myaccount}.change_status`)}
          body={`Do you wish to ${isEnabled ? 'de-activate' : 'activate'} your eREC account temporarily?`}
          onClose={() => setAlertModalVisible(false)}
          onRequestClose={() => setAlertModalVisible(false)}
          actions={[
            { label: 'Cancel', onPress: handleDeactivate },
            { type: 'default', label: isEnabled ? 'De-activate' : 'Activate', onPress: handleActivate },
          ]}
        />
        <CustomAlert
          visible={isAlertVisible}
          transparent
          title={alertTitle}
          body={alertMessage}
          onClose={() => setAlertVisible(false)}
          onRequestClose={() => setAlertVisible(false)}
        />
        <CustomAlert
          visible={isFinishUpdateAlert}
          transparent
          modalType='info'
          title="Are you Sure?"
          body="You’ve chosen Premium Membership features, which require a payment. Do you wish to Pay Now or downgrade to a Basic Membership?"
          onClose={() => setFinishUpdateAlert(false)}
          onRequestClose={() => setFinishUpdateAlert(false)}
          actions={[
            { label: 'Cancel', type: 'default', onPress: () => { registerHandler(); setFinishUpdateAlert(false); } },
            { label: 'Pay Now', onPress: () => { setFinishUpdateAlert(false); navigation.navigate('paymentScreen'); } },
          ]}
        />
        <CustomModal visible={connect} onClose={() => setconnect(false)}>
          <View style={styles.content}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setconnect(false)}
            >
              <Ionicon name="close-outline" size={24} color={colors.black} />
            </TouchableOpacity>
            <Text style={styles.title}>Alert</Text>
            <Text style={styles.body}>Subscription activated successfully</Text>
            <MainCustomButton
              title="Okay"
              onPress={() => setconnect(false)}
              backgroundColor={colors.primary}
              textColor={colors.white}
              style={styles.button}
            />
          </View>
        </CustomModal>

        <CustomModal
          visible={confirmModal.visible}
          onClose={() => setConfirmModal({ visible: false, action: null })}
        >
          <View style={styles.content}>
            {/* Cross Icon */}
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setConfirmModal({ visible: false, action: null })}
            >
              <Ionicon name="close-circle" size={24} color={colors.black} />
            </TouchableOpacity>

            {/* Title */}
            <Text style={styles.title}>Are you Sure?</Text>

            {/* Body */}
            <Text style={styles.body}>
              Are you sure you want to{' '}
              <Text style={styles.bold}>
                {confirmModal.action === 'change' ? 'change' : 'suspend'}
              </Text>{' '}
              your payment method?
            </Text>

            {/* Buttons */}
            <View style={styles.buttonRow}>
              <MainCustomButton
                title="Cancel"
                onPress={() => setConfirmModal({ visible: false, action: null })}
                backgroundColor={colors.primary}
                textColor={colors.white}
                style={styles.cancelButton}
              />
              <MainCustomButton
                title={confirmModal.action === 'change' ? 'Yes, Change' : 'Yes, Suspend'}
                onPress={() => {
                  // FIXED ORDER: Suspend first, then Change
                  if (confirmModal.action === 'suspend') {
                    handleSuspend();
                  } else if (confirmModal.action === 'change') {
                    handleChangePaymentMethod();
                  }
                  setConfirmModal({ visible: false, action: null });
                }}
                backgroundColor={colors.white}
                textColor={colors.primary}
                style={styles.confirmButton}
              />
            </View>
          </View>
        </CustomModal>

        <CustomModal visible={showSkipConfirmModal} onClose={() => setShowSkipConfirmModal(false)}>
          <View style={styles.content}>
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setShowSkipConfirmModal(false)}
            >
              <Ionicon name="close-circle" size={24} color={colors.black} />
            </TouchableOpacity>

            <Text style={styles.title}>Confirm</Text>
            <Text style={styles.body}>
              You are skipping payment method setup. You will need to add a payment method before your trial ends to continue your subscription.
            </Text>

            <View style={styles.buttonRow}>
              <MainCustomButton
                title="No"
                onPress={() => setShowSkipConfirmModal(false)}
                backgroundColor={colors.white}
                textColor={colors.primary}
                style={[styles.confirmButton, { borderWidth: 1, borderColor: colors.primary }]}
              />
              <MainCustomButton
                title="Yes"
                onPress={() => {
                  setShowSkipConfirmModal(false);
                  // Now enable footer buttons after user confirms
                  setEnableFooterButtons(true);
                  setSelectedPaymentMethod(undefined);
                  setPaypalConnected(false);
                  setDebitConnected(false);
                  setIsSuspended(false);
                  setDebitSubscriptionId(null);
                  setShowWebView(false);
                }}
                backgroundColor={colors.primary}
                textColor={colors.white}
                style={styles.cancelButton}
              />
            </View>
          </View>
        </CustomModal>

      </View>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1 } as ViewStyle,
  container: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: Platform.OS === 'ios' ? 15 : 0
  } as ViewStyle,
  loggedInHeader: { marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10 } as ViewStyle,
  headerRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'center', marginTop: 20 } as ViewStyle,
  backButton: { padding: 5 } as ViewStyle,
  accountSummaryContainer: { borderRadius: 10, backgroundColor: colors.white, padding: 20 } as ViewStyle,
  accountSummaryLoaderContainer: { flex: 1, borderRadius: 10, backgroundColor: colors.white, padding: 20, marginBottom: 20 } as ViewStyle,
  benefitsContainer: { borderRadius: 10, backgroundColor: colors.white, padding: 20, marginTop: 10 } as ViewStyle,
  sectionHeader: { flexDirection: 'row', alignItems: 'center' } as ViewStyle,
  sectionTitle: { marginLeft: 10 } as ViewStyle,
  customBottomBorder: { width: '100%', height: 2, backgroundColor: '#E8E8E8', opacity: 0.2, marginTop: 10 } as ViewStyle,
  infoRow: { flexDirection: 'row', marginTop: 15, justifyContent: 'space-between' } as ViewStyle,
  infoLabel: { flex: 0.5 } as ViewStyle,
  infoValue: { flex: 0.5, textAlign: 'right' } as TextStyle,
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: 10, marginTop: 20, backgroundColor: colors.black_light3, justifyContent: 'space-between', borderRadius: 10 } as ViewStyle,
  actionButton: { paddingVertical: 6, paddingHorizontal: 10 } as ViewStyle,
  actionButtonText: { color: colors.primary, fontSize: fontSize.base } as TextStyle,
  spacer: { height: 20 } as ViewStyle,
  horizontalLine: { height: 1, backgroundColor: '#ddd' } as ViewStyle,
  tableContainer: { paddingBottom: 10 } as ViewStyle,
  upgradeBanner: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'green', justifyContent: 'space-between', borderRadius: 10 } as ViewStyle,
  upgradeText: { width: WINDOW_WIDTH * 0.5 } as ViewStyle,
  upgradeButton: { paddingVertical: 8, paddingHorizontal: 10 } as ViewStyle,
  benefitsText: { marginTop: 16, color: colors.black, fontSize: fontSize.base } as TextStyle,
  listContainer: { padding: 10 } as ViewStyle,
  listItem: { fontSize: fontSize.base, color: colors.black, marginBottom: 8, lineHeight: 20 } as TextStyle,
  boldText: { fontWeight: 'bold' } as TextStyle,
  membershipContainer: { marginVertical: 16 } as ViewStyle,
  membershipHeader: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 } as ViewStyle,
  freeTag: { textAlign: 'center', width: 70, paddingVertical: 5, paddingHorizontal: 16, backgroundColor: '#D4E2FF', borderRadius: 30 } as ViewStyle,
  premiumTag: { width: 150, paddingVertical: 5, paddingHorizontal: 16, backgroundColor: '#C5FFD5', borderRadius: 30, marginLeft: 10 } as ViewStyle,
  premiumTagText: { textAlign: 'center', color: colors.black, fontSize: fontSize.lg, fontWeight: 'bold' } as TextStyle,
  perYearText: { fontWeight: 'normal' } as TextStyle,
  additionalFeatureTitle: { marginTop: 10 } as ViewStyle,
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    // marginBottom: 15 
  } as ViewStyle,
  buttonStyle: {
    // marginTop: 20, 
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%'
  } as ViewStyle,
  buttonStyleWide: {
    // marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    width: '52%'
  } as ViewStyle,
  registerButtonStyleWide: {
    // marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    width: '52%'
  } as ViewStyle,
  buttonStyleFull: {
    marginTop: 0,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '90%'
  } as ViewStyle,
  buttonText: { color: colors.black } as TextStyle,
  centerButton: {
    alignItems: 'center'
  } as ViewStyle,
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between' } as ViewStyle,
  modalContent: { borderRadius: 10, padding: 10, marginTop: 10 } as ViewStyle,
  modalText: { color: colors.black, fontSize: fontSize.base } as TextStyle,
  modalItem: { flexDirection: 'row', marginLeft: 10, marginTop: 10 } as ViewStyle,
  bulletPoint: { fontSize: fontSize.xlPlus, fontWeight: 'bold', marginRight: 5, marginTop: 6 } as TextStyle,
  modalItemText: { marginTop: 10, marginRight: 10, fontSize: fontSize.base, color: colors.black } as TextStyle,
  linkText: { fontWeight: 'bold', color: colors.primary, textDecorationLine: 'underline', fontSize: fontSize.base } as TextStyle,
  modalFooterText: { marginTop: 16, color: colors.black, fontSize: fontSize.base } as TextStyle,
  boldPrimaryText: { fontWeight: 'bold', color: colors.primary } as TextStyle,
  downloadModalContent: { flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 20, backgroundColor: colors.black_light2, justifyContent: 'space-between', borderRadius: 10 } as ViewStyle,
  featureRow: { flexDirection: 'row', marginBottom: 5 } as ViewStyle,
  featureText: { color: colors.black, fontSize: fontSize.md } as TextStyle,
  featureContainer: { marginTop: 10, padding: 10 } as ViewStyle,
  memberRowContainerStyle: { paddingVertical: 10, alignItems: 'flex-start', justifyContent: 'flex-start' } as ViewStyle,
  memberRowTextStyle: { fontSize: fontSize.sm, fontWeight: '600', color: colors.black, paddingHorizontal: 10, textTransform: 'capitalize' } as TextStyle,
  memberStatusRowTextStyle: { fontSize: fontSize.sm, fontWeight: '600', color: colors.primary, marginHorizontal: 10, textTransform: 'capitalize', textDecorationLine: 'underline' } as TextStyle,
  emptyCellTextStyle: { fontSize: fontSize.sm, fontWeight: '600', color: colors.black, textAlign: 'center', marginHorizontal: 10, textTransform: 'capitalize' } as TextStyle,
  fullWidth: { width: '100%' } as ViewStyle,
  buttonMainContainer: {
    // flex: 1 
    // marginBottom: 15
  } as ViewStyle,
  upgradePremiumTextStyle: {
    fontSize: fontWithMin(14),
    fontWeight: 'bold',
    color: colors.primary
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
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingVertical: 18,
    borderRadius: 6,
    justifyContent: 'center',
    marginBottom: 10,
  },
  radioContainer: {
    paddingVertical: 18,
  } as ViewStyle,

  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    marginVertical: 5,
    height: 60, // Fixed height for both containers
  } as ViewStyle,

  radioButtonSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  } as ViewStyle,

  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  } as ViewStyle,

  radioCircleSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  } as ViewStyle,

  selectedCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  } as ViewStyle,


  centeredContent: {
    marginHorizontal: 16
  } as ViewStyle,

  paymentOptionContent: {
    width: '100%',
    alignItems: 'center',
  } as ViewStyle,

  paymentImagesContainer: {

    alignItems: 'flex-start',
    justifyContent: 'center',
    height: '100%',
  } as ViewStyle,

  cardOptionContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    height: '100%',
  } as ViewStyle,

  paypalImage: {
    width: 23,
    height: 22,
    marginHorizontal: 5,
  } as ViewStyle,
  paypalboth: {
    width: 100,
    height: 70,
    // marginHorizontal: 5,
  } as ViewStyle,
  paypal1both: {
    width: 165,
    height: 90,
    // marginHorizontal: 5,
  } as ViewStyle,
  patpalImage: {
    width: 55,
    height: 55,
    marginHorizontal: 5,
  } as ViewStyle,

  // PayPal details container - appears right after PayPal radio button
  paypalDetailsContainer: {
    marginTop: 5,
    marginBottom: 5,
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 12,

    alignItems: 'center',
  } as ViewStyle,

  paypalImagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  } as ViewStyle,

  paypalTitle: {
    color: colors.black,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginVertical: 5,
    fontWeight: '600',
  } as TextStyle,

  paypalSubText: {
    color: colors.black,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 7,
  } as TextStyle,
  paypalsuspend: {
    color: colors.black,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginVertical: 15,
  } as TextStyle,
  connectButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    alignSelf: 'center',
  } as ViewStyle,

  connectButtonText: {
    color: colors.white,
    fontSize: fontSize.base,
    fontWeight: 'bold',
  } as TextStyle,

  cardIcon: {
    marginRight: 8,
  } as ViewStyle,

  radioLabel: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  } as TextStyle,
  cardDetailsContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  cardTitle: {
    color: colors.black,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginBottom: 8,
  },
  paymentTypeImageWrapper: {
    width: '90%',
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: '#b6b4b4ff',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 10,
    marginTop: 9,
    flexDirection: 'row',
    paddingVertical: 8,
    marginBottom: 10,
  },
  paymentTypeLabel: {
    fontWeight: '600',
    color: colors.black,
    marginHorizontal: 15,
    marginBottom: 5,


  },
  verticalRightBorder: {
    borderRightWidth: 1,
    borderRightColor: colors.black_light2a,
    height: '80%', // Adjust height as needed
    alignSelf: 'center',
    // marginHorizontal: 10,
  } as ViewStyle,
  paymentTypeImage: {
    width: '45%',
    height: 27,
    marginHorizontal: 10,
    resizeMode: 'contain'
  },
  paypalSubscribeButton: {
    backgroundColor: '#0070BA',
    borderRadius: 8,
    paddingVertical: 10,
    width: '90%',
    alignItems: 'center',
    marginVertical: 5,
  },
  paypalSubscribeText: {
    color: '#fff',
    fontSize: fontSize.base,
    fontWeight: 'bold',
  },
  debitButton: {
    flexDirection: 'row',
    backgroundColor: '#000',
    borderRadius: 8,
    paddingVertical: 10,
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center', // Add this to center content horizontally
    marginVertical: 5,
  } as ViewStyle,

  debitButtonText: {
    color: '#fff',
    fontSize: fontSize.base,
    fontWeight: 'bold',
    marginLeft: 8, // Add spacing between icon and text
  } as TextStyle,
  poweredText: {
    fontSize: fontSize.sm,
    marginTop: 5,
  },
  noteText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginHorizontal: 3,
    color: colors.black,
  },
  skipContainer: {
    alignItems: 'flex-end',

    marginTop: 10,
  } as ViewStyle,

  skipText: {

    paddingHorizontal: 10,
    // paddingVertical: 5,
  } as TextStyle,
  // WebView Styles
  //  webViewContainer: {
  //     position: 'absolute',
  //     top: 0,
  //     left: 0,
  //     right: 0,
  //     bottom: 0,
  //     backgroundColor: colors.white,
  //     zIndex: 9999,
  //   } as ViewStyle,



  successBox: {


    borderRadius: 12,
    // marginTop: 1,
    alignItems: 'center'
  },


  successTitle: { fontSize: 15, fontWeight: '600', color: colors.black },
  successMiddle: { alignItems: 'center', marginVertical: 12 },
  ppBig: { width: 56, height: 56, marginBottom: 6 },
  maskedEmail: { fontSize: 16, fontWeight: '500', color: colors.black, backgroundColor: '#f8f9fa', borderRadius: 8, paddingHorizontal: 5 },
  autoRenewBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e6f7e6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginVertical: 8 },
  autoRenewText: { marginLeft: 6, color: colors.success, fontWeight: '600', fontSize: 13 },
  successActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 16,
    gap: 12,
    marginBottom: 12,
  },
  btnSuspend: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    gap: 6,
  },
  btnSuspendText: {
    color: colors.black,
    fontWeight: '600',
    fontSize: fontSize.md,
  },
  btnChange: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    gap: 6,
  },
  btnChangeText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: fontSize.md,
  },
  successFooter: { marginTop: 12, fontSize: 12, color: colors.black_light3, textAlign: 'center' },
  content: {
    position: 'relative',
    alignItems: 'center',
    padding: 16,
  },
  closeIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: 'black',
    textAlign: 'center',
    marginBottom: 20,
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  webViewContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: colors.white,
    zIndex: 9999,
  },
  webViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40, // Safe for notch
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  webView: {
    flex: 1,
  },
  cardIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  cardIconsText: {
    marginLeft: 8,
    fontSize: fontSize.lg,
    fontWeight: '500',
    color: colors.black,
  },
});

export default AccountSummaryScreen;