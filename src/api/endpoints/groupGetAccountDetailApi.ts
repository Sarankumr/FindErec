import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const groupGetAccountDetailApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // memberEnrollment: builder.mutation<string, string>({
    //   query: (data) => ({
    //     url: API_URLS.ADD_MEMBER_ENROLLMENT_API,
    //     method: "POST",
    //     body: data,
    //   }),
    // }),
    getGroupAccountDetails: builder.query<string, void>({
      query: () => ({
        url: API_URLS.GET_GROUP_ACCOUNT_DETAILS,
        method: "GET",
      }),
    }),
  }),
});

export const { 
  useGetGroupAccountDetailsQuery
} = groupGetAccountDetailApi;
