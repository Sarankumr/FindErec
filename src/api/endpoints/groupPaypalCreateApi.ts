import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

interface GroupPaypalCreateRequest {
  upgrade_plan_id: string;
  amountToPay: string;
  proRateAmount: string;
  deposit: string;
  mode: string;
}

// Optionally define response type, or use `any` if uncertain
interface UpdateGroupAccountResponse {
  success: boolean;
  message: string;
  // Add other response fields if needed
}

export const groupPaypalCreateApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    groupPaypalCreate: builder.mutation<any, GroupPaypalCreateRequest>({
      query: (data) => ({
        url: API_URLS.CREATE_GROUP_PAYPAL,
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
  useGroupPaypalCreateMutation,
} = groupPaypalCreateApi;
