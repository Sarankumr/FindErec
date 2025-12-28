import * as Yup from 'yup';
import moment from 'moment';
import { parsePhoneNumberFromString, getExampleNumber } from 'libphonenumber-js';

// Get expected length for a given country
const getExpectedNationalNumberLength = (countryCode: string): number => {
  try {
    const example = getExampleNumber(countryCode);
    return example?.nationalNumber.length || 0;
  } catch {
    return 0;
  }
};

// Validate dynamically based on country + dial code
const isValidByCountryDynamic = (
  value: string,
  country: { cca2: string; callingCode: string[] }
) => {
  if (!value || !country?.cca2) return true;
  try {
    const rawNumber = value.replace(/\D/g, '');
    const callingCode = country.callingCode[0] || '';
    const nationalNumber = rawNumber.startsWith(callingCode)
      ? rawNumber.slice(callingCode.length)
      : rawNumber;

    const expectedLength = getExpectedNationalNumberLength(country.cca2);
    if (expectedLength > 0 && nationalNumber.length !== expectedLength) {
      return false;
    }

    const fullNumber = '+' + callingCode + nationalNumber;
    const phoneNumber = parsePhoneNumberFromString(fullNumber, country.cca2);
    return phoneNumber?.isValid() ?? false;
  } catch {
    return false;
  }
};

// At least one of home/mobile/work must be filled
const atLeastOnePrimary = function () {
  const { homeContact, mobileContact, workContact } = this.parent;
  return !!(homeContact || mobileContact || workContact);
};

// Generic test per field (links to hidden country/dialcode fields)
const phoneValidationTest = function (value: string, fieldName: string) {
  if (!value) return true;
  const parent = this.parent || {};
  const countryCode = parent[`${fieldName}_country`] || '';
  const dialCode = parent[`${fieldName}_dialcode`] || '';
  if (!countryCode || !dialCode) return true;

  const country = { cca2: countryCode, callingCode: [dialCode] };
  return isValidByCountryDynamic(value, country);
};

// --- Schema ---
const ComemberValidationSchema = (isLoggedIn: boolean, cmLoginStatus: boolean = false, coMemberData = {}) =>
  Yup.object().shape({
    firstName: Yup.string()
      .required('First Name is required')
      .max(20, 'First Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'First Name should contain only alphabets'),

    lastName: Yup.string()
      .required('Last Name is required')
      .max(20, 'Last Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'Last Name should contain only alphabets'),

    gender: Yup.string()
      .optional(),
    // .required('Gender is required'),

    dateOfBirth: Yup.string()
      .required('Date of Birth is required')
      .matches(
        /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])-\d{4}$/,
        'Date must be in MM-DD-YYYY format'
      )
      .test('is-valid-date', 'Invalid date', (value) =>
        value ? moment(value, 'MM-DD-YYYY', true).isValid() : true
      )
      .test('is-18', 'You must be at least 18 years old', (value) => {
        if (!value) return true;
        const date = moment(value, 'MM-DD-YYYY', true);
        return date.isValid() && moment().diff(date, 'years') >= 18;
      })
      .test('is-under-100', 'Age cannot be more than 100 years', (value) => {
        if (!value) return true;
        const date = moment(value, 'MM-DD-YYYY', true);
        return date.isValid() && moment().diff(date, 'years') <= 100;
      }),

    email: Yup.string().email('Invalid email address').required('Email is required'),

    setPassword: Yup.string().when([], {
      is: () =>
        (cmLoginStatus && !coMemberData) ||
        (cmLoginStatus && coMemberData?.login_access === '0'),
      then: schema =>
        schema
          .required('Password is required')
          .min(6, 'Password must be at least 6 characters')
          .max(12, 'Password must not exceed 12 characters')
          .matches(/[a-zA-Z]/, 'Password must contain at least one letter')
          .matches(/^(?=(?:[^A-Z]*[A-Z]){1}[^A-Z]*$)/, 'Password must contain exactly one uppercase letter')
          .matches(/\d/, 'Password must contain at least one number')
          .matches(
            /[@$!%*?&]/,
            'Password must contain at least one special character (@, $, !, %, *, ?, &)',
          ),
      otherwise: schema =>
        schema
          .notRequired()
          .min(6, 'Password must be at least 6 characters')
          .max(12, 'Password must not exceed 12 characters')
          .matches(/[a-zA-Z]/, 'Password must contain at least one letter')
          .matches(/^(?=(?:[^A-Z]*[A-Z]){1}[^A-Z]*$)/, 'Password must contain exactly one uppercase letter')
          .matches(/\d/, 'Password must contain at least one number')
          .matches(
            /[@$!%*?&]/,
            'Password must contain at least one special character (@, $, !, %, *, ?, &)',
          ),
    }),

    addressLine1: Yup.string()
      .optional()
      .when('sameAsMemberPrimaryAddess', {
        is: false,  // Required only if not using member address
        then: schema => schema.required('Address Line 1 is required'),
        otherwise: schema => schema.notRequired(),
      }),
    addressLine2: Yup.string().optional(),  // Optional always
    state: Yup.string().optional().when('sameAsMemberPrimaryAddess', {
      is: false,
      then: schema => schema.required('State is required'),
      otherwise: schema => schema.notRequired(),
    }),
    city: Yup.string()
      .optional()
      .when('sameAsMemberPrimaryAddess', {
        is: false,
        then: schema => schema.required('City is required'),
        otherwise: schema => schema.notRequired(),
      }),
    zipcode: Yup.string().when('sameAsMemberPrimaryAddess', {
      is: false,
      then: schema => schema
        .matches(/^\d+$/, 'Only numbers are allowed')
        .required('Zipcode is required')
        .min(5, 'Enter valid zipcode'),
      otherwise: schema => schema.notRequired(),
    }),
    zipcode2: Yup.string().when('sameAsMemberPrimaryAddess', {
      is: false,
      then: schema => schema
        .matches(/^\d+$/, 'Only numbers are allowed')
        .min(4, 'Enter valid zipcode'),
      otherwise: schema => schema.notRequired(),
    }),


    // secondary address validation ----
    secondaryAddressLine1: Yup.string().when(['showSecondaryAddress', 'sameAsMemberSecondaryAddess'], {
      is: (show, useSec) => show && !useSec,  // Required only if shown and not using member
      then: schema => schema.required('Secondary Address Line 1 is required'),
      otherwise: schema => schema.notRequired(),
    }),
    secondaryAddressLine2: Yup.string().optional(),  // Optional always
    secondaryState: Yup.string().when(['showSecondaryAddress', 'sameAsMemberSecondaryAddess'], {
      is: (show, useSec) => show && !useSec,
      then: schema => schema.required('Secondary State is required'),
      otherwise: schema => schema.notRequired(),
    }),
    secondaryCity: Yup.string().when(['showSecondaryAddress', 'sameAsMemberSecondaryAddess'], {
      is: (show, useSec) => show && !useSec,
      then: schema => schema.required('Secondary City is required'),
      otherwise: schema => schema.notRequired(),
    }),
    secondaryZipcode: Yup.string().when(['showSecondaryAddress', 'sameAsMemberSecondaryAddess'], {
      is: (show, useSec) => show && !useSec,
      then: schema => schema
        .matches(/^\d+$/, 'Only numbers are allowed')
        .required('Zipcode is required')
        .min(5, 'Enter valid zipcode'),
      otherwise: schema => schema.notRequired(),
    }),
    secondaryZipcode2: Yup.string().when(['showSecondaryAddress', 'sameAsMemberSecondaryAddess'], {
      is: (show, useSec) => show && !useSec,
      then: schema => schema
        .matches(/^\d+$/, 'Only numbers are allowed')
        .min(4, 'Enter valid zipcode'),
      otherwise: schema => schema.notRequired(),
    }),


    // Contacts
    homeContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'homeContact');
    // }),

    mobileContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'mobileContact');
    // }),

    workContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'workContact');
    // }),

    // hidden fields for dial code + country
    homeContact_country: Yup.string().nullable(),
    homeContact_dialcode: Yup.string().nullable(),
    mobileContact_country: Yup.string().nullable(),
    mobileContact_dialcode: Yup.string().nullable(),
    workContact_country: Yup.string().nullable(),
    workContact_dialcode: Yup.string().nullable(),
  });

export default ComemberValidationSchema;
export { getExpectedNationalNumberLength, isValidByCountryDynamic };

// ✅ Helper function (place this above your schema)
const atLeastOneContact = (home, mobile, work) => {
  return !!(home?.trim() || mobile?.trim() || work?.trim());
};

// ✅ Fixed Schema
export const CoMemberPreRegistrationSchema = Yup.object().shape({
  // ============================================
  // MEMBER INFORMATION SECTION
  // ============================================

  firstName: Yup.string()
    .required('First name is required')
    .trim()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens and apostrophes'),

  lastName: Yup.string()
    .required('Last name is required')
    .trim()
    .min(1, 'Last name must be at least 1 character')
    .max(50, 'Last name cannot exceed 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens and apostrophes'),

  // gender: Yup.string()
  //   .oneOf(['1', '2', '3'], 'Please select a valid gender'),

  dateOfBirth: Yup.string()
    .required('Date of birth is required')
    .test('valid-date', 'Please enter a valid date', (value) => {
      if (!value) return false;
      const date = new Date(value);
      return date instanceof Date && !isNaN(date.getTime());
    })
    .test('age-limit', 'Member must be at least 1 year old', (value) => {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 1;
    })
    .test('not-future', 'Date of birth cannot be in the future', (value) => {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      return birthDate <= today;
    }),

  age: Yup.string().nullable(),
  rltToMember: Yup.string().required('Relationship to member is required').trim(),
  rltToCoMember: Yup.string().required('Relationship to co-member is required').trim(),

  email: Yup.string()
    .required('Email/Username is required')
    .trim()
    .email('Please enter a valid email address')
    .max(100, 'Email cannot exceed 100 characters')
    .lowercase(),

  pickup: Yup.string().oneOf(['0', '1', '2'], 'Please select a valid option'),
  confirmPasswordVisible: Yup.boolean().nullable(),

  // ============================================
  // PRIMARY ADDRESS SECTION
  // ============================================

  addressLine1: Yup.string()
    .optional()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(100, 'Address cannot exceed 100 characters'),

  addressLine2: Yup.string()
    .optional()
    .nullable()
    .max(100, 'Address Line 2 cannot exceed 100 characters'),

  state: Yup.string().optional().trim(),
  city: Yup.string().optional().trim(),

  zipcode: Yup.string()
    .required('Please enter zip code')
    .nullable()
    .matches(/^\d{5}$/, 'ZIP code must be exactly 5 digits'),

  zipcode2: Yup.string()
    .optional()
    .nullable()
    .test('valid-extension', 'ZIP extension must be 4 digits', (value) => !value || /^\d{4}$/.test(value)),

  // ============================================
  // SECONDARY ADDRESS SECTION (CONDITIONAL)
  // ============================================

  showSecondaryAddress: Yup.boolean(),

  secondaryAddressLine1: Yup.string()
    .optional()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(100, 'Address cannot exceed 100 characters'),
    // .optional()
    // .when('showSecondaryAddress', {
    //   is: true,
    //   then: (schema) =>
    //     schema
    //       .required('Secondary Address Line 1 is required')
    //       .trim()
    //       .min(5, 'Address must be at least 5 characters')
    //       .max(100, 'Address cannot exceed 100 characters'),
    //   otherwise: (schema) => schema.nullable(),
    // }),

  secondaryAddressLine2: Yup.string()
    .optional()
    .nullable()
    .max(100, 'Address Line 2 cannot exceed 100 characters'),

  secondaryState: Yup.string()
    .when('showSecondaryAddress', {
      is: true,
      then: (schema) => schema.required('Secondary state is required').trim(),
      otherwise: (schema) => schema.nullable(),
    }),

  secondaryCity: Yup.string().when('showSecondaryAddress', {
    is: true,
    then: (schema) => schema.required('Secondary city is required').trim(),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryZipcode: Yup.string().when('showSecondaryAddress', {
    is: true,
    then: (schema) =>
      schema
        .required('Secondary ZIP code is required')
        .matches(/^\d{5}$/, 'ZIP code must be exactly 5 digits'),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryZipcode2: Yup.string()
    .optional()
    .nullable()
    .test('valid-secondary-extension', 'ZIP extension must be 4 digits', (value) => !value || /^\d{4}$/.test(value)),

  // ============================================
  // PRIMARY CONTACT NUMBERS (AT LEAST ONE REQUIRED)
  // ============================================

  homeContact: Yup.string()
    .nullable()
    .test('at-least-one-contact', 'At least one contact number is required', function (value) {
      const { mobileContact, workContact } = this.parent;
      return atLeastOneContact(value, mobileContact, workContact);
    }),

  mobileContact: Yup.string().nullable(),
  workContact: Yup.string().nullable(),

  primaryPhoneCountry: Yup.string().default('US'),
  primaryPhoneDialcode: Yup.string().default('1'),
  primaryWorkCountry: Yup.string().default('US'),
  primaryWorkDialcode: Yup.string().default('1'),
  primaryHomeCountry: Yup.string().default('US'),
  primaryHomeDialcode: Yup.string().default('1'),

  // ============================================
  // SECONDARY CONTACT NUMBERS (CONDITIONAL)
  // ============================================

  showSecondaryNumbers: Yup.boolean(),

  secondaryHomeContact: Yup.string().when('showSecondaryNumbers', {
    is: true,
    then: (schema) =>
      schema.test(
        'secondary-at-least-one',
        'At least one secondary contact number is required',
        function (value) {
          const { secondaryMobileContact, secondaryWorkContact } = this.parent;
          return atLeastOneContact(value, secondaryMobileContact, secondaryWorkContact);
        }
      ),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryMobileContact: Yup.string().nullable(),
  secondaryWorkContact: Yup.string().nullable(),

  secondaryWorkCountry: Yup.string().default('US'),
  secondaryWorkDialcode: Yup.string().default('1'),
  secondaryMobileCountry: Yup.string().default('US'),
  secondaryMobileDialcode: Yup.string().default('1'),
  secondaryHomeCountry: Yup.string().default('US'),
  secondaryHomeDialcode: Yup.string().default('1'),
});


// Export type for TypeScript
export type CoMemberPreRegistrationFormValues = Yup.InferType<typeof CoMemberPreRegistrationSchema>;
