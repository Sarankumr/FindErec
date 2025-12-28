import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

interface SchoolName {
    school_id: string;
    school_name: string;
}


export const schoolNameApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getSchoolName: builder.mutation<SchoolName[], { stateCode: string, schoolType: string, schoolCity: string }>({
        query: ({ stateCode, schoolType, schoolCity }) => {
            const url = API_URLS.GET_SCHOOL_NAME_API(stateCode, schoolType, schoolCity);
            
            // console.log("Request Payload:", { stateCode, schoolType, schoolCity });
            // console.log("Request URL:", url);
    
            return {
              url,
              method: "GET",
            };
          },
          transformResponse: (response: any) => {
            return response;
          },
    }),

    getAddress: builder.mutation<any, { id: any }>({
      query: ({ id }) => {
          const url = API_URLS.GET_SCHOOL_ADDRESS_API(id);
          
          // console.log("Request Payload:", { id });
          // console.log("Request URL:", url);
  
          return {
            url,
            method: "GET",
          };
        },
        transformResponse: (response: any) => {
          return response;
        },
  })

  }),
});

export const { useGetSchoolNameMutation, useGetAddressMutation } = schoolNameApi;
