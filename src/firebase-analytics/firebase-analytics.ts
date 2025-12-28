// src/utils/FirebaseAnalytics.ts
import analytics from '@react-native-firebase/analytics';

export const logScreenView = async (screenName: string) => {
  try {
    await analytics().logScreenView({
      screen_name: screenName,
      screen_class: screenName,
    });
    console.log('🔹 Firebase Analytics: Screen ->', screenName);
  } catch (error) {
    console.warn('Analytics ScreenView Error:', error);
  }
};

export const logEvent = async (eventName: string, params?: Record<string, any>) => {
  try {
    await analytics().logEvent(eventName, params);
    console.log('🔹 Firebase Analytics: Event ->', eventName, params);
  } catch (error) {
    console.warn('Analytics Event Error:', error);
  }
};

export const logApiCall = async (endpoint: string, status: 'success' | 'error') => {
  try {
    await analytics().logEvent('api_call', {
      endpoint,
      status,
    });
    console.log(`📡 API ${status}:`, endpoint);
  } catch (error) {
    console.error('Error logging API call:', error);
  }
};