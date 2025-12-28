export const ROUTE = {
    // General / Root Navigation
    HOME: 'Home',
    SEARCH: 'Search',
    SEARCH_DETAIL_VIEW: 'SearchDetailView',
    APP_ENTRY: 'AppEntry',
    DRAWER: 'Drawer',
  
    // Member Flows
    ADD_MEMBER: 'member',
    ADD_CO_MEMBER: 'coMember',
    ADD_CHILD_MEMBER: 'childMember',
    ADD_EMERGENCY_CONTACT: 'emergencyContact',
    EDIT_CHILD_MEMBER: 'EditChildMember',
    ADD_NEW_CHILD_MEMBER: 'AddNewChildMemberDetails',
  
    // View Member Details
    MEMBER_DETAIL_VIEW: 'MemberDetailView',
    CO_MEMBER_DETAIL_VIEW: 'CoMemberDetailView',
    CHILD_MEMBER_DETAIL_VIEW: 'ChildMemberDetailView',
    EMERGENCY_CONTACT_DETAIL_VIEW: 'EmergencyMemberContactsDetail',
  
    // Setup / Account
    SPECIAL_ALERT: 'specialAlert',
    DISPLAY_SETTINGS: 'displaySetting',
    GROUP_EMPLOYER: 'groupEmployer',
    INFORMATION_SHARING: 'infoSharing',
    ACCOUNT_SUMMARY: 'accountSummary',
  
    // Payment
    PAYMENT: 'paymentScreen',
    PAYPAL: 'PaypalScreen',
  
    // My Account
    WELCOME_SCREEN: 'welcomeScreen',
    MY_ACCOUNT: 'myAccount',
    LOGOUT: 'Logout',
  
    // Public / External
    MEMBER_LIST: 'MemberList',
    PUBLIC_HOME: 'PublicHomePage',
  
    // Dashboard variants
    GROUP_DASHBOARD: 'GroupDashboard',
    GROUP_ADMIN_DASHBOARD: 'GroupAdminDashboard',
  
    // Optional: group-user/admin specific variants (if needed)
    GROUP_USER: 'GroupUserStack',
    GROUP_ADMIN: 'GroupAdminStack',
  
    // Optional: route groups for detail variants if used
    GROUP_ADMIN_MEMBER_DETAIL: 'GroupAdminMemberDetail',
    GROUP_USER_MEMBER_DETAIL: 'GroupUserMemberDetail',

    //---
    MEMBER_PRE_REGISTRACTION: 'member-pre-register',
  } as const
  
