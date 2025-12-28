import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
 
 
export const authResendApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    reSendOTPApi: builder.mutation<{ status: string; message: string }, { email: string }>({
      query: (emailID) => {
        // console.log('@@@@@@@@@ reSendOTPApi ====>>>>', emailID);
        return {
          url: API_URLS.RE_SEND_OTP(),  // No arg needed; function ignores it anyway
          method: "POST",
          data: {  // Use params for query parameters instead of body
            email: emailID.email
          }
          // No 'data' (body) needed
        };
      },
    }),
  }),
});
 
export const { useReSendOTPApiMutation} = authResendApi;