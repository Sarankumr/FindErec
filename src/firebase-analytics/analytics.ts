import analytics from '@react-native-firebase/analytics';
import { firebase } from '@react-native-firebase/analytics';




class AnalyticsService {
    /**
     * Initialize Analytics
     * Disable in test environments
     */

    static async init() {
        try {
            if (!firebase.apps.length) {
                const firebaseConfig = {
                    apiKey: "AIzaSyANp-TalrVruW4iSTJNUamYkOGzgDa4wXk",
                    authDomain: "finderec-reporting.firebaseapp.com",
                    projectId: "finderec-reporting",
                    storageBucket: "finderec-reporting.firebasestorage.app",
                    messagingSenderId: "502763648729",
                    appId: "1:502763648729:web:81363e432349c0397770c8",
                    measurementId: "G-MGHH779H7E"
                };
                await firebase.initializeApp(firebaseConfig);
                if (__DEV__) console.log('[Firebase] Default app initialized manually');
            }

            const utils = firebase.app().utils?.();
            const isTestLab = utils?.isRunningInTestLab ?? false;

            // Disable analytics in development or test environments
            const enableAnalytics = !__DEV__ && !isTestLab;

            await analytics().setAnalyticsCollectionEnabled(enableAnalytics);

            if (__DEV__) console.log('[Analytics] Initialized (TestLab:', isTestLab, ')');
        } catch (error) {
            console.error('Analytics initialization error:', error);
        }
    }

    /** Helper to skip analytics in debug mode */
    static isDisabled() {
        return __DEV__;
    }

    /**
     * Log custom event
     * @param {string} eventName - Name of the event
     * @param {object} params - Event parameters
     */
    static async logEvent(eventName: string, params = {}) {
        if (this.isDisabled()) return;
        try {
            if (__DEV__) console.log(`[Analytics] logEvent: ${eventName}`, params);
            await analytics().logEvent(eventName, params);
        } catch (error) {
            console.error('Error logging event:', error);
        }
    }

    /**
     * Log screen view
     * @param {string} screenName - Name of the screen
     * @param {string} screenClass - Class of the screen
     */
    static async logScreenView(screenName: any, screenClass: any) {
        if (this.isDisabled()) return;
        try {
            if (__DEV__) console.log(`[Analytics] logScreenView: ${screenName}`);

            await analytics().logScreenView({
                screen_name: screenName,
                screen_class: screenClass || screenName,
            });
        } catch (error) {
            console.error('Error logging screen view:', error);
        }
    }

    /**
     * Add navigation breadcrumb
     * Tracks navigation flow for crash context
     * @param {string} previousRouteName - Previous screen name
     * @param {string} currentRouteName - Current screen name
     */
    static async addNavigationBreadcrumb(
        previousRouteName: string | undefined,
        currentRouteName: string
    ) {
        if (this.isDisabled()) return;
        try {
            if (__DEV__) console.log(`[Analytics] Navigation: ${previousRouteName} -> ${currentRouteName}`);
            await analytics().logEvent('navigation_breadcrumb', {
                category: 'navigation',
                from_screen: previousRouteName || 'app_start',
                to_screen: currentRouteName,
                timestamp: new Date().toISOString(),
                navigation_flow: `${previousRouteName || 'start'} -> ${currentRouteName}`,
            });
        } catch (error) {
            console.error('Error adding navigation breadcrumb:', error);
        }
    }

    /**
     * Set current screen context
     * Useful for crash reporting context
     * @param {string} screenName - Current screen name
     */
    static async setCurrentScreen(screenName: string) {
        if (this.isDisabled()) return;
        try {
            if (__DEV__) console.log(`[Analytics] setCurrentScreen: ${screenName}`);

            await analytics().setUserProperty('current_screen', screenName);
            await analytics().setUserProperty(
                'last_screen_timestamp',
                new Date().toISOString()
            );
        } catch (error) {
            console.error('Error setting current screen:', error);
        }
    }

    /**
     * Track navigation pattern
     * Logs complete navigation sequence
     * @param {string[]} navigationHistory - Array of screen names
     */
    static async logNavigationPattern(navigationHistory: string[]) {
        if (this.isDisabled()) return;
        try {
            if (__DEV__) console.log('[Analytics] logNavigationPattern', navigationHistory);
            await analytics().logEvent('navigation_pattern', {
                pattern: navigationHistory.join(' -> '),
                screen_count: navigationHistory.length,
                final_screen: navigationHistory[navigationHistory.length - 1],
            });
        } catch (error) {
            console.error('Error logging navigation pattern:', error);
        }
    }

    /**
     * Set user ID
     * @param {string} userId - Unique user identifier
     */
    static async setUserId(userId: string | null) {
        if (this.isDisabled()) return;
        try {
            await analytics().setUserId(String(userId));
        } catch (error) {
            console.error('Error setting user ID:', error);
        }
    }

    /**
     * Set user property
     * @param {string} name - Property name
     * @param {string} value - Property value
     */
    static async setUserProperty(name: string, value: string | null) {
        if (this.isDisabled()) return;
        try {
            await analytics().setUserProperty(name, value);
        } catch (error) {
            console.error('Error setting user property:', error);
        }
    }

    /**
     * Set multiple user properties
     * @param {object} properties - Object with property key-value pairs
     */
    static async setUserProperties(properties: { [s: string]: unknown } | ArrayLike<unknown>) {
        if (this.isDisabled()) return;
        try {
            await Promise.all(
                Object.entries(properties).map(([key, value]) =>
                    analytics().setUserProperty(key, String(value))
                )
            );
        } catch (error) {
            console.error('Error setting user properties:', error);
        }
    }

    /**
     * Track sign in
     * @param {object} userObject - User data
     */
    static async onSignIn(userObject: { id: any; method?: 'email' | undefined }) {
        if (this.isDisabled()) return;
        try {
            const { id, method = 'email' } = userObject;
            await Promise.all([
                analytics().setUserId(id),
                analytics().logLogin({ method }),
                analytics().setUserProperty('last_login', new Date().toISOString()),
            ]);
        } catch (error) {
            console.error('Error tracking sign in:', error);
        }
    }

    /**
     * Track sign up
     * @param {object} userObject - User data
     */
    static async onSignUp(userObject: { id: any; method?: 'email' | undefined }) {
        if (this.isDisabled()) return;
        try {
            const { id, method = 'email' } = userObject;
            if (__DEV__) console.log(`[Analytics] onSignIn: ${id}`);
            await Promise.all([
                analytics().setUserId(id),
                analytics().logSignUp({ method }),
                analytics().setUserProperty('created_at', new Date().toISOString()),
                analytics().setUserProperty('signup_method', method),
            ]);
        } catch (error) {
            console.error('Error tracking sign up:', error);
        }
    }

    /**
     * Track sign out and reset analytics data
     */
    static async onSignOut() {
        if (this.isDisabled()) return;
        try {
            await analytics().logEvent('sign_out', { timestamp: new Date().toISOString() });
            await analytics().resetAnalyticsData();
        } catch (error) {
            console.error('Error resetting analytics:', error);
        }
    }

    /**
     * Track purchase
     * @param {object} purchaseData - Purchase details
     */
    static async logPurchase(purchaseData: {
        value: any;
        currency?: 'USD' | undefined;
        items?: never[] | undefined;
    }) {
        if (this.isDisabled()) return;
        try {
            const { value, currency = 'USD', items = [] } = purchaseData;
            await analytics().logPurchase({
                value,
                currency,
                items,
            });
        } catch (error) {
            console.error('Error logging purchase:', error);
        }
    }

    /**
     * Track app state changes
     * @param {string} state - App state (active, background, inactive)
     */
    static async logAppStateChange(state: string) {
        if (this.isDisabled()) return;
        try {
            await analytics().logEvent('app_state_change', {
                state,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            console.error('Error logging app state change:', error);
        }
    }

    /**
     * Track errors with context
     * @param {string} errorMessage - Error message
     * @param {object} errorContext - Additional error context
     */
    static async logError(errorMessage: string, errorContext: object = {}) {
        if (this.isDisabled()) return;
        try {
            await analytics().logEvent('app_error', {
                error_message: errorMessage,
                ...errorContext,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            console.error('Error logging error:', error);
        }
    }

    /**
   * Track API performance metrics
   */
    static async logApiPerformance(metrics: {
        endpoint: string;
        method: string;
        duration_ms: number;
        status_code: number;
        result: any;
    }) {
        if (this.isDisabled()) return;
        try {
            const performanceType = metrics.duration_ms > 3000 ? 'slow' : 'normal';

            if (__DEV__) console.log('[Analytics] API Performance:', metrics);

            await analytics().logEvent('api_performance', {
                ...metrics,
                performance_category: performanceType,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            console.error('Error logging API performance:', error);
        }
    }
}

export default AnalyticsService;
