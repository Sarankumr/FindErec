// store/registrationSlice.ts
import {createSlice, PayloadAction} from '@reduxjs/toolkit';

interface ChildMemberDetails {
  fullname: string;
  relationship: string;
  dateOfBirth: string;
  state: string;
  schooltype: string;
  city: string;
  school: string;
}

interface RegistrationState {
  setRegForm1Data: {
    fullname: string;
    username: string;
    password: string;
    email: string;
  };
  setRegForm2Data: {
    dateOfBirth: string;
    Addressline1: string;
    homeNo: string;
    zipCode: string;
    city: string;
    state: string;
    mobileNo: string;
    workNo: string;
  };
  setRegForm3Data: {
    fullname: string;
    dateOfBirth: string;
    Addressline1: string;
    zipCode: string;
    city: string;
    state: string;
    mobileNo: string;
    workNo: string;
    relationship: string;
  };
  setRegForm4Data: ChildMemberDetails[];
  setRegForm5Data: {
    contactname: string;
    relationship: string;
    homeNo: string;
    mobileNo: string;
    workNo: string;
  };
}

const initialState: RegistrationState = {
  setRegForm1Data: {fullname: '', username: '', password: '', email: ''},
  setRegForm2Data: {
    dateOfBirth: '',
    Addressline1: '',
    homeNo: '',
    zipCode: '',
    city: '',
    state: '',
    mobileNo: '',
    workNo: '',
  },
  setRegForm3Data: {
    fullname: '',
    dateOfBirth: '',
    Addressline1: '',
    zipCode: '',
    city: '',
    state: '',
    mobileNo: '',
    workNo: '',
    relationship: '',
  },
  setRegForm4Data: [],
  setRegForm5Data: {
    contactname: '',
    relationship: '',
    homeNo: '',
    mobileNo: '',
    workNo: '',
  },
};

const registrationSlice = createSlice({
  name: 'registration',
  initialState,
  reducers: {
    setRegForm1Data: (
      state,
      action: PayloadAction<{
        fullname: string;
        username: string;
        password: string;
        email: string;
      }>,
    ) => {
      state.setRegForm1Data = action.payload;
    },
    setRegForm2Data: (
      state,
      action: PayloadAction<{
        dateOfBirth: string;
        Addressline1: string;
        homeNo: string;
        zipCode: string;
        city: string;
        state: string;
        mobileNo: string;
        workNo: string;
      }>,
    ) => {
      state.setRegForm2Data = action.payload;
    },
    setRegForm3Data: (
      state,
      action: PayloadAction<{
        fullname: string;
        dateOfBirth: string;
        Addressline1: string;
        zipCode: string;
        city: string;
        state: string;
        mobileNo: string;
        workNo: string;
        relationship: string;
      }>,
    ) => {
      state.setRegForm3Data = action.payload;
    },
    setRegForm4Data: (
      state,
      action: PayloadAction<{
        fullname: string;
        relationship: string;
        dateOfBirth: string;
        state: string;
        schooltype: string;
        city: string;
        school: string;
      }>,
    ) => {
      state.setRegForm4Data.push(action.payload);
    },
    setRegForm5Data: (
      state,
      action: PayloadAction<{
        contactname: string;
        relationship: string;
        homeNo: string;
        mobileNo: string;
        workNo: string;
      }>,
    ) => {
      state.setRegForm5Data = action.payload;
    },
    resetRegistration: () => initialState,
  },
});

export const {
  setRegForm1Data,
  setRegForm2Data,
  setRegForm3Data,
  setRegForm4Data,
  setRegForm5Data,
  resetRegistration,
} = registrationSlice.actions;
export default registrationSlice.reducer;
