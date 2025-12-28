import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import {
  StackNavigationProp,
} from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomText from '../components/CustomText';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors, fontSize } from '../themes/theme';
import Header from '../components/Header';
import GradientBackground from '../components/GradientBackground';
import MainCustomButton from '../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../components/HeaderRightLogoComponent';
import LottieView from 'lottie-react-native';
import StorageService from '../utils/storageService';
import { setAppUserCredentials, setCheckContactNumberList, setFindContactIsUpdate, setPreRegisterStatus, setToken } from '../store/authSlice';
import { AppDispatch } from '../store/store';
import { useDispatch } from 'react-redux';
import { t } from 'i18next';
import { setGetMemberEmergencyContacts, setMemberDashboardDetails } from '../store/MemberPreRegSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PageBackgroundProvider from '../components/page-provider/page-background-provider';
import { MMkvstorage } from '../..';
import { STORE_SELETCTED_CONTACTS } from './contact/contact-utils/contact-utils';
import { apiSlice } from '../api/apiSlice';
import api from '../services/apis/apiService';
import { clearStorage } from '../utils/utils';


const { height, width } = Dimensions.get('screen')
const JoinAsScreen = () => {

  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [loading, setLoading] = useState(false);
  const join_as = `screens.join_as`;

  const dispatch = useDispatch<AppDispatch>();


  const onHandleJoinMember = async ({ onLoading }) => {
    let cachedToken: string | null = null;

    try {
      onLoading(true);
      dispatch(setToken(''));
      cachedToken = null;
      await clearStorage(); // await is important
      await AsyncStorage.clear();
      await StorageService.removeUserId();
      await MMkvstorage.removeItem(STORE_SELETCTED_CONTACTS);
      dispatch(setFindContactIsUpdate([]));
      dispatch(setCheckContactNumberList([]));
      dispatch(setMemberDashboardDetails(undefined));
      dispatch(setGetMemberEmergencyContacts(undefined));
      dispatch(setPreRegisterStatus(false));
      dispatch(setAppUserCredentials({ email: '', password: '' }));
      dispatch(apiSlice.util.resetApiState());
      navigation.navigate('MemberPreRegistration');
    } catch (error) {
      console.log("Logout error:", error);
    } finally {
      onLoading(false);
    }
  };
  return (
    <PageBackgroundProvider
      showHeader
      hideBackIcone={{ iconeColor: colors.black, isVisible: true }}
      otherIcons={<HeaderRightLogoComponent />}
    >
      <View style={{ flex: 1 }}>
        {/* <Header
          leftComponent={
            <TouchableOpacity
              style={{ padding: 5 }}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={22} color={colors.black} />
            </TouchableOpacity>
          }
          rightComponent={<HeaderRightLogoComponent />}
        /> */}

        <View style={styles.container}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={[styles.scrollContainer]}>
            <CustomText
              text={t(`${join_as}.header`)}
              color={colors.black}
              fontSize={22}
              fontWeight={'bold'}
              style={{ textAlign: 'center' }}
            />
            <View>
              <View
                style={{
                  padding: 16,
                  backgroundColor: colors.white,
                  borderRadius: 10,
                  marginTop: 10,
                }}>
                <Image
                  source={require('../assets/images/individual.png')}
                  style={{ width: '100%', height: height * 0.18, borderRadius: 15, resizeMode: 'stretch' }}
                />
                <CustomText
                  text={t(`${join_as}.individual_member`)}
                  color={colors.black}
                  fontSize={fontSize.lg}
                  fontWeight={'bold'}
                  style={{ marginTop: 20 }}
                />
                <CustomText
                  text={t(`${join_as}.individual_content`)}
                  color={colors.black}
                  fontSize={fontSize.base}
                  style={{ marginTop: 20 }}
                />
                <MainCustomButton
                  title={t(`${join_as}.individual`)}
                  icon="person-add-alt-1"
                  backgroundColor={colors.primary}
                  defaultLoading={true}
                  onPress={async ({ onLoading }) => { onHandleJoinMember({ onLoading }) }}
                  style={styles.CustomButtonStyle}
                />

              </View>
              {/* <View
                style={{
                  padding: 16,
                  backgroundColor: colors.white,
                  borderRadius: 10,
                  marginTop: 10,
                }}>
                <Image
                  source={require('../assets/images/join-group.png')}
                  style={{ width: '100%', height: 200, borderRadius: 10 }}
                />
                <CustomText
                  text={t(`${join_as}.group_member`)}
                  color={colors.black}
                  fontSize={fontSize.lg}
                  fontWeight={'bold'}
                  style={{ marginTop: 20 }}
                />
                <CustomText
                  text={t(`${join_as}.group_content`)}
                  color={colors.black}
                  fontSize={fontSize.base}
                  style={{ marginTop: 20 }}
                />
                <MainCustomButton
                  title={t(`${join_as}.group`)}
                  icon="groups"
                  backgroundColor={colors.primary}
                  defaultLoading={true}
                  onPress={async ({ onLoading  }) => {
                    onLoading(true);
                    StorageService.removeUserId();
                    dispatch(setFindContactIsUpdate([]));
                    dispatch(setAppUserCredentials({ email: '', password: '' }));
                    navigation.navigate('erecGroupInfo');
                    onLoading(false);
                  }}
                  style={styles.CustomButtonStyle}
                />
              </View> */}
            </View>
          </ScrollView>
        </View>
      </View>
      {loading && (
        <View style={styles.overlay}>
          <View style={styles.loaderContainer}>
            <LottieView
              source={require('../assets/animations//loading/loading.json')}
              style={{ width: 50, height: 50, marginBottom: 20 }}
              autoPlay
              loop
            />
          </View>
        </View>
      )}
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  scrollContainer: {
  },
  buttonText: {
    fontSize: fontSize.base,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
});

export default JoinAsScreen;
