import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  EventType,
  AndroidCategory,
  AndroidImportance,
  AndroidStyle,
  AndroidVisibility,
  AndroidBadgeIconType,
} from '@notifee/react-native';
import { colors } from '../themes/theme';

interface NotificationProps {
  userName: string;
  erecId: string;
  qrImageUrl: string;
  lockScreenQrCode: boolean;
}

const notificationId = 'erec-persistent';
export const NOTIFICATION_SHOWN_KEY = 'erecNotificationShown';
let lastNotificationData: NotificationProps | null = null;

async function verifyChannelSettings() {
  try {
    const existingChannel = await notifee.getChannel('erec-lockscreen');

    if (
      existingChannel &&
      (existingChannel.importance !== AndroidImportance.HIGH ||
        existingChannel.visibility !== AndroidVisibility.PUBLIC ||
        existingChannel.sound !== undefined)
    ) {
      await notifee.deleteChannel('erec-lockscreen');
    }

    await notifee.createChannel({
      id: 'erec-lockscreen',
      name: 'eREC Persistent',
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      badge: false,
      lights: false,
      vibration: false,
      sound: undefined,
      soundURI: undefined,
    });
  } catch (error) {
    console.error('Error verifying channel settings:', error);
    throw error;
  }
}

export async function showTestNotification({
  qrImageUrl,
  userName,
  erecId,
  lockScreenQrCode,
}: NotificationProps) {
  //  console.log('Received notif console.log { userName, erecId, qrImageUrl }', { userName, erecId, qrImageUrl });
  try {
    if (!userName || !erecId || !qrImageUrl) {
      throw new Error(`Invalid notification data: userName=${userName}, erecId=${erecId}, qrImageUrl=${qrImageUrl}`);
    }

    if (!qrImageUrl.match(/^[A-Za-z0-9+/=]+$/)) {
      throw new Error('Invalid QR code base64 string');
    }

    await notifee.requestPermission();
    await verifyChannelSettings();

    await notifee.displayNotification({
      id: notificationId,
      title: userName,
      body: `eREC ID: ${erecId}`,
      android: {
        channelId: 'erec-lockscreen',
        smallIcon: 'ic_notification',
        largeIcon: `data:image/png;base64,${qrImageUrl}`,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        category: AndroidCategory.SERVICE,
        autoCancel: false,
        ongoing: true,
        badgeIconType: AndroidBadgeIconType.NONE,
        number: 0,
        sound: undefined,
        style: {
          type: AndroidStyle.BIGTEXT,
          text: `eREC ID: ${erecId}\n\n`,
        },
        color: colors.primary,
        badgeCount: 0,
        pressAction: {
          id: 'default', // Required
          launchActivity: 'default', // Ensures app opens on tap
        },
      },
      ios: {
        badgeCount: 0,
        attachments: [
          {
            id: 'qr-attachment',
            url: `data:image/png;base64,${qrImageUrl}`,
            type: 'image/png',
            filename: 'qr.png',
          },
        ],
        body: `eREC ID: ${erecId}`,
      },
      data: {
        deeplink: 'finderecapp://Home',
      },
    });
  } catch (error) {
    console.error('Error displaying notification:', error);
    throw error;
  }
}

export async function triggerPersistentNotification(data: NotificationProps) {
  try {
    const alreadyShown = await AsyncStorage.getItem(NOTIFICATION_SHOWN_KEY);
    if (alreadyShown === 'true') return;

    lastNotificationData = data;
    await AsyncStorage.setItem('lastNotificationData', JSON.stringify(data));
    await AsyncStorage.setItem(NOTIFICATION_SHOWN_KEY, 'true');
    await showTestNotification(data);
  } catch (error) {
    console.error('Error triggering persistent notification:', error);
    throw error;
  }
}

export async function cancelAllNotifications() {
  try {
    await notifee.cancelAllNotifications();
    lastNotificationData = null;
    await AsyncStorage.removeItem('lastNotificationData');
    await AsyncStorage.removeItem(NOTIFICATION_SHOWN_KEY);
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
    throw error;
  }
}

export async function requestUserPermission() {
  try {
    const authStatus = await notifee.requestPermission();
    return authStatus;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return false;
  }
}

export async function onMessageListener() {
  try {
    await notifee.onForegroundEvent(async ({ type, detail }) => {
      if (type === EventType.DISMISSED && detail.notification?.id === notificationId) {
        // console.log('Notification dismissed by user');
        await AsyncStorage.removeItem(NOTIFICATION_SHOWN_KEY); // ✅ Allow re-show if needed
      }
    });
  } catch (error) {
    console.error('Error setting up foreground event listener:', error);
  }
}

export async function restorePersistentNotificationIfNeeded() {
  try {
    const storedData = await AsyncStorage.getItem('lastNotificationData');
    const shownFlag = await AsyncStorage.getItem(NOTIFICATION_SHOWN_KEY);

    if (storedData && shownFlag === 'true') {
      const parsed = JSON.parse(storedData);
      await showTestNotification(parsed);
    }
  } catch (error) {
    console.error('Error restoring persistent notification:', error);
  }
}


export async function setupNotificationListeners() {
  notifee.onForegroundEvent(async ({ type, detail }) => {
    console.log('[Notifee] Foreground event:', EventType[type], detail);
  });

  notifee.onBackgroundEvent(async ({ type, detail }) => {
    console.log('[Notifee] Background event:', EventType[type], detail);
  });
}
