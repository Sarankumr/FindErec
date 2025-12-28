import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

interface UpdateGroupAccountRequest {
  action: string | null;
  option: string;
  plan_promo_id: string;
}

// Optionally define response type, or use `any` if uncertain
interface UpdateGroupAccountResponse {
  success: boolean;
  message: string;
  // Add other response fields if needed
}

export const groupUpdateAccountDetailApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    updateGroupAccount: builder.mutation<UpdateGroupAccountResponse, UpdateGroupAccountRequest>({
      query: (data) => ({
        url: API_URLS.UPDATE_GROUP_ACCOUNT_DETAILS,
        method: "POST",
        body: data,
      }),
    }),

    postUpdateGroupAccount: builder.mutation<UpdateGroupAccountResponse, UpdateGroupAccountRequest>({
      query: (data) => ({
        url: API_URLS.UPDATE_GROUP_ACCOUNT_DETAILS,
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
  useUpdateGroupAccountMutation,
  usePostUpdateGroupAccountMutation,  
} = groupUpdateAccountDetailApi;
