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
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import GlobalAccordionComponent from '../../../components/GlobalAccordionComponent';
import CustomModal from '../../../components/CustomModal';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  basicMembershipData,
  premiumMembershipadditionalData,
  premiumMembershipData,
} from '../../../data/membershipFeatures';
import {
  useGetAccountSummaryQuery,
} from '../../../api/endpoints/accountSummaryApi';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import ToastComponent from '../../../components/toast/ToastComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginState, setShowWelcomeOnce } from '../../../store/authSlice';
import DownloadPDF from '../../download-document/download-pdf';
import { API_URLS } from "../../../utils/apiUrls";
import { useTranslation } from 'react-i18next';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../../store/MemberPreRegSlice';
import LoaderComponent from '../../../components/LoaderComponent';
import { skipToken } from '@reduxjs/toolkit/query';
import { useToast } from '../../../contexts/ToastContext';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import AnalyticsService from '../../../firebase-analytics/analytics';
import CrashlyticsService from '../../../firebase-analytics/crash-analytics';
import { RootState } from '../../../store/store';

const BasicFeature = () => {
  return (
    <View>
      {basicMembershipData.map((item, index) => (
        <View key={index} style={{ flexDirection: 'row', marginBottom: 5 }}>
          <Ionicon name="checkmark-outline" size={22} color={colors.primary} />
          <Text style={{ color: 'black' }}>{item}</Text>
        </View>
      ))}
    </View>
  );
};

const PremiumFeature = () => {
  return (
    <View>
      {premiumMembershipData.map((item, index) => (
        <View key={index} style={{ flexDirection: 'row', marginBottom: 5 }}>
          <Ionicon name="checkmark-outline" size={22} color={colors.primary} />
          <Text style={{ color: 'black' }}>{item}</Text>
        </View>
      ))}
    </View>
  );
};

const PremiumAdditionalFeature = () => {
  return (
    <View>
      {premiumMembershipadditionalData.map((item, index) => (
        <View key={index} style={{ flexDirection: 'row', marginBottom: 5 }}>
          <Ionicon name="checkmark-outline" size={22} color={colors.primary} />
          <Text style={{ color: 'black' }}>{item}</Text>
        </View>
      ))}
    </View>
  );
};



type ValueProps = {
  dateOfBirth: string;
  Addressline1: string;
  homeNo: string;
  zipCode: string;
  city: string;
  state: string;
  mobileNo: string;
  workNo: string;
};


const WelcomeScreen = () => {

  const { showToast } = useToast();
  const { t } = useTranslation();
  const welcome_screen = `screens.welcome_screen`;

  const dispatch = useDispatch<AppDispatch>();
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const accountSummary = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);


  const [isDownloadUrl, setIsDownloadUrl] = useState('');
  const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
  const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);
  const [isDownloadModalName, setIsDownloadModalName] = useState('eREC Members Card(s)');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const baseURL = API_URLS.PDF_BASE_URL;

  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);



  useEffect(() => {
    const initialUrl = getDownloadUrl();
    setIsDownloadUrl(initialUrl);
  }, [userId, isDownloadModalName]);

  const getDownloadUrl = (tabKey?: string) => {
    const baseURL = API_URLS.PDF_BASE_URL;
    if (isDownloadModalName === 'School Authorization Form') {
      return `${baseURL}school-autherization-form/${userId}`;
    } else {
      return `${baseURL}member-card/${userId}/${tabKey ?? 'member'}`;
    }
  };

  const onSelectedTab = (tabData: any) => {
    const newUrl = getDownloadUrl(tabData.key);
    setIsDownloadUrl(newUrl);
  }

  const openDownloadModal = () => {

    setIsDownloadModalName('eREC Members Card(s)');
    setIsDownloadUrl(`${baseURL}member-card/${userId}/member`);
    setIsDownloadModalVisible(true);
  };

  const closeDownloadModal = () => {
    setIsDownloadModalVisible(false);
  };


  const { data: getAccountSummaryResponse, isLoading: accountSummaryLoading, refetch, } = useGetAccountSummaryQuery(
    userId ? { userId } : skipToken,
    {
      skip: !userId,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  console.log('childata', getAccountSummaryResponse?.childMemberData);
  // console.log('111Account Summary Response:', getAccountSummaryResponse);
  const [accountSummaryResponse, setAccountSummaryResponse] = useState<any>([]);

  useEffect(() => {
    if (getAccountSummaryResponse) {
      setAccountSummaryResponse(getAccountSummaryResponse);
      dispatch(setUserAccountSummaryDetails(getAccountSummaryResponse));
      dispatch(setMemberDashboardDetails(getAccountSummaryResponse));
      // console.log('Full API Response:', getAccountSummaryResponse);
      // console.log('Member Type from API:', getAccountSummaryResponse?.memberInfo?.member_type);
      // console.log('Member Info:', getAccountSummaryResponse?.memberInfo);
    }
  }, [getAccountSummaryResponse]);

  useFocusEffect(
    useCallback(() => {
      userId && refetch();
    }, [refetch]),
  );

  // useEffect(() => {
  //   const loginTimer = setTimeout(() => {
  //       erecProfileHandler();
  //     }, 3000);
  //   return () => clearTimeout(loginTimer);
  // }, [])

  const erecProfileHandler = async (onLoading?: (loading: boolean) => void) => {
    onLoading?.(true);
    await AsyncStorage.setItem('loggedIn', 'true');
    rootNavigation.navigate('Home');
    dispatch(loginState());
    const findEmail = accountSummary?.memberInfo?.email
    // await AnalyticsService.setUserId(findEmail);
    // await AnalyticsService.logEvent('login_attempt', { method: 'email', role:  accountSummary?.memberInfo?. ?? '', loginType: 'biometric-login' });
    // await CrashlyticsService.setUserId(findEmail?.u);
    // await CrashlyticsService.setAttributes({ user_email: values?.userNamel, user_type: 'email', role: response?.userRole ?? '', loginType: 'biometric-login' });
    onLoading?.(false);
    showToast({ type: 'success', message: 'Logged in successfully!' });
  };

  const openDrawerSafely = () => {
    // console.log('Attempting to open drawer. Navigation object:', navigation);
    navigation.dispatch(DrawerActions.openDrawer());

  };


  const handleLoginNavigation = async () => {
    await AsyncStorage.setItem('loggedIn', 'true');
    rootNavigation.navigate('Home');
    dispatch(loginState());
    showToast({ type: 'success', message: 'Logged in successfully!' });
  };

  const backHandler = async () => {
    handleLogin('accountSummary');
  };
  // console.log('Member Type:', accountSummaryResponse?.memberInfo?.member_type);
  return (
    <PageBackgroundProvider
      showHeader
      isPreRegister={true}
      isLoading={accountSummaryLoading}
      title={"Member Enrollment"}
      hideBackIcone={{ isVisible: true, onPress: () => { } }}
    >
      <View>
        <CustomModal
          visible={isDownloadModalVisible}
          onClose={closeDownloadModal}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <CustomText
              text={t(`${welcome_screen}.download_modal_title`)}
              color={colors.black}
              fontSize={fontSize.lg}
              fontWeight={'bold'}
            />
            <TouchableOpacity onPress={() => closeDownloadModal()}>
              <Ionicon name="close-circle" size={22} color={colors.black} />
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 16,
              marginTop: 20,
              backgroundColor: colors.black_light2,
              justifyContent: 'space-between',
              borderRadius: 10,
            }}>
            <CustomText
              text={isDownloadModalName}
              color={colors.white}
              fontSize={fontSize.base}
              fontWeight={'bold'}
            />
            <MainCustomButton
              disabled={loading}
              title={t(`${welcome_screen}.download_button`)}
              backgroundColor={colors.white}
              onPress={() => {
                closeDownloadModal();
                setIsDownloadPdfModalVisible(true);
              }}
              style={{ paddingVertical: 6, paddingHorizontal: 10 }}
              textStyle={{ color: colors.primary, fontSize: fontSize.base }}
            />
          </View>
        </CustomModal>
      </View>
      <View style={{ flex: 1 }}>
        <LoaderComponent visible={accountSummaryLoading} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}>
          <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.accountSummaryContainer}>
                <CustomText
                  text={t(`${welcome_screen}.title`)}
                  color={colors.black}
                  fontSize={fontSize.lg}
                  fontWeight={'bold'}
                />
                <CustomText
                  text={t(`${welcome_screen}.subtitle`, { type: accountSummaryResponse?.memberInfo?.member_type === 'basic' ? t(`${welcome_screen}.basic_membership`) : t(`${welcome_screen}.premium_membership`) })}
                  color={colors.black}
                  fontSize={fontSize.base}
                  style={{ marginTop: 10 }}
                />
              </View>
              <MainCustomButton
                title={t(`${welcome_screen}.print_card_button`)}
                backgroundColor={colors.primary}
                onPress={() => openDownloadModal()}
                style={styles.PrintButtonStyle}
              />

              {accountSummaryResponse?.memberInfo?.member_type === 'basic' ? (
                <>
                  <View style={styles.benifitsContainer}>
                    <CustomText
                      text={t(`${welcome_screen}.upgrade_steps_title`)}
                      color={colors.primary}
                      fontSize={fontSize.base}
                      fontWeight={'bold'}
                    />

                    <Text style={{ marginTop: 16, color: 'black' }}>
                      {t(`${welcome_screen}.upgrade_info_part1`)}{' '}
                      <Text style={{ fontWeight: 'bold', color: colors.primary }}>
                        {t(`${welcome_screen}.upgrade_info_premium`)}
                      </Text>{' '}
                      {t(`${welcome_screen}.upgrade_info_part2`)}
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        marginLeft: 10,
                        marginTop: 15,
                        alignItems: 'flex-start',
                      }}>
                      <Text style={styles.dotTextStyle}>
                        •
                      </Text>
                      <Text style={{ fontSize: fontSize.base, color: 'black', flex: 1, flexWrap: 'wrap' }}>
                        <Text
                          onPress={() => navigation.navigate('groupEmployer')}
                          style={{
                            fontWeight: 'bold',
                            color: colors.primary,
                            textDecorationLine: 'underline',
                          }}>
                          Add Groups:
                        </Text>{' '}
                        {t(`${welcome_screen}.step_add_groups_desc`)}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        marginLeft: 10,
                        marginTop: 15,
                        alignItems: 'flex-start',
                      }}>
                      <Text style={styles.dotTextStyle}>
                        •
                      </Text>
                      <Text style={{ fontSize: 14, color: 'black', flex: 1, flexWrap: 'wrap' }}>
                        <Text
                          onPress={() => navigation.navigate('childMember')}
                          style={{
                            fontWeight: 'bold',
                            color: colors.primary,
                            textDecorationLine: 'underline',
                          }}>
                          Add Schools:
                        </Text>{' '}
                        {t(`${welcome_screen}.step_add_schools_desc`)}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        marginLeft: 10,
                        marginTop: 15,
                        alignItems: 'flex-start',
                      }}>
                      <Text
                        style={{
                          fontSize: 19,
                          fontWeight: 'bold',
                          marginRight: 5,
                          marginTop: 2,
                          color: colors.primary,
                        }}>
                        •
                      </Text>
                      <Text style={{ fontSize: fontSize.base, color: 'black', flex: 1, flexWrap: 'wrap' }}>
                        <Text
                          onPress={() => navigation.navigate('emergencyContact')}
                          style={{
                            fontWeight: 'bold',
                            color: colors.primary,
                            textDecorationLine: 'underline',
                          }}>
                          {t(`${welcome_screen}.step_add_contacts`)}
                        </Text>{' '}
                        {t(`${welcome_screen}.step_add_contacts_desc`)}
                      </Text>
                    </View>

                    <Text style={{ marginTop: 16, alignSelf: 'center', color: 'black' }}>
                      When emergencies occur,{' '}
                      <Text
                        onPress={() => { }}
                        style={{
                          fontWeight: 'bold',
                          fontSize: fontSize.base,
                          color: colors.primary,
                        }}>
                        eREC
                      </Text>{' '}
                      knows who to find!
                    </Text>
                  </View>
                  <GlobalAccordionComponent
                    backgroundColor={colors.white}
                    title="Membership Type and Its Benefits"
                    icon="bookmark-outline">
                    <>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginVertical: 16,
                        }}>
                        <View style={{ flex: 1 }}>
                          <CustomText
                            text={t(`${welcome_screen}.basic_membership`)}
                            color={colors.primary}
                            fontSize={fontSize.lg}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <CustomText
                            text="Free"
                            color={colors.black}
                            fontSize={fontSize.lg}
                            style={{
                              textAlign: 'center',
                              width: 70,
                              paddingVertical: 5,
                              paddingHorizontal: 16,
                              backgroundColor: '#D4E2FF',
                              borderRadius: 30,
                            }}
                          />
                        </View>
                      </View>
                      <CustomText
                        text={t(`${welcome_screen}.basic_features_title`)}
                        color={colors.black}
                        fontSize={fontSize.base}
                        fontWeight={'bold'}
                      />
                      <View style={{ marginTop: 10, padding: 10 }}>
                        <BasicFeature />
                      </View>
                      <View
                        style={{
                          flexDirection: 'row',
                          marginVertical: 16,
                          alignItems: 'center',
                        }}>
                        <View style={{ flex: 1 }}>
                          <CustomText
                            text={t(`${welcome_screen}.premium_membership`)}
                            color={colors.primary}
                            fontSize={fontSize.lg}
                          />
                        </View>
                        <View
                          style={{
                            width: 150,
                            paddingVertical: 5,
                            paddingHorizontal: 16,
                            backgroundColor: '#C5FFD5',
                            borderRadius: 30,
                            marginLeft: 10,
                          }}>
                          <Text
                            style={{
                              textAlign: 'center',
                              color: colors.black,
                              fontSize: fontSize.lg,
                              fontWeight: 'bold',
                            }}>
                            $19.99{' '}
                            <Text
                              style={{
                                textAlign: 'center',
                                color: colors.black,
                                fontSize: fontSize.lg,
                                fontWeight: 'regular',
                              }}>
                              / year
                            </Text>
                          </Text>
                        </View>
                      </View>
                      <CustomText
                        text={t(`${welcome_screen}.basic_features_title`)}
                        color={colors.black}
                        fontSize={fontSize.base}
                        fontWeight={'bold'}
                      />
                      <View style={{ marginTop: 10, padding: 10 }}>
                        <PremiumFeature />
                      </View>
                      <CustomText
                        text={t(`${welcome_screen}.premium_additional_features_title`)}
                        color={colors.black}
                        fontSize={fontSize.base}
                        fontWeight={'bold'}
                        style={{ marginTop: 10 }}
                      />
                      <View style={{ marginTop: 10, padding: 10 }}>
                        <PremiumAdditionalFeature />
                      </View>
                    </>
                  </GlobalAccordionComponent>
                </>
              ) : null}


            </ScrollView>
            <Text style={styles.contactInfoTextStyle}>
              {t(`${welcome_screen}.view_profile_text`)}{' '}
              {/* <Text
                  // onPress={handleLoginNavigation}
                  style={styles.contactInfoPrimaryTextStyle}
                >
                  {t(`${welcome_screen}.erec_profile`)}
                </Text> */}
            </Text>
            <MainCustomButton
              title="eREC Profile"
              backgroundColor={colors.primary}
              onPress={({ onLoading }) => erecProfileHandler(onLoading)}
              style={styles.PrintButtonStyle}
            />
          </View>
        </KeyboardAvoidingView>
        <DownloadPDF
          PdfURL={isDownloadUrl}
          isVisible={isDownloadPdfModalVisible}
          onClose={() => { setIsDownloadPdfModalVisible(false); }}
          onTabActionOnPress={(data: any) => { onSelectedTab(data); }}
          hasChildData={getAccountSummaryResponse?.childMemberData?.length > 0}
        />
      </View>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  } as ViewStyle,
  accountSummaryContainer: {
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: 20,
  },
  benifitsContainer: {
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: 20,
    marginTop: 10,
  },
  error: {
    color: 'red',
  } as TextStyle,
  PrintButtonStyle: {
    marginTop: 20,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '100%',
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: fontSize.base,
  },
  dropdown: {
    height: 60,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,

    elevation: 2,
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
  contactItem: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 2,
  },
  contactName: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.white,
  },
  listContainer: {
    paddingBottom: 16,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    marginVertical: 5,
  },
  description: {
    fontSize: fontSize.base,
    color: '#666',
    marginTop: 3,
  },
  tableContainer: {
    margin: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: colors.black_light3,
  },
  headerCell: {
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
  },
  contactInfoTextStyle: {
    fontSize: fontSize.base,
    color: colors.black,
    marginTop: 10,
    fontWeight: '400',
  },
  contactInfoPrimaryTextStyle: {
    fontSize: fontSize.base,
    color: colors.primary,
    marginTop: 10,
    fontWeight: '500',
    textDecorationLine: 'underline'
  },
  dotTextStyle: {
    fontSize: 19,
    fontWeight: 'bold',
    marginRight: 5,
    marginTop: 2,
    color: colors.primary,
  }
});

export default WelcomeScreen;
