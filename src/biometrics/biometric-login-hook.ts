import { useState } from 'react';
import { Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import { useLoginUsersMutation } from '../api/endpoints/login';
import { isBiometricAvailable, simpleBiometricAuth } from './biometrics-utils';
import StorageService from '../utils/storageService';
import { loginState, setAppUserCredentials } from '../store/authSlice';




export const useBiometricLogin = (
  onloadingStatus: (status: boolean) => void,
  onHandleShowToast: (message: string, color: string) => void
) => {
  const dispatch = useDispatch();
  const [loginUsers] = useLoginUsersMutation();

  const biometricLogin = async (email: string, authPassword: string) => {
    onloadingStatus(true);
    try {
      const { available } = await isBiometricAvailable();
      //  console.log('Biometric available:', onloadingStatus);
      if (!available) {
        Alert.alert('Biometric Not Available', 'Your device does not support biometric authentication.');
        return null;
      }

      const success = await simpleBiometricAuth();

      if (!success) {
        Alert.alert('Authentication Failed', 'Biometric authentication was not successful.');
        return null;
      }


      if (!authPassword || !email) {
        onHandleShowToast('Please enter your email and password', 'red');
        onloadingStatus(false);
        return;
      }

      const apiParamsBody = { email, password: authPassword };
      // console.log('Biometric login initiated with params:', apiParamsBody);
      const response = await loginUsers(apiParamsBody).unwrap();
      // console.log('Biometric login response:', response);
      await StorageService.saveUserId(response?.userId);
      dispatch(loginState());
      dispatch(setAppUserCredentials(apiParamsBody));
      onHandleShowToast('Logged in Successfully', '#14AE5C');
    } catch (err) {
      console.error('Biometric login failed:', err);
      onHandleShowToast('Login failed. Please try again.', 'red');
    } finally {
      onloadingStatus(false);
    }
  };

  return {
    biometricLogin,
    onloadingStatus,
    onHandleShowToast,
  };
};
