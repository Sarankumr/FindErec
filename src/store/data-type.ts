export interface MemberInfo {
  member_id: string;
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
  mobile_contacts: string;
}

export interface LastLoginInfo {
  login_id: number;
  member_id: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
}

export interface CoMemberData {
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

export interface ChildMemberData {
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

export interface ChildData {
  firstName: string;
  lastName: string;
  middleName: string;
  age: string;
  id: number;
  schoolName: string;
}

export interface MemberGroup {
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

export interface Item {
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

export interface AccountSummaryResponce {
  memberInfo: MemberInfo;
  lastLoginInfo: LastLoginInfo;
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
  created_dt: string;
  created_by: string | null;
  updated_dt: string;
  updated_by: string | null;
  mobile_contacts: string;
}


export interface GroupAdminInitialState {
  groupDashboard?: GroupDashboardData;
  adminAdministratorDropdownList?: RoleOption;
}

export interface GroupUserInitialState {
  groupUserDashboard: GroupDashboardData | undefined;
}



interface IsGroupAdmin {
  group_admin_id: number;
  company_id: string;
  user_id: string;
  type: string;
  ref_id: string;
  first_name: string;
  last_name: string;
  title: string | null;
  phone: string;
  secondary_phone: string | null;
  ext: string | null;
  email: string;
  last_login: string;
  primary_admin: string;
  department: string | null;
  status: string;
  enabled: string;
  notify_login: string;
  created_by: string;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
}

interface GroupAccount {
  company_id: number;
  ref_id: string;
  district_id: string;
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
  approx_nr_employees: number | null;
  address_1: string;
  address_2: string | null;
  city: string;
  state_code: string;
  zip: string;
  zip_3: string;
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
  activation_date: string | null;
  plan_consume: string;
  balance_due: string;
  status: string;
  created_by: string;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string | null;
}

export interface PlanDetails {
  memcount: number;
  totalChildren: number;
  bill_id: number;
  type: string;
  plan_name: string;
  description: string;
  no_of_member: string;
  month: string | null;
  annual_price: string;
  member_price: string;
  monthly_price: string;
  promo_code: string | null;
  enabled: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
}


export interface PaymentTransaction {
  id: number;
  order_id: string;
  order_status: string;
  payer_id: string;
  payer_name: string;
  payer_email: string;
  payer_country: string;
  paid_amount: string;
  paid_amount_currency: string;
  transaction_id: string;
  transaction_status: string;
  payment_source: string;
  item_number: string;
  item_name: string;
  item_price: string;
  item_price_currency: string;
  first_name: string;
  last_name: string;
  member_id: string | null;
  group_name: string;
  group_id: string;
  type: string;
  bill_id: string;
  bill_type: string;
  bill_amount: string;
  tax_percent: string | null;
  app_charge: string | null;
  pay_type: string;
  created_by: string | null;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
}

export interface GroupAdmin {
  group_admin_id: number;
  company_id: string;
  user_id: string;
  type: string;
  ref_id: string;
  first_name: string;
  last_name: string;
  title: string;
  phone: string;
  secondary_phone: string | null;
  ext: string;
  email: string;
  last_login: string | null;
  primary_admin: string;
  department: string | null;
  status: string;
  enabled: string;
  notify_login: string;
  created_by: string;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
  role_id: string;
  role_name: string;
}


export interface GroupDashboardData {
  remainTotal: number;
  deleteMemberInterval: number;
  newMemberInterval: string;
  deletedMembership: number;
  loggedUserRole: string;
  groupAdminCount: number;
  groupUsersCount: number;
  totalStaffCount: number;
  totalChildCount: number;
  isGroupAdmin: IsGroupAdmin;
  getGroupAccount: GroupAccount;
  plans: PlanDetails;
  nextPlan: any; // You can replace `any` with a more specific type if known
  memcount: number;
  schoolCount: number;
  totalChildren: number;
  transaction: PaymentTransaction[]; // You can replace `any` with a more specific type if known
  otherAdminList: GroupAdmin[]; // Same here
  groupMemberLast7Days: number;
  childMemberLast7Days: number;
  totalDistrict7daysCount: number;
  totalSchoolWithGroups: number;
  districtMember7days: number;
  showCancelMembership: number;
  orderIdForCancel: any;
  pendingMemberships: number;
  totalPendingSchoolWithGroups: number;
  districtPending: number;
  totalDistrictPending: number;
  schoolGroupDeletedMemberships: number;
  districtSchoolDeletedMemberships: number;
  salesTax: string;
  processFee: string;
}



export interface RoleOption {
  key: string;
  value: string;
}



interface ContactBase {
  contact_id: number | string;
  member_id: string;
  first_name: string;
  last_name: string;
  relationship: string;
  type?: 'member' | 'comember';
  authorized_to_pick_up?: string;
  enabled?: string;
  is_modified?: string;
  modified_date?: string | null;
  is_deleted?: string;
  is_added_new?: string;
  created_by?: string | null;
  updated_by?: string | null;
  created_dt?: string;
  updated_dt?: string;
  email_work?: string | null;
  primary_phone_home?: string | null;
  primary_phone_mobile?: string | null;
  primary_phone_work?: string | null;
}

interface MemberContact extends ContactBase {
  co_member_id?: number;
  user_id?: string;
  middle_name?: string | null;
  email?: string;
  birthday?: string;
  age?: string;
  gender?: string;
  primary_address_line_1?: string;
  primary_address_line_2?: string;
  primary_city?: string;
  primary_state_code?: string;
  primary_zip?: string;
  secondary_address_line_1?: string | null;
  secondary_address_line_2?: string | null;
  secondary_city?: string | null;
  secondary_state_code?: string | null;
  secondary_zip?: string | null;
  secondary_phone_home?: string | null;
  secondary_phone_mobile?: string | null;
  secondary_phone_work?: string | null;
  secondary_email?: string | null;
  login_access?: string;
  same_as_member?: string;
  same_as_member_secondary?: string;
}

interface CoMemberContact extends ContactBase {
  user_id: string;
  middle_name?: string;
  email: string;
  security_code?: string | null;
  birthday: string;
  age: string;
  gender: string;
  primary_address_line_1: string;
  primary_address_line_2: string;
  primary_city: string;
  primary_state_code: string;
  primary_zip: string;
  secondary_address_line_1?: string | null;
  secondary_address_line_2?: string | null;
  secondary_city?: string | null;
  secondary_state_code?: string | null;
  secondary_zip?: string | null;
  secondary_phone_home?: string | null;
  secondary_phone_mobile?: string | null;
  secondary_phone_work?: string | null;
  secondary_email?: string | null;
  co_member_rel: string;
  member_rel_co: string;
  finish_registration: string;
  reg_date: string;
  update_date?: string | null;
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
  paid?: string | null;
  news_letter: string;
  revert_basic: string;
  is_in_grace_period: string;
  grace_period_start?: string | null;
  is_membership_cancel: string;
  qr_code: string;
  lock_screen_qr_code?: string;
}

export interface MemberContactsData {
  data(arg0: string, data: any): unknown;
  memberContacts: MemberContact[];
  coMemberContacts: CoMemberContact[];
}


export interface MemberTypeAPIBody {
  MemberApiBody: MemberApiBody;
  CoMemberApiBody: CoMemberApiBody;
  EmergencyApiBody: EmergencyApiBody;
}


export interface MemberApiBody {
  phone_mobile_country: any;
  phone_mobile_dial_code: any;
  phone_work_country: any;
  phone_work_dial_code: any;
  secondary_home_country: any;
  secondary_home_dial_code: any;
  secondary_mobile_country: any;
  secondary_mobile_dial_code: any;
  secondary_work_country: any;
  secondary_work_dial_code: any;
  phone_home_dial_code: any;
  phone_home_country: any;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  member_can_pick_children: boolean;
  address_line1: string;
  address_line2: string;
  email: string;
  secondary_address_1: string;
  userId: string | number;
  primary_phone: string;
  primary_phone_mobile: string;
  primary_number_work: string;
  secondary_phone: string;
  secondary_phone_mobile: string;
  secondary_number_work: string;
  primary_state_name: string;
  primary_state: string;
  secondary_state: string;
  secondary_city: string;
  city: string;
  zip_code: string;
  zip_code_secondary: string;
  confirm_password: string;
  access_code: string;

  // country ---
  primary_phone_country: string;
  primary_phone_dialcode: string;
  primary_phone_mobile_country: string;
  primary_phone_mobile_dialcode: string;
  primary_number_work_country: string;
  primary_number_work_dialcode: string;
  secondary_phone_country: string;
  secondary_phone_dialcode: string;
  secondary_phone_mobile_country: string;
  secondary_phone_mobile_dialcode: string;
  secondary_number_work_country: string;
  secondary_number_work_dialcode: string;
}

export interface CoMemberApiBody {
  primary_number_home_country: any;
  primary_number_home_dialcode: any;
  primary_number_mobile_country: any;
  primary_number_mobile_dialcode: any;
  primary_number_work_country: any;
  primary_number_work_dialcode: any;
  secondary_number_home_country: any;
  secondary_number_home_dialcode: any;
  secondary_phone_mobile_country: any;
  secondary_phone_mobile_dialcode: any;
  secondary_number_work_dialcode: any;
  phone_home_country: any;
  phone_home_dial_code: any;
  phone_mobile_country: any;
  phone_mobile_dial_code: any;
  phone_work_country: any;
  phone_work_dial_code: any;
  secondary_home_country: any;
  secondary_home_dial_code: any;
  secondary_mobile_country: any;
  secondary_mobile_dial_code: any;
  secondary_work_country: any;
  secondary_work_dial_code: any;
  userId: string;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  age: string;
  co_member_can_pick_children: boolean;
  co_member_relationship: string;
  member_relationship: string;
  email: string;
  enable_access_comember: string;
  password: string;
  primary_address_1: string;
  primary_address_2: string;
  primary_state: string;
  primary_city: string;
  primary_zip_1: string;
  primary_zip_2: string;
  same_as_primary: boolean;
  secondary_address_1: string;
  secondary_address_2: string;
  secondary_state: string;
  secondary_city: string;
  secondary_zip_1: string;
  secondary_zip_2: string;
  same_as_secondary: boolean;
  primary_number_home: string;
  primary_number_mobile: string;
  primary_number_work: string;
  secondary_number_home: string;
  secondary_number_mobile: string;
  secondary_number_work: string;
}

export interface EmergencyApiBody {
  userId: string | number | null;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  auth: string;
  relation: string;
  primary_phone: string;
  primary_phone_mobile: string;
  primary_number_work: string;
  memberType: 'member' | 'comember';
  editContactId?: string;
  primary_number_home: string;
  primary_number_mobile: string;
  secondary_number_home: string;
  secondary_number_mobile: string;
  secondary_number_work: string;
  primary_phone_country: string;
  primary_phone_dialcode: string;
  primary_phone_mobile_country: string;
  primary_phone_mobile_dialcode: string;
  primary_number_work_country: string;
  primary_number_work_dialcode: string;
  child_relations: any;
}



interface DashboardMemberInfo {
  member_id: string;
  user_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  email: string;
  security_code: string | null;
  birthday: string; // ISO date string
  age: string;
  gender: string;
  primary_address_line_1: string;
  primary_address_line_2: string | null;
  primary_city: string;
  primary_state_code: string;
  primary_zip: string;
  primary_phone_home: string | null;
  primary_phone_mobile: string | null;
  primary_phone_work: string | null;
  secondary_address_line_1: string | null;
  secondary_address_line_2: string | null;
  secondary_city: string | null;
  secondary_state_code: string | null;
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
  updated_dt: string | null;
  lock_screen_qr_code: string;
  mobile_contacts: string; // JSON stringified array?
  info_sharing_group: string | null;
  info_sharing_school: string | null;
  is_waived_alert: string;
  phone_home_country: string | null;
  phone_home_dial_code: string | null;
  phone_mobile_country: string | null;
  phone_mobile_dial_code: string | null;
  phone_work_country: string | null;
  phone_work_dial_code: string | null;
  secondary_home_country: string | null;
  secondary_home_dial_code: string | null;
  secondary_mobile_country: string | null;
  secondary_mobile_dial_code: string | null;
  secondary_work_country: string | null;
  secondary_work_dial_code: string | null;
  eff_date: string;
  renewal_date: string;
  profile_link: string;
}

interface DashboardCoMemberData {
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
  primary_phone_home: string | null;
  primary_phone_mobile: string | null;
  primary_phone_work: string | null;
  secondary_address_line_1: string | null;
  secondary_address_line_2: string | null;
  secondary_city: string | null;
  secondary_state_code: string | null;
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
  phone_home_country: string | null;
  phone_home_dial_code: string | null;
  phone_mobile_country: string | null;
  phone_mobile_dial_code: string | null;
  phone_work_country: string | null;
  phone_work_dial_code: string | null;
  secondary_home_country: string | null;
  secondary_home_dial_code: string | null;
  secondary_mobile_country: string | null;
  secondary_mobile_dial_code: string | null;
  secondary_work_country: string | null;
  secondary_work_dial_code: string | null;
}

interface DashboardItem {
  currency: string;
  price: number;
  annual_price: string;
  name: string;
  description: string;
  id: string;
  totalTax: number;
  proCharges: number;
  salesTax: string;
  processingFee: string;
}

export interface DashboardData {
  memberInfo: MemberInfo;
  lastLoginInfo: any | null;
  coMemberData: CoMemberData;
  childMemberData: any[]; // Array of objects, unknown structure
  childData: any[];
  memberGroups: any[];
  memberFee: number;
  memberFeeType: string;
  promotionGroupId: string | null;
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
  last_page_updated: string
}
