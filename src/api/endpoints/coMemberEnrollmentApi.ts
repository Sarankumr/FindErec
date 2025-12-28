import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import { store } from "../../store/store";

interface CoMemberEnrollmentRequest {
  dateOfBirth: '',
  Addressline1: '',
  homeNo: '',
  zipCode: '',
  city: '',
  state: '',
  mobileNo: '',
  workNo: '',
}

interface CoMemberEnrollmentResponse {
  status: string;
  message: string | undefined;
  token: string;
  success: string;
}

export const coMemberEnrollmentApi = apiSlice.injectEndpoints({

  endpoints: (builder) => ({

    coMemberEnrollment: builder.mutation<CoMemberEnrollmentResponse, CoMemberEnrollmentRequest>({
      query: (data) => ({
        url: API_URLS.ADD_CO_MEMBER_ENROLLMENT_API,
        method: "POST",
        body: data,
      }),
    }),

    getcoMemberEnrollmentDetails: builder.query<{ data: { coMemberData: any, memberData: any }; userData: any }, string>({
      query: (userId) => ({
        url: API_URLS.GET_COMEMBER_ENROLLEMENT_DETAILS(userId),
        method: "GET"
      })
    }),

    deleteCoMember: builder.mutation<{ success: boolean; message: string }, { userId: string; comemberID: string }>({
      query: ({ userId, comemberID }) => ({
        url: API_URLS.DELETE_COMEMBER_DETAILS(comemberID, userId),
        method: "DELETE",
      }),
    }),
    getPreRegisterCoMemberEnrollmentDetails: builder.query<{ data: { coMemberData: any, memberData: any }; userData: any }, string>({
      query: (userId) => ({
        url: API_URLS.GET_COMEMBER_ENROLLEMENT_DETAILS(userId),
        method: "GET"
      })
    }),
  }),
});

export const { useCoMemberEnrollmentMutation, useGetcoMemberEnrollmentDetailsQuery, useDeleteCoMemberMutation, useLazyGetcoMemberEnrollmentDetailsQuery } = coMemberEnrollmentApi;

