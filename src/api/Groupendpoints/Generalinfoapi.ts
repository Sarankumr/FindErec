import { t } from 'i18next';
import { apiSlice } from '../apiSlice';

type GeneralInfoResponse = {
  status: string;
  data: any; 
};

type SaveGeneralInfoPayload = {
  [key: string]: any; 
};

export const generalInfoApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    saveGeneralInfo: builder.mutation<{ status: string; message?: string }, SaveGeneralInfoPayload>({
      query: (body) => ({
        url: 'group/erec-group-general',
        method: 'POST',
        body,
        transformResponse: (response: any) => {
          const data = response.data.data ?? response.data;
          return data
        },
      }),
    }),

    getGeneralInfo: builder.query<GeneralInfoResponse, string>({
      query: () => ({
        url: `group/erec-group-general`, 
        method: 'GET',
        transformResponse: (response: any) => {
          const data = response.data.data ?? response.data;
          return data
        },  
      }),
    }),
  }),
});


export const {
  useSaveGeneralInfoMutation,
  useGetGeneralInfoQuery,
} = generalInfoApi;