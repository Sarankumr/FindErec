import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export type GroupType = 'school' | 'district' | 'organization';
export type SchoolType = 'private' | 'public' | 'childcare' | 'charter' | 'college';

interface State {
  state_code: string;
  state_name: string;
}

interface District {
  id: string;
  name: string;
}

interface School {
  id: string;
  school_name: string;
}

interface GroupInfoPayload {
  option: GroupType;
  schoolType?: SchoolType; // Made optional as not all group types require schoolType
  schoolState?: string;
  schoolCity?: string;
  schoolName?: string;
  newSchoolStatus?: 0 | 1;
  new_school_name?: string;
  terms: 0 | 1;
  privacy: 0 | 1;
}

interface DistrictInfoPayload {
  option: 'district';
  districtState: string;
  districtCity: string;
  terms: 0 | 1;
  privacy: 0 | 1;
}

interface GroupInfoResponse {
  success: boolean;
  message?: string;
  data?: unknown; // Changed to unknown for better type safety
}

export const erecGroupApi = createApi({
  reducerPath: 'erecGroupApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://finderec.azurewebsites.net',
    prepareHeaders: (headers) => {
      // Add authentication tokens or other headers if needed
      return headers;
    },
  }),
  tagTypes: ['GroupInfo', 'States', 'Districts', 'Schools', 'DistrictInfo'],
  endpoints: (builder) => ({
    saveErecGroupInfo: builder.mutation<GroupInfoResponse, GroupInfoPayload>({
      query: (data) => ({
        url: '/api/group/erec-group-info-pre',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['GroupInfo'],
    }),

    saveDistrictInfo: builder.mutation<GroupInfoResponse, DistrictInfoPayload>({
      query: (data) => ({
        url: '/api/group/erec-group-info-pre',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['DistrictInfo'],
    }),

    fetchStates: builder.query<State[], void>({
      query: () => '/api/states',
      providesTags: ['States'],
    }),

    fetchDistricts: builder.query<District[], { stateCode: string; schoolType: SchoolType }>({
      query: ({ stateCode, schoolType }) => ({
        url: '/api/districts',
        params: { stateCode, schoolType },
      }),
      providesTags: ['Districts'],
    }),

    fetchSchools: builder.query<
      School[],
      { stateCode: string; schoolCity: string; schoolType: SchoolType }
    >({
      query: ({ stateCode, schoolCity, schoolType }) => ({
        url: '/api/schools',
        params: { stateCode, schoolCity, schoolType },
      }),
      providesTags: ['Schools'],
    }),

    saveOrganizationInfo: builder.mutation<GroupInfoResponse, GroupInfoPayload>({
      query: (data) => ({
        url: '/api/group/erec-group-info-pre',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['GroupInfo'],
    }),

    findDistrictAndCityIsValid: builder.query<any, { districtId: number  }>({
      query: ({ districtId }) => ({
        url: '/api/group/check-district-exist',
        params: {
          district_id: districtId
        },
      }),
      providesTags: ['DistrictInfo'],
    }),
  }),
});

export const {
  useSaveErecGroupInfoMutation,
  useSaveDistrictInfoMutation,
  useFetchStatesQuery,
  useLazyFetchDistrictsQuery,
  useLazyFetchSchoolsQuery,
  useSaveOrganizationInfoMutation,
  useFindDistrictAndCityIsValidQuery
} = erecGroupApi;