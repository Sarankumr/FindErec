import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const memberEmergencyContactApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMemberEmergencyContact: builder.query<any, void>({
      query: () => ({
        url: API_URLS.GET_MEMBER_EMERGENCY_CONTACT_API,
        method: "GET",
      }),
    }),


    memberEmergencyContact: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_EMERGENCY_CONTACT_API,
        method: "POST",
        body: data,
      }),
    }),

    // 👉 Add new mutation for createPayment
   createPayment: builder.mutation({
  query: (payload) => {
    // console.log("Calling API:", API_URLS.CREATE_PAYMENT_API, payload);
    return {
      url: API_URLS.CREATE_PAYMENT_API,
      method: "POST",
      body: payload,
    };
  },
}),

  capturePayment: builder.mutation<any, { userId: string; order_id: string }>({
      query: (payload) => ({
        url: API_URLS.CAPTURE_PAYMENT_API,
        method: "POST",
        body: payload,
      }),
    }),


  }),
});

export const {
  useGetMemberEmergencyContactQuery,
  useMemberEmergencyContactMutation,
  useCreatePaymentMutation, // 👉 export hook
  useCapturePaymentMutation,
} = memberEmergencyContactApi;
