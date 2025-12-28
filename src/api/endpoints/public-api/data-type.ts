
export interface MemberListApiParams {
    refID: string;
    accountType: 'public' | string;
    companyID: string;
    status: 'Active' | 'Inactive';
    filtervalue: 'FilterStudent' | 'FilterStaff';
}

export interface MemberData {
    m_first_name: string | null;
    m_last_name: string | null;
    c_first_name: string | null;
    c_last_name: string | null;
    child_first_name: string;
    child_last_name: string;
    grup: string;
    skool: string;
    member_id: string;
    security_code: string | null;
    enabled: string;
    created_dt: string
  }
  
export interface MemberListApiResponce {
    members: MemberData[];
    totalRecords: 0
}



export interface CompanyData {
    getCompany: GetCompany;
    schoolName: string;
  }
  
  export interface GetCompany {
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
  


  export interface TransactionResponse {
    status: string;
    data: {
      transactionDetails: TransactionDetails;
    };
  }
  
  export interface TransactionDetails {
    group_name: string;
    pay_purpose: string;
    regular_basis: string;
    total_members: string;
    base_cost: string;
    totalTax: number;
    proCharges: number;
    paid_amount: string;
    paid_via: string;
    date_time: string;
    trans_id: string;
    pay_type: string;
  }
  