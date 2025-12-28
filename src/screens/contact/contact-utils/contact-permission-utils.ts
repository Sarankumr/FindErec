import { Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

/**
 * Utility functions for handling contact permissions in React Native
 */
export const contactPermissionUtils = {
  /**
   * Requests contact permission for Android or iOS
   * @returns {Promise<boolean>} - True if permission granted, false otherwise
   */
  requestContactPermission: async (): Promise<boolean> => {
    try {
      const permission = Platform.OS === 'android' ? PERMISSIONS.ANDROID.READ_CONTACTS : PERMISSIONS.IOS.CONTACTS;
      const result = await request(permission);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  },

  /**
   * Checks if contact permission is granted
   * @returns {Promise<boolean>} - True if permission granted, false otherwise
   */
  checkContactPermission: async (): Promise<boolean> => {
    try {
      const permission = Platform.OS === 'android' ? PERMISSIONS.ANDROID.READ_CONTACTS : PERMISSIONS.IOS.CONTACTS;
      const result = await check(permission);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('Permission check error:', error);
      return false;
    }
  },
};

export default contactPermissionUtils;