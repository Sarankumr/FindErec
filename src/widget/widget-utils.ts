import { NativeModules, Platform } from 'react-native';
import { MembershipResponse } from '../store/data-type';
import { showTestNotification } from './notifyee-widget-utils';


// native code ---
const { UserDefaultsManager } = NativeModules;

export const updateWidgetInfo = (userDetails: MembershipResponse,  userRole: string) => {
    // const userName = `${userDetails?.memberInfo?.first_name + ' ' + userDetails?.memberInfo?.last_name}`;
     const userName = userRole === 'CoMember'
    ? `${userDetails?.coMemberData?.first_name ?? ''} ${userDetails?.coMemberData?.last_name ?? ''}`
    : `${userDetails?.memberInfo?.first_name ?? ''} ${userDetails?.memberInfo?.last_name ?? ''}`;

    const memberId = userDetails?.memberInfo?.member_id ?? '';
    const qr_code = userDetails?.memberInfo?.qr_code ?? '';
    const websitLink = userDetails?.memberInfo?.profile_link ?? 'https://finderec.com';
    // console.log('updateWidgetInfo:', { userName, memberId, qr_code, websitLink });
  if (Platform.OS === 'android' && UserDefaultsManager.saveUserInfo) {
    UserDefaultsManager.saveUserInfo(userName, memberId , qr_code, websitLink);
    NativeModules.IntentLauncher?.sendBroadcast({
      action: 'com.finderec.UPDATE_WIDGET_TEXT',
    });
  }
};


export const clearWidgetInfo = () => {
  if (Platform.OS === 'android' && UserDefaultsManager?.clearUserInfo) {
    UserDefaultsManager.clearUserInfo(); // this triggers CLEAR_WIDGET_DATA broadcast
  }
};