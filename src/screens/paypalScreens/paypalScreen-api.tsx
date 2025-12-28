import { apiSlice } from "../../api/apiSlice";
import { API_URLS } from "../../utils/apiUrls";


export const paypalApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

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
  useCreatePaymentMutation, // 👉 export hook
  useCapturePaymentMutation,
} = paypalApi;
