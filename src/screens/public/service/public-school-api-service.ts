import { apiSlice } from "../../../api/apiSlice";
import { API_URLS } from "../../../utils/apiUrls";

interface StateResponceProps {
    status: string;
    data?: DataResponce[];
}

interface DataResponce {
    state_code: string;
    state_name: string;
    enabled: string;
    created_by: string;
    updated_by: string;
    created_dt: string;
    updated_dt: string;
}

export const erecStateApiQuery = apiSlice.injectEndpoints({
    endpoints: (builder) => ({

        // state ---
        getState: builder.query({
            query: () => {
                const url = API_URLS.GET_STATES_API;
                // console.log("Request URL:", url);
                return {
                    url,
                    method: "GET",
                };
            },
            transformResponse: (response: StateResponceProps) => {
                return response.data?.map((item: DataResponce, index: number) => ({
                    label: item.state_name,
                    value: item.state_code,
                    id: index + 1,
                })) || [];
            },
        }),

        // city ---
        getCity: builder.query({
            query: () => {
                const url = API_URLS.GET_CITY;
                return {
                    url: url,
                    method: "GET",
                };
            },
            transformResponse: (response: StateResponceProps) => {
                return response.data?.map((item: DataResponce, index: number) => ({
                    label: item.state_name,
                    value: item.state_code,
                    id: index + 1,
                })) || [];
            },
        }),
    }),


});




export const { useGetStateQuery, useGetCityQuery } = erecStateApiQuery;
