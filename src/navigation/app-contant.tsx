import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import { useTheme } from "../contexts/ThemeContext";
import { useFooterContext } from "../components/app-footer/app-footer-provider";
import { useToast } from "../contexts/ToastContext";
import { useCallback, useEffect, useRef, useState } from "react";
import { requestContactsPermission } from "../screens/contact/contact-utils/contact-utils";
import { AppState, Linking, PermissionsAndroid, Platform, StatusBar, View } from "react-native";
import AnalyticsService from "../firebase-analytics/analytics";
import CrashlyticsService from "../firebase-analytics/crash-analytics";
import { onMessageListener, requestUserPermission, setupNotificationListeners } from "../widget/notifyee-widget-utils";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginState } from "../store/authSlice";
import { NavigationContainer } from "@react-navigation/native";
import RootStack from "./RootStack";
import { Modal } from "../screens/homeScreens/component/CustomAlert";



// ✅ Setup global error handlers
const setupGlobalErrorHandlers = () => {

    const defaultErrorHandler = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
        // Log to Crashlytics
        try {
            CrashlyticsService.log(`Global Error - Fatal: ${isFatal ? 'YES' : 'NO'}`);
            CrashlyticsService.recordErrorWithSeverity(error, isFatal ? 'critical' : 'high', {
                error_type: 'global_error',
                is_fatal: String(isFatal || false),
                timestamp: new Date().toISOString(),
            }
            );
        } catch (crashError) {
            console.error('Failed to log to Crashlytics:', crashError);
        }

        // Log to Analytics
        try {
            AnalyticsService.logError('global_error', {
                error_message: error.message,
                is_fatal: isFatal || false,
                error_stack: error.stack || 'No stack',
            });
        } catch (analyticsError) {
            console.error('Failed to log to Analytics:', analyticsError);
        }
        defaultErrorHandler(error, isFatal);
    });

    console.log('✅ Global error handlers configured');
};




export const AppContent = ({ navigationRef, setIsNavigationReady }) => {

    const dispatch = useDispatch<AppDispatch>();
    const { theme } = useTheme();
    const { setIsComponentHidden } = useFooterContext();

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [alertModalDetails, setAlertModalDetails] = useState<any>();
    const { isLoggedIn, showWelcomeOnce, user } = useSelector((state: RootState) => state.auth);

    const routeNameRef = useRef(null);
    const navigationHistoryRef = useRef<string[]>([]);

    const handleContactsPermission = async () => {
        try {
            const permissionGranted = await requestContactsPermission();
            if (!permissionGranted) {
                setAlertModalDetails({
                    type: 'contacts',
                    title: 'Contacts Permission Required',
                    body: 'Please enable contacts access in settings to sync your contacts.',
                    actions: [
                        { label: 'Cancel', onPress: () => setIsModalVisible(false) },
                        {
                            label: 'Open Settings',
                            onPress: () => {
                                Linking.openSettings();
                                setIsModalVisible(false);
                            },
                        },
                    ],
                });
                setIsModalVisible(true);
                await AnalyticsService.logEvent('permission_denied', {
                    permission_type: 'contacts',
                    screen: routeNameRef.current || 'unknown',
                });

                return false;
            }
            await AnalyticsService.logEvent('permission_granted', {
                permission_type: 'contacts',
            });

            return true;
        } catch (error: any) {
            console.error('Error checking contacts permission:', error);
            await AnalyticsService.logError('contacts_permission_error', {
                error_message: error?.message || 'Unknown error',
            });

            return false;
        }
    };


    useEffect(() => {
        const initialize = async () => {
            try {
                CrashlyticsService.init();
                CrashlyticsService.log('App initialization started');
                setupGlobalErrorHandlers();
                await AnalyticsService.init();
                if (user?.id) {
                    CrashlyticsService.setUserId(user.id);
                    CrashlyticsService.setAttributes({
                        user_email: user.email || 'unknown',
                        user_name: user.name || 'unknown',
                        platform: Platform.OS,
                        app_version: '1.0.0',
                    });
                    CrashlyticsService.log(`User logged in: ${user.id}`);
                }
                await requestUserPermission();
                onMessageListener();
                await handleContactsPermission();
                setupNotificationListeners();
                if (Platform.OS === 'android' && Platform.Version >= 33) {
                    try {
                        const granted = await PermissionsAndroid.request(
                            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                        );

                        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                            setAlertModalDetails({
                                type: 'notification',
                                title: 'Notification Permission Required',
                                body: 'Please enable notifications in settings to receive updates.',
                                actions: [
                                    { label: 'Cancel', onPress: () => setIsModalVisible(false) },
                                    {
                                        label: 'Open Settings',
                                        onPress: async () => {
                                            Linking.openSettings();
                                            setIsModalVisible(false);
                                        },
                                    },
                                ],
                            });
                            setIsModalVisible(true);
                            await AnalyticsService.logEvent('permission_denied', {
                                permission_type: 'notifications',
                                platform: 'android',
                            });
                        } else {
                            await AnalyticsService.logEvent('permission_granted', {
                                permission_type: 'notifications',
                                platform: 'android',
                            });
                        }
                    } catch (error: any) {
                        console.error('Error requesting POST_NOTIFICATIONS permission:', error);
                        await AnalyticsService.logError('notification_permission_error', {
                            error_message: error?.message || 'Unknown error',
                            platform: 'android',
                        });
                    }
                }

                // ✅ Step 9: App initialized
                await AnalyticsService.logEvent('app_initialized', {
                    platform: Platform.OS,
                    version: Platform.Version,
                });
            } catch (error: any) {
                console.error('Initialization error:', error);
                await AnalyticsService.logError('app_initialization_error', {
                    error_message: error?.message || 'Unknown error',
                });
            }
        };

        initialize();
    }, []);


    useEffect(() => {
        if (showWelcomeOnce && !isLoggedIn) {
            onHandleLoginNavigation();
        }
    }, [showWelcomeOnce]);

    const onHandleLoginNavigation = async () => {
        try {
            await AsyncStorage.setItem('loggedIn', 'true');
            dispatch(loginState());
            await AnalyticsService.logEvent('login_state_changed', { is_logged_in: true });
        } catch (error: any) {
            console.error('Login navigation error:', error);
        }
    };

    useEffect(() => {
        const unsubscribe = navigationRef.current?.addListener('state', () => {
            setIsComponentHidden(true);
        });
        return () => unsubscribe?.();
    }, [navigationRef, setIsComponentHidden]);

    // ✅ Track app state changes (background/foreground)
    useEffect(() => {
        const subscription = AppState.addEventListener('change', async (nextAppState) => {
            await AnalyticsService.logAppStateChange(nextAppState);
            if (routeNameRef.current) {
                await AnalyticsService.logEvent('app_state_with_screen', {
                    state: nextAppState,
                    screen: routeNameRef.current,
                });
            }
        });

        return () => subscription.remove();
    }, []);

    const linking = {
        prefixes: ['finderecapp://'],
        config: { screens: { Main: 'Home', AddNewCustomList: 'AddNewCustomList' } },
    };

    // ✅ Enhanced navigation tracking
    const onStateChange = useCallback(async () => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.current?.getCurrentRoute()?.name;

        if (previousRouteName !== currentRouteName && currentRouteName) {
            try {
                await AnalyticsService.addNavigationBreadcrumb(previousRouteName, currentRouteName);
                await AnalyticsService.setCurrentScreen(currentRouteName);
                await AnalyticsService.logScreenView(currentRouteName, currentRouteName);
                navigationHistoryRef.current.push(currentRouteName);
                if (navigationHistoryRef.current.length > 10) {
                    navigationHistoryRef.current.shift();
                }

                if (navigationHistoryRef.current.length % 5 === 0) {
                    await AnalyticsService.logNavigationPattern(navigationHistoryRef.current);
                }
            } catch (error: any) {
                console.error('Navigation tracking error:', error);
            }
        }

        routeNameRef.current = currentRouteName;
    }, []);

    return (
        <View style={{ flex: 1 }}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
            <NavigationContainer
                theme={theme}
                ref={navigationRef}
                onStateChange={onStateChange}
                onReady={async () => {
                    setIsNavigationReady(true);
                    const initialRoute = navigationRef?.current?.getCurrentRoute()?.name;
                    routeNameRef.current = initialRoute;

                    if (initialRoute) {
                        navigationHistoryRef.current.push(initialRoute);
                        await AnalyticsService.logScreenView(initialRoute, initialRoute);
                        await AnalyticsService.setCurrentScreen(initialRoute);
                        await AnalyticsService.logEvent('app_launched', {
                            initial_screen: initialRoute,
                            timestamp: new Date().toISOString(),
                        });
                    }
                }}
                linking={linking}
            >
                <RootStack />
                <Modal
                    visible={isModalVisible}
                    onClose={async () => {
                        setIsModalVisible(false);
                        await AnalyticsService.logEvent('permission_modal_closed', {
                            modal_type: alertModalDetails?.type || 'unknown',
                            action: 'dismiss',
                        });
                    }}
                    title={alertModalDetails?.title}
                    body={alertModalDetails?.body}
                    actions={alertModalDetails?.actions}
                    modalType="info"
                    icone={{
                        size: 40,
                        name:
                            alertModalDetails?.type === 'notification'
                                ? 'bell-ring-outline'
                                : alertModalDetails?.type === 'contacts'
                                    ? 'contacts'
                                    : 'app-settings-alt',
                        type:
                            alertModalDetails?.type === 'notification'
                                ? 'material-community'
                                : 'material',
                    }}
                />
            </NavigationContainer>
        </View>
    );
};