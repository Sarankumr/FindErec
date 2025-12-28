import { API_URLS } from "../../utils/apiUrls";
import { apiSlice } from "../apiSlice";

interface State {
  state_name: string;
  state_code: string;
}

interface City {
  label: string;
  value: string;
}

export const locationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStates: builder.query<State[], void>({
      query: () => ({
        url: API_URLS.GET_STATES_API,
      }),
      transformResponse: (response: { status: string; data?: { state_name: string; state_code: string }[] }) => {
        if (!response?.data || !Array.isArray(response.data)) {
          console.error("Invalid response format:", response);
          return [];
        }
        return response.data;
      },
    }),

    getCities: builder.mutation<City[], { stateCode: string }>({
      query: ({ stateCode }) => ({
        url: API_URLS.GET_CITIES_API(stateCode, 'general'),
        method: "GET",
      }),
      transformResponse: (response: { status: string; data?: { name: string }[] }) => {
        return response.map((city) => ({
          label: city.name,
          value: city.name,
        }));
      },
    }),

    getDistricts: builder.mutation<City[], { stateCode: string, schoolType: string }>({
      query: ({ stateCode, schoolType }) => ({
        url: API_URLS.GET_DISTRICTS_API(stateCode, schoolType),
        method: "GET",
      }),
      transformResponse: (response: { status: string; data?: { name: string }[] }) => {
        return response.map((district: { name: any; id: any; }) => ({
          label: district.name,
          value: district.id,
        }));
      },
    }),

  }),
});

export const { useGetStatesQuery, useGetCitiesMutation, useGetDistrictsMutation } = locationApi;
