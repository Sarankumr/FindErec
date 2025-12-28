import { MemberDetailsProps } from "../../../screens/homeScreens/component/member-details";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { CustomListAllMemberData, GroupCustomListResponse } from "./data-type";

export const publicMemberListApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getCustomListApi: builder.query<GroupCustomListResponse, any>({
            query: () => ({
                url: API_URLS.GET_GROUP_USER_CUSTOM_LIST,
                method: "GET",
            }),
        }),
        deleteCustomListApi: builder.mutation<any, string>({
            query: (id: string) => ({
                url: API_URLS.GET_GROUP_USER_DELETE_CUSTOM_LIST(id),
                method: "DELETE",
            }),
        }),
        getAllMeberListCustomApi: builder.query<{ data: { member: CustomListAllMemberData }  }, any>({
            query: ({ refID, companyID, accountType }) => {
                return {
                    url: API_URLS.GET_CUSTOM_LIST_FULL_MEMBER(refID, accountType, companyID),
                    method: "GET",
                }
            },
        }),
        postAddNewMeberCustomList: builder.mutation<{ data: { member: CustomListAllMemberData }  }, any>({
            query: (apibody) => {
                return {
                    url: API_URLS.ADD_CUSTOM_LIST,
                    method: "POST",
                    body: apibody
                }
            },
        }),
        updataMemeberCustomList: builder.mutation<{ data: { member: CustomListAllMemberData }  }, any>({
            query: (apibody) => {
                return {
                    url: API_URLS.UPDATA_CUSTOM_LIST,
                    method: "POST",
                    body: apibody
                }
            },
        }),
    }),
});

export const {
    useGetCustomListApiQuery,
    useDeleteCustomListApiMutation,
    useGetAllMeberListCustomApiQuery,
    usePostAddNewMeberCustomListMutation,
    useUpdataMemeberCustomListMutation
} = publicMemberListApi;