import { ApiContext } from "@reduxjs/toolkit/query";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { GeneralInfoResponse } from "./data-type";

export const adminGroupInfoApiCall = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAdminUserListApiCall: builder.query<any, GeneralInfoResponse>({
            query: () => ({
                url: API_URLS.GET_ADMIN_USER_LIST_INFO,
                method: "GET",
            }),
        }),
    })
})

export const {
    useGetAdminUserListApiCallQuery
} = adminGroupInfoApiCall;
