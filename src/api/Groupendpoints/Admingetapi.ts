import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "../endpoints/public-api/data-type";

export const publicAdminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getGroupUsersListApi: builder.query<MemberListApiResponce, void>({
      query: () => ({
        url: API_URLS.GET_ADMIN_LIST,
        method: "GET",
      }),
    }),

    deleteAdminUserApi: builder.mutation<void, string>({
      query: (id) => ({
        url: API_URLS.DELETE_OTHER_ADMIN(id),
        method: "DELETE",
      }),
    }),

    editAdminUser: builder.mutation({
      query: (body) => ({
        url: API_URLS.EDIT_ADMIN_USER_LIST,
        method: "POST",
        body,
      }),
    }),

    createAdminUser: builder.mutation({
      query: (body) => ({
        url: API_URLS.ADD_NEW_ADMIN,
        method: "POST",
        body,
      }),
    }),

  }),
});

export const { useGetGroupUsersListApiQuery, useDeleteAdminUserApiMutation, useEditAdminUserMutation, useCreateAdminUserMutation, } = publicAdminApi;
