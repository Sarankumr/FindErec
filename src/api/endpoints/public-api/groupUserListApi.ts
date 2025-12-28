import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { MemberListApiParams, MemberListApiResponce } from "./data-type";

export const publicMemberListApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getGroupUsersListApi: builder.query<MemberListApiResponce, MemberListApiParams>({
            query: () => ({
                url: API_URLS.GET_GROUP_USER_LIST,
                method: "GET",
            })
        }),
        addNewGroupApi: builder.mutation({
            query: (apiBoday) => {
                return {
                    url: API_URLS.ADD_NEW_GROUP_USER_LIST,
                    method: "POST",
                    body: apiBoday
                }
            },
        }),
        editNewGroupApi: builder.mutation({
            query: (apiBoday) => {
                return {
                    url: API_URLS.EDIT_GROUP_USER_LIST,
                    method: "POST",
                    body: apiBoday
                }
            },
        }),
        deleteGroupApi: builder.mutation({
            query: (user_id) => {
                return {
                    url: API_URLS.DELETE_GROUP_USER_LIST(user_id),
                    method: "DELETE",
                }
            },
        }),
        getAdminGroupUsersListApi: builder.query({
            query: () => ({
                url: API_URLS.GET_GROUP_USER_LIST,
                method: "GET",
            })
        }),
    }),
});

export const {
    useGetGroupUsersListApiQuery,
    useAddNewGroupApiMutation,
    useEditNewGroupApiMutation,
    useDeleteGroupApiMutation,
    useGetAdminGroupUsersListApiQuery,
} = publicMemberListApi;

