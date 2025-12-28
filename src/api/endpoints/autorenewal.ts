import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const autoRenewalApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    
    createSubscription: builder.mutation({
      query: (data) => ({
        url: API_URLS.PAYPAL_CREATE_SUBSCRIPTION,
        method: "POST",
        body: data,
      }),
    }),

   
    handleSubscriptionReturn: builder.mutation({
      query: (params) => ({
        url: API_URLS.PAYPAL_SUBSCRIPTION_RETURN,
        method: "GET",
        params: params, 
      }),
    }),

    
    handleSubscriptionCancel: builder.mutation({
      query: (params) => ({
        url: API_URLS.PAYPAL_SUBSCRIPTION_CANCEL,
        method: "GET",
        params: params, 
      }),
    }),

suspendPayPalSubscription: builder.mutation({
  query: (memberId: string | number) => ({
    url: API_URLS.PAYPAL_SUSPEND_SUBSCRIPTION,
    method: "POST",
    body: { member_id: memberId }, 
  }),

}),

createDebitSubscription: builder.mutation({
      query: (data) => ({
        url: API_URLS.PAYPAL_DEBIT_OPTION,
        method: "POST",
        body: data,
      }),
    }),

    
    approveDebitSubscription: builder.mutation({
      query: (data) => ({
        url: API_URLS.PAYPAL_DEBIT_APPROVE,
        method: "POST",
        body: data,
      }),
    }),

  }),
});

export const { 
  useCreateSubscriptionMutation,
  useHandleSubscriptionReturnMutation,
  useCreateDebitSubscriptionMutation,
  useApproveDebitSubscriptionMutation,
  useHandleSubscriptionCancelMutation,
  useSuspendPayPalSubscriptionMutation
} = autoRenewalApi;