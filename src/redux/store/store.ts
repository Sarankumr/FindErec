import {configureStore} from '@reduxjs/toolkit';
import loremSlice from './reducers/loremSlice';
import registrationReducer from './reducers/registrationSlice';
import authReducer from './reducers/authSlice';

const store = configureStore({
  reducer: {
    lorem: loremSlice.reducer,
    auth: authReducer,
    registration: registrationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
