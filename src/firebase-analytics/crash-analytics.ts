import crashlytics from '@react-native-firebase/crashlytics';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AnalyticsService from '../firebase-analytics/analytics';

interface CrashContext {
  screen?: string;
  action?: string;
  userId?: string;
  timestamp?: string;
  [key: string]: any;
}

interface DiagnosticInfo {
  device_brand: string;
  device_model: string;
  device_id: string;
  system_version: string;
  app_version: string;
  build_number: string;
  bundle_id: string;
  is_emulator: boolean;
  is_tablet: boolean;
  total_memory: number;
  free_disk_storage: number;
  carrier: string | null;
  ip_address: string;
  platform: string;
}

class CrashlyticsService {
  private static isInitialized = false;
  private static diagnosticInfo: DiagnosticInfo | null = null;

  /**
   * Initialize Crashlytics with enhanced diagnostics
   * Call this once in App.tsx on app startup
   */
  static async init() {
    try {
      if (this.isInitialized) {
        console.log('Crashlytics: Already initialized');
        return;
      }

      // Disable in development (optional - helps reduce noise)
      if (__DEV__) {
        await crashlytics().setCrashlyticsCollectionEnabled(false);
      } else {
        // Enable crashlytics collection
        await crashlytics().setCrashlyticsCollectionEnabled(true);
      }

      // Set device diagnostics
      await this.setDeviceDiagnostics();

      // Check if app crashed previously
      const didCrash = await crashlytics().didCrashOnPreviousExecution();
      if (didCrash) {
        // Log to analytics
        await AnalyticsService.logEvent('app_recovered_from_crash', {
          timestamp: new Date().toISOString(),
          platform: Platform.OS,
        });
        // Store crash recovery flag
        await AsyncStorage.setItem('last_crash_time', new Date().toISOString());
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Crashlytics initialization error:', error);
    }
  }

  /**
   * Set comprehensive device diagnostics
   * This info appears in crash reports
   */
  static async setDeviceDiagnostics() {
    try {
      this.diagnosticInfo = {
        device_brand: await DeviceInfo.getBrand(),
        device_model: await DeviceInfo.getModel(),
        device_id: await DeviceInfo.getUniqueId(),
        system_version: await DeviceInfo.getSystemVersion(),
        app_version: await DeviceInfo.getVersion(),
        build_number: await DeviceInfo.getBuildNumber(),
        bundle_id: await DeviceInfo.getBundleId(),
        is_emulator: await DeviceInfo.isEmulator(),
        is_tablet: await DeviceInfo.isTablet(),
        total_memory: await DeviceInfo.getTotalMemory(),
        free_disk_storage: await DeviceInfo.getFreeDiskStorage(),
        carrier: await DeviceInfo.getCarrier(),
        ip_address: await DeviceInfo.getIpAddress(),
        platform: Platform.OS,
      };

      // Set all diagnostics as attributes
      crashlytics().setAttributes({
        device_brand: this.diagnosticInfo.device_brand,
        device_model: this.diagnosticInfo.device_model,
        system_version: this.diagnosticInfo.system_version,
        app_version: this.diagnosticInfo.app_version,
        build_number: this.diagnosticInfo.build_number,
        platform: this.diagnosticInfo.platform,
        is_emulator: this.diagnosticInfo.is_emulator.toString(),
        is_tablet: this.diagnosticInfo.is_tablet.toString(),
        carrier: this.diagnosticInfo.carrier || 'unknown',
      });
    } catch (error) {
      console.error('Failed to set device diagnostics:', error);
    }
  }

  /**
   * Log non-fatal error
   * Use this for caught exceptions you want to track
   * 
   * @param error - Error object
   * @param context - Additional context string
   */
  static recordError(error: Error, context?: string) {
    try {
      if (context) {
        crashlytics().log(`Context: ${context}`);
      };
      crashlytics().log(`Error: ${error.message}`);
      crashlytics().log(`Stack: ${error.stack || 'No stack trace'}`);
      crashlytics().recordError(error);
    } catch (e) {
      console.error('Failed to record error:', e);
    }
  }

  /**
   * Record error with full diagnostic context
   * Includes all custom data you want to attach
   * 
   * @param error - Error object
   * @param context - Additional context object
   */
  static recordErrorWithDiagnostics(
    error: Error,
    context?: CrashContext
  ) {
    try {
      // Log timestamp
      const timestamp = new Date().toISOString();
      crashlytics().log(`Error occurred at: ${timestamp}`);

      // Set timestamp attribute
      crashlytics().setAttribute('error_timestamp', timestamp);

      // Log additional context
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            crashlytics().setAttribute(key, String(value));
            crashlytics().log(`${key}: ${value}`);
          }
        });
      }

      // Add memory info at time of crash
      if (this.diagnosticInfo) {
        crashlytics().setAttribute('memory_available',
          this.diagnosticInfo.free_disk_storage.toString()
        );
      }

      // Record the error
      crashlytics().recordError(error);
    } catch (e) {
      console.error('Failed to record error with diagnostics:', e);
    }
  }

  /**
   * Log error with severity level
   * Use this to prioritize crashes
   * 
   * @param error - Error object
   * @param severity - Severity level
   * @param context - Additional context
   */
  static async recordErrorWithSeverity(
    error: Error,
    severity: 'low' | 'medium' | 'high' | 'critical',
    context?: CrashContext
  ) {
    try {
      // Set severity as custom key
      crashlytics().setAttribute('severity', severity);
      crashlytics().setAttribute('severity_level', this.getSeverityLevel(severity).toString());

      // Log severity
      crashlytics().log(`🚨 Severity: ${severity.toUpperCase()}`);

      // Record with diagnostics
      this.recordErrorWithDiagnostics(error, context);

      // Log to analytics
      await AnalyticsService.logError(`crash_${severity}`, {
        error_message: error.message,
        severity,
        screen: context?.screen || 'unknown',
        action: context?.action || 'unknown',
      });
    } catch (e) {
      console.error('Failed to record error with severity:', e);
    }
  }

  /**
   * Get numeric severity level for filtering
   */
  private static getSeverityLevel(severity: string): number {
    const levels = { low: 1, medium: 2, high: 3, critical: 4 };
    return levels[severity as keyof typeof levels] || 0;
  }

  /**
   * Log error with automatic screenshot capture
   * Note: Requires react-native-view-shot
   * 
   * @param error - Error object
   * @param screenRef - Reference to the view to capture
   * @param context - Additional context
   */
  static async recordErrorWithScreenshot(
    error: Error,
    screenRef?: any,
    context?: CrashContext
  ) {
    try {
      let screenshotUri: string | null = null;

      // Capture screenshot if ref provided
      if (screenRef) {
        try {
          const { captureRef } = require('react-native-view-shot');
          screenshotUri = await captureRef(screenRef, {
            format: 'jpg',
            quality: 0.7,
          });

          crashlytics().setAttribute('screenshot_captured', 'true');
          crashlytics().log(`📸 Screenshot captured: ${screenshotUri}`);

          // TODO: Upload screenshot to your storage and log URL
          // const uploadedUrl = await uploadToStorage(screenshotUri);
          // crashlytics().setAttribute('screenshot_url', uploadedUrl);
        } catch (screenshotError) {
          console.error('Failed to capture screenshot:', screenshotError);
          crashlytics().setAttribute('screenshot_captured', 'false');
          crashlytics().log('Screenshot capture failed');
        }
      }

      // Record error with context
      this.recordErrorWithDiagnostics(error, {
        ...context,
        screenshot_uri: screenshotUri || 'not_captured',
      });
    } catch (e) {
      console.error('Failed to record error with screenshot:', e);
    }
  }

  /**
   * Log custom message/breadcrumb
   * Use this to track user journey before crashes
   * 
   * @param message - Log message
   */
  static log(message: string) {
    try {
      const timestamp = new Date().toISOString();
      crashlytics().log(`[${timestamp}] ${message}`);
    } catch (error) {
      console.error('Failed to log message:', error);
    }
  }

  /**
   * Set user identifier
   * Call this after user login
   * 
   * @param userId - Unique user ID
   */
  static setUserId(userId: string | null) {
    try {
      if (userId) {
        crashlytics().setUserId(userId);
      } else {
        crashlytics().setUserId('');
      }
    } catch (error) {
      console.error('Failed to set user ID:', error);
    }
  }

  /**
   * Set custom attribute
   * Use this for any custom data
   * 
   * @param key - Attribute key
   * @param value - Attribute value
   */
  static setAttribute(key: string, value: string) {
    try {
      crashlytics().setAttribute(key, value);
    } catch (error) {
      console.error('Failed to set attribute:', error);
    }
  }

  /**
   * Set multiple attributes at once
   * 
   * @param attributes - Object with key-value pairs
   */
  static setAttributes(attributes: Record<string, string>) {
    try {
      crashlytics().setAttributes(attributes);
    } catch (error) {
      console.error('Failed to set attributes:', error);
    }
  }

  /**
   * Track screen navigation
   * Call this on every screen change
   * 
   * @param screenName - Name of the screen
   */
  static setCurrentScreen(screenName: string) {
    try {
      crashlytics().setAttribute('current_screen', screenName);
      crashlytics().log(`📱 Screen: ${screenName}`);
    } catch (error) {
      console.error('Failed to set current screen:', error);
    }
  }

  /**
   * Track user action
   * Call this for important user interactions
   * 
   * @param action - Description of the action
   * @param screen - Screen where action occurred
   */
  static logUserAction(action: string, screen?: string) {
    try {
      const message = screen ? `${screen} - ${action}` : action;
      crashlytics().log(`👆 Action: ${message}`);
      crashlytics().setAttribute('last_user_action', action);

      if (screen) {
        crashlytics().setAttribute('action_screen', screen);
      }
    } catch (error) {
      console.error('Failed to log user action:', error);
    }
  }

  /**
   * Log navigation breadcrumb
   * Track complete navigation flow
   * 
   * @param from - Previous screen
   * @param to - Current screen
   */
  static logNavigation(from: string | undefined, to: string) {
    try {
      const message = `Navigation: ${from || 'start'} → ${to}`;
      crashlytics().log(message);
      crashlytics().setAttribute('current_screen', to);
      crashlytics().setAttribute('previous_screen', from || 'start');
    } catch (error) {
      console.error('Failed to log navigation:', error);
    }
  }

  /**
   * Log network request info
   * Useful for API-related crashes
   * 
   * @param endpoint - API endpoint
   * @param method - HTTP method
   * @param statusCode - Response status code
   */
  static logNetworkRequest(
    endpoint: string,
    method: string,
    statusCode?: number
  ) {
    try {
      const message = `API: ${method} ${endpoint}${statusCode ? ` - ${statusCode}` : ''}`;
      crashlytics().log(message);
      crashlytics().setAttribute('last_api_endpoint', endpoint);
      crashlytics().setAttribute('last_api_method', method);

      if (statusCode) {
        crashlytics().setAttribute('last_api_status', statusCode.toString());
      }
    } catch (error) {
      console.error('Failed to log network request:', error);
    }
  }

  /**
   * Check if crashlytics collection is enabled
   * 
   * @returns Promise<boolean>
   */
  static async isCrashlyticsCollectionEnabled(): Promise<boolean> {
    try {
      return await crashlytics().isCrashlyticsCollectionEnabled();
    } catch (error) {
      console.error('Failed to check Crashlytics status:', error);
      return false;
    }
  }

  /**
   * Check if app crashed on previous execution
   * 
   * @returns Promise<boolean>
   */
  static async didCrashOnPreviousExecution(): Promise<boolean> {
    try {
      return await crashlytics().didCrashOnPreviousExecution();
    } catch (error) {
      console.error('Failed to check previous crash:', error);
      return false;
    }
  }

  /**
   * Test non-fatal error logging
   * Use this to verify Crashlytics is working
   */
  static testNonFatalError() {
    try {
      const testError = new Error('Test non-fatal error from Crashlytics');
      testError.name = 'TestError';

      this.recordErrorWithDiagnostics(testError, {
        screen: 'TestScreen',
        action: 'test_button_pressed',
        test_mode: 'true',
      });
    } catch (error) {
      console.error('Failed to test error logging:', error);
    }
  }

  /**
   * Force a crash (for testing only - NEVER use in production)
   * ⚠️ WARNING: This will crash your app!
   */
  static crash() {
    if (__DEV__) {
      console.warn('⚠️ Force crashing app for testing...');
      crashlytics().crash();
    } else {
      console.error('❌ Crash method should ONLY be used in development!');
    }
  }

  /**
   * Send a crash test to verify alerts are working
   * This won't crash the app, just sends a test report
   */
  static async sendTestReport() {
    try {
      const testError = new Error('Test Crash Report - Alert Verification');
      testError.name = 'TestCrashReport';

      this.recordErrorWithSeverity(testError, 'medium', {
        screen: 'TestScreen',
        action: 'verify_crash_alerts',
        test_type: 'alert_verification',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to send test report:', error);
    }
  }

  /**
   * Clear user session data
   * Call this on logout
   */
  static async clearUserSession() {
    try {
      // Clear user ID
      crashlytics().setUserId('');

      // Clear user-specific attributes
      crashlytics().setAttributes({
        user_email: '',
        user_type: '',
        subscription_status: '',
      });

      crashlytics().log('User session cleared');
      console.log('✅ Crashlytics user session cleared');
    } catch (error) {
      console.error('Failed to clear user session:', error);
    }
  }

  /**
   * Get diagnostic info
   * Returns cached diagnostic information
   */
  static getDiagnosticInfo(): DiagnosticInfo | null {
    return this.diagnosticInfo;
  }

  /**
   * Check if initialized
   */
  static isServiceInitialized(): boolean {
    return this.isInitialized;
  }
}

export default CrashlyticsService;
