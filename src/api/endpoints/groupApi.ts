import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "../endpoints/public-api/data-type";


export const groupApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getMyGroups: builder.query<MemberListApiResponce, void>({
      query: () => ({
       url: API_URLS.GET_MY_GROUPS_API,
       method: "GET",
      
     }),
    
   }),

     postEmployerStatus: builder.mutation<void, any>({
      query: ( body) => ({
       url: API_URLS.POST_EMPLOYER_STATUS_API,
       method: "POST",
        body,
     }),
   }),

    deleteGroupTable: builder.mutation({
      query: (groupId) => ({
        url: API_URLS.DELETE_GROUP_TABLE(groupId),
        method: "DELETE",
      }),
    }),


    getGroups: builder.mutation<any, { groupId: string }>({
      query: ({ groupId }) => ({
        url: API_URLS.GET_GROUPS_API(groupId),
        method: "GET",
      }),
      transformResponse: (response: { groupId: string }) => {
        if (!response?.data || !Array.isArray(response.data)) {
          console.error("Invalid response format:", response);
          return [];
        }
        return response.data;
      },
    }),

    addGroup: builder.mutation<void, any>({
  query: (data) => ({
    url: API_URLS.ADD_GROUP_API,
    method: "POST",
    body: data,
  }),
}),


    accountDeactiveMembership: builder.mutation<string, { userID: string }>({
      query: (data) => {
        return {
          url: API_URLS.DE_ACTIVATE_MEMBERSHIP,
          method: "POST",
          body: data, // now body will be { userID: '...' }
          headers: {
            'Content-Type': 'application/json',
          },
        };
      },
    }),   
    
    deleteGroupAction: builder.mutation<string, string>({
      query: (data) => {
        return {
          url: API_URLS.DELETE_GROUP_API(data?.companyId, data?.userId),
          method: "DELETE",
        };
      },
    }),   
  }),
});

export const { useGetMyGroupsQuery,usePostEmployerStatusMutation, useGetGroupsMutation, useAddGroupMutation, useDeleteGroupActionMutation,useDeleteGroupTableMutation} = groupApi;
