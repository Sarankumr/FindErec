import React, { useEffect, useState, useRef } from 'react';
import { AppState, AppStateStatus, StyleSheet, View, InteractionManager } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../redux/store/store';
import { RootState } from '../store/store';
import { loginState } from '../store/authSlice';
import { hasOnboardedState } from '../store/onboardingSlice';
import AuthStackNavigation, { AuthStackParamList } from './AuthStackNavigation';
import { simpleBiometricAuth } from '../biometrics/biometrics-utils';
import DrawerNavigator, { DrawerStackParamList } from './DrawerNav';
import GroupUserNavigation from './group-user-stack-navigation/group-user-stack-navigation';
import GroupAdminNavigation from './group-admin-stack-navigation/group-admin-stack-navigation';
import LoaderComponent from '../components/LoaderComponent';

export type RootStackParamList = {
  BiometricLogin: undefined;
  Onboarding: undefined;
  Auth: {
    screen: keyof AuthStackParamList;
  };
  GroupAuth: {
    screen: keyof AuthStackParamList;
  };
  HomeScreen: undefined;
  ProfileStack: undefined;
  SearchStack: undefined;
  JoinAs: undefined;
  IndividualMember: undefined;
  ContactList: undefined;
  AppEntry: undefined;
  Drawer: {
    screen: keyof DrawerStackParamList;
  };
};

const Stack = createStackNavigator<RootStackParamList>();

const RootStack = () => {
  const [isBiometricAlertModal, setIsBiometricAlertModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isBiometricAuthenticated, setIsBiometricAuthenticated] = useState(false);
  const appState = useRef(AppState.currentState);
  const dispatch = useDispatch<AppDispatch>();
  const biometricAttempted = useRef(false);
  const [redirectTo, setRedirectTo] = useState<keyof RootStackParamList | null>(null);

  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const userRole = useSelector((state: RootState) => state.auth.userRole);
  const isBiometricStatus = useSelector((state: RootState) => state.auth.isBiomatricStatus); // Fixed typo

  useEffect(() => {
    const checkInitialState = async () => {
      try {
        const onboardingComplete = await AsyncStorage.getItem('hasOnboarded');
        if (onboardingComplete === 'true') {
          dispatch(hasOnboardedState(true));
          const loggedIn = await AsyncStorage.getItem('loggedIn');
          if (loggedIn === 'true') {
            dispatch(loginState({ userRole: 'Transportation Staff' })); // Replace with actual role from login response
            if (isBiometricStatus) {
              await checkBiometricSupport();
            }
          }
        } else {
          dispatch(hasOnboardedState(false));
        }
      } catch (error) {
        dispatch(hasOnboardedState(false));
      } finally {
        setIsLoading(false);
      }
    };

    checkInitialState();
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [dispatch]);

  useEffect(() => {
    if (isLoggedIn && isBiometricSupported && !biometricAttempted.current) {
      InteractionManager.runAfterInteractions(() => {
        handleBiometricLogin();
        biometricAttempted.current = true;
      });
    }
  }, [isLoggedIn, isBiometricSupported]);

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      if (isLoggedIn && isBiometricSupported) {
        setIsBiometricAuthenticated(false);
        biometricAttempted.current = false;
        await handleBiometricLogin();
      }
    }
    appState.current = nextAppState;
  };

  const checkBiometricSupport = async () => {
    try {
      const isSupported = await Keychain.getSupportedBiometryType();
      setIsBiometricSupported(!!isSupported);
    } catch (error) {
      console.error('RootStack: Error checking biometric support:', error);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      // Assume isBiometricAvailable is a helper returning {available: boolean}
      const { available } = await simpleBiometricAuth(); // If your simpleBiometricAuth handles availability internally, else adjust
      if (!available) {
        return;
      }

      const authenticated = await simpleBiometricAuth();
      if (authenticated) {
        setIsBiometricAuthenticated(true);
        biometricAttempted.current = true;
      } else {
        setIsBiometricAlertModal(true);
      }
    } catch (error) {
      console.error('RootStack: Biometric error:', error);
      setIsBiometricAlertModal(true);
    }
  };

  if (isLoading) {
    return <LoaderComponent visible />;
  }

  const handleLogin = async (targetScreen: keyof RootStackParamList | null) => {
    setRedirectTo(targetScreen);
    await AsyncStorage.setItem('loggedIn', 'true');
    // console.log('AsyncStorage loggedIn saved');
    dispatch(loginState({ userRole: 'Transportation Staff' })); 
    if (isBiometricStatus) {
      // console.log('Root stack Biometric status:', isBiometricStatus);
      await checkBiometricSupport();
      biometricAttempted.current = false;
    }
  };


  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        animationTypeForReplace: 'push'
      }}
    >
      {isLoggedIn ? (
        <>
          {['SchoolAdministrator', 'DistrictAdministrator', 'GroupAdministrator'].includes(userRole ?? '') && (
            <Stack.Screen name="SchoolAdminDrawer" component={GroupAdminNavigation} />
          )}
          {['Teacher', 'Transportation Staff'].includes(userRole ?? '') && (
            <Stack.Screen name="UserDrawer" component={GroupUserNavigation} />
          )}
          {!['SchoolAdministrator', 'DistrictAdministrator', 'Teacher', 'Transportation Staff', 'GroupAdministrator'].includes(userRole ?? '') && (
            <Stack.Screen name="DefaultDrawer" component={DrawerNavigator} />
          )}
        </>
      ) : (
        <Stack.Screen name="Auth">
          {(props) => <AuthStackNavigation {...props} handleLogin={handleLogin} />}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
};

export default RootStack;

const styles = StyleSheet.create({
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
