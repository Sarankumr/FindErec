import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const login = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    loginUsers: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.LOGIN,
        method: "POST",
        body: data,
      }),
    })
  }),
});

export const { useLoginUsersMutation } = login;

