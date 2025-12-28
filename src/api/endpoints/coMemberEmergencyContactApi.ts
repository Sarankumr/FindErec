import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";


export const coMemberEmergencyContactApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    coMemberEmergencyContact: builder.mutation<string, string>({
      query: (data) => ({
        url: API_URLS.ADD_EMERGENCY_CONTACT_API,
        method: "POST",
        body: data,
      }),
    }),

    deleteEmergencyContact: builder.mutation<{ success: boolean; message: string }, { contactID: string, userID: string }>({
      query: ({contactID , userID}) => {
        return {
          url: API_URLS.DELETE_EMERGENCYCONTACT_DETAILS(contactID, userID),
          method: "DELETE",
        }
      },
    }),
  }),
});

export const { useCoMemberEmergencyContactMutation, useDeleteEmergencyContactMutation } = coMemberEmergencyContactApi;

