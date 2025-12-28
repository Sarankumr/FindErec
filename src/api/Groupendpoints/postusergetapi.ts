import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

// Define interface matching your actual API response structure
interface UserApiResponse {
  status: string;
  data: {
    getPrimaryAdmin: {
      group_admin_id: number;
      company_id: string;
      user_id: string;
      type: string;
      ref_id: string;
      first_name: string;
      last_name: string;
      title: string;
      phone: string;
      secondary_phone: string | null;
      ext: string;
      email: string;
      last_login: string;
      primary_admin: string;
      department: string | null;
      status: string;
      enabled: string;
      notify_login: string;
      created_by: string;
      updated_by: string | null;
      created_dt: string;
      updated_dt: string;
    };
    getCompany: {
      name: string;
      new_school_status: string | null;
      ref_id: string;
      account_type: string;
    };
    schoolName: string;
    getGroupAccount: {
      final_registration: string;
    };
  };
}

interface EditUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  secondary_phone?: string | null;
  // Include other editable fields as needed
}

export const postuserApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUserList: builder.query<UserApiResponse, void>({
      query: () => ({
        url: API_URLS.GET_USER_LIST,
        method: "GET",
      }),
      // Add response transformation for debugging
      transformResponse: (response: UserApiResponse, meta) => {
        // console.log('API Response:', response);
        return response;
      },
      transformErrorResponse: (response: any) => {
        // console.log('API Error:', response);
        return response;
      },
      // Provide tags for caching (optional)
      providesTags: ['UserInfo'],
    }),

    editUser: builder.mutation<UserApiResponse, EditUserPayload>({
      query: (body) => ({
        url: API_URLS.EDIT_USER_LIST,
        method: "POST",
        body,
      }),
      // Invalidate cache after successful edit
      invalidatesTags: ['UserInfo'],
      // Add error handling
      transformErrorResponse: (response: any) => {
        // console.log('Edit Error:', response);
        return response;
      },
    }),
  }),
});

// Export hooks with proper typing
export const { 
  useGetUserListQuery,  
  useEditUserMutation 
} = postuserApi;