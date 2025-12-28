import { onToastActionStatus } from "../api/apiSlice";
import { logout } from "../store/authSlice";
import AnalyticsService from "./analytics";


const TIMEOUT_DURATION = 30000;

/**
 * Helper function to log successful API operations (optional)
 * Use this in your API endpoint definitions
 */
export const logApiSuccess = async (
  endpoint: string,
  method: string,
  data?: any
) => {
  await AnalyticsService.logEvent('api_operation_success', {
    endpoint,
    method,
    has_data: !!data,
    timestamp: new Date().toISOString(),
  });
};


/**
 * Helper function to categorize errors
 */
export const getErrorCategory = (status: any): string => {
  if (typeof status === 'string') {
    return status.toLowerCase();
  }

  if (status >= 500) return 'server_error';
  if (status >= 400 && status < 500) return 'client_error';
  if (status === 401) return 'authentication_error';
  if (status === 403) return 'authorization_error';
  
  return 'unknown_error';
};



/**
 * Centralized error handler with Firebase Analytics logging
 */
export const handleApiError = async (
  error: any, 
  api: any, 
  context?: {
    endpoint?: string;
    method?: string;
    duration_ms?: number;
    caught_error?: boolean;
  }
) => {
  const status = error?.status;
  const message = error?.data?.message || "An unexpected error occurred";
  const errorData = error?.data;

  // ✅ Base error context for analytics
  const errorContext = {
    status_code: status,
    error_message: message,
    endpoint: context?.endpoint || 'unknown',
    method: context?.method || 'unknown',
    duration_ms: context?.duration_ms || 0,
    timestamp: new Date().toISOString(),
    error_type: typeof status === 'string' ? status : `HTTP_${status}`,
    ...(errorData && { response_data: JSON.stringify(errorData) }),
  };

  switch (status) {
    case 'TIMEOUT':
      onToastActionStatus(message, 'error');

      await AnalyticsService.logError('api_timeout_error', {
        ...errorContext,
        timeout_duration: TIMEOUT_DURATION,
      });
      break;

    case 400:
      onToastActionStatus(message || "Bad request", 'error');
      
      await AnalyticsService.logError('api_bad_request', {
        ...errorContext,
        validation_errors: errorData?.errors || null,
      });
      break;

    case 401:
      api.dispatch(logout());
      onToastActionStatus("Your session has expired. Please log in again.", 'error');
      
      await AnalyticsService.logError('api_unauthorized', {
        ...errorContext,
        reason: 'session_expired',
      });
      
      await AnalyticsService.logEvent('forced_logout', {
        reason: 'session_expired',
        endpoint: context?.endpoint || 'unknown',
      });
      break;

    case 403:
      onToastActionStatus("You do not have permission to perform this action.", 'error');
      
      await AnalyticsService.logError('api_forbidden', {
        ...errorContext,
        reason: 'insufficient_permissions',
      });
      break;

    case 404:
      onToastActionStatus("Requested resource not found.", 'warning');
      
      await AnalyticsService.logError('api_not_found', {
        ...errorContext,
        resource: context?.endpoint || 'unknown',
      });
      break;

    case 500:
      onToastActionStatus("Server error, please try again later.", 'error');
      
      await AnalyticsService.logError('api_server_error', {
        ...errorContext,
        severity: 'high',
      });
      break;

    case 'FETCH_ERROR':
      onToastActionStatus("Network error, please check your connection.", 'error');
      
      await AnalyticsService.logError('api_network_error', {
        ...errorContext,
        error_type: 'FETCH_ERROR',
      });
      break;

    case 'PARSING_ERROR':
      onToastActionStatus("Error processing response.", 'error');
      
      await AnalyticsService.logError('api_parsing_error', {
        ...errorContext,
        error_type: 'PARSING_ERROR',
      });
      break;

    case 'UNKNOWN_ERROR':
      onToastActionStatus(message, 'error');
      
      await AnalyticsService.logError('api_unknown_error', {
        ...errorContext,
        caught_in_handler: context?.caught_error || false,
      });
      break;

    default:
      onToastActionStatus(message, 'error');
      
      await AnalyticsService.logError('api_generic_error', {
        ...errorContext,
        unhandled_status: true,
      });
      break;
  }

  await AnalyticsService.logEvent('api_error_occurred', {
    error_category: getErrorCategory(status),
    status_code: status,
    endpoint: context?.endpoint || 'unknown',
    timestamp: new Date().toISOString(),
  });
};