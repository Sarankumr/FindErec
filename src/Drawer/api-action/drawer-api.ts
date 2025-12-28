import { apiSlice } from "../../api/apiSlice";
import { API_URLS } from "../../utils/apiUrls";



export const deleteAccountApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    deleteAccount: builder.mutation({
     query: () => ({
        url: API_URLS.DELETE_ACCOUNT,
        method: "POST",
     })
    }),
  }),
});

export const { 
    useDeleteAccountMutation
 } = deleteAccountApi;
