import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const specialAlertMessageApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    specialAlertMessage: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_SPECIAL_ALERT_MESSAGE_API,
        method: "POST",
        body: data,
      }),
    }),
    showAlertMessage: builder.query<{ data: any }, string>({
      query: (userId) => ({
        url: API_URLS.GET_SPECIALALERT_DETAILS(userId),
        method: "GET"
      }),
      
    }),
  }),
});


export const { useShowAlertMessageQuery, useSpecialAlertMessageMutation } = specialAlertMessageApi;
