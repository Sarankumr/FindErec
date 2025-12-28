import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

export const groupPlanPromotionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // memberEnrollment: builder.mutation<string, string>({
    //   query: (data) => ({
    //     url: API_URLS.ADD_MEMBER_ENROLLMENT_API,
    //     method: "POST",
    //     body: data,
    //   }),
    // }),
    getPlanPromotionLists: builder.query<{data: any}, string>({
      query: (data) => ({
        url: API_URLS.GET_PLAN_PROMOTION_LISTS(data),
        method: "GET",
      }),
    }),
  }),
});

export const { 
  useGetPlanPromotionListsQuery
} = groupPlanPromotionApi;
