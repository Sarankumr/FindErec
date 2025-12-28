import { ApiContext } from "@reduxjs/toolkit/query";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { GeneralInfoResponse } from "./data-type";

export const groupUserInfoApiCall = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        generalGroupUserInfo: builder.query<any, GeneralInfoResponse>({
            query: () => ({
                url: API_URLS.GET_GROUP_USER_GENERAL_INFO,
                method: "GET",
            }),
            // transformResponse: (baseQueryReturnValue: GeneralInfoResponse, meta: {} | undefined, arg: any) => {
            //     return { data: baseQueryReturnValue.data.data };
            // }
        }),
        saveAdminGeneralGroupuserInfo: builder.mutation<any, GeneralInfoResponse>({
            query: (apibody) => ({
                url: API_URLS.UPDATE_GROUP_USER_GENERAL_INFO,
                method: 'POST',
                body: apibody
            }),
        }),
    })
})

    export const {
        useGeneralGroupUserInfoQuery,
        useSaveAdminGeneralGroupuserInfoMutation
    } = groupUserInfoApiCall;
