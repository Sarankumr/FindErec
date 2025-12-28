import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  NativeModules,
  Platform,
  Pressable,
  ViewStyle,
  TextStyle,
  Linking,
  Image,
  BackHandler,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import GradientBackground from '../../components/GradientBackground';
import HeaderRightLogoComponent from '../../components/HeaderRightLogoComponent';
import CustomText from '../../components/CustomText';
import { colors, fontSize } from '../../themes/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { CommonActions, useFocusEffect, useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/RootStack';
import StorageService from '../../utils/storageService';
import LoaderComponent from '../../components/LoaderComponent';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { updateWidgetInfo } from '../../widget/widget-utils';
import MemberDetails from './component/member-details';
import Share from 'react-native-share';
import { logoutState, setCheckContactNumberList, setContactList, setContactModalVisible, setFindContactIsUpdate, setGroupInfo, setIsBiometricPermission, setMemberAndScreenType, setRecentContacts, setSchoolList, setUserDetails } from '../../store/authSlice';
import CustomTable, { TableHeader, TableRow } from '../../components/table/custom-table';
import { DrawerActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import ContactRefetchModal from '../contact/component/contact-refetch';
import { buildContactChangeList, fetchMobileContacts } from '../contact/contact-utils/contact-utils';
import { ContactChange } from '../contact/data-type';
import { skipToken } from '@reduxjs/toolkit/query';
import { cancelAllNotifications, NOTIFICATION_SHOWN_KEY, showTestNotification } from '../../widget/notifyee-widget-utils';
import { useToast } from '../../contexts/ToastContext';
import BiometricPermissionBottomSheet from './component/biometric-permission-alert';
import Accordion from '../../components/Accordion';
import { PermissionsAndroid } from 'react-native';
import { accountSummaryApi, useGetAccountSummaryQuery } from '../../api/endpoints/accountSummaryApi';
import { useGetChildMembersQuery } from '../../api/endpoints/childMemberEnrollmentApi';
import { useGetMemberEmergencyContactQuery } from '../../api/endpoints/memberEmergencyContactApi';
import { saveMemberData, setCoMemberUserDetails, setGetMemberEmergencyContacts, setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../store/MemberPreRegSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ActionButton from './component/action-button';
import { ActivityIndicator } from 'react-native-paper';
import CustomModal from '../../components/CustomModal';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../components/mainButtonComponents/MainCustomButton';
import IoniconMC from 'react-native-vector-icons/MaterialCommunityIcons';
import ForceUpdateModal from '../force-update/force-update-modal';
import { color } from 'react-native-elements/dist/helpers';
import { API_URLS } from '../../utils/apiUrls';
import { IMAGES } from '../../assets';
import { useGetStatesQuery } from '../../api/endpoints/locationApi';
import PageBackgroundProvider from '../../components/page-provider/page-background-provider';
import { Modal } from './component/CustomAlert';
import AnalyticsService from '../../firebase-analytics/analytics';
import CrashlyticsService from '../../firebase-analytics/crash-analytics';
import { setGroupDashboard } from '../../store/group-admin-slice';
import { clearStorage } from '../../utils/utils';



const { width } = Dimensions.get('window');
const numColumns = 3;
const gap = 20;
const itemWidth = (width - gap * (numColumns + 1)) / numColumns;


const slides = [
  { id: '1', title: 'Did you know?', description: 'Earn reward points & get Discounts Up to 20% at the time of Renewal' },
  { id: '2', title: 'Exclusive Offer!', description: 'Get special discounts for yearly subscriptions.' },
  { id: '3', title: 'Refer & Earn!', description: 'Invite friends and get additional rewards!' },
];



const HomeScreenMember: React.FC = () => {


  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const myaccount = 'screens.myaccount';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useDispatch<AppDispatch>();
  const route = useRoute();
  const flatListRef = useRef<FlatList>(null);
  const contactCheckInProgressRef = useRef(false);
  const userRole = useSelector((state: RootState) => state.auth.userRole);
  const getAccountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const biometricPermissionStatus = useSelector((state: RootState) => state.auth.isBiometricPermission);
  const contactList = useSelector((state: RootState) => state.auth.contactList);
  const authToken = useSelector((state: RootState) => state.auth.token);
  const getUserName = useSelector((state: RootState) => state.auth.userDetails?.userName);
  const getMemberEmergencyContactDetails = useSelector((state: RootState) => state.memberForm.getMemberEmergencyContact);



  const [modalQueueIndex, setModalQueueIndex] = useState<number | null>(null);
  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>(getAccountSummaryResponse);
  const [memberData, setMemberData] = useState<TableRow[]>([]);
  const [emergencyMemberContact, setEmergencyMemberContact] = useState<TableRow[]>([]);
  const [emergencyCoMemberContact, setEmergencyCoMemberContact] = useState<TableRow[]>([]);
  const [editPermissionMode, setEditPermissionMode] = useState(false);
  const [tcStatus, setTcStatus] = useState(false);
  const [isTcStatusLoaded, setIsTcStatusLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userId, setUserId] = useState<number | null>(null);
  const [contactChanges, setContactChanges] = useState<ContactChange[]>([]);
  const [isContactUpdateModal, setIsContactUpdateModal] = useState(false);
  const [isBiometricModalVisible, setIsBiometricModalVisible] = useState(false);
  const [isContactaStatus, setIsContactStatus] = useState(false);
  const [loadingTracker, setLoadingTracker] = useState({
    accountSummary: false,
    contacts: false,
    childMembers: false,
    contactCheck: false,
  });
  const [showLoader, setShowLoader] = useState(!getAccountSummaryResponse);
  const [expanded, setExpanded] = useState({
    memberDetails: true,
    memberList: false,
    EmgContactList: false,
    infoSharing: false,
    otherPermission: false,
  });
  const [isInfoModalVisible, setIsInfoModalVisible] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);


  const memberInfo = getAccountSummaryResponse?.memberInfo ?? {};
  const memberType = memberInfo?.member_type ?? '';

  const data = [
    { id: '1', title: t(`${myaccount}.member`), iconName: 'account-outline', screen: 'member', actionType: 'view' },
    { id: '2', title: t(`${myaccount}.co-member`), iconName: 'account-multiple-outline', screen: 'coMember', actionType: 'view' },
    { id: '3', title: t(`${myaccount}.child member`), iconName: 'account-child-outline', screen: 'childMember', actionType: 'view' },
    { id: '4', title: t(`${myaccount}.emergency_contacts`), iconName: 'contacts-outline', screen: 'emergencyContact', actionType: 'view' },
    { id: '5', title: t(`${myaccount}.special_alerts`), iconName: 'alert-octagon-outline', screen: 'specialAlert', actionType: 'view' },
    { id: '6', title: t(`${myaccount}.display_settings`), iconName: 'eye-outline', screen: 'displaySetting', actionType: 'view' },
    { id: '7', title: t(`${myaccount}.group_employer`), iconName: 'account-multiple-outline', screen: 'groupEmployer', actionType: 'view' },
    { id: '8', title: t(`${myaccount}.info_sharing`), iconName: 'share-variant-outline', screen: 'infoSharing', actionType: 'view' },
    { id: '9', title: t(`${myaccount}.account_sum`), iconName: 'account-circle-outline', screen: 'accountSummary', actionType: 'view' },
  ];



  const filteredData = React.useMemo(() => {
    if (userRole === 'CoMember') return data.filter(item => item.title !== 'Member');
    return data;
  }, [userRole]);

  const { data: statesResponse, error: stateError, isLoading: statesLoading } = useGetStatesQuery({}, {
    skip: !authToken,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });

  const states = Array.isArray(statesResponse)
    ? statesResponse.map(state => ({
      label: state.state_name,
      value: state.state_code,
    }))
    : [];


  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowExitModal(true);
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [])
  );



  useEffect(() => {
    if (biometricPermissionStatus) {
      const biometricTimeout = setTimeout(() => {
        setIsBiometricModalVisible(biometricPermissionStatus);
      }, 100);
      return () => clearTimeout(biometricTimeout);
    }
  }, [biometricPermissionStatus]);

  const {
    data: accountSummary,
    isLoading: accountSummaryLoading,
    isFetching: accountSummaryFetching,
    refetch,
    isSuccess,
    error,
    isError,
    status
  } = useGetAccountSummaryQuery(undefined, { // Pass undefined instead of skipToken
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
    keepPreviousData: false,
    // pollingInterval: 0,
    skip: !authToken
  });


  const { data: childMembers, isFetching: childMembersFetching, isLoading: childMembersLoading, refetch: childMembersRefetch } = useGetChildMembersQuery(
    userId ? { userId } : skipToken,
    { refetchOnFocus: true, refetchOnReconnect: true, refetchOnMountOrArgChange: true, }
  );

  const { data: emergencyContacts, refetch: refetchEmergencyContact, isUninitialized } = useGetMemberEmergencyContactQuery(
    userId ? { userId } : skipToken,
    { refetchOnFocus: true, refetchOnReconnect: true, refetchOnMountOrArgChange: true, }
  );


  const fetchContacts = useCallback(async () => {
    setLoadingTracker(prev => ({ ...prev, contacts: true }));
    try {
      const { contacts, error } = await fetchMobileContacts();
      if (error) {
        // showToast({ message: error, type: 'error' });
        setIsContactStatus(true);
        return;
      }
      dispatch(setContactList(contacts));
    } catch (error) {
      setIsContactStatus(true);
      // showToast({ message: 'Failed to fetch contacts', type: 'error' });
    } finally {
      setLoadingTracker(prev => ({ ...prev, contacts: false }));
    }
  }, [dispatch, showToast]);

  useFocusEffect(
    useCallback(() => {
      const initialize = async () => {
        setIsContactStatus(false);
        await fetchContacts();
        refetch();
        childMembersRefetch();
        refetchEmergencyContact();
      };
      initialize();
      return () => {
        setIsContactStatus(false);
        setContactChanges([]);
        setIsContactUpdateModal(false);
        dispatch(setContactModalVisible(false));
      };
    }, [fetchContacts, refetch, childMembersRefetch])
  );

  useEffect(() => {
    const fetchUserId = async () => {
      try {
        const storedUserId = await StorageService.getUserId();
        setUserId(storedUserId ?? '12345');
      } catch (error) {
        // showToast({ message: 'Failed to fetch user ID', type: 'error' });
      }
    };
    fetchUserId();
  }, [showToast]);



  useFocusEffect(
    useCallback(() => {
      if (!accountSummary) {
        if (isError) showToast({ message: error?.error ?? 'Something went wrong', type: 'error' });
        return;
      }
      const findUserName = userRole === 'CoMember' ? accountSummary?.coMemberData?.first_name : accountSummary?.memberInfo?.first_name;
      const findPrimaryState = states?.filter(f => f?.value === accountSummary?.memberInfo?.primary_state_code) ?? [];
      const findSecondaryState = states?.filter(f => f?.value === accountSummary?.memberInfo?.primary_state_code) ?? [];

      console.log('@@@ findPrimaryState.    ======>>>>>', findPrimaryState, accountSummary)
      setAccountSummaryResponse(accountSummary);
      dispatch(setMemberDashboardDetails(accountSummary));
      dispatch(setUserAccountSummaryDetails(accountSummary));
      dispatch(setCoMemberUserDetails(accountSummary?.coMemberData));
      dispatch(setUserDetails({ userName: findUserName }));
      if (accountSummary.schoolGroupInfo) dispatch(setGroupInfo(accountSummary.schoolGroupInfo));
      if (accountSummary.schoolList) dispatch(setSchoolList(accountSummary.schoolList));

      const formattedChildrenData = accountSummary?.childMemberData?.map((item, index) => ({
        id: index + 1,
        other_data: item,
        disabled: Number(accountSummary?.memberInfo?.revert_basic) === 1,
        rowValues: [`${item.child_first_name ?? ''} ${item.child_last_name ?? ''}`.trim(), item.school_name],
      })) || [];
      setMemberData(formattedChildrenData);
    }, [accountSummary, dispatch, showToast])
  );

  useEffect(() => {
    if (Platform.OS === 'android' && accountSummary) {
      updateWidgetInfo(accountSummary, userRole);
    }
  }, [accountSummary]);

  useEffect(() => {
    setTcStatus(accountSummary?.memberInfo?.news_letter === '1');
    setIsTcStatusLoaded(true);
  }, [accountSummary]);

  let notificationAlreadyTriggered = false;
  const triggerAndroidNotification = useCallback(async () => {
    if (notificationAlreadyTriggered) return;

    // const alreadyShown = await AsyncStorage.getItem(NOTIFICATION_SHOWN_KEY);
    // if (alreadyShown === 'true') return;

    const userDetails = accountSummary;

    if (!userDetails) return;

    const userName = userRole === 'CoMember'
      ? `${userDetails?.coMemberData?.first_name ?? ''} ${userDetails?.coMemberData?.last_name ?? ''}`.trim()
      : `${userDetails?.memberInfo?.first_name ?? ''} ${userDetails?.memberInfo?.last_name ?? ''}`.trim();

    const memberId = userDetails?.memberInfo?.member_id ?? '';
    const qrCode = userDetails?.memberInfo?.qr_code ?? '';
    const lockScreenQrCode = userDetails?.memberInfo?.lock_screen_qr_code === '1';

    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
      }

      await showTestNotification({ qrImageUrl: qrCode, userName, erecId: memberId, lockScreenQrCode });
      // ✅ Set flags after successful trigger
      notificationAlreadyTriggered = true;
      await AsyncStorage.setItem(NOTIFICATION_SHOWN_KEY, 'true');
    } catch (error) {
      // console.log('showTestNotification: Error:', error);
    }
  }, [accountSummary]);



  useFocusEffect(
    useCallback(() => {
      const lockScreenEnabled = accountSummary?.memberInfo?.lock_screen_qr_code === '1';
      if (Platform.OS === 'android' && lockScreenEnabled) {
        triggerAndroidNotification();
      } else {
        cancelAllNotifications();
      }
    }, [accountSummary, triggerAndroidNotification])
  );

  useFocusEffect(
    useCallback(() => {
      if (!contactList.length || !accountSummary || !isFocused) return;
      const runContactCheck = async () => {
        contactCheckInProgressRef.current = true;
        setLoadingTracker(prev => ({ ...prev, contactCheck: true }));

        let parsedMobileContacts: any[] = [];
        try {
          parsedMobileContacts = JSON.parse(accountSummary?.memberInfo?.mobile_contacts ?? '[]') || [];
          // console.log('parsedMobileContacts', parsedMobileContacts);
        } catch (e) {
          showToast({ message: 'Failed to parse mobile contacts', type: 'error' });
        }

        if (!parsedMobileContacts.length) {
          setIsContactUpdateModal(false);
          dispatch(setContactModalVisible(false));
          setContactChanges([]);
          setLoadingTracker(prev => ({ ...prev, contactCheck: false }));
          contactCheckInProgressRef.current = false;
          return;
        }

        try {
          const { data: changes, status } = await buildContactChangeList(contactList, parsedMobileContacts);
          const shouldShow = status && changes.length > 0;
          setContactChanges(changes);
          setIsContactUpdateModal(shouldShow);
          dispatch(setContactModalVisible(shouldShow));
          dispatch(setCheckContactNumberList(parsedMobileContacts));
          dispatch(setFindContactIsUpdate(parsedMobileContacts));
        } catch (error) {
          showToast({ message: 'Failed to check contacts', type: 'error' });
        } finally {
          setLoadingTracker(prev => ({ ...prev, contactCheck: false }));
          contactCheckInProgressRef.current = false;
        }
      };

      runContactCheck();
    }, [accountSummaryResponse, contactList, isSuccess])
  );

  const saveNewsletterPreference = async () => {
    if (!userId) return;
    const baseURL = API_URLS.BASE_URL;
    try {
      const response = await fetch(`${baseURL}member/news-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`, // ✅ Correct way
        },
        body: JSON.stringify({ news_letter: !!tcStatus }), // simpler boolean
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      showToast({ message: 'Newsletter preference saved succssfull', type: 'success' });
      await response.json();
      refetch();
    } catch (error) {
      showToast({ message: 'Failed to save newsletter preference', type: 'error' });
    } finally {
      setEditPermissionMode(false);
    }
  };


  useEffect(() => {
    const memberContacts = emergencyContacts?.data?.memberContacts?.map((item, index) => {
      const disableRow = Number(getAccountSummaryResponse?.memberInfo?.revert_basic) === 1 && index > 1
      // if(disableRow) return null;
      return {
        id: index + 1,
        other_data: item,
        disabled: disableRow,
        rowValues: [`${item.first_name ?? ''} ${item.last_name ?? ''}`, item.relationship ?? ''],
      };
    }).filter((fi) => fi.other_data.contact_id) || [];

    const coMemberContacts = emergencyContacts?.data?.coMemberContacts?.map((item, index) => {
      const disableRow = Number(getAccountSummaryResponse?.memberInfo?.revert_basic) === 1 && index > 1
      // if(disableRow) return null;
      return {
        id: index + 1,
        other_data: item,
        disabled: disableRow,
        rowValues: [`${item.first_name ?? ''} ${item.last_name ?? ''}`, item.relationship ?? '',],
      };
    }).filter((fi) => fi.other_data.contact_id) || [];

    setEmergencyMemberContact(memberContacts);
    setEmergencyCoMemberContact(coMemberContacts);
    dispatch(setGetMemberEmergencyContacts(emergencyContacts));
  }, [emergencyContacts, accountSummary, dispatch]);


  const { UserDefaultsManager } = NativeModules;
  const saveUserName = (userName, memberId, base64String, profileLink, showLockQR) => {
    UserDefaultsManager.saveUserName(userName, memberId, base64String, profileLink, showLockQR);
  };

  useEffect(() => {
    if (
      Platform.OS === 'ios' &&
      accountSummary?.memberInfo?.first_name &&
      accountSummary?.memberInfo?.last_name &&
      accountSummary?.memberInfo?.member_id &&
      accountSummary?.memberInfo?.qr_code &&
      accountSummary?.memberInfo?.profile_link &&
      accountSummary?.memberInfo?.lock_screen_qr_code
    ) {
      saveUserName(
        `${accountSummary.memberInfo.first_name} ${accountSummary.memberInfo.last_name}`,
        accountSummary.memberInfo.member_id,
        accountSummary.memberInfo.qr_code,
        accountSummary.memberInfo.profile_link,
        accountSummary.memberInfo.lock_screen_qr_code
      );
    }
  }, [accountSummary]);

  const renderItem = ({ item }: { item: typeof data[0] }) => (
    <ActionButton
      defaultLoading
      onPress={async ({ onLoading }) => {
        onLoading(true);
        dispatch(setMemberAndScreenType({
          userType: item.screen,
          screenType: item.screen,
          screenTypeAction: item.actionType
        }));
        navigation.navigate(item.screen);
        onLoading(false);
      }}
    >
      {(loading) => (
        <View style={styles.card}>
          {loading ? (
            <ActivityIndicator color={colors.primary} size={20} style={{ padding: 10 }} />
          ) : (
            <MaterialCommunityIcons name={item.iconName} size={30} color="#800000" />
          )}
          <Text style={styles.text}>{item.title}</Text>
        </View>
      )}
    </ActionButton>
  );

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const renderSlide = ({ item }: { item: typeof slides[0] }) => (
    <View style={styles.redboxSlide}>
      <Text style={styles.redboxTitle}>{item.title}</Text>
      <Text style={styles.redboxDescription}>{item.description}</Text>
      <TouchableOpacity style={styles.redboxButton}>
        <Text style={styles.redboxButtonText}>Know More</Text>
      </TouchableOpacity>
    </View>
  );

  const onSharePress = async () => {
    const options = {
      title: 'Share via',
      message: `Member Name: ${accountSummary?.memberInfo?.first_name} ${accountSummary?.memberInfo?.last_name}\n` +
        `eREC ID: ${accountSummary?.memberInfo?.member_id}\n\n` +
        `To find individuals listed as my emergency contacts, click on:\n` +
        `My eREC: ${accountSummary?.memberInfo?.profile_link}\n` +
        `Or visit https://finderec.com\n` +
        `Or call toll-free 888-514-eREC (3732)`,
      subject: 'Emergency Contact Info',
    };

    try {
      await Share.open(options);
      // console.log('Share successful');
    } catch (error) {
      // showToast({ message: 'Failed to share', type: 'error' });
      // console.log('Share error:', error);
    }
  };

  const memberTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.member_comember`),
      key: 'member',
      rowContainerStyle: styles.memberRowContainer,
      rowTextStyle: styles.memberRowText,
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[1] === 'object' ? rowData?.rowValues?.[1]?.value : rowData?.rowValues?.[1];
        return cellValue ? (
            <Text style={styles.memberRowText}>{String(cellValue)}</Text>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
    {
      id: 2,
      title: t(`${myaccount}.member_comember`),
      key: 'member',
      hideRowCell: true,
      rowContainerStyle: styles.memberRowContainer,
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[1] === 'object' ? rowData?.rowValues?.[1]?.value : rowData?.rowValues?.[1];
        return cellValue ? (
          <Pressable onPress={() => navigation.navigate(rowData.screenName)} style={styles.cellPressable}>
            <Text style={styles.memberLinkText}>{String(cellValue)}</Text>
          </Pressable>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
  ];

  const memberContactTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.name`),
      key: 'member',
      rowContainerStyle: styles.memberRowContainer,
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[0] === 'object' ? rowData?.rowValues?.[0]?.value : rowData?.rowValues?.[0];
        const isDisabled = !rowData?.other_data?.contact_id;
        return cellValue ? (
          <Pressable
            style={styles.cellPressable}
            disabled={isDisabled}
            onPress={() => {
              console.log('rowData?.other_data', rowData?.other_data);

              const contactData = rowData?.other_data;
              const contactId = contactData?.contact_id;

              if (contactId) {
                if (contactData?.type === "member") {
                  navigation.navigate('emergencyContact', {
                    userDetails: {
                      userData: contactData,
                      isMemberContact: true,
                      contact_id: contactId
                    },
                  });
                } else if (contactData?.type === "comember") {
                  navigation.navigate('emergencyContact', {
                    userDetails: {
                      userData: contactData,
                      isMemberContact: false,
                      contact_id: contactId
                    },
                  });
                }
              } else {
                navigation.navigate(
                  contactData?.co_member_id ? 'coMember' : 'member'
                );
              }
            }}

          >
            <Text style={styles.memberStatusRowText}>{String(cellValue)}</Text>
          </Pressable>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
    { id: 2, title: t(`${myaccount}.relationship_column`), key: 'member' },
  ];

  const coMemberContactTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.name`),
      key: 'member',
      rowContainerStyle: styles.memberRowContainer,
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[0] === 'object' ? rowData?.rowValues?.[0]?.value : rowData?.rowValues?.[0];
        const isDisabled = !rowData?.other_data?.contact_id;
        return cellValue ? (
          <Pressable
            style={styles.cellPressable}
            disabled={isDisabled}
            onPress={() => {
              if (rowData?.other_data?.contact_id) {
                navigation.navigate('emergencyContact', {
                  userDetails: { userData: rowData?.other_data, isMemberContact: false, contact_id: rowData?.other_data?.contact_id },
                });
              } else {
                navigation.navigate(rowData?.other_data?.co_member_id ? 'coMember' : 'member');
              }
            }}
          >
            <Text style={styles.memberStatusRowText}>{String(cellValue)}</Text>
          </Pressable>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
    { id: 2, title: t(`${myaccount}.relationship_column`), key: 'member' },
  ];

  const childMemberTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.child_name`),
      key: 'member',
      rowContainerStyle: styles.memberRowContainer,
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[0] === 'object' ? rowData?.rowValues?.[0]?.value : rowData?.rowValues?.[0];
        return cellValue ? (
          <Pressable
            style={styles.cellPressable}
            onPress={() => navigation.navigate('EditChildMember', { userId, actionStatus: 'update', userDetails: rowData?.other_data })}
          >
            <Text style={styles.memberStatusRowText}>{String(cellValue)}</Text>
          </Pressable>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
    {
      id: 2,
      title: t(`${myaccount}.school_name`),
      key: 'member',
      renderCell: (rowData) => {
        const cellValue = typeof rowData?.rowValues?.[1] === 'object' ? rowData?.rowValues?.[1]?.value : rowData?.rowValues?.[1];
        return cellValue ? (
          <Text style={styles.schoolNameText}>{String(cellValue).toUpperCase()}</Text>
        ) : (
          <Text style={styles.emptyCellText}>-</Text>
        );
      },
    },
  ];

  const groupTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.group_name`),
      headerTextStyle: styles.groupHeaderText,
      key: 'group',
      rowContainerStyle: [styles.memberRowContainer, styles.groupRowContainer],
      renderCell: (rowData) => (
        <Text style={styles.itemText}>{rowData?.rowValues?.[0] || 'N/A'}</Text>
      ),
    },
  ];

  const schoolTable: TableHeader[] = [
    {
      id: 1,
      title: t(`${myaccount}.school_name`),
      headerTextStyle: styles.schoolHeaderText,
      key: 'school',
      rowContainerStyle: [styles.memberRowContainer, styles.schoolRowContainer],
      renderCell: (rowData) => (
        <Text style={styles.schoolNameText}>{rowData?.rowValues?.[0]?.toUpperCase() || 'N/A'}</Text>
      ),
    },
  ];

  const memberTableData: TableRow[] = useMemo(
    () => {
      const data: TableRow[] = [
        {
          id: 1,
          screenName: 'member',
          rowValues: ['Member', `${accountSummary?.memberInfo?.first_name ?? ''} ${accountSummary?.memberInfo?.last_name ?? ''}`.trim()],
        },
      ];

      // Add co-member row only if co-member data exists
      if (accountSummary?.coMemberData?.first_name || accountSummary?.coMemberData?.last_name) {
        data.push({
          id: 2,
          screenName: 'coMember',
          rowValues: ['Co-Member', `${accountSummary?.coMemberData?.first_name ?? ''} ${accountSummary?.coMemberData?.last_name ?? ''}`.trim()],
        });
      }

      return data;
    },
    [accountSummary]
  );

  const groupData: TableRow[] = useMemo(
    () => accountSummary?.memberGroups?.map((group, index) => ({
      id: index + 1,
      disabled: Number(accountSummary?.memberInfo?.revert_basic) === 1,
      rowValues: [group.name || 'N/A'],
    })) || [],
    [accountSummary]
  );

  const schoolData: TableRow[] = useMemo(
    () => (accountSummary?.childData || [])
      .filter(item => item?.schoolName?.trim())
      .map((child, index) => {
        const memberData = accountSummary?.childMemberData?.find(m => m.child_id === child.id);
        return {
          id: `child-${child.id || index + 1}`,
          disabled: Number(accountSummary?.memberInfo?.revert_basic) === 1,
          rowValues: [
            child.schoolName?.trim() ||
            memberData?.school_name?.trim() ||
            memberData?.district_name?.trim() ||
            'No school specified',
          ],
          other_data: { ...child, ...memberData },
        };
      }),
    [accountSummary]
  );

  const isGlobalLoading = useMemo(() => Object.values(loadingTracker).some(v => v), [loadingTracker]);

  useEffect(() => {
    const checkLoading = (getAccountSummaryResponse || accountSummary) ? false : isGlobalLoading;
    setShowLoader(checkLoading);
  }, [isGlobalLoading]);

  const contactModalShownRef = useRef(false);
  const biometricModalShownRef = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isGlobalLoading) {
        setModalQueueIndex(0);
      } else if (isContactUpdateModal && contactChanges.length > 0 && !isGlobalLoading && !contactModalShownRef.current) {
        if (!biometricPermissionStatus) {
          setModalQueueIndex(2);
          contactModalShownRef.current = true;
        }
      } else if (biometricPermissionStatus && !biometricModalShownRef.current) {
        if (!isGlobalLoading && isBiometricModalVisible) {
          setModalQueueIndex(1);
          setIsBiometricModalVisible(true);
          biometricModalShownRef.current = true;
        }
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [isGlobalLoading, isContactUpdateModal, modalQueueIndex, contactChanges.length, biometricPermissionStatus]);

  const openDrawerSafely = () => navigation.dispatch(DrawerActions.openDrawer());

  const handleHeaderPress = (header: TableHeader) => {
    if (header.key === 'group') navigation.navigate('groupEmployer');
  };

  const handleSchoolPress = (header: TableHeader) => {
    if (header.key === 'school') navigation.navigate('childMember');
  };


  const logoutHandle = async () => {
    setIsLogoutLoading(true);
    try {
      await clearStorage(); // await is important
      dispatch(setGroupDashboard({}));
      dispatch(setCheckContactNumberList([]));
      dispatch(setFindContactIsUpdate([]));
      dispatch(setUserAccountSummaryDetails(undefined));
      dispatch(setUserDetails(undefined));
      dispatch(setRecentContacts([]));
      dispatch(setMemberDashboardDetails(undefined));
      dispatch(setGetMemberEmergencyContacts(undefined))
      dispatch(setMemberDashboardDetails({ memberInfo: null, coMemberData: null }));

      // On logout Crashlytic 
      await AnalyticsService.onSignOut();
      await CrashlyticsService.clearUserSession();
      // -------
      const logoutTimer = setTimeout(() => {
        // Redux resets
        dispatch(logoutState(false));
        setShowExitModal(false);
        showToast({ message: 'Logged out successfully', type: 'success' });
      }, 500);
      setIsLogoutLoading(false);
      return () => clearTimeout(logoutTimer);
    } catch (error) {
      console.error('Logout failed:', error);
      setShowExitModal(true);
    } finally {
      setIsLogoutLoading(false);
    }
  };



  return (
    <PageBackgroundProvider>
      <>
        {isContactUpdateModal && userId && contactChanges.length > 0 && (
          <ContactRefetchModal
            userId={userId}
            isRefresh={accountSummaryFetching}
            isVisible={modalQueueIndex === 2}
            contactChanges={contactChanges}
            onRequestClose={(changes) => {
              setIsContactUpdateModal(false);
              dispatch(setContactModalVisible(false));
              setContactChanges(Array.isArray(changes) ? changes : []);
              if (Array.isArray(changes) && changes.length === 0 && userId) {
                refetch();
              }
            }}
            refetch={refetch}
          />
        )}
        <View style={styles.container}>
          <TouchableOpacity style={styles.menuButton} onPress={openDrawerSafely}>
            <Icon name="menu" size={24} color="#8B0000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.searchContainer} onPress={() => navigation.navigate('Search')}>
            <View style={styles.inputContainer}>
              <CustomText text="Enter eREC ID to Find Members" style={styles.searchPlaceholder} />
              <View style={styles.iconContainer}>
                <Icon name="search" size={20} color="#aaa" />
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <MaterialCommunityIcons name="bell-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
        <ScrollView
          nestedScrollEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.titleContainer}>
            <View style={styles.titleTextContainer}>
              <Text style={styles.userNameText}>
                {t('screens.dashboard.title', { user_name: getUserName })}
              </Text>
              <Text style={styles.titleDescText}>{t('screens.dashboard.description')}</Text>
            </View>
            <HeaderRightLogoComponent />
          </View>
          <View style={styles.redboxContainer}>
            <FlatList
              ref={flatListRef}
              data={slides}
              renderItem={renderSlide}
              keyExtractor={item => item.id}
              horizontal
              pagingEnabled
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
            />
            <View style={styles.redboxIndicatorContainer}>
              {slides.map((_, index) => (
                <View
                  key={index}
                  style={[styles.redboxDot, activeIndex === index && styles.redboxActiveDot]}
                />
              ))}
            </View>
          </View>

          {isContactaStatus && (
            <View style={styles.permissionContainer}>
              <CustomText text={t(`${myaccount}.contact_error_msg`)} color={colors.white} fontSize={fontSize.base} fontWeight="bold" style={styles.upgradeText} />
              <MainCustomButton
                title={t(`${myaccount}.contact_add_button`)}
                backgroundColor={colors.white}
                onPress={() => { Linking.openSettings(); }}
                style={styles.upgradeButton}
                textStyle={styles.actionButtonText}
              />
            </View>
          )}

          <View style={styles.accordionContainer}>
            <Accordion
              backgroundColor="#3A3A3A"
              title={t('screens.dashboard.accordion_title.member_details')}
              icon="star-circle-outline"
              isExpanded={expanded.memberDetails}
              onToggle={() => setExpanded(prev => ({ ...prev, memberDetails: !prev.memberDetails }))}
            >
              <View style={styles.horizontalLine1} />
              <MemberDetails
                data={getAccountSummaryResponse}
                navigation={navigation}
                userID={userId}
                onToastActionStatus={(message, _, response, type) => {
                  showToast({ message, type });
                  if (response.status === 'success') {
                    refetch();
                    childMembersRefetch();
                  }
                }}

              />
            </Accordion>

            {memberInfo?.member_type === 'basic' ? (
              <View style={styles.upgradeBanner}>
                <CustomText text={t(`${myaccount}.upgrade_to_premium`)} color={colors.white} fontSize={fontSize.base} fontWeight="bold" style={styles.upgradeText} />
                <MainCustomButton
                  title={t(`${myaccount}.upgrade`)}
                  backgroundColor={colors.white}
                  onPress={() => setIsInfoModalVisible(true)}
                  style={styles.upgradeButton}
                  textStyle={styles.actionButtonText}
                />
              </View>
            ) : null}

            <Accordion
              title={t(`${myaccount}.member_list`)}
              icon="account-group-outline"
              isExpanded={expanded.memberList}
              onToggle={() => setExpanded(prev => ({ ...prev, memberList: !prev.memberList }))}
            >
              <View style={styles.horizontalLine} />
              <View style={styles.tableContainer}>
                <CustomTable tableData={memberTableData} tableHead={memberTable} />
                {memberData?.length > 0 && (
                  <CustomTable tableData={memberData} tableHead={childMemberTable} loading={accountSummaryLoading} pageLimit={5} hidePagination={false} />
                )}
              </View>
            </Accordion>
            <Accordion
              title={t(`${myaccount}.member_emerlist`)}
              icon="account-box-outline"
              isExpanded={expanded.EmgContactList}
              onToggle={() => setExpanded(prev => ({ ...prev, EmgContactList: !prev.EmgContactList }))}
            >
              <View style={styles.horizontalLine} />
              <View>
                <TouchableOpacity style={styles.appShareBtnContainer} onPress={onSharePress}>
                  <FontAwesome name="share-square-o" size={22} color="#800000" />
                  <Text style={styles.shareBtnText}>
                    {t(`${myaccount}.share_your_emergency`)}
                  </Text>
                </TouchableOpacity>
                <View style={styles.tableContainer}>
                  <Text style={styles.contactTypeText}>{t(`${myaccount}.member_contacts`)}</Text>
                  <CustomTable tableData={emergencyMemberContact} tableHead={memberContactTable} pageLimit={5} hidePagination={false} />
                  {emergencyCoMemberContact.length > 0 && (
                    <>
                      <Text style={styles.contactTypeText}>{t(`${myaccount}.co_member_contacts`)}</Text>
                      <CustomTable tableData={emergencyCoMemberContact} tableHead={coMemberContactTable} pageLimit={5} hidePagination={false} />
                    </>
                  )}
                </View>
              </View>
            </Accordion>
            <Accordion
              title={t(`${myaccount}.info_sharinglist`)}
              icon="lock-outline"
              isExpanded={expanded.infoSharing}
              onToggle={() => setExpanded(prev => ({ ...prev, infoSharing: !prev.infoSharing }))}
            >
              <View style={styles.horizontalLine} />
              <CustomTable tableData={groupData} tableHead={groupTable} onHeaderOnPress={handleHeaderPress} pageLimit={5} hidePagination={false} />
              <CustomTable tableData={schoolData} tableHead={schoolTable} onHeaderOnPress={handleSchoolPress} pageLimit={5} hidePagination={false} />
            </Accordion>
            <Accordion
              title={t(`${myaccount}.other_per`)}
              icon="cellphone-check"
              isExpanded={expanded.otherPermission}
              onToggle={() => setExpanded(prev => ({ ...prev, otherPermission: !prev.otherPermission }))}
            >
              <View style={styles.horizontalLine} />
              <View style={styles.permissionAgreementContainer}>
                <TouchableOpacity
                  disabled={!editPermissionMode}
                  onPress={() => setTcStatus(!tcStatus)}
                  style={styles.permissionCheckbox}
                >
                  {isTcStatusLoaded ? (
                    <Icon
                      name={tcStatus ? 'check-box' : 'check-box-outline-blank'}
                      size={24}
                      color={editPermissionMode ? (tcStatus ? colors.primary : colors.black_light2) : (tcStatus ? '#AD113A' : '#BDBDBD')}
                    />
                  ) : (
                    <ActivityIndicator size="small" />
                  )}
                </TouchableOpacity>
                <CustomText
                  text={t(`${myaccount}.other_permtickedesc`)}
                  color={colors.black}
                  fontSize={14}
                />
              </View>
              {!editPermissionMode ? (
                <TouchableOpacity onPress={() => setEditPermissionMode(true)} style={styles.editBtnContainer}>
                  <Text style={styles.editBtnText}>{t(`${myaccount}.edit`)}</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    onPress={() => {
                      setTcStatus(true);
                      setEditPermissionMode(false);
                    }}
                    style={styles.cancelBtnContainer}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={saveNewsletterPreference} style={[styles.editBtnContainer, styles.saveBtn]}>
                    <Text style={styles.editBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Accordion>
          </View>
          <View style={styles.gridContainer}>
            <FlatList
              data={filteredData}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              numColumns={3}
              nestedScrollEnabled
              contentContainerStyle={styles.gridList}
            />
          </View>
        </ScrollView>
        {showLoader && <LoaderComponent visible />}
        {modalQueueIndex === 1 && (
          <BiometricPermissionBottomSheet
            isVisible
            onClosed={() => {
              setModalQueueIndex(null);
              setIsBiometricModalVisible(false);
              dispatch(setIsBiometricPermission(false));
            }}
          />
        )}
        <CustomModal visible={isInfoModalVisible} onClose={() => setIsInfoModalVisible(false)}>
          <View style={styles.modalHeader}>
            <CustomText text="Upgrading to Premium is as easy as 1, 2, 3..." color={colors.primary} fontSize={fontSize.lg} />
            <TouchableOpacity onPress={() => setIsInfoModalVisible(false)}>
              <Ionicon name="close-circle" size={22} color={colors.black} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>
              For extra protection, Upgrade now to a <Text style={styles.boldPrimaryText}>PREMIUM MEMBERSHIP</Text> and allow eREC to keep your children's schools and your participating employers or groups electronically updated with your emergency contact information on your behalf. Your membership fee may be free if your school or group has an active eREC plan or promotion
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
              When emergencies occur, <Text style={styles.boldPrimaryText}>{'\n'}eREC</Text> knows who to find!
            </Text>
            <View style={styles.erecLogoContStyle}>
              <Image source={IMAGES.Logo} style={styles.erecLogoSty} />
            </View>
          </View>
        </CustomModal>
      </>
      <Modal
        visible={showExitModal}
        title={"Are you sure?"}
        modalType={'info'}
        body={'Do you wish to logout from the eREC app?'}
        onClose={() => setShowExitModal(false)}
        actions={[
          { label: 'Cancel', onPress: () => setShowExitModal(false), type: 'default' },
          { label: 'Okay', onPress: () => logoutHandle(), loading: isLogoutLoading },
        ]}
      />

    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 10,
    marginTop: 10,
  },
  searchContainer: { flex: 1 },
  menuButton: { padding: 8 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flex: 1,
    borderRadius: 9,
    height: 50,
  },
  searchPlaceholder: { opacity: 0.5 },
  iconContainer: { paddingLeft: 0 },
  scrollContent: { flexGrow: 1 },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
  },
  titleTextContainer: { alignSelf: 'center' },
  userNameText: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.black,
    textTransform: 'capitalize',
  },
  iconButton: {
    marginHorizontal: 10,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'white'
  },
  titleDescText: {
    fontSize: fontSize.base,
    color: colors.black,
  },
  redboxContainer: { alignItems: 'center' },
  redboxSlide: {
    width: width * 0.9,
    backgroundColor: '#65001A',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: width * 0.05,
  },
  redboxTitle: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  redboxDescription: {
    fontSize: fontSize.base,
    color: '#fff',
    marginBottom: 15,
  },
  redboxButton: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  redboxButtonText: {
    color: '#800000',
    fontSize: fontSize.base,
    fontWeight: 'bold',
  },
  redboxIndicatorContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  redboxDot: {
    width: 8,
    height: 8,
    backgroundColor: '#ccc',
    borderRadius: 4,
    marginHorizontal: 5,
  },
  redboxActiveDot: {
    backgroundColor: '#800000',
    width: 10,
    height: 10,
  },
  accordionContainer: {
    marginHorizontal: 20,
    marginTop: 10,
  },
  tableContainer: {
    borderRadius: 8,
    paddingBottom: 15,
  },
  gridContainer: {
    flex: 1,
    padding: gap / 2,
  },
  gridList: { alignItems: 'flex-start' },
  card: {
    width: itemWidth,
    height: 85,
    backgroundColor: 'white',
    borderRadius: 10,
    margin: gap / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: 'bold',
    color: colors.black,
    textAlign: 'center',
  },
  appShareBtnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    width: '90%',
    gap: 3
  },
  shareBtnText: {
    marginLeft: 8,
    color: colors.black,
    fontSize: fontSize.md,
  },
  contactTypeText: {
    color: '#800000',
    marginTop: 10,
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  permissionAgreementContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  permissionCheckbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  editBtnContainer: {
    width: 60,
    height: 25,
    elevation: 2,
    borderWidth: 0.5,
    backgroundColor: 'white',
    borderColor: 'lightgrey',
    borderRadius: 5,
    marginTop: 10,
    justifyContent: 'center',
  },
  editBtnText: {
    color: '#AD113A',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  cancelBtnContainer: {
    width: 60,
    height: 25,
    elevation: 2,
    borderWidth: 0.5,
    backgroundColor: 'white',
    borderColor: 'lightgrey',
    borderRadius: 5,
    marginTop: 10,
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#808080',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    paddingBottom: 20,
    gap: 15,
  },
  saveBtn: { marginLeft: 15 },
  memberRowContainer: {
    paddingVertical: 10,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  memberRowText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    paddingHorizontal: 10,
    textTransform: 'capitalize',
  },
  memberStatusRowText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
    marginHorizontal: 0,
    textTransform: 'capitalize',
    textDecorationLine: 'underline',
  },
  emptyCellText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
    marginHorizontal: 10,
    textTransform: 'capitalize',
  },
  schoolNameText: {
    fontSize: fontSize.base,
    color: colors.black,
    paddingHorizontal: 10,
    textTransform: 'uppercase',
  },
  itemText: {
    fontSize: fontSize.base,
    color: colors.black,
    paddingHorizontal: 10,
  },
  groupRowContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 12,
  },
  schoolRowContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 12,
  },
  groupHeaderText: {
    fontSize: fontSize.md,
    color: colors.primary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  schoolHeaderText: {
    fontSize: fontSize.md,
    color: colors.primary,
    textDecorationLine: 'underline',
    fontWeight: 'bold',
  },
  cellPressable: {
    paddingHorizontal: 10,
    width: '100%',
  },
  memberLinkText: {
    color: colors.primary,
    fontSize: fontSize.base,
    fontWeight: '600',
    textDecorationLine: 'underline',
    textAlign: 'left',
  },
  horizontalLine1: {
    height: 1,
    backgroundColor: '#615a5ab0',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  upgradeText: { width: width * 0.5 } as ViewStyle,
  upgradeBanner: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'green', justifyContent: 'space-between', borderRadius: 10, marginBottom: 10 } as ViewStyle,
  upgradeButton: { paddingVertical: 8, paddingHorizontal: 10 } as ViewStyle,
  actionButtonText: { color: colors.primary, fontSize: fontSize.base } as TextStyle,
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between' } as ViewStyle,
  modalContent: { borderRadius: 10, borderColor: colors.black_light, borderWidth: 1, padding: 10, marginTop: 10 } as ViewStyle,
  modalText: { color: colors.black, fontSize: fontSize.base } as TextStyle,
  modalItem: { flexDirection: 'row', marginLeft: 10, marginTop: 10 } as ViewStyle,
  bulletPoint: { fontSize: fontSize.xlPlus, fontWeight: 'bold', marginRight: 5, marginTop: 6 } as TextStyle,
  modalItemText: { marginTop: 10, marginRight: 10, fontSize: fontSize.base, color: colors.black } as TextStyle,
  linkText: { fontWeight: 'bold', color: colors.primary, textDecorationLine: 'underline', fontSize: fontSize.base } as TextStyle,
  modalFooterText: { marginTop: 16, color: colors.black, fontSize: fontSize.base, textAlign: 'center' } as TextStyle,
  boldPrimaryText: { fontWeight: 'bold', color: colors.primary } as TextStyle,
  permissionContainer: {
    flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: 'red', justifyContent: 'space-between', borderRadius: 10, marginBottom: 10, marginHorizontal: 20, marginTop: 15
  },
  erecLogoSty: {
    height: 50,
    width: 50,
    resizeMode: 'contain',
    alignSelf: 'center'
  },
  erecLogoContStyle: {
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default HomeScreenMember;