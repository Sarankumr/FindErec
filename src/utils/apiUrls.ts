import { BASE_URL } from "../services/apis/apiUrls";

export const API_URLS = {

  // DEVELOPMENT ENV
  BASE_URL: "https://finderec.azurewebsites.net/api/",

  // // DEVELOPMENT ENV
  PDF_BASE_URL: "https://finderec.azurewebsites.net/",

  // BETA ENV
  //  BASE_URL: "https://finderec.com/api/",
  // BETA ENV
  //  PDF_BASE_URL: "https://finderec.com/",


  ADD_PRE_MEMBER_ENROLLMENT_API: "member/erec-member-info-pre",

  ADD_MEMBER_ENROLLMENT_API: "member/erec-member-info",

  ADD_CO_MEMBER_ENROLLMENT_API: "member/erec-co-member-info",

  ADD_CHILD_MEMBER_ENROLLMENT_API: "/member/erec-child-member-info",

  DE_ACTIVATE_MEMBERSHIP: 'member/deactivate-member',

  ACTIVATE_MEMBERSHIP_API: 'member/activate-member',

  CANCEL_MEMBERSHIP_API: (userID: string) => `member/cancel-membership?userId=${userID}`,

  ADD_EMERGENCY_CONTACT_API: "/member/erec-emergency-contact-info",

  ADD_SPECIAL_ALERT_MESSAGE_API: "/member/erec-special-alert",

  ADD_DISPLAY_SETTINGS_API: "/member/erec-display-settings",

  ADD_GROUP_API: "/member/erec-group-employer",

  POST_EMPLOYER_STATUS_API: `/member/erec-group-employer-record-status`,

  DELETE_GROUP_TABLE: (groupId: string) => `/member/erec-group-employer/${groupId}`,

  DELETE_GROUP_API: (companyId: string, userId: string) => `erec-group-employer/${companyId}?userId=${userId}`,

  ADD_INFORMATION_API: "/member/erec-information-sharing",

  ADD_ACCOUNT_SUMMARY_API: "/member/erec-account-summary",

  LOGIN: "login",

  VERIFY_OTP: "/verify-otp",

  GET_STATES_API: "/states",

  GET_CITY: `/cities`,

  GET_CITIES_API: (stateCode: string, optionValue: string) => `/cities?state=${stateCode}&optionValue=${optionValue}`,

  GET_DISTRICTS_API: (stateCode: string, schoolType: string) => `/city-districts?schoolState=${stateCode}&schoolType=${schoolType}`,

  GET_SCHOOL_NAME_API: (stateCode: string, schoolType: string, schoolCity: string) => `/schools?state=${stateCode}&schoolType=${schoolType}&schoolCity=${schoolCity}`,

  GET_SCHOOL_ADDRESS_API: (id: any) => `/school-details/${id}`,

  GET_GROUPS_API: (groupId: string) => `/groups/${groupId}`,

  GET_MY_GROUPS_API: `/member/erec-group-employer`,

  // GET_INFORMATION_SHARING_LIST_API: (userId: string) => `/erec-information-sharing?userId=${userId}`,

  GET_INFORMATION_SHARING_LIST_API: `/member/erec-information-sharing`,

  GET_CHILD_MEMBERS_API: (userId: string) => `/member/erec-child-member-info`,

  RE_SEND_OTP: () => '/resend-otp',

  FORGOT_PASSWOR_API: (emailID: string) => `/forgot-password?email=${emailID}`,

  GET_MEMBER_EMERGENCY_CONTACT_API: `/member/erec-emergency-contact-info`,

  GET_NOTIFICATION: `/member/notifications`,

  POST_NOTIFICATION: `/member/notifications/mark-as-read`,

  GET_ACCOUNT_SUMMARY_API: `/member/erec-account-summary`,

  GET_MEMBER_ENROLLEMENT_DETAILS: (userId: string) => `/member/erec-member-info`,

  POST_CONTACT_NUMBER_DETAILS: (userId: string) => `/member/mobile-contact-details?userId=${userId}`,

  GET_COMEMBER_ENROLLEMENT_DETAILS: (userId: string) => `/member/erec-co-member-info`,

  GET_SPECIALALERT_DETAILS: (userId: string) => `/member/erec-special-alert?userId=${userId}`,

  GET_DISPLAYSETTINGS_DETAILS: (userId: string) => `member/erec-display-settings?userId=${userId}`,

  DELETE_COMEMBER_DETAILS: (coMemberID: string, userId: string) => `/member/erec-co-member-info/${coMemberID}?userId=${userId}`,

  DELETE_CHILD_MEMBER_DETAILS: (childMemberID: string) => `/member/erec-child-member-info/${childMemberID}`,

  DELETE_EMERGENCYCONTACT_DETAILS: (emergencyContactID: string, userId: string) => `/member/erec-emergency-contact-info/${emergencyContactID}?userId=${userId}`,

  GET_PLAN_PROMOTION_LISTS: (data: any) => `/group/plan-promotion?planInfo=${data?.type}&companyDataSession[company_id]=${data?.company_id}&companyDataSession[ref_id]=${data?.ref_id}&companyDataSession[account_type]=${data?.account_type}&companyDataSession[status]=${data?.status}&companyDataSession[plan_id]=${data?.plan_id}&companyDataSession[new_school_status]=${data?.new_school_status}&companyDataSession[final_registration]=${data?.final_registration}`,

  GET_PAYMENT_SUMMARY: (params: {
    upgradePlanIdSession: string;
    accountExpriedSession: string;
    oldPlanTypeSession: string;
  }) => `/group/payment-summary?upgradePlanIdSession=${params.upgradePlanIdSession}&accountExpriedSession=${params.accountExpriedSession}&oldPlanTypeSession=${params.oldPlanTypeSession}`,

  GET_GROUP_ACCOUNT_DETAILS: 'group/erec-myaccount',

  UPDATE_GROUP_ACCOUNT_DETAILS: `/group/erec-myaccount`,

  CREATE_GROUP_PAYPAL: `/member/group/paypal/create`,

  CREATE_PAYMENT_API: "/member/paypal/create",

  CAPTURE_PAYMENT_API: "/member/paypal/capture",

  CAPTURE_GROUP_PAYPAL: `/member/group/paypal/capture`,

  GET_PUBLIC_HOME_DETAILS: (userId: string) => `group/erec-profile?userId=${userId}`,

  GET_ADMIN_HOME_DETAILS: (userId: string) => `group/erec-group-admin?userId=${userId}`,

  // group admin api ---
  GET_GROUP_MEMBER_LIST: (refId: string, accountType: string, companyID: string, status: string, filtervalue: string) => `group/erec-member-list?companyDataSession[ref_id]=${encodeURIComponent(refId)}&companyDataSession[account_type]=${encodeURIComponent(accountType)}&companyDataSession[company_id]=${encodeURIComponent(companyID)}&status=${encodeURIComponent(status)}${filtervalue ? `&filtervalue=${encodeURIComponent(filtervalue)}` : ''}`,

  DELETE_GROUP_MEMBER_LIST: (id: string) => `/group/erec-member-list/${id}`,

  DISABLE_GROUP_ACCOUNT: (userId: string) => `/group/erec-profile/disable_group_account?userId=${userId}`,

  DISABLE_GROUP_MEMBER_SHIP: (userId: string) => `/group/cancel-membership?cancel_order_id=${userId}`,


  GET_PERMISSION_INFO: (userId: string) => `/user-permissions?userId=${userId}`,


  GET_ADMIN_GENERAL_INFO: `/group/erec-group-general`,

  GET_ADMIN_USER_LIST_INFO: `/group/erec-group-user`,

  UPDATE_ADMIN_GENERAL_INFO: '/group/erec-group-general',

  ADMINI_DISABLE_ACCOUNT: `/group/erec-group-general`,

  GET_TRANSACTION_DETAILS: (id: string) => `/group/transaction-details?id=${id}`,

  // group user api ---

  GET_GROUP_USER_CUSTOM_LIST: `/group/erec-custom-list`,

  GET_GROUP_USER_DELETE_CUSTOM_LIST: (userId: string) => `/group/erec-custom-list/${userId}`,

  GET_CUSTOM_LIST_FULL_MEMBER: (refId: string, accountType: string, companyID: string) => `/group/erec-custom-list-full-members?companyDataSession[ref_id]=${encodeURIComponent(refId)}&companyDataSession[account_type]=${encodeURIComponent(accountType)}&companyDataSession[company_id]=${encodeURIComponent(companyID)}`,

  GET_GROUP_USER_LIST: `/group/erec-group-user`,

  ADD_NEW_GROUP_USER_LIST: `/group/erec-group-user`,

  EDIT_GROUP_USER_LIST: `/group/erec-group-user`,

  DELETE_GROUP_USER_LIST: (id: string) => `/group/erec-group-user/${id}`,

  ADD_CUSTOM_LIST: `/group/erec-custom-list`,

  UPDATA_CUSTOM_LIST: `/group/erec-custom-list`,

  GET_ADMIN_LIST: `/group/erec-group-other-admin`,

  DELETE_OTHER_ADMIN: (id: string) => `/group/erec-group-other-admin/${id}`,

  EDIT_ADMIN_USER_LIST: `/group/erec-group-other-admin`,

  ADD_NEW_ADMIN: `/group/erec-group-other-admin`,

  GET_USER_LIST: `/group/erec-group-admin`,

  EDIT_USER_LIST: `/group/erec-group-admin`,

  GET_GROUP_USER_GENERAL_INFO: `/group/erec-group-general`,

  UPDATE_GROUP_USER_GENERAL_INFO: '/group/erec-group-general',

  EREC_GROUP_INFO: '/group/erec-group-info-pre',

  GET_SCHOOLS_LIST: '/group/erec-group-school',

  ADD_SCHOOL_INFO: '/group/erec-group-school',

  ENABLE_DISABLE_SCHOOL: '/group/district-school-status',

  GET_SCHOOL_MEMBER_LIST: (id: string) => `/group/erec-group-school-details/${id}`,

  GENERAL_GETINFO: 'group/erec-group-general',

  RESEND_VERIFICATION_OTP: () => `reset-password-verify-otp`,

  RESET_PASSWORD: () => 'reset-password',

  RESEND_PASSWORD_OTP: 'reset-password-resend-otp',

  // PayPal Subscription Endpoints

  PAYPAL_CREATE_SUBSCRIPTION: '/member/paypal/create-subscription',

  PAYPAL_WEBHOOK: '/member/paypal/webhook',

  PAYPAL_SUBSCRIPTION_RETURN: '/member/paypal/subscription/return',

  PAYPAL_SUBSCRIPTION_CANCEL: '/member/paypal/subscription/cancel',

  PAYPAL_SUSPEND_SUBSCRIPTION: '/member/paypal/subscription/suspend',

  PAYPAL_DEBIT_OPTION: '/member/paypal/create-subscription-js',

  PAYPAL_DEBIT_APPROVE: '/member/paypal/approve-subscription',

  DELETE_ACCOUNT: '/member/delete-membership',
};
