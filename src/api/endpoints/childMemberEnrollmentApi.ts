import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const childMemberEnrollmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getChildMembers: builder.query<{data: { childData: any };  userId: string | null | number },string>({
      query: ({userId}:any) => ({
        url: API_URLS.GET_CHILD_MEMBERS_API(userId),
      }),
      transformResponse: (response: {data:any}) => {
        return response.data;
      },
    }),

    childMemberEnrollment: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_CHILD_MEMBER_ENROLLMENT_API,
        method: "POST",
        body: data,
      }),
    }),

    deleteChildMember: builder.mutation<{ success: boolean; message: string }, { childID: string, userID: string }>({
      query: ({childID , userID}) => {
        // console.log("childID", childID);
        // console.log("API_URLS.DELETE_CHILD_MEMBER_DETAILS(childID)", API_URLS.DELETE_CHILD_MEMBER_DETAILS(childID, userID),childID);
        return {
          url: API_URLS.DELETE_CHILD_MEMBER_DETAILS(childID, userID),
          method: "DELETE",
        }
      },
    }),

  }),
});

export const { useGetChildMembersQuery, useChildMemberEnrollmentMutation, useDeleteChildMemberMutation } = childMemberEnrollmentApi;

