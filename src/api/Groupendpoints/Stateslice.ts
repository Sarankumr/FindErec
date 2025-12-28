import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_URLS } from '../../utils/apiUrls';


const ApiBaseUrl = API_URLS.BASE_URL;
// Fetch States
export const fetchStates = createAsyncThunk(
  'states/fetchStates',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ApiBaseUrl}states`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch states');
    }
  }
);

// Fetch Districts
export const fetchDistricts = createAsyncThunk(
  'states/fetchDistricts',
  async ({ stateCode, schoolType }: { stateCode: string; schoolType: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ApiBaseUrl}city-districts`, {
        params: {
          schoolState: stateCode,
          schoolType: schoolType
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch districts');
    }
  }
);

// Fetch Schools
export const fetchSchools = createAsyncThunk(
  'states/fetchSchools',
  async ({ stateCode, schoolCity, schoolType }: {
    stateCode: string;
    schoolCity: string;
    schoolType: string
  }, { rejectWithValue }) => {


    // console.log("Actual API parameters:", {
    //   stateCode,
    //   schoolCity,
    //   schoolType
    // });

    try {
      const response = await axios.get(`${ApiBaseUrl}schools`, {
        params: {
          state: stateCode,
          schoolCity,
          schoolType,
        },
      });
      // console.log("API Response:", {
      //   config: response.config,
      //   data: response.data
      // });
      return response.data;
    } catch (error) {
      console.error("API Error:", {
        message: error.message,
        response: error.response?.data,
        request: error.config
      });
      return rejectWithValue(error.response?.data || 'Failed to fetch schools');
    }
  }
);

// Fetch Cities
export const fetchCities = createAsyncThunk(
  'states/fetchCities',
  async ({ stateCode, optionValue = 'general' }: { stateCode: string; optionValue?: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ApiBaseUrl}cities`, {
        params: {
          state: stateCode,
          optionValue: optionValue
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch cities');
    }
  }
);


export const fetchCitiesOfDistrict = createAsyncThunk(
  'states/fetchCitiesOfDistrict',
  async (stateCode: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ApiBaseUrl}districts`, {
        params: {
          state: stateCode
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch district cities');
    }
  }
);


export const fetchOrganizationCities = createAsyncThunk(
  'states/fetchOrganizationCities',
  async ({ stateCode, optionValue = 'group' }: { stateCode: string, optionValue?: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${ApiBaseUrl}cities`, {
        params: { state: stateCode, optionValue } 
      });
      // console.log('fetchOrganizationCities', response);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch organization cities');
    }
  }
);



interface StateSlice {
  states: any[];
  districts: any[];
  schools: any[];
  cities: any[];
  districtCities: any[];
  loadingDistrictCities: boolean;
  loading: boolean;
  loadingStates: boolean;
  loadingDistricts: boolean;
  loadingSchools: boolean;
  loadingCities: boolean;
  error: string | null;
  selectedState: string | null;
  selectedSchoolType: string | null;
  selectedDistrictId: string | null;
  selectedStateName: string | null;
  selectedCity: string | null;
  districtType: string;
  organizationCities: any[];
  loadingOrganizationCities: boolean;
}

const initialState: StateSlice = {
  states: [],
  districts: [],
  schools: [],
  cities: [],
   districtCities: [],
  loadingDistrictCities: false,
  loading: false,
  loadingStates: false,
  loadingDistricts: false,
  loadingSchools: false,
  loadingCities: false,
  error: null,
  selectedState: null,
  selectedSchoolType: null,
  selectedDistrictId: null,
  selectedStateName: null,
  selectedCity: null,
  organizationCities: [],
  loadingOrganizationCities: false,
  districtType: null,
};

const stateSlice = createSlice({
  name: 'states',
  initialState,
  reducers: {
    setSelectedState: (state, action) => {
      // console.log('setSelectedState payload:', action.payload);
      state.selectedState = action.payload.code;
      state.selectedStateName = action.payload.name;
    },

    setSelectedCity: (state, action) => {
      state.selectedCity = action.payload;
    },
    setSchoolType: (state, action) => {
      state.selectedSchoolType = action.payload;
    },
    setSelectedDistrictId: (state, action) => {
      state.selectedDistrictId = action.payload;
    },
    clearDistricts: (state) => {
      state.districts = [];
    },
    clearSchools: (state) => {
      state.schools = [];
    },
    clearSelection: (state) => {
      state.selectedState = null;
      state.selectedStateName = null;
      state.selectedCity = null;
    },
    setOrganizationCities: (state, action) => {
      state.organizationCities = action.payload;
    },
    setLoadingOrganizationCities: (state, action) => {
      state.loadingOrganizationCities = action.payload; 
    },
    setDistrictType: (state, action) => {
      state.districtType = action.payload;
    },
   
  },
  extraReducers: (builder) => {
    builder
      // States
      .addCase(fetchStates.pending, (state) => {
        state.loadingStates = true;
        state.error = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.loadingStates = false;
        state.states = action.payload.data || action.payload;
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.loadingStates = false;
        state.error = action.payload as string;
      })

      // Districts
      .addCase(fetchDistricts.pending, (state) => {
        state.loadingDistricts = true;
        state.error = null;
      })
      .addCase(fetchDistricts.fulfilled, (state, action) => {
        state.loadingDistricts = false;
        state.districts = action.payload.data || action.payload;
      })
      .addCase(fetchDistricts.rejected, (state, action) => {
        state.loadingDistricts = false;
        state.error = action.payload as string;
      })

      // Schools
      .addCase(fetchSchools.pending, (state) => {
        state.loadingSchools = true;
        state.error = null;
      })
     .addCase(fetchSchools.fulfilled, (state, action) => {
    state.loadingSchools = false;
    state.schools = action.payload?.data || action.payload || [];
  })

      .addCase(fetchSchools.rejected, (state, action) => {
        state.loadingSchools = false;
        state.error = action.payload as string;
      })
    
      // Cities
      .addCase(fetchCities.pending, (state) => {
        state.loadingCities = true;
        state.error = null;
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.loadingCities = false;
        state.cities = action.payload.data || action.payload;
      })
      .addCase(fetchCities.rejected, (state, action) => {
        state.loadingCities = false;
        state.error = action.payload as string;
      })

      // District Cities
    .addCase(fetchCitiesOfDistrict.pending, (state) => {
      state.loadingDistrictCities = true;
      state.error = null;
    })
    .addCase(fetchCitiesOfDistrict.fulfilled, (state, action) => {
      state.loadingDistrictCities = false;
      state.districtCities = action.payload.data || action.payload;
    })
    .addCase(fetchCitiesOfDistrict.rejected, (state, action) => {
      state.loadingDistrictCities = false;
      state.error = action.payload as string;
    })

    // Organization Cities
    .addCase(fetchOrganizationCities.pending, (state) => {
      state.loadingOrganizationCities = true;
      state.error = null;
    })
    .addCase(fetchOrganizationCities.fulfilled, (state, action) => {
      state.loadingOrganizationCities = false;
      state.organizationCities = action.payload.data || action.payload;
    })
    .addCase(fetchOrganizationCities.rejected, (state, action) => {
      state.loadingOrganizationCities = false;
      state.error = action.payload as string;
    });
  }
});

export const {
  setSelectedState,
  setSelectedCity,
  setSchoolType,
  setSelectedDistrictId,
  clearDistricts,
  clearSchools,
  clearSelection,
  setDistrictType,      
  
} = stateSlice.actions;

export default stateSlice.reducer;