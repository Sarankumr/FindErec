export interface MemberRegistrationFormValues {
  // Personal Information
  firstName: string;
  lastName: string;
  gender: string; // '1' = Male, '2' = Female, '3' = Other
  dateOfBirth: string; // Format: MM-DD-YYYY
  age: string;
  email: string;
  pickup: string; // '0' = No, '1' = Yes, '2' = Maybe
  
  // Security
  setPassword: string;
  confirmPassword: string;
  setSacode: string;
  confirmSacode: string;
  passwordVisible: boolean;
  confirmPasswordVisible: boolean;
  
  // Primary Address
  addressLine1: string;
  addressLine2: string;
  state: string;
  stateCode: string;
  city: string;
  cityCode: string;
  zipcode: string;
  zipcode2: string;
  
  // Secondary Address
  showSecondaryAddress: boolean;
  secondaryAddressLine1: string;
  secondaryAddressLine2: string;
  secondaryState: string;
  secondaryStateCode: string;
  secondaryCity: string;
  secondaryCityCode: string;
  secondaryZipcode: string;
  secondaryZipcode2: string;
  
  // Contact toggles
  showSecondaryContact: boolean;
  showSecondaryNumbers: boolean;
  
  // Primary Contact Numbers
  homeContact: string;
  mobileContact: string;
  workContact: string;
  primaryPhoneCountry: string;
  primaryPhoneDialcode: string;
  primaryWorkCountry: string;
  primaryWorkDialcode: string;
  primaryHomeCountry: string;
  primaryHomeDialcode: string;
  
  // Secondary Contact Numbers
  secondaryHomeContact: string;
  secondaryMobileContact: string;
  secondaryWorkContact: string;
  secondaryWorkCountry: string;
  secondaryWorkDialcode: string;
  secondaryMobileCountry: string;
  secondaryMobileDialcode: string;
  secondaryHomeCountry: string;
  secondaryHomeDialcode: string;
  
  // Validation flags
  isHomeContactValid: boolean;
  
  // API field mappings (for backward compatibility)
  primary_phone_country?: string;
  primary_phone_dialcode?: string;
  primary_phone_mobile_country?: string;
  primary_phone_mobile_dialcode?: string;
  primary_number_work_country?: string;
  primary_number_work_dialcode?: string;
  secondary_phone_country?: string;
  secondary_phone_dialcode?: string;
  secondary_phone_mobile_country?: string;
  secondary_phone_mobile_dialcode?: string;
  secondary_number_work_country?: string;
  secondary_number_work_dialcode?: string;
  isAccountCreated: boolean;
  tcStatus: boolean;
  onEditForm?: boolean;
}



export interface CoMemberRegistrationFormValues {
  // Personal Information
  cmLoginStatus: boolean;
  firstName: string;
  rltToMember: string; // Relationship to Member
  rltToCoMember: string; // Relationship to Co-Member
  lastName: string;
  gender: string; // '1' = Male, '2' = Female, '3' = Other
  dateOfBirth: string; // Format: MM-DD-YYYY
  age: string;
  email: string;
  pickup: string; // '0' = No, '1' = Yes, '2' = Maybe
  
  // Security
  setPassword: string;
  confirmPassword: string;
  setSacode: string;
  confirmSacode: string;
  passwordVisible: boolean;
  confirmPasswordVisible: boolean;
  
  // Primary Address
  addressLine1: string;
  addressLine2: string;
  state: string;
  stateCode: string;
  city: string;
  cityCode: string;
  zipcode: string;
  zipcode2: string;
  
  // Secondary Address
  showSecondaryAddress: boolean;
  secondaryAddressLine1: string;
  secondaryAddressLine2: string;
  secondaryState: string;
  secondaryStateCode: string;
  secondaryCity: string;
  secondaryCityCode: string;
  secondaryZipcode: string;
  secondaryZipcode2: string;
  
  // Contact toggles
  showSecondaryContact: boolean;
  showSecondaryNumbers: boolean;
  
  // Primary Contact Numbers
  homeContact: string;
  mobileContact: string;
  workContact: string;
  primaryPhoneCountry: string;
  primaryPhoneDialcode: string;
  primaryWorkCountry: string;
  primaryWorkDialcode: string;
  primaryHomeCountry: string;
  primaryHomeDialcode: string;
  
  // Secondary Contact Numbers
  secondaryHomeContact: string;
  secondaryMobileContact: string;
  secondaryWorkContact: string;
  secondaryWorkCountry: string;
  secondaryWorkDialcode: string;
  secondaryMobileCountry: string;
  secondaryMobileDialcode: string;
  secondaryHomeCountry: string;
  secondaryHomeDialcode: string;
  
  // Validation flags
  isHomeContactValid: boolean;
  
  // API field mappings (for backward compatibility)
  primary_phone_country?: string;
  primary_phone_dialcode?: string;
  primary_phone_mobile_country?: string;
  primary_phone_mobile_dialcode?: string;
  primary_number_work_country?: string;
  primary_number_work_dialcode?: string;
  secondary_phone_country?: string;
  secondary_phone_dialcode?: string;
  secondary_phone_mobile_country?: string;
  secondary_phone_mobile_dialcode?: string;
  secondary_number_work_country?: string;
  secondary_number_work_dialcode?: string;
  isAccountCreated: boolean;
  tcStatus: boolean;
  sameAsMemberPrimaryAddess: boolean;
  sameAsMemberSecondaryAddess: boolean;
  onEditForm?: boolean;
  isDeleteModalVisible?: boolean;
}

export interface MemberAPIRequestBody {
  firstName: string;
  lastName: string;
  gender: string;
  dob: string; // Format: YYYY-MM-DD
  member_can_pick_children: string;
  
  // Primary Address
  address_line1: string;
  address_line2: string;
  primary_state_name: string;
  primary_state: string;
  city: string;
  zip_code: string;
  zip_code_secondary: string;
  
  // Secondary Address
  secondary_address_1: string;
  secondary_address_2: string;
  secondary_state: string;
  secondary_city: string;
  secondary_zip_1: string;
  secondary_zip_2: string;
  
  // Security
  email: string;
  password: string;
  confirm_password: string;
  access_code: string;
  confirm_access_code: string;
  
  // Primary Contact Numbers
  primary_phone: string;
  primary_phone_mobile: string;
  primary_number_work: string;
  primary_phone_country: string;
  primary_phone_dialcode: string;
  primary_phone_mobile_country: string;
  primary_phone_mobile_dialcode: string;
  primary_number_work_country: string;
  primary_number_work_dialcode: string;
  
  // Secondary Contact Numbers
  secondary_phone: string;
  secondary_phone_mobile: string;
  secondary_number_work: string;
  secondary_phone_country: string;
  secondary_phone_dialcode: string;
  secondary_phone_mobile_country: string;
  secondary_phone_mobile_dialcode: string;
  secondary_number_work_country: string;
  secondary_number_work_dialcode: string;
}