import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const groupGetPaymentSummaryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // memberEnrollment: builder.mutation<string, string>({
    //   query: (data) => ({
    //     url: API_URLS.ADD_MEMBER_ENROLLMENT_API,
    //     method: "POST",
    //     body: data,
    //   }),
    // }),
    getPaymentSummary: builder.query<any, {
      upgradePlanIdSession: string;
      accountExpriedSession: string;
      oldPlanTypeSession: string;
    }>({
      query: (params) => ({
        url: API_URLS.GET_PAYMENT_SUMMARY(params),
        method: "GET",
      }),
    }),
  }),
});

export const { 
  useGetPaymentSummaryQuery
} = groupGetPaymentSummaryApi;
