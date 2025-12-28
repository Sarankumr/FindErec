import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface OnboardingState {
  hasOnboarded: boolean,
}

const initialState: OnboardingState = { hasOnboarded: false };

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    hasOnboardedState: (state, action) => {
      state.hasOnboarded = action.payload;
    },
}

});

export const { hasOnboardedState } = onboardingSlice.actions;
export default onboardingSlice.reducer;
