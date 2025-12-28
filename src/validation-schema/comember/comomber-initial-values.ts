import moment from 'moment';

export const getCoMemberInitialValues = (
  findeCoMemberDetails: any,
  findeMemberDetails: any,
  coMemberDeleted: boolean
) => {
  return {
    firstName: findeCoMemberDetails?.first_name || '',
    lastName: findeCoMemberDetails?.last_name || '',
    gender: findeCoMemberDetails?.gender
      ? findeCoMemberDetails.gender.toLowerCase() === 'male'
        ? '1'
        : findeCoMemberDetails.gender.toLowerCase() === 'female'
          ? '2'
          : '3'
      : '1',
    dateOfBirth: findeCoMemberDetails?.birthday
      ? moment(findeCoMemberDetails?.birthday).format('MM-DD-YYYY')
      : '',
    age: findeCoMemberDetails?.age || '',
    pickup: findeMemberDetails?.co_member_can_pick_children || '2',
    rltToMember: coMemberDeleted ? '' : findeMemberDetails?.member_rel_co || '',
    rltToCoMember: coMemberDeleted ? '' : findeMemberDetails?.co_member_rel || '',
    email: findeCoMemberDetails?.email || '',
    setPassword: '',
    addressLine1: findeCoMemberDetails?.primary_address_line_1 || '',
    addressLine2: findeCoMemberDetails?.primary_address_line_2 || '',
    state: findeCoMemberDetails?.primary_state_name || '',
    city: findeCoMemberDetails?.primary_city || '',
    zipcode: findeCoMemberDetails?.primary_zip?.split('-')[0] || '',
    zipcode2: findeCoMemberDetails?.primary_zip?.split('-')[1] || '',
    secondaryAddressLine1: findeCoMemberDetails?.secondary_address_line_1 || '',
    secondaryAddressLine2: findeCoMemberDetails?.secondary_address_line_2 || '',
    secondaryState: findeCoMemberDetails?.secondary_state_name || '',
    secondaryCity: findeCoMemberDetails?.secondary_city || '',
    secondaryZipcode: findeCoMemberDetails?.secondary_zip?.split('-')[0] || '',
    secondaryZipcode2: findeCoMemberDetails?.secondary_zip?.split('-')[1] || '',
    homeContact: findeCoMemberDetails?.primary_phone_home || '',
    mobileContact: findeCoMemberDetails?.primary_phone_mobile || '',
    workContact: findeCoMemberDetails?.primary_phone_work || '',
    secondaryHomeContact: findeCoMemberDetails?.secondary_phone_home || '',
    secondaryMobileContact: findeCoMemberDetails?.secondary_phone_mobile || '',
    secondaryWorkContact: findeCoMemberDetails?.secondary_phone_work || '',
    usePrimaryForSecondary: false,

    // Country and dial code details
    primary_number_home_country: findeCoMemberDetails?.phone_home_country || 'US',
    primary_number_home_dialcode: findeCoMemberDetails?.phone_home_dial_code || '1',
    primary_phone_mobile_country: findeCoMemberDetails?.phone_mobile_country || 'US',
    primary_phone_mobile_dialcode: findeCoMemberDetails?.phone_mobile_dial_code || '1',
    primary_number_work_country: findeCoMemberDetails?.phone_work_country || 'US',
    primary_number_work_dialcode: findeCoMemberDetails?.phone_work_dial_code || '1',

    secondary_phone_country: findeCoMemberDetails?.secondary_home_country || 'US',
    secondary_phone_dialcode: findeCoMemberDetails?.secondary_home_dial_code || '1',
    secondary_phone_mobile_country: findeCoMemberDetails?.secondary_mobile_country || 'US',
    secondary_phone_mobile_dialcode: findeCoMemberDetails?.secondary_mobile_dial_code || '1',
    secondary_number_work_country: findeCoMemberDetails?.secondary_work_country || 'US',
    secondary_number_work_dialcode: findeCoMemberDetails?.secondary_work_dial_code || '1',
    isHomeContactValid: !!findeCoMemberDetails,
  };
};
