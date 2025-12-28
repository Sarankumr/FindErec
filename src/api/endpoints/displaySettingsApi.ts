import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const displaySettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    displaySettings: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_DISPLAY_SETTINGS_API,
        method: "POST",
        body:data
      }),
    }),
    getDisplaySettingsDetails: builder.query<{ data: { coMemberData: any,memberData: any }; userData: any }, string>({
          query: (userId) => ({
            url: API_URLS.GET_DISPLAYSETTINGS_DETAILS(userId),
            method: "GET"
          })
        })
  }),
});

export const {useGetDisplaySettingsDetailsQuery, useDisplaySettingsMutation } = displaySettingsApi;

