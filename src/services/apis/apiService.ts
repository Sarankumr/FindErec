import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import Config from 'react-native-config';
import { store } from '../../store/store';

// Define the base URL and environment-specific URLs
const BASE_URL = Config.API_BASE_URL;

const API_TIMEOUT = 10000; // 10 seconds

// Create an Axios instance
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor (optional)
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Optionally add auth token or any headers
    const authToken = store.getState().auth.token;
    // console.log('@@@@@@@@@@@@@@@@ api authToken ==========>>>>>>>>>>>>>', authToken)
    const token = authToken; // Replace with your token logic
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    // Handle errors, you can modify this to handle different error statuses
    if (error.response) {
      // Server responded with a status other than 200 range
      errorMessage = error.response.data?.message || 'Something went wrong.';
    } else if (error.request) {
      // Request was made but no response was received
      errorMessage =
        error.message || 'No response from server. Please check your network.';
    } else {
      // Something else happened
      errorMessage = error.message;
    }
    return Promise.reject(new Error(errorMessage));
  },
);

export default api;
