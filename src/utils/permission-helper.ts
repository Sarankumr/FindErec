import { Platform } from 'react-native';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';

export const checkContactsPermission = async () => {
  const permission = Platform.select({
    android: PERMISSIONS.ANDROID.READ_CONTACTS,
    ios: PERMISSIONS.IOS.CONTACTS,
  });

  const result = await check(permission!);
  return result;
};

export const checkNotificationPermission = async () => {
  const permission = Platform.select({
    android: PERMISSIONS.ANDROID.POST_NOTIFICATIONS,
    ios: PERMISSIONS.IOS.NOTIFICATIONS,
  });

  const result = await check(permission!);
  return result;
};
