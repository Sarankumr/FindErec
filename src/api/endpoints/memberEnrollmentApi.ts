import { store } from "../../store/store";
import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const memberEnrollmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    memberEnrollment: builder.mutation<string, string>({
      query: (data) => {
        const token = store.getState()?.auth?.token;
        // console.log('@@@@@@@@ token menebrt ====>>>>>>>', token)
        return {
          url: !!token ? API_URLS.GET_MEMBER_ENROLLEMENT_DETAILS('1233') : API_URLS.ADD_PRE_MEMBER_ENROLLMENT_API,
          method: "POST",
          body: data,
        }
      }
    }),
    getMemberEnrollmentDetails: builder.query<{ data: { member: any }; userData: any }, { userId: string }>({
      query: (userId) => {
        const token = store.getState()?.auth?.token;
        // console.log('@@@@@@@@ token menebrt ====>>>>>>>', token)
        return {
          url: !!token ? API_URLS.GET_MEMBER_ENROLLEMENT_DETAILS(userId) : API_URLS.ADD_PRE_MEMBER_ENROLLMENT_API,
          method: "GET",
        }
      },
    }),
    postUpdateContactDetails: builder.mutation<any, { userId: any; apibody: any }>({
      query: ({ userId, apibody }) => {
        // console.log('Member Enrollment API: postUpdateContactDetails query:', { userId, apibody });
        return {
          url: API_URLS.POST_CONTACT_NUMBER_DETAILS(userId),
          method: "POST",
          body: apibody,
        }
      },
    }),
  }),
});

export const {
  useMemberEnrollmentMutation,
  useGetMemberEnrollmentDetailsQuery,
  usePostUpdateContactDetailsMutation
} = memberEnrollmentApi;
