import { apiSlice } from "../../api/apiSlice";
import { API_URLS } from "../../utils/apiUrls";


export const NotificationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotification: builder.query<any, void>({
      query: () => ({
        url: API_URLS.GET_NOTIFICATION,
        method: "GET",
      }),
    }),


    notificationReadUnRead: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.POST_NOTIFICATION,
        method: "POST",
        body: data,
      }),
    }),

  }),
});

export const {
 useGetNotificationQuery,
 useNotificationReadUnReadMutation,
} = NotificationApi;
