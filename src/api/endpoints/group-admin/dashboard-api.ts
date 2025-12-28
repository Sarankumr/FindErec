import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { GeneralInfoResponse } from "./data-type";

export const adminDashboardApiCall = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        adminDisableAccount: builder.mutation<any, GeneralInfoResponse>({
            query: (apibody) => ({
                url: API_URLS.DE_ACTIVATE_MEMBERSHIP,
                method: 'POST',
                body: apibody
            }),
        })
    })
})

export const {
    useAdminDisableAccountMutation
} = adminDashboardApiCall;
