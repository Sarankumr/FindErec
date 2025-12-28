import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  Linking,
  LogBox,
  Share,
} from 'react-native';
import {
  useNavigationContainerRef,
} from '@react-navigation/native';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetProvider } from './src/contexts/BottomSheetContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { Provider} from 'react-redux';
import { persistor, store } from './src/store/store';
import { EventEmitter } from 'fbemitter';
import 'react-native-gesture-handler';
import { PersistGate } from 'redux-persist/integration/react';
import './src/localization/i18n';
import { I18nextProvider } from 'react-i18next';
import i18next from 'i18next';
import { AppFooterProvider } from './src/components/app-footer/app-footer-provider';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SessionTimeoutProvider } from './src/screens/authScreen/SessionTimeoutProvider';
import { UpdateProvider } from './src/screens/force-update/force-update-provider';
import AnalyticsService from './src/firebase-analytics/analytics';
import LoaderComponent from './src/components/LoaderComponent';
import CrashlyticsService from './src/firebase-analytics/crash-analytics';
import ErrorBoundary from './src/firebase-analytics/component/error-boundary';
import { ClickOutsideProvider } from 'react-native-click-outside';
import { AppContent } from './src/navigation/app-contant';


LogBox.ignoreAllLogs();

export const deeplinkEmitter = new EventEmitter();


const App = () => {
  const navigationRef = useNavigationContainerRef();
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [ready, setReady] = useState(false);

  const handleOpenURL = useCallback(async ({ url }) => {
    if (!url?.startsWith('finderecapp://HomeScreen')) return;

    try {
      // ✅ Log to Crashlytics
      CrashlyticsService.log(`Deep link opened: ${url}`);

      const queryParams = new URLSearchParams(url.split('?')[1] || '');
      const ccod1 = decodeURIComponent(queryParams.get('ccod1') || '');
      const ccod2 = queryParams.get('ccod2') || '';
      const ccod3 = queryParams.get('ccod3') || '';

      if (ccod1 && ccod2 && ccod3) {
        await AnalyticsService.logEvent('deep_link_opened', {
          url: url,
          screen: 'HomeScreen',
          has_member_data: true,
        });

        const shareMessage = `Member Name: ${ccod1}\neREC ID: ${ccod2}\nTo find individuals listed as my emergency contacts, click on My eREC ${ccod3} or findeREC.com or call toll-free 888-514-eREC (3732)`;

        const shareResult = await Share.share({ message: shareMessage });

        if (shareResult.action === Share.sharedAction) {
          // ✅ Log to Crashlytics
          CrashlyticsService.log('Content shared via deep link');

          await AnalyticsService.logEvent('content_shared', {
            content_type: 'erec_contact',
            method: shareResult.activityType || 'unknown',
            source: 'deep_link',
          });
        } else if (shareResult.action === Share.dismissedAction) {
          await AnalyticsService.logEvent('share_dismissed', {
            content_type: 'erec_contact',
            source: 'deep_link',
          });
        }
      }
    } catch (e: any) {
      console.error('Deep link parsing error:', e);

      // ✅ Log error to Crashlytics
      CrashlyticsService.recordErrorWithDiagnostics(e, {
        action: 'deep_link_parsing',
        url: url,
        error_type: 'deep_link_error',
      });

      await AnalyticsService.logError('deep_link_error', {
        error_message: e?.message || 'Unknown error',
        url: url,
      });
    }
  }, []);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', handleOpenURL);
    Linking.getInitialURL()
      .then((url) => {
        if (url) {
          AnalyticsService.logEvent('initial_deep_link', { url });
          handleOpenURL({ url });
        }
      })
      .catch((err) => {
        console.error('Error getting initial URL:', err);

        // ✅ Log error to Crashlytics
        CrashlyticsService.recordError(err, 'Initial URL retrieval failed');
        AnalyticsService.logError('initial_url_error', {
          error_message: err?.message || 'Unknown error',
        });
      });

    return () => subscription.remove?.();
  }, [handleOpenURL]);

  useEffect(() => {
    const init = async () => {
      try {
        const savedLang = await AsyncStorage.getItem('appLanguage');
        if (savedLang) {
          await i18next.changeLanguage(savedLang);

          // ✅ Log to Crashlytics
          CrashlyticsService.setAttribute('language', savedLang);
          CrashlyticsService.log(`Language loaded: ${savedLang}`);

          await AnalyticsService.setUserProperty('language', savedLang);
          await AnalyticsService.logEvent('language_loaded', { language: savedLang, });
        }
      } catch (error: any) {
        console.error('Error loading language:', error);
        // ✅ Log error to Crashlytics
        CrashlyticsService.recordError(error, 'Language loading failed');
        await AnalyticsService.logError('language_load_error', {
          error_message: error?.message || 'Unknown error',
        });
      }
      setReady(true);
    };

    init();
  }, []);

  if (!ready) {
    return <LoaderComponent visible />;
  }

  return (
    <ClickOutsideProvider>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <I18nextProvider i18n={i18next}>
              <Suspense fallback={<LoaderComponent visible />}>
                <SafeAreaProvider>
                  <AppFooterProvider>
                    <ToastProvider>
                      <ThemeProvider>
                        <UpdateProvider>
                          <SessionTimeoutProvider>
                              <ErrorBoundary>
                                <AppContent
                                  navigationRef={navigationRef}
                                  setIsNavigationReady={setIsNavigationReady}
                                />
                              </ErrorBoundary>
                          </SessionTimeoutProvider>
                        </UpdateProvider>
                      </ThemeProvider>
                    </ToastProvider>
                  </AppFooterProvider>
                </SafeAreaProvider>
              </Suspense>
            </I18nextProvider>
          </GestureHandlerRootView>
        </PersistGate>
      </Provider>
    </ClickOutsideProvider>
  );
};

export default App;
