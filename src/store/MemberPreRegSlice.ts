import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AccountSummaryResponce, DashboardData, GetMemberEmergencyContactProps, MemberContactsData, MemberTypeAPIBody } from './data-type';
import { CoMemberContact } from '../screens/contact/data-type';

// Define interfaces (assuming AccountSummaryResponce is similar to MemberProfile)
interface EnrollmentResponse {
  status: string;
  data?: {
    userId?: string;
    token?: string;
    primary_phone?: string;
    first_name: string;
  middle_name: string | null;
  last_name: string;
    // Add other fields returned by memberEnrollment API as needed
  };
  message?: string;
}
interface MemberInfo {
  member_id: string;
  mobile_contacts?: string;
  user_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  email: string;
  security_code: string | null;
  birthday: string;
  age: string;
  gender: string;
  primary_address_line_1: string;
  primary_address_line_2: string | null;
  primary_city: string;
  primary_state_code: string;
  primary_zip: string;
  primary_phone_home: string;
  primary_phone_mobile: string;
  primary_phone_work: string | null;
  secondary_address_line_1: string;
  secondary_address_line_2: string | null;
  secondary_city: string;
  secondary_state_code: string;
  secondary_zip: string;
  secondary_phone_home: string | null;
  secondary_phone_mobile: string | null;
  secondary_phone_work: string | null;
  secondary_email: string | null;
  co_member_rel: string;
  member_rel_co: string;
  finish_registration: string;
  enabled: string;
  reg_date: string;
  update_date: string | null;
  grup: string;
  skool: string;
  account_renewed: string;
  send_remainders: string;
  pay_co_member: string;
  comp_pay: string;
  show_co_member: string;
  display_mode: string;
  public: string;
  member_type: string;
  member_can_pick_children: string;
  co_member_can_pick_children: string;
  last_page_updated: string;
  masking: string;
  paid: string | null;
  news_letter: string;
  revert_basic: string;
  is_modified: string;
  modified_date: string | null;
  is_in_grace_period: string;
  grace_period_start: string | null;
  is_deleted: string;
  is_added_new: string;
  is_membership_cancel: string;
  qr_code: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
  lock_screen_qr_code: string;
  eff_date: string;
  renewal_date: string;
  profile_link: string;
  primary_state_name: string;
}

interface CoMemberData {
  co_member_id: number;
  user_id: string | null;
  member_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  email: string;
  birthday: string;
  age: string;
  gender: string;
  primary_address_line_1: string;
  primary_address_line_2: string | null;
  primary_city: string;
  primary_state_code: string;
  primary_zip: string;
  primary_phone_home: string;
  primary_phone_mobile: string;
  primary_phone_work: string | null;
  secondary_address_line_1: string;
  secondary_address_line_2: string | null;
  secondary_city: string;
  secondary_state_code: string;
  secondary_zip: string;
  secondary_phone_home: string | null;
  secondary_phone_mobile: string | null;
  secondary_phone_work: string | null;
  secondary_email: string | null;
  login_access: string;
  same_as_member: string;
  same_as_member_secondary: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
}

interface ChildMemberData {
  child_id: number;
  member_id: string;
  child_first_name: string;
  child_middle_name: string;
  child_last_name: string;
  relationship: string;
  child_birthday: string;
  age: string;
  state_code: string | null;
  school_type: string | null;
  city: string | null;
  district_id: string | null;
  school_id: string | null;
  special_alert_message: string | null;
  enabled: string;
  is_modified: string;
  modified_date: string;
  joined_on: string;
  is_deleted: string;
  is_added_new: string;
  is_pending: string;
  requested_date: string | null;
  is_school_updated: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
  state_name: string | null;
  district_name: string | null;
  school_name: string | null;
}

interface ChildData {
  firstName: string;
  lastName: string;
  middleName: string;
  age: string;
  id: number;
  schoolName: string;
}

interface MemberGroup {
  company_id: string;
  ref_id: string | null;
  district_id: string | null;
  account_type: string;
  name: string;
  contact_person: string | null;
  contact_phone: string | null;
  contact_phone_ext: string | null;
  contact_email: string | null;
  secondary_contact_person: string | null;
  secondary_contact_phone: string | null;
  secondary_contact_phone_ext: string | null;
  secondary_contact_email: string | null;
  other_contact_person: string | null;
  other_contact_phone: string | null;
  other_contact_phone_ext: string | null;
  other_contact_email: string | null;
  approx_nr_employees: string | null;
  address_1: string;
  address_2: string | null;
  city: string;
  state_code: string;
  zip: string;
  zip_3: string | null;
  phone: string;
  secondary_phone: string | null;
  ext: string | null;
  fax: string | null;
  same_as_address: string;
  billing_address_1: string | null;
  billing_address_2: string | null;
  billing_city: string | null;
  billing_state: string | null;
  billing_zip: string | null;
  billing_zip_3: string | null;
  billing_phone: string | null;
  billing_secondary_phone: string | null;
  billing_ext: string | null;
  billing_fax: string | null;
  plan_id: string;
  promotion_start_date: string | null;
  promotion_end_date: string | null;
  agent: string | null;
  pay: string;
  waive_bal: string;
  enabled: string;
  charity: string;
  required_id: string;
  acc_ref_id: string | null;
  acc_rep_type: string | null;
  type: string;
  website: string | null;
  terms_conditions: string;
  privacy: string;
  new_school_status: string | null;
  school_created_by: string | null;
  is_membership_cancel: string;
  last_page_updated: string;
  final_registration: string;
  activation_date: string;
  plan_consume: string;
  balance_due: string;
  status: string;
  created_by: string;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string | null;
  promotion?: string;
  promotion_name: string;
}

interface Item {
  currency: string;
  price: number;
  annual_price: number;
  name: string;
  description: string;
  id: string;
  totalTax: number;
  proCharges: number;
  salesTax: string;
  processingFee: string;
}

interface MemberProfile {
  memberInfo: MemberInfo;
  lastLoginInfo: {
    login_id: number;
    member_id: string;
    created_by: string | null;
    updated_by: string | null;
    created_dt: string;
    updated_dt: string;
  };
  coMemberData: CoMemberData;
  childMemberData: ChildMemberData[];
  childData: ChildData[];
  memberGroups: MemberGroup[];
  memberFee: number;
  memberFeeType: string;
  promotionGroupId: string;
  planGroupId: string | null;
  groupPayingId: string | null;
  clientID: string;
  item: Item;
  paymentSuccess: string;
  isBasicToPremium: number;
  promotionGroupIdDeleted: string;
  planGroupIdDeleted: string;
  promotionGroupIdAddedNew: string;
  planGroupIdAddedNew: string;
  isMembershipDowngraded: number;
  isUserCanDowngrade: number;
  isUserInGracePeriod: number;
  showCancelMembership: number;
  orderIdForCancel: string | null;
}

// Define interface for onSelectedContact
interface OnSelectedContact {
  screenName: string;
  fieldType: string;
  mobileNo: string;
}

// Define interface for the slice state
export interface MemberFormState {
  memberData: Partial<MemberInfo>;
  coMemberData: Partial<CoMemberData>;
  infoSharing: string;
  infoSharingSchool: string;
  onSelectedContact: OnSelectedContact;
  userAccountSummaryDetails: AccountSummaryResponce | undefined;
  getMemberEmergencyContact: MemberContactsData | undefined;
  addEmergencyContact: Array<MemberContactsData>
  memberTypeAPIBody: MemberTypeAPIBody | undefined;
  coMemberUserDetails: CoMemberData | undefined;
  memberDashboardDetails: DashboardData | undefined;
  enrollmentResponse: any;
  submittedFormValues: any;
}



const initialState: MemberFormState = {
  memberData: {
    address_line1: '',
    address_line2: '',
    primary_state: '',
    primary_stateValue: '',
    city: '',
    zip_code: '',
    zip_code2: '',
    secondary_address_line1: '',
    secondary_address_line2: '',
    secondary_state: '',
    secondary_stateValue: '',
    secondary_city: '',
    secondary_zip_code: '',
    secondary_zip_code2: '',
  },
  coMemberData: {
    firstName: '',
    lastName: '',
  },
  infoSharing: "1",
  infoSharingSchool: "1",
  onSelectedContact: {
    screenName: '',
    fieldType: '',
    mobileNo: ''
  },
  userAccountSummaryDetails: undefined,
  getMemberEmergencyContact: undefined,
  addEmergencyContact: [],
  memberTypeAPIBody: undefined,
  coMemberUserDetails: undefined,
  memberDashboardDetails: undefined,
  enrollmentResponse: null,
  submittedFormValues: null,
};

const formSlice = createSlice({
  name: 'memberForm',
  initialState,
  reducers: {
    saveMemberData: (state, action: PayloadAction<Partial<MemberInfo>>) => {
      state.memberData = action.payload;
    },
    setOnSelectedContact: (state, action: PayloadAction<OnSelectedContact>) => {
      state.onSelectedContact = action.payload;
    },
    infoSharingButton: (state, action: PayloadAction<string>) => {
      state.infoSharing = action.payload;
    },
    infoSharingSchoolButton: (state, action: PayloadAction<string>) => {
      state.infoSharingSchool = action.payload;
    },
    resetMemberForm: () => initialState,
    setUserAccountSummaryDetails: (state, action: PayloadAction<AccountSummaryResponce>) => {
      state.userAccountSummaryDetails = action.payload;
    },
    setGetMemberEmergencyContacts: (state, action: PayloadAction<MemberContactsData>) => {
      state.getMemberEmergencyContact = action.payload;
    },
    setAddEmergencyContact: (state, action: PayloadAction<Array<MemberContactsData>>) => {
      state.addEmergencyContact = action.payload;
    },
    setMemberTypeAPIBody: (state, action: PayloadAction<MemberTypeAPIBody>) => {
      state.memberTypeAPIBody = action.payload;
    },
    setCoMemberUserDetails: (state, action: PayloadAction<CoMemberContact>) => {
      state.coMemberUserDetails = action.payload;
    },
    setMemberDashboardDetails: (state, action) => {
      state.memberDashboardDetails = { ...state.memberDashboardDetails, ...action.payload };
    },
    saveEnrollmentResponse: (state, action: PayloadAction<any>) => {
      state.enrollmentResponse = action.payload; // New reducer to store response
    },
    saveSubmittedFormValues: (state, action: PayloadAction<any>) => {
      state.submittedFormValues = action.payload; // New reducer to store form values
    },
  },
});

export const {
  saveMemberData,
  infoSharingButton,
  infoSharingSchoolButton,
  setOnSelectedContact,
  resetMemberForm,
  setUserAccountSummaryDetails,
  setGetMemberEmergencyContacts,
  setAddEmergencyContact,
  setMemberTypeAPIBody,
  setCoMemberUserDetails,
  setMemberDashboardDetails,
  saveEnrollmentResponse,
  saveSubmittedFormValues,
} = formSlice.actions;

export default formSlice.reducer;