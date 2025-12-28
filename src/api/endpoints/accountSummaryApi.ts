import axios from "axios";
import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";


export const accountSummaryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAccountSummary: builder.query<any, void>({ // Remove the parameter type
      query: () => ({
        url: API_URLS.GET_ACCOUNT_SUMMARY_API, // No userId needed
      }),
      transformResponse: (response: any) => {
        return response.data;
      },
      // providesTags: ['AccountSummary'],
    }),
  
    addAccountSummary: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_ACCOUNT_SUMMARY_API,
        method: "POST",
        body: data,
      }),
    }),

    accountDeactiveMembership: builder.mutation<string, string>({
      query: (data) => {
        return {
          url: API_URLS.DE_ACTIVATE_MEMBERSHIP,
          method: "POST",
          body: data,
      }},
    }),

    accountActiveMembership: builder.mutation<string, string>({
      query: (data) => {
        return {
          url: API_URLS.ACTIVATE_MEMBERSHIP_API,
          method: "POST",
          body: data,
      }},
    }),

    cancelMembership: builder.mutation<string, { apiBody:{ cancel_order_id: string}, userId: number }>({
      query: ({apiBody, userId}) => {
        return {
          url: API_URLS.CANCEL_MEMBERSHIP_API(String(userId)),
          method: "POST",
          body: apiBody,
      }},
    }),

    // getAccountSummaryScreen: builder.query<any, { userId: string }>({
    //   query: ({userId}) => ({
    //     url: API_URLS.GET_ACCOUNT_SUMMARY_API(userId),
    //   }),
    //   transformErrorResponse(baseQueryReturnValue, meta, arg) {
    //     return null;
    //   },
    // }),
    getAccountSummaryScreen: builder.query<any, void>({ 
  query: () => ({ 
    url: API_URLS.GET_ACCOUNT_SUMMARY_API, 
  }),
  transformErrorResponse(baseQueryReturnValue, meta, arg) {
    return null;
  },
}),
    updateFinishedAccountSummary: builder.mutation<string, any>({
      query: (data) => ({
        url: API_URLS.ADD_ACCOUNT_SUMMARY_API,
        method: "POST",
        body: data,
      }),
    }),

  }),
});

export const { 
  useGetAccountSummaryQuery, 
  useAddAccountSummaryMutation, 
  useAccountDeactiveMembershipMutation, 
  useAccountActiveMembershipMutation, 
  useCancelMembershipMutation,  
  useGetAccountSummaryScreenQuery,
  useUpdateFinishedAccountSummaryMutation
} = accountSummaryApi;



const DASHBOARD_CACHE_KEY = 'dashboard_cache';

export const getDashboardDataAxiosClient = async (userId: string): Promise<{
  data: any;
  fromCache: boolean;
}> => {
  const apiUrl = API_URLS.BASE_URL + API_URLS.GET_ACCOUNT_SUMMARY_API(userId);

  try {
    const response = await axios.get(apiUrl);

    if (response.status === 200) {
      const data = response.data;
      // console.log('✅ Dashboard API success:', data);

      // Save to local cache
      await AsyncStorage.setItem(DASHBOARD_CACHE_KEY, JSON.stringify(data));

      return {
        data,
        fromCache: false,
      };
    } else {
      console.warn('⚠️ Unexpected response status:', response.status);
      throw new Error('Unexpected response status');
    }
  } catch (error) {
    console.warn('⚠️ API failed, attempting to load from cache:', error);

    const cached = await AsyncStorage.getItem(DASHBOARD_CACHE_KEY);
    if (cached) {
      const parsedCache = JSON.parse(cached);
      // console.log('📦 Using cached dashboard data');
      return {
        data: parsedCache,
        fromCache: true,
      };
    } else {
      console.error('❌ No cached data found');
      throw error;
    }
  }
};