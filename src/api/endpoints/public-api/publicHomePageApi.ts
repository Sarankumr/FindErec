import { GroupDashboardData } from "../../../store/data-type";
import { API_URLS } from "../../../utils/apiUrls";
import { apiSlice } from "../../apiSlice";
import { CompanyData, TransactionResponse } from "./data-type";

export const publicHomeDetailsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPublicHomeDetails: builder.query<{ status: string; data: GroupDashboardData }, string>({
      query: (userId) => ({
        url: API_URLS.GET_PUBLIC_HOME_DETAILS(userId),
        method: "GET",
      }),
    }),
    getAdminHomeDetails: builder.query<{ status: string;  }, string>({
      query: (userId) => ({
        url: API_URLS.GET_ADMIN_HOME_DETAILS(userId),
        method: "GET",
      }),
    }),
    disableAccount: builder.mutation<{ status: string; message: string }, { userId: string }>({
      query: ({ userId }) => ({
        url: API_URLS.DISABLE_GROUP_ACCOUNT(userId),
        method: "POST",
      }),
    }),
    onGetTransactionDetails: builder.query<TransactionResponse, string>({
      query: (id) => ({
        url: API_URLS.GET_TRANSACTION_DETAILS(id),
        method: "GET",
      }),
    }),
    onGroupCancelMembership: builder.mutation<{ status: string; message: string }, { userId: string }>({
      query: ({ userId }) => ({
        url: API_URLS.DISABLE_GROUP_MEMBER_SHIP(userId),
        method: "POST",
      }),
    }),
    onFindUserRole: builder.query<{ status: string; message: string }, { userId: string }>({
      query: ( userId ) => ({
        url: API_URLS.GET_PERMISSION_INFO(userId),
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetPublicHomeDetailsQuery,
  useDisableAccountMutation,
  useGetAdminHomeDetailsQuery,
  useOnGetTransactionDetailsQuery,
  useOnGroupCancelMembershipMutation,
  useOnFindUserRoleQuery
} = publicHomeDetailsApi;
