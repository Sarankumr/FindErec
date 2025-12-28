import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Contact } from "react-native-contacts/type";

interface GroupInfo {
  name: string;
  account_type: "group" | "district";
}

export enum UserRole {
  Admin = "SchoolAdministrator",
  Teacher = "Teacher",
  Student = "Student",
  Member = "Member",
  Staf = "Transportation Staff",
}

export type UserRoleType =
  | "SchoolAdministrator"
  | "Teacher"
  | "Student"
  | "Member"
  | "CoMember"
  | "Transportation Staff";

export interface AuthResponse {
  status: string;
  token: string;
  userId: number;
  userRole: UserRoleType;
}

export interface UserDetails {
  userId: number;
  userRole: UserRole;
  userName?: string;
  email?: string;
  phoneNumber?: string;
}

type ScreenType = "coMember" | "accountSummary" | "member" | string;

interface ContactNumber {
  label: "home" | "mobile" | "work";
  number: string | null;
  contactName: string;
  otherContact: Contact[];
}

interface ContactProps {
  PrimaryNumbers?: ContactNumber[];
  secondaryNumbers?: ContactNumber[];
}

export interface ContactGroup {
  title: "Member" | "Co-Member";
  type: "member" | "comember";
  contacts: ContactProps[];
}

export interface ContactNumberInfo {
  id: number;
  label: "home" | "mobile" | "work";
  number: string | null;
  otherContact: Contact[];
  contactName: string;
  type: "member" | "comember";
  title: "Member" | "Co-Member";
  numberType: "primary" | "secondary";
}
const nextScreenMap = {
  'member': 'coMember',
  'co-member': 'childMember',
  'child': 'emergencyContact',
  'contacts': 'specialAlert',
  'alerts': 'displaySetting',
  'settings': 'groupEmployer',
  'groups': 'infoSharing',
  'sharing': 'accountSummary',
  'account': 'paymentScreen'
} as const

type nextScreenMapType = typeof nextScreenMap;


export interface PreRegisterProps {
  status: boolean;
  completedSteps: nextScreenMapType[keyof nextScreenMapType];
  currentStep: nextScreenMapType[keyof nextScreenMapType];
  nextStep: nextScreenMapType[keyof nextScreenMapType];
  previousStep: nextScreenMapType[keyof nextScreenMapType];
};
interface AuthState {
  user: any;
  groupInfo: GroupInfo[];
  schoolList: { school_id: string; school_name: string }[];
  token: string | null;
  isLogInTrue: boolean;
  isUserLogIn: boolean;
  isLoggedIn: boolean;
  showWelcomeOnce: boolean;
  memberAndScreenType: {
    userType: string;
    screenType: ScreenType;
    screenTypeAction: "edit" | string;
  };
  isBiomatricStatus: boolean;
  appUserCredentials: {
    email: string;
    password: string;
    isRemembered?: boolean;
    attemptCounter?: number;
  };
  userRole: UserRoleType;
  contactList: Contact[];
  isBiometricPermission: boolean;
  findContactIsUpdate: ContactGroup[];
  checkContactNumberList: ContactNumberInfo[];
  isContactModalVisible: boolean;
  recentContacts: Contact[];
  userDetails?: UserDetails | null | undefined;
  memberEnrollmentData?: any;
  preRegisterStatus: boolean | undefined;
  onboardingStatus: boolean | undefined;
}

const initialState: AuthState = {
  userDetails: null,
  token: null,
  groupInfo: [],
  isLogInTrue: false,
  isUserLogIn: false,
  isLoggedIn: false,
  showWelcomeOnce: false,
  schoolList: [],
  memberAndScreenType: {
    userType: "",
    screenType: "",
    screenTypeAction: "",
  },
  isBiomatricStatus: false,
  appUserCredentials: {
    email: "",
    password: "",
    isRemembered: false,
    attemptCounter: 0,
  },
  contactList: [],
  userRole: undefined,
  isBiometricPermission: true,
  findContactIsUpdate: [],
  checkContactNumberList: [],
  isContactModalVisible: false,
  recentContacts: [],
  preRegisterStatus: false,
  onboardingStatus: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthState>) => {
      AsyncStorage.setItem("token", action.payload.token || "");
    },
    logout: (state) => {
      state.token = null;
      state.isLoggedIn = false;
      state.userRole = null;

      AsyncStorage.multiRemove(["token", "wasLoggedIn", "lastActivity"]);
    },
    loginState: (state) => {
      state.isLoggedIn = true;
      AsyncStorage.setItem("wasLoggedIn", "true");
      AsyncStorage.setItem("lastActivity", Date.now().toString());
    },
    setShowWelcomeOnce: (state, action: PayloadAction<boolean>) => {
      state.showWelcomeOnce = action.payload;
    },
    logoutState: (state) => {
      state.isLoggedIn = false;
      state.token = null;
      state.showWelcomeOnce = false;
      state.userRole = null;
      AsyncStorage.multiRemove(["token", "wasLoggedIn", "lastActivity"]);
    },
    loggedinState: (state) => {
      state.isLogInTrue = true;
    },
    setUserIsLoggedIn: (state) => {
      state.isUserLogIn = true;
    },
    setUserDetails: (state, action: PayloadAction<UserDetails>) => {
      state.userDetails = action.payload;
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
    },
    setGroupInfo: (state, action: PayloadAction<GroupInfo[]>) => {
      state.groupInfo = action.payload;
    },
    clearAuth: (state) => {
      state.userDetails = null;
      state.token = null;
      state.groupInfo = [];
      AsyncStorage.multiRemove(["token", "wasLoggedIn", "lastActivity"]);
    },
    setSchoolList: (
      state,
      action: PayloadAction<{ school_id: string; school_name: string }[]>
    ) => {
      state.schoolList = action.payload;
    },
    setMemberAndScreenType: (
      state,
      action: PayloadAction<{
        userType: string;
        screenType: ScreenType;
        screenTypeAction: string;
      }>
    ) => {
      state.memberAndScreenType = action.payload;
    },
    setIsBiomatricStatus: (state, action: PayloadAction<boolean>) => {
      state.isBiomatricStatus = action.payload;
    },
    setAppUserCredentials: (
      state,
      action: PayloadAction<{ email: string; password: string, isRemembered: boolean, attemptCounter: number }>
    ) => {
      state.appUserCredentials = action.payload;
    },
    setContactList: (state, action: PayloadAction<Contact[]>) => {
      state.contactList = action.payload;
    },
    setIsBiometricPermission: (state, action: PayloadAction<boolean>) => {
      state.isBiometricPermission = action.payload;
    },
    setUserRole: (state, action: PayloadAction<UserRole>) => {
      state.userRole = action.payload ?? null;
    },
    setFindContactIsUpdate: (state, action: PayloadAction<ContactGroup[]>) => {
      state.findContactIsUpdate = action.payload;
    },
    setCheckContactNumberList: (
      state,
      action: PayloadAction<ContactNumberInfo[]>
    ) => {
      state.checkContactNumberList = action.payload;
    },
    setContactModalVisible: (state, action: PayloadAction<boolean>) => {
      state.isContactModalVisible = action.payload;
    },
    setRecentContacts: (state, action: PayloadAction<Contact[]>) => {
      state.recentContacts = action.payload;
    },
    setMemberEnrollmentData: (state, action: PayloadAction<any>) => {
      state.memberEnrollmentData = action.payload;
    },
    setPreRegisterStatus: (state, action: PayloadAction<AuthState["preRegisterStatus"]>) => {
      state.preRegisterStatus = action.payload;
    },
    setOnboardingStatus: (state, action: PayloadAction<boolean>) => {
      state.onboardingStatus = action.payload;
    },
  },
});

export const {
  setUserRole,
  setIsBiometricPermission,
  setCredentials,
  setAppUserCredentials,
  setIsBiomatricStatus,
  logout,
  setContactList,
  loggedinState,
  setUserIsLoggedIn,
  loginState,
  setShowWelcomeOnce,
  logoutState,
  setUserDetails,
  setToken,
  setGroupInfo,
  clearAuth,
  setSchoolList,
  setMemberAndScreenType,
  setFindContactIsUpdate,
  setCheckContactNumberList,
  setContactModalVisible,
  setRecentContacts,
  setMemberEnrollmentData,
  setPreRegisterStatus,
  setOnboardingStatus
} = authSlice.actions;

export default authSlice.reducer;
