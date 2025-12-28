export interface GroupCustomListResponse {
    groupUserId: number;
    customList: CustomListItem[];
    totalRecords: number;
    columnsList: TableColumn[];
  }
  
  export interface CustomListItem {
    list_id: number;
    group_user_id: string;
    list_name: string;
    member_ids: string;
    child_ids: string;
    table_config: string; // stored as JSON string
    created_dt: string;
    updated_dt: string;
  }
  
  export interface TableColumn {
    label: string;
    name: string;
    visible: boolean;
  }
  



  export interface CustomListAllMemberData {
    c_email: string | null;
    c_first_name: string | null;
    c_last_name: string | null;
    child_first_name: string;
    child_id: string;
    child_last_name: string;
    m_email: string;
    m_first_name: string;
    m_last_name: string;
    member_id: string;
    relationship: string;
    security_code: string | null;
    user_type: 'member' | 'child';
  }
  

  


  // Interface for the getCompany data
interface Company {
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
  same_as_address: "0" | "1";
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
  pay: "0" | "1";
  waive_bal: "0" | "1";
  enabled: "0" | "1";
  charity: "0" | "1";
  required_id: "0" | "1";
  acc_ref_id: string | null;
  acc_rep_type: string | null;
  type: string;
  website: string | null;
  terms_conditions: "0" | "1";
  privacy: "0" | "1";
  new_school_status: string | null;
  school_created_by: string | null;
  is_membership_cancel: "0" | "1";
  last_page_updated: string;
  final_registration: "0" | "1";
  activation_date: string;
  plan_consume: string;
  balance_due: string;
  status: string;
  created_by: string;
  updated_by: string | null;
  created_dt: string;
  updated_dt: string;
  state_name: string;
}

// Interface for the inner data object containing getCompany and schoolName
export interface GeneralInfoData {
  getCompany: Company;
  schoolName: string;
}

// Interface for the transformed response
export interface GeneralInfoResponse {
  data: {
    status: string;
    data: GeneralInfoData;
  };
}

// Type for the useGeneralInfoQuery hook result
type UseGeneralInfoQueryResult = {
  data?: GeneralInfoResponse;
  isLoading: boolean;
  // Add other properties as needed (e.g., error, isFetching)
};