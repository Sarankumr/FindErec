import { Contact } from "react-native-contacts/type";



export interface ContactResponce {
        recordID: string;
        backTitle: string;
        company: string | null;
        emailAddresses: EmailAddress[];
        displayName: string;
        familyName: string;
        givenName: string;
        middleName: string;
        jobTitle: string;
        phoneNumbers: PhoneNumber[];
        hasThumbnail: boolean;
        thumbnailPath: string;
        isStarred: boolean;
        postalAddresses: PostalAddress[];
        prefix: string;
        suffix: string;
        department: string;
        birthday: Birthday;
        imAddresses: InstantMessageAddress[];
        urlAddresses: UrlAddress[];
        note: string;
}




export interface EmailAddress {
    label: string;
    email: string;
}

export interface PhoneNumber {
    label: string;
    number: string;
}

export interface PostalAddress {
    label: string;
    formattedAddress: string;
    street: string;
    pobox: string;
    neighborhood: string;
    city: string;
    region: string;
    state: string;
    postCode: string;
    country: string;
}

export interface InstantMessageAddress {
    username: string;
    service: string;
}

export interface Birthday {
    day: number;
    month: number;
    year: number;
}

export interface UrlAddress {
    url: string;
    label: string;
}


export type PermissionType = 'authorized' | 'limited' | 'denied' | 'undefined';





export interface MemberContact {
    co_member_id?: number;
    user_id?: string;
    member_id: string;
    contact_id?: string | number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email?: string;
    birthday?: string;
    age?: string;
    gender?: string;
    primary_address_line_1?: string;
    primary_address_line_2?: string;
    primary_city?: string;
    primary_state_code?: string;
    primary_zip?: string;
    primary_phone_home?: string;
    primary_phone_mobile?: string | null;
    primary_phone_work?: string | null;
    secondary_address_line_1?: string | null;
    secondary_address_line_2?: string | null;
    secondary_city?: string | null;
    secondary_state_code?: string | null;
    secondary_zip?: string;
    secondary_phone_home?: string | null;
    secondary_phone_mobile?: string | null;
    secondary_phone_work?: string | null;
    secondary_email?: string | null;
    login_access?: string;
    same_as_member?: string;
    same_as_member_secondary?: string;
    created_by?: string | null;
    updated_by?: string | null;
    created_dt?: string;
    updated_dt?: string;
    relationship?: string;
    type?: string;
    authorized_to_pick_up?: string;
    enabled?: string;
    is_modified?: string;
    modified_date?: string | null;
    is_deleted?: string;
    is_added_new?: string;
    email_work?: string | null;
  }
  
  export interface CoMemberContact {
    member_id: string;
    user_id: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
    email?: string;
    security_code?: string | null;
    birthday?: string;
    age?: string;
    gender?: string;
    primary_address_line_1?: string;
    primary_address_line_2?: string;
    primary_city?: string;
    primary_state_code?: string;
    primary_zip?: string;
    primary_phone_home?: string;
    primary_phone_mobile?: string | null;
    primary_phone_work?: string | null;
    secondary_address_line_1?: string;
    secondary_address_line_2?: string | null;
    secondary_city?: string;
    secondary_state_code?: string;
    secondary_zip?: string;
    secondary_phone_home?: string | null;
    secondary_phone_mobile?: string | null;
    secondary_phone_work?: string | null;
    secondary_email?: string | null;
    co_member_rel?: string;
    member_rel_co?: string;
    finish_registration?: string;
    enabled?: string;
    reg_date?: string;
    update_date?: string | null;
    grup?: string;
    skool?: string;
    account_renewed?: string;
    send_remainders?: string;
    pay_co_member?: string;
    comp_pay?: string;
    show_co_member?: string;
    display_mode?: string;
    public?: string;
    member_type?: string;
    member_can_pick_children?: string;
    co_member_can_pick_children?: string;
    last_page_updated?: string;
    masking?: string;
    paid?: string | null;
    news_letter?: string;
    revert_basic?: string;
    is_modified?: string;
    modified_date?: string | null;
    is_in_grace_period?: string;
    grace_period_start?: string | null;
    is_deleted?: string;
    is_added_new?: string;
    is_membership_cancel?: string;
    qr_code?: string;
    created_by?: string | null;
    updated_by?: string | null;
    created_dt?: string;
    updated_dt?: string;
    lock_screen_qr_code?: string;
    mobile_contacts?: string;
    contact_id?: string;
    relationship?: string;
  }
  
  export interface MemberContactsResponse {
    memberContacts: MemberContact[];
    coMemberContacts: CoMemberContact[];
  }
  


  export type UpdateContactIdType = 'member_primary_home' | 'member_primary_mobile' | 'member_primary_work' | 'member_secondary_home' | 'member_secondary_mobile' | 'member_secondary_work' | 'comember_primary_home' | 'comember_primary_mobile' | 'comember_primary_work' | 'comember_secondary_home' | 'comember_secondary_mobile' | 'comember_secondary_work' | 'emergency_member_primary_home' | 'emergency_member_primary_mobile' | 'emergency_member_primary_work' ;


  export interface ContactEntry {
    id: UpdateContactIdType;
    label: 'home' | 'mobile' | 'work';
    number: string;
    otherContact: Contact[];
    contactName: string;
    type: 'member' | 'comember';
    title: string;
    numberType: 'primary' | 'secondary';
    emergencyContactLabel?: 'home' | 'mobile' | 'work';
    emergencyContactType?: 'member' | 'coMember';
    emergencyContactData?: any;
    otherData?: any;
    selectedContact?: Contact;
  }

  export interface ContactChange {
    memberType: 'Member' | 'Co-Member' | 'Emergency Contact';
    contactType: 'Primary' | 'Secondary';
    label: 'home' | 'mobile' | 'work';
    oldName: string;
    oldNumber: string;
    newName: string;
    newNumber: string;
    id: UpdateContactIdType;
    updateNewContactDetails: Contact[];
    otherData: {
      id: string;
      label: 'home' | 'mobile' | 'work';
      number: string;
      otherContact: Array<unknown>;
      contactName: string;
      type: 'member' | 'comember';
      title: 'Member' | 'CoMember';
      numberType: 'primary' | 'secondary';
      emergencyContactType?: 'member' | 'coMember';
      emergencyContactLabel?: 'home' | 'mobile' | 'work';
      contact_id?: number | string;
    };
    deviceId: string;
  } 



  export interface removeCountryCode {
    number: string | null; 
    countyCode: string;
  }