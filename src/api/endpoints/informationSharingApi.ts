import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "../endpoints/public-api/data-type";

export const informationSharingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getInformationSharingList: builder.query<MemberListApiResponce, void>({
      query: () => ({
        url: API_URLS.GET_INFORMATION_SHARING_LIST_API,
        method: "GET",
      }),
      transformResponse: (response: { data: MemberListApiResponce }) => {
        // console.log("@@@ API transformed response:", response);
        return response.data;
      },
      providesTags: ["InformationSharing"],
    }),
 addInformation: builder.mutation<any, any>({
  query: (data) => {
    // Convert JSON object to URL-encoded string
    const formBody = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => {
      formBody.append(key, value);
    });

    return {
      url: API_URLS.ADD_INFORMATION_API,
      method: "POST",
      body: formBody.toString(), // 🔥 send as encoded string, not object
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
    };
  },
  transformResponse: (response: any) => {
    // console.log("@@@ ADD Information API Response:", response);
    return response;
  },
  transformErrorResponse: (error: any) => {
    // console.log("@@@ ADD Information API Error:", error);
    return error;
  },
  invalidatesTags: ["InformationSharing"],
}),
  }),
});

export const {
  useGetInformationSharingListQuery,
  useAddInformationMutation,
  useLazyGetInformationSharingListQuery,
} = informationSharingApi;