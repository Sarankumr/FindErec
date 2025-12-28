import { apiSlice } from "../apiSlice";

interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchUserProfile: builder.query<UserProfile, void>({
      query: () => "/user/profile",
      providesTags: ["User"],
    }),
    updateUserProfile: builder.mutation<UserProfile, Partial<UserProfile>>({
      query: (data) => ({
        url: "/user/profile",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useFetchUserProfileQuery, useUpdateUserProfileMutation } = userApi;
