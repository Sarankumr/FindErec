import { ApiContext } from "@reduxjs/toolkit/query";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { GeneralInfoResponse } from "./data-type";

export const adminGroupInfoApiCall = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        generalInfo: builder.query<any, GeneralInfoResponse>({
            query: () => ({
                url: API_URLS.GET_ADMIN_GENERAL_INFO,
                method: "GET",
            }),
            // transformResponse: (baseQueryReturnValue: GeneralInfoResponse, meta: {} | undefined, arg: any) => {
            //     return { data: baseQueryReturnValue.data.data };
            // }
        }),
        saveAdminGeneralInfo: builder.mutation<any, GeneralInfoResponse>({
            query: (apibody) => ({
                url: API_URLS.GET_ADMIN_GENERAL_INFO,
                method: 'POST',
                body: apibody
            }),
        }),
    })
})

    export const {
        useGeneralInfoQuery,
        useSaveAdminGeneralInfoMutation
    } = adminGroupInfoApiCall;
