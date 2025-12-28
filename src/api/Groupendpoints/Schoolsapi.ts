// schoolsApi.ts
import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "../endpoints/public-api/data-type";

export const schoolsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSchoolsList: builder.query<MemberListApiResponce, void>({
      query: () => ({
        url: API_URLS.GET_SCHOOLS_LIST,
        method: "GET",
       
      }),
    }),

    getschoolsmemberList: builder.query<MemberListApiResponce, string>({
      query: (id) => {
        // console.log("Fetching school member list for ID:", id);
        return {
          url: API_URLS.GET_SCHOOL_MEMBER_LIST(id),
          method: "GET",
        };
      },
    }),

     createSchoolInfo: builder.mutation({
          query: (body) => ({
            url: API_URLS.ADD_SCHOOL_INFO,
            method: "POST",
            body,
          }),
        }),


         enableDisableSchool: builder.mutation({
          query: (body) => ({
            url: API_URLS.ENABLE_DISABLE_SCHOOL,
            method: "POST",
            body,
          }),
        }),
    
  }),

   
});

export const { useGetSchoolsListQuery, useCreateSchoolInfoMutation, useEnableDisableSchoolMutation,useGetschoolsmemberListQuery } = schoolsApi;