import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout } from "../store/authSlice";
import { API_URLS } from "../utils/apiUrls";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AnalyticsService from "../firebase-analytics/analytics";   // ⭐ FIX restored
import { getErrorCategory } from "../firebase-analytics/utils";
import { store } from "../store/store";

const TIMEOUT_DURATION = 30000;


let cachedToken: string | null = null;

export const setCachedToken = (token: string | null) => {
  cachedToken = token;
};

const loadTokenIfNeeded = async (getState: any) => {
  if (cachedToken === null) {
    try {
      const storedToken = await AsyncStorage.getItem("token");
      console.log("@@@@@Stored Token ====>>>>>>", storedToken);
      cachedToken = storedToken ?? store.getState()?.auth?.token ?? null;
    } catch (e) {
      console.warn("Failed to load token:", e);
      cachedToken = null;
    }
  }
  return cachedToken;
};


const baseQuery = fetchBaseQuery({
  baseUrl: API_URLS.BASE_URL,
  prepareHeaders: async (headers, { getState }) => {
    // const token = await loadTokenIfNeeded(getState);
    // const storedToken = await AsyncStorage.getItem("token");
    const storedToken = getState().auth.token;
    console.log("@@@@@ Stored Token ====>>>>>>prepareHeaders", storedToken);
    const token = storedToken ?? null;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_DURATION);

  const endpoint = typeof args === "string" ? args : args?.url || "unknown";
  const method = typeof args === "string" ? "GET" : args?.method || "GET";
  const startTime = Date.now();

  try {
    const result = await baseQuery(
      { ...args, signal: controller.signal },
      api,
      extraOptions
    );

    console.log("@@@@ API Response baseQuery: =====>>>>>>>", result);

    const duration = Date.now() - startTime;

    // Success Logging
    if (!("error" in result)) {
      const status = result?.meta?.response?.status ?? 200;

      setTimeout(() => {
        AnalyticsService.logApiPerformance({
          endpoint,
          method,
          duration_ms: duration,
          status_code: status,
          result,
        });

        AnalyticsService.logEvent("api_request_success", {
          endpoint,
          method,
          duration_ms: duration,
          status_code: status,
          timestamp: new Date().toISOString(),
        });
      }, 0);
    }

    // Error Handling
    if (result.error) {
      handleApiError(result.error, api, {
        endpoint,
        method,
        duration_ms: duration,
        result,
      });
    }

    clearTimeout(timeoutId);
    return result;
  } catch (error: any) {
    clearTimeout(timeoutId);

    const duration = Date.now() - startTime;

    if (error.name === "AbortError") {
      const timeoutErr = {
        status: "TIMEOUT",
        data: { message: "Request timed out, please try again." },
      };
      handleApiError(timeoutErr, api, { endpoint, method, duration_ms: duration });
      return { error: timeoutErr };
    }

    handleApiError(error, api, { endpoint, method, duration_ms: duration });

    return {
      error: {
        status: error?.status || "UNKNOWN_ERROR",
        data: error?.data || { message: "An unexpected error occurred" },
      },
    };
  }
};


export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["InformationSharing"],
  keepUnusedDataFor: 0,
  refetchOnMountOrArgChange: false,
  refetchOnReconnect: false,
  endpoints: () => ({}),
});


const handleApiError = async (
  error: any,
  api: any,
  context?: {
    endpoint?: string;
    method?: string;
    duration_ms?: number;
    result?: any;
  }
) => {
  const status = error?.status;
  const message = error?.data?.message ?? "An unexpected error occurred";

  const errorContext = {
    endpoint: context?.endpoint ?? "unknown",
    method: context?.method ?? "unknown",
    duration_ms: context?.duration_ms ?? 0,
    timestamp: new Date().toISOString(),
    status_code: status,
    error_message: message,
    error_type: typeof status === "string" ? status : `HTTP_${status}`,
    ...(error?.data && { response_data: JSON.stringify(error.data) }),
  };

  switch (status) {
    case 401:
      // ⭐ FIX — Proper logout handling
      cachedToken = null;                                // reset memory token
      await AsyncStorage.removeItem("token");            // clear storage token

      api.dispatch(apiSlice.util.resetApiState());       // clear RTK Query cache
      api.dispatch(logout());                            // clear redux state

      queueMicrotask(() =>
        AnalyticsService.logError("api_unauthorized", {
          ...errorContext,
          reason: "session_expired",
        })
      );
      break;

    case "TIMEOUT":
      queueMicrotask(() =>
        AnalyticsService.logError("api_timeout_error", {
          ...errorContext,
          timeout_duration: TIMEOUT_DURATION,
        })
      );
      break;

    case 400:
      queueMicrotask(() =>
        AnalyticsService.logError("api_bad_request", {
          ...errorContext,
          validation_errors: error?.data?.errors ?? null,
        })
      );
      break;

    case 403:
      queueMicrotask(() =>
        AnalyticsService.logError("api_forbidden", {
          ...errorContext,
          reason: "insufficient_permissions",
        })
      );
      break;

    case 404:
      queueMicrotask(() =>
        AnalyticsService.logError("api_not_found", {
          ...errorContext,
        })
      );
      break;

    case 500:
      queueMicrotask(() =>
        AnalyticsService.logError("api_server_error", {
          ...errorContext,
          severity: "high",
        })
      );
      break;

    case "FETCH_ERROR":
      queueMicrotask(() =>
        AnalyticsService.logError("api_network_error", {
          ...errorContext,
        })
      );
      break;

    default:
      queueMicrotask(() =>
        AnalyticsService.logError("api_generic_error", {
          ...errorContext,
        })
      );
      break;
  }

  // High-level tracking
  queueMicrotask(() =>
    AnalyticsService.logEvent("api_error_occurred", {
      error_category: getErrorCategory(status),
      status_code: status,
      endpoint: context?.endpoint ?? "unknown",
      timestamp: new Date().toISOString(),
    })
  );
};
