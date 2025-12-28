import App from './App';
import { name as appName } from './app.json';
import { AppRegistry, LogBox, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { EventType } from '@notifee/react-native';
import { showTestNotification, notificationId } from './src/widget/notifyee-widget-utils';
import MMKVStorage from 'react-native-mmkv-storage';


LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  'This method is deprecated as well as all React Native Firebase namespaced API',
  'This method is deprecated (as well as all React Native Firebase namespaced API)',
]);

// Initialize MMKV storage
export const MMkvstorage = new MMKVStorage.Loader().initialize();


const getStoredNotificationData = async () => {
  try {
    const storedData = await AsyncStorage.getItem('lastNotificationData');
    if (!storedData) return null;
    return JSON.parse(storedData);
  } catch (error) {
    console.error('Failed to parse stored notification data:', error);
    return null;
  }
};

notifee.onForegroundEvent(async ({ type, detail }) => {
  console.log('Foreground Event:', EventType[type], detail);

  if (type === EventType.PRESS) {
    console.log('Notification pressed (foreground)');
    if (detail.notification?.data?.deeplink) {
      const url = detail.notification.data.deeplink;
      Linking.openURL(url).catch(err => {
        console.error('Error opening deeplink:', err);
      });
    }
  } else if (type === EventType.DISMISSED && detail.notification?.id === notificationId) {
    const data = await getStoredNotificationData();
    if (data) {
      await showTestNotification(data);
    } else {
      console.warn('No stored notification data to re-push (foreground)');
    }
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('Background Event:', EventType[type], detail);

  if (type === EventType.PRESS) {
    console.log('Notification pressed (background)');

    if (detail.notification?.data?.deeplink) {
      await AsyncStorage.setItem('pendingNavigation', detail.notification.data.deeplink);
    }

    return Promise.resolve();
  } else if (type === EventType.DISMISSED && detail.notification?.id === notificationId) {
    const data = await getStoredNotificationData();
    if (data) {
      await showTestNotification(data);
    } else {
      console.warn('No stored notification data to re-push (background)');
    }
  }
});

// Register the app
AppRegistry.registerComponent(appName, () => App);
