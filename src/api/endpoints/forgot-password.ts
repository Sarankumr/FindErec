import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const forgotPasswordApi = apiSlice.injectEndpoints({
   overrideExisting: true, 
  endpoints: (builder) => ({
   
    // forgotPasswordApi: builder.mutation<{data: { childData: any };  userId: string | null | number },string>({
    //     query: (emailID:any) => {
    //         console.log('@@@@@@@@@ FORGOT_PASSWOR_API ====>>>>', emailID)
    //         return {
    //             url: API_URLS.FORGOT_PASSWOR_API(emailID.email),
    //             method: "POST",
    //             data: {
    //                 email: emailID.email
    //             }
    //         }},
    //   }),

     forgotPasswordApi: builder.mutation<{ message: string, status: string }, { email: string }>({
      query: (body) => ({
        url: API_URLS.RE_SEND_OTP(),  
        method: "POST",
        body,  
      }),
    }),

    resendOtpApi: builder.mutation<{ message: string, status: string }, { email: string }>({
  query: (body) => ({
    url: API_URLS.RESEND_PASSWORD_OTP,  
    method: "POST",
    body,  
  }),
}),

verifyOtpApi: builder.mutation<{ message: string, status: string }, { email: string, otp: string }>({
  query: (body) => {
    console.log(" VERIFY_OTP_API hit :", body); 
    return {
      url: API_URLS.RESEND_VERIFICATION_OTP(),
      method: "POST",
      body,
    };
    

  },
}),

  resetPasswordApi: builder.mutation<{ 
      message: string, 
      status: string 
    }, { 
      email: string, 
      password: string, 
      password_confirmation: string 
    }>({
      query: (body) => ({
        url: API_URLS.RESET_PASSWORD(), 
        method: "POST",
        body,
      }),
    }),
  }),
});



  


export const { useForgotPasswordApiMutation,useResendOtpApiMutation ,useVerifyOtpApiMutation , useResetPasswordApiMutation } = forgotPasswordApi;

