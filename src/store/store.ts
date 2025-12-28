import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import MMKVStorage from "react-native-mmkv-storage";

import { apiSlice } from "../api/apiSlice";
import { locationApi } from "../api/endpoints/locationApi";
import authReducer from "./authSlice";
import onboardingReducer from "./onboardingSlice";
import MemberPreRegReducer from "./MemberPreRegSlice";
import { erecGroupApi } from "../api/Groupendpoints/Erecinfoapi";
import stateReducer from "../api/Groupendpoints/Stateslice";
import groupAdminSlice from "./group-admin-slice";
import { postuserApi } from "../api/Groupendpoints/postusergetapi";
import groupUserSlice from "./group-user-slice";
import { generalInfoApi } from "../api/Groupendpoints/Generalinfoapi";
import { publicAdminApi } from "../api/Groupendpoints/Admingetapi";

const MMKV = new MMKVStorage.Loader().initialize();

// Redux Persist adapter for MMKVStorage with synchronous APIs
const reduxStorage = {
  setItem: (key: string, value: string): Promise<void> => {
    MMKV.setString(key, value);
    return Promise.resolve();
  },
  getItem: (key: string): Promise<string | null> => {
    const val = MMKV.getString(key);
    return Promise.resolve(val);
  },
  removeItem: (key: string): Promise<void> => {
    MMKV.removeItem(key);
    return Promise.resolve();
  },
};

const rootReducer = combineReducers({
  auth: authReducer,
  onboarding: onboardingReducer,
  memberForm: MemberPreRegReducer,
  states: stateReducer,
  groupAdmin: groupAdminSlice,
  groupUser: groupUserSlice,
  [apiSlice.reducerPath]: apiSlice.reducer,
  [locationApi.reducerPath]: locationApi.reducer,
  [erecGroupApi.reducerPath]: erecGroupApi.reducer,
  [postuserApi.reducerPath]: postuserApi.reducer,
  [generalInfoApi.reducerPath]: generalInfoApi.reducer,
  [publicAdminApi.reducerPath]: publicAdminApi.reducer,
});

const persistConfig = {
  key: "root",
  storage: reduxStorage,
  blacklist: ["isContactModalVisible", "memberDashboardDetails"], // Keep your blacklist for volatile slices
  whitelist: [
    "auth",
    "onboarding",
    "memberForm",
    "groupAdmin",
    "groupUser",
    "states",
    apiSlice.reducerPath,
    locationApi.reducerPath,
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const allMiddlewares = [
  apiSlice.middleware,
  locationApi.middleware,
  erecGroupApi.middleware,
  generalInfoApi.middleware,
  publicAdminApi.middleware,
];

const uniqueMiddlewares = Array.from(new Set(allMiddlewares));

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }).concat(uniqueMiddlewares),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
