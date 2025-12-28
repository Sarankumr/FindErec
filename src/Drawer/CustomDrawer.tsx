import React, { useEffect } from 'react';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { View, FlatList, ScrollView, Text, SafeAreaView, StyleSheet, TouchableOpacity, Switch, Alert, Modal, Platform, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { useState } from 'react';
import { setCheckContactNumberList, setFindContactIsUpdate, setIsBiomatricStatus, setRecentContacts, setToken, setUserDetails } from '../store/authSlice';
import { isBiometricAvailable, simpleBiometricAuth } from '../biometrics/biometrics-utils';
import Share from 'react-native-share';
import { disclaimerData, ppData, tcData } from '../data/agreementData';
import CustomModal from '../components/CustomModal';
import CustomText from '../components/CustomText';
import { colors, fontSize } from '../themes/theme';
import { Linking } from 'react-native';
import MaterialComIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { logoutState } from '../store/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal as CustomAlert } from '../screens/homeScreens/component/CustomAlert';
import { useToast } from '../contexts/ToastContext';
import { version } from '../../package.json';
import { setGetMemberEmergencyContacts, setMemberDashboardDetails, setUserAccountSummaryDetails } from '../store/MemberPreRegSlice';
import { useTranslation } from 'react-i18next';
import { setGroupDashboard } from '../store/group-admin-slice';
import { clearStorage } from '../utils/utils';
import LanguageSwitcher from './switchLangauge';
import { API_URLS } from '../utils/apiUrls';
import CrashlyticsService from '../firebase-analytics/crash-analytics';
import AnalyticsService from '../firebase-analytics/analytics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon as ElementIcone } from 'react-native-elements';
import { useDeleteAccountMutation } from './api-action/drawer-api';
import { apiSlice } from '../api/apiSlice';



const apiBaseUrl = API_URLS.PDF_BASE_URL;

const CustomDrawerContent = ({ hideLogoutAndTouchID = false, ...props }) => {

  const { t } = useTranslation();
  const drawer = `screens.drawer`;


  const { showToast } = useToast();
  const dispatch = useDispatch();


  const [onDeleteAccountApi, { isLoading }] = useDeleteAccountMutation();

  const [logout, setlogout] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showBiometricModal, setShowBiometricModal] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBiometricActionSuccess, setIsBiometricActionSuccess] = useState(false);
  const [pendingBiometricValue, setPendingBiometricValue] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAlertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [modalType, setModalType] = useState('');
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);
  const [storedUserName, setStoredUserName] = useState('');
  const [deleteModalVisibel, setDeleteModalVisibel] = useState(false);


  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const userRole = useSelector((state: RootState) => state.auth.userRole);
  const userName = useSelector((state: RootState) => state.auth.userDetails?.userName);
  const isBiometricStatus = useSelector((state: RootState) => state.auth.isBiomatricStatus);


  const closeModal = () => {
    setIsModalVisible(false);
    setModalType('');
  };





  const logoutHandle = async () => {
    setIsLogoutLoading(true);
    try {
      await clearStorage(); // await is important
      await AsyncStorage.multiRemove([
        'token',
        'loggedIn',
        'isOtpVerified',
        'isBiometricLogin',
        'rememberedCredentials',
      ]);
      // ✅ Remove only session-related keys
      await AsyncStorage.setItem('isLoggedOut', 'true');
      dispatch(setToken(null));
      apiSlice.util.invalidateTags(['InformationSharing']);
      dispatch(setGroupDashboard({}));
      dispatch(setCheckContactNumberList([]));
      dispatch(setFindContactIsUpdate([]));
      dispatch(setUserAccountSummaryDetails(undefined));
      dispatch(setUserDetails({ userName: '' }));
      dispatch(setRecentContacts([]));
      dispatch(setMemberDashboardDetails(undefined));
      dispatch(setGetMemberEmergencyContacts(undefined))
      // dispatch(apiSlice.util.resetApiState()); 

      // On logout Crashlytic 
      await AnalyticsService.onSignOut();
      await CrashlyticsService.clearUserSession();
      // -------
      const logoutTimer = setTimeout(() => {
        // Redux resets
        dispatch(logoutState(false));
        setIsLogoutLoading(false);
        setIsLoggingOut(true);
        setlogout(false);
        showToast({ message: 'Logged out successfully', type: 'success' });
      }, 500);
      return () => clearTimeout(logoutTimer);
    } catch (error) {
      console.error('Logout failed:', error);
      setlogout(false);
      setIsLoggingOut(true);
    } finally {
      setIsLogoutLoading(false);
    }
  };




  const handleShareApp = async (platform?: string) => {
    const shareUrl = 'http://www.findeREC.com/uploaded#-12345';
    const message = `Easily share your eREC electronically with trusted individuals,granting them quick access to the emergency contacts of all members within your membership.\n`;

    try {
      await Share.open({
        title: 'Share findeREC App',
        message: `${message}\n${shareUrl}`,
      })
    } catch (error) {
      // console.log('@@@@@@ share error ====>>>>', error)
    }
  };


  const handleBiometricToggle = (newValue: boolean) => {
    setPendingBiometricValue(newValue);
    setShowBiometricModal(true);
  };

  // New handler for biometric authentication
  const handleBiometricAction = async () => {
    setIsAuthenticating(true);
    try {
      // Check biometric availability
      const { available } = await isBiometricAvailable();

      if (!available) {
        setShowBiometricModal(false);
        showToast({
          message: "Biometric authentication is not available on this device",
          type: 'error'
        })
        return;
      }

      // Perform authentication
      const success = await simpleBiometricAuth();

      if (success) {
        // Update state and show success
        dispatch(setIsBiomatricStatus(pendingBiometricValue));
        setIsBiometricActionSuccess(true);
      } else {
        setAlertMessage("Biometric authentication failed");
        setAlertVisible(true);
        setShowBiometricModal(false);
      }
    } catch (error) {
      console.error('Biometric error:', error);
      setAlertMessage("Biometric authentication error. Please try again.");
      setAlertVisible(true);
      setShowBiometricModal(false);
    } finally {
      setIsAuthenticating(false);
    }
  };

  useEffect(() => {
    const fetchUserName = async () => {
      try {
        const value = await AsyncStorage.getItem('userName');
        if (value) {
          setStoredUserName(value);
        }
      } catch (e) {
        // console.log('Failed to fetch username from storage');
      }
    };
    fetchUserName();
  }, []);

   const _deleteAccountApi = async () => {
        try {
            const deleteAccountRes = await onDeleteAccountApi({}).unwrap();
            console.log('@@@@ _deleteAccountApi ===>>>>', deleteAccountRes)
            if (deleteAccountRes.status === 'success') {
                logoutHandle();
                setDeleteModalVisibel(false)
                showToast({ message: deleteAccountRes.message, type: 'success' })
            } else {
                // setDeleteModalVisibel(false)
                console.log('@@@@ _deleteAccountApi ===>>>>', deleteAccountRes)
                showToast({ message: deleteAccountRes.message, type: 'error' })
            }
        } catch (err: any) {
            console.log('@@@@ _deleteAccountApi err  ===>>>>', err)
            showToast({ message: err.message, type: 'error' })
        }
    }

  const insets = useSafeAreaInsets();


  return (
    <>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
        <View style={styles.header}>

          <View style={styles.welcomeContainer}>

            <Text style={styles.welcome}>
              {!userName
                ? t(`${drawer}.greeting`, { name: 'user' })
                : userRole === 'CoMember'
                  ? t(`${drawer}.greeting`, { name: storedUserName })
                  : t(`${drawer}.greeting`, { name: userName })
              }
            </Text>

            {/* <Text style={styles.subText}>{t(`${drawer}.welcome_back`)}</Text> */}
            <Text style={styles.subText}>
              {t(isLoggedIn ? `${drawer}.postWelcome_back` : `${drawer}.welcome_back`)}
            </Text>

          </View>

          <View style={styles.iconsContainer}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => props.navigation.closeDrawer()}
            >
              <Icon name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>


        {!hideLogoutAndTouchID && (
          <View style={styles.divider} />
        )}
        {!hideLogoutAndTouchID && (
          <View style={styles.drawerItemWithToggle}>
            <View style={styles.drawerItemContent}>
              {Platform.OS === 'ios' ? (
                <Image source={require('../assets/images/Frame.png')} style={styles.bioImgStyle} />
              ) : (
                <Icon name="fingerprint" size={24} color="white" style={styles.icon} />
              )}
              <Text style={styles.Touchlabel}>{t(`${drawer}.touch_id_label`)}</Text>
            </View>
            <Switch
              style={{ marginLeft: 27 }}
              value={isBiometricStatus}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: "#767577", true: "white" }}
              thumbColor={isBiometricStatus ? "#640921" : "#f4f3f4"}
            />
          </View>
        )}

        {/* <View style={styles.divider} />

        <View style={styles.drawerItemWithToggle}>
          <View style={styles.drawerItemContent}>
            <Text style={styles.Touchlabel}>{'Contact check'}</Text>
          </View>
          <Switch
            style={{ marginLeft: 27 }}
            value={isUpdateContactChecking}
            onValueChange={setIsUpdateContactChecking}
            trackColor={{ false: "#767577", true: "white" }}
            thumbColor={isUpdateContactChecking ? "#640921" : "#f4f3f4"}
          />
        </View> */}

        <View style={styles.divider} />

        <DrawerItem
          focused={false}
          pressOpacity={1}
          label={t(`${drawer}.notification_preferences`)}
          icon={() => <Icon name="notifications" size={24} color="white" style={styles.icon} />}
          labelStyle={styles.label}
          onPress={() => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          }}

        />
        <View style={styles.divider} />

        <DrawerItem
          label={t(`${drawer}.share_application`)}
          icon={() => <Icon name="share" size={24} color="white" style={styles.icon} />}
          labelStyle={styles.label}
          onPress={handleShareApp}
        />

        <View style={styles.divider} />
        <DrawerItem
          label={t(`${drawer}.terms_and_conditions`)}
          icon={() => <Icon name="description" size={24} color="white" style={styles.icon} />}
          labelStyle={styles.label}
          onPress={() => Linking.openURL(`${apiBaseUrl}terms-and-conditions`)}
        />

        <View style={styles.divider} />
        {!['SchoolAdministrator', 'DistrictAdministrator', 'Teacher', 'Transportation Staff', 'GroupAdministrator'].includes(userRole ?? '') && (
          <>
            <DrawerItem
              label={t(`${drawer}.disclaimer`)}
              icon={() => <Icon name="warning" size={24} color="white" style={styles.icon} />}
              labelStyle={styles.label}
              onPress={() => Linking.openURL(`${apiBaseUrl}disclaimer`)}
            />
            <View style={styles.divider} />
          </>
        )}
        <DrawerItem
          label={t(`${drawer}.privacy_policy`)}
          icon={() => <Icon name="policy" size={24} color="white" style={styles.icon} />}
          labelStyle={styles.label}
          onPress={() => Linking.openURL(`${apiBaseUrl}privacy-policy`)}
        />
        <View style={styles.divider} />


        <LanguageSwitcher />
        
        <View style={styles.divider} />
         {!hideLogoutAndTouchID && (
        <DrawerItem
          label={t(`${drawer}.delete`)}
          icon={() => <ElementIcone name={"delete-outline"} size={24} color={"white"} style={styles.icon} />}
          labelStyle={styles.label}
          onPress={() => setDeleteModalVisibel(true)}
        />
         )}
          {!hideLogoutAndTouchID && (
        <View style={styles.divider} />
          )}
        {!hideLogoutAndTouchID && (
          <DrawerItem
            label={t(`${drawer}.logout`)}
            icon={() => <Icon name="logout" size={24} color="white" style={styles.icon} />}
            labelStyle={styles.label}
            onPress={() => setlogout(true)}
          />
        )}

        {/* <View style={styles.divider} /> */}

        <View style={[styles.footer, { bottom: insets.bottom + 10 }]}>
          <Text style={styles.version}>{t(`${drawer}.version`)}  {version}</Text>
        </View>
      </DrawerContentScrollView>


      <CustomAlert
        visible={logout}
        title={"Are you sure?"}
        modalType={'info'}
        body={'Do you wish to logout from the eREC app?'}
        onClose={() => setlogout(false)}
        actions={[
          { label: 'Cancel', onPress: () => setlogout(false), type: 'default' },
          { label: 'Okay', onPress: () => logoutHandle(), loading: isLogoutLoading },
        ]}
      />


      <CustomModal height="80%" visible={isModalVisible} onClose={closeModal}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={
              modalType === 'pp'
                ? 'Privacy Policy'
                : modalType === 'tc'
                  ? 'Terms and Conditions'
                  : modalType === 'disclaimer'
                    ? 'eREC Disclaimer'
                    : ''
            }
            color={colors.primary}
          />
          <TouchableOpacity onPress={() => closeModal()}>
            <MaterialComIcons name="close-circle" size={22} color={colors.black} />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flex: 1,
            maxHeight: '100%',
            borderRadius: 10,
            borderColor: colors.black_light,
            borderWidth: 1,
            padding: 10,
            marginTop: 10,
          }}>
          <FlatList
            contentContainerStyle={{ paddingBottom: 20, flexGrow: 0 }}
            data={
              modalType === 'pp'
                ? ppData
                : modalType === 'tc'
                  ? tcData
                  : modalType === 'disclaimer'
                    ? disclaimerData
                    : []
            }
            keyExtractor={(item, index) => index.toString()}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const key = Object.keys(item)[0];
              const text = item[key];
              let marginLeft = 10;
              if (key === 'point1') marginLeft = 20;
              if (key === 'point2') marginLeft = 30;

              if (key.startsWith('point')) {
                return (
                  <View style={{ flexDirection: 'row', marginLeft }}>
                    <Text
                      style={{
                        fontSize: 19,
                        fontWeight: 'bold',
                        color: colors.black,
                        marginRight: 5,
                        marginTop: 6,
                      }}>
                      •
                    </Text>
                    <CustomText
                      text={text}
                      color={colors.black}
                      fontSize={fontSize.base}
                      style={{ marginTop: 10, marginRight: 20 }}
                    />
                  </View>
                );
              }

              if (key === 'heading') {
                return (
                  <CustomText
                    text={text}
                    color={colors.black}
                    fontSize={fontSize.lg}
                    style={{ marginTop: 10 }}
                    fontWeight="bold"
                  />
                );
              }

              return null;
            }}
          />
        </View>
      </CustomModal>
      {/* Biometric Enable Modal */}

      <Modal
        visible={showBiometricModal}
        transparent={true}
        statusBarTranslucent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowBiometricModal(false);
          setPendingBiometricValue(null);
          setIsBiometricActionSuccess(false);
        }}
      >
        <View style={styles.biometricModalContainer}>
          <View style={styles.biometricModalContent}>
            {!isBiometricActionSuccess ? (
              <>
                <Text style={styles.biometricModalTitle}>
                  {pendingBiometricValue ? t(`${drawer}.biometric_modal.enable_title`) : t(`${drawer}.biometric_modal.disable_title`)}
                </Text>

                <Text style={styles.biometricModalText}>
                  {pendingBiometricValue
                    ? t(`${drawer}.biometric_modal.enable_message`)
                    : t(`${drawer}.biometric_modal.disable_message`)
                  }
                </Text>


                {Platform.OS === 'ios' ? (
                  <Image source={require('../assets/images/Frame.png')} style={styles.imageStyle} />
                ) : (
                  <Icon
                    name="fingerprint"
                    size={80}
                    color="#640921"
                    style={styles.biometricIcon}
                  />)
                }

                <TouchableOpacity
                  style={[styles.biometricActionButton, { backgroundColor: '#640921', marginBottom: insets.bottom }]}
                  onPress={handleBiometricAction}
                  disabled={isAuthenticating}
                >
                  <Text style={styles.biometricButtonText}>
                    {isAuthenticating ? t(`${drawer}.biometric_modal.authenticating`) : pendingBiometricValue ? t(`${drawer}.biometric_modal.enable`) : t(`${drawer}.biometric_modal.disable`)}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.biometricModalTitle}>
                  Touch ID {pendingBiometricValue ? t(`${drawer}.biometric_modal.enable`) : t(`${drawer}.biometric_modal.disable`)} Successfully
                </Text>

                <Text style={[styles.biometricModalText]}>
                  {pendingBiometricValue
                    ? t(`${drawer}.biometric_modal.enable_message`)
                    : t(`${drawer}.biometric_modal.disable_message`)
                  }
                </Text>

                {Platform.OS === 'ios' ? (
                  <Image source={require('../assets/images/Frame.png')} style={styles.imageStyle} />
                ) : (
                  <Icon
                    name="fingerprint"
                    size={80}
                    color="#4CAF50"
                    style={styles.biometricIcon}
                  />)
                }

                <TouchableOpacity
                  style={[styles.biometricActionButton, { backgroundColor: '#4CAF50', marginBottom: insets.bottom + 10 }]}
                  onPress={() => {
                    setShowBiometricModal(false);
                    setIsBiometricActionSuccess(false);
                    setPendingBiometricValue(null);
                  }}
                >
                  <Text style={styles.biometricButtonText}>{t(`${drawer}.biometric_modal.done`)}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <CustomAlert
        visible={isAlertVisible}
        title="Error"
        body={alertMessage}
        onClose={() => setAlertVisible(false)}
      />

      <CustomAlert
        modalType={'info'}
        visible={deleteModalVisibel}
        title={t(`${drawer}.delete_title`)}
        body={t(`${drawer}.delete_desc`)}
        onClose={() => setDeleteModalVisibel(false)}
        actions={[
          { label: 'Cancel', onPress: () => setDeleteModalVisibel(false), type: 'default' },
          { label: 'Yes, Delete', onPress: () => _deleteAccountApi(), loading: isLoading },
        ]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#640921',
  },
  header: {
    flexDirection: 'row',
    padding: 25,
    alignItems: 'flex-start',
    paddingBottom: 5,
    justifyContent: 'space-around'
  },
  welcome: {
    color: 'white',
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    marginBottom: 5,
    textTransform: 'capitalize'
  },
  subText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: fontSize.base,
  },
  label: {
    color: 'white',
    fontSize: fontSize.lg,
  },
  Touchlabel: {
    color: 'white',
    fontSize: fontSize.lg,
    marginLeft: 7,
  },
  icon: {
    marginRight: 10,
  },
  drawerItemWithToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  drawerItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 2,
  },
  version: {
    color: 'white',
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    // bottom: 10,
    left: 0,
    right: 0,
  },
  welcomeContainer: {
    flex: 1,
    marginLeft: -12,
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginLeft: -12,
    marginVertical: 16
  },
  iconButton: {
    marginLeft: 20,
  },
  logoutContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  logoutButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    // height: 50,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    textAlign: 'center'

  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  shareOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  logoutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',

  },
  logoutText: {
    fontSize: fontSize.xl,
    marginTop: 12,
    fontWeight: '600',
    color: 'black',
  },

  shareOption: {
    alignItems: 'center',
    width: 70,
  },
  shareOptionText: {
    marginTop: 8,
    fontSize: fontSize.xs,
    color: '#333',
  },
  moreOptionsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 15,
  },
  moreOptionButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },


  contentScroll: {
    flex: 1,
    paddingHorizontal: 8,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    borderRadius: 8,
  },
  heading: {
    fontSize: fontSize.base,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  point: {
    fontSize: fontSize.base,
    marginBottom: 8,
    lineHeight: 24,
  },
  point1: {
    fontSize: fontSize.base,
    marginLeft: 16,
    marginBottom: 8,
    lineHeight: 24,
  },
  point2: {
    fontSize: fontSize.lg,
    marginLeft: 32,
    marginBottom: 8,
    lineHeight: 24,
    color: 'red',
  },
  //   moreOptionButton: {
  //   paddingVertical: 12,
  //   alignItems: 'center',
  // },
  cancelButton: {
    backgroundColor: '#7A152B',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '40%',
  },
  logoutButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    width: '40%',
    borderColor: colors.black_light,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: 'black',
    fontWeight: '400',
    fontSize: fontSize.lg,
    textAlign: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: '400',
    fontSize: fontSize.lg,
    textAlign: 'center',
  },
  biometricModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    // alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  biometricModalContent: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  biometricModalTitle: {
    fontSize: fontSize.lgPlus,
    fontWeight: 'bold',
    marginTop: 6,

    color: colors.black,
  },
  biometricModalText: {
    fontSize: fontSize.xs,
    textAlign: 'center',
    marginTop: 10,
    color: colors.black,
  },
  biometricTouchText: {
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginBottom: 35, color: colors.black_light,
  },
  biometricDivider: {
    height: 1,
    backgroundColor: colors.black_light,
    width: '100%',
    marginVertical: 15,
  },
  biometricEnableButton: {
    width: '100%',
    height: 60,
    padding: 12,
    backgroundColor: '#7A152B',
    borderRadius: 8,
    alignItems: 'center',
  },
  biometricEnableButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: fontSize['2xl'],
  },
  biometricIcon: {
    // marginBottom: 10,
    marginVertical: 30,
  },
  biometricSuccessButton: {
    width: '100%',
    height: 60,
    padding: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
  },
  biometricButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  biometricActionButton: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  biometricCancelButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#640921',
  },
  biometricDisableButton: {
    backgroundColor: '#FF3B30',
  },
  biometricCancelButtonText: {
    color: '#640921',
    fontWeight: 'bold',
    fontSize: fontSize.lg,
  },
  biometricActionButton: {
    width: '100%',
    height: 60,
    padding: 12,
    backgroundColor: '#640921',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  biometricButtonText: {
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: fontSize.xl,
    textAlign: 'center',
    width: '100%',
  },
  bioImgStyle: {
    height: 20,
    width: 20,
    marginRight: 13,
    marginLeft: 5,
    tintColor: colors.white
  },
  imageStyle: {
    height: 70,
    width: 70,
    resizeMode: 'contain',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 50,
    marginBottom: 50,
  }
});

export default CustomDrawerContent;