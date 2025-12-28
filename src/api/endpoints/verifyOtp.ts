import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const verifyOtp = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    verifyLoginOtp: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.VERIFY_OTP,
        method: "POST",
        body: data,
      }),
    })
  }),
});

export const { useVerifyLoginOtpMutation } = verifyOtp;

