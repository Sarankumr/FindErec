import { apiSlice } from '../apiSlice';

export const userInfoApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    saveUserInfo: builder.mutation({
      query: ({ body, userId }) => ({
        url: '/group/erec-group-admin-pre',
        method: 'POST',
        body: body,
        params: userId ? { userId } : null,
      }),
    }),
  }),
});

export const { useSaveUserInfoMutation } = userInfoApi;
