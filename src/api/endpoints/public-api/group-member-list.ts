import { ApiContext } from "@reduxjs/toolkit/query";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "./data-type";

export const publicMemberListApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMemberListApi: builder.query<MemberListApiResponce, MemberListApiParams>({
            query: ({ refID, companyID, accountType, status, filtervalue }) => {
                return {
                    url: API_URLS.GET_GROUP_MEMBER_LIST(refID, accountType, companyID, status, filtervalue),
                    method: "GET",
                }
            },
            transformResponse: (response: any): MemberListApiResponce => {
                if (response && response.data) {
                    return response.data;
                }
                return response;
            },
            transformErrorResponse: (error: any) => {
                return {
                    error: error.status ?? 'UNKNOWN_ERROR',
                    message: error.data?.message ?? 'Failed to fetch member list',
                };
            },
        }),
        deleteMemberApi: builder.mutation<MemberListApiResponce, any>({
            query: (apiBody: any) => {
                // console.log('@@@@@@@@@  deleteMemberApi params ====>>>>>>', apiBody)
                return {
                    url: API_URLS.DELETE_GROUP_MEMBER_LIST(apiBody.member_id),
                    method: "DELETE",
                    body: { delete_group_id: apiBody.delete_group_id  }
                }
            },
        }),
    }),
});

export const {
    useGetMemberListApiQuery,
    useDeleteMemberApiMutation
} = publicMemberListApi;
