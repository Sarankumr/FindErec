import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

interface GroupPaypalCaptureRequest {
  upgrade_plan_id: string;
  orderID: string;
  payStatus: string;
  accountExpried: string;
  oldPlanType: string;
}

// Optionally define response type, or use `any` if uncertain
interface UpdateGroupAccountResponse {
  success: boolean;
  message: string;
  // Add other response fields if needed
}

export const groupPaypalCaptureApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    groupPaypalCapture: builder.mutation<any, GroupPaypalCaptureRequest>({
      query: (data) => ({
        url: API_URLS.CAPTURE_GROUP_PAYPAL,
        method: "POST",
        body: data,
      }),
    }),
    // getGroupAccountDetails: builder.query<string, string>({
    //   query: () => ({
    //     url: API_URLS.GET_GROUP_ACCOUNT_DETAILS,
    //     method: "GET",
    //   }),
    // }),
  }),
});

export const { 
  useGroupPaypalCaptureMutation,
} = groupPaypalCaptureApi;
