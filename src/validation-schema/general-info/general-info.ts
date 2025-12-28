import * as Yup from 'yup';
import { formatEnteredPhoneNumber, normalizePhoneNumber } from '../../utils/utils';

const phoneRegex = /^\d{10}$/;

export const DistrictGeneralInfoValSchema = Yup.object().shape({
  // School Information
  schoolName: Yup.string()
    .required('School Name is required')
    .max(50, 'School Name must be at most 50 characters'),

  // General Information
  city: Yup.string().required('City is required'),
  AccTypeValue: Yup.string().required('Account Type is required'),

  // Primary Address
  addressLine1: Yup.string().required("Address line 1 is required").matches(/^[a-zA-Z0-9\s,.'-]+$/, "Address line 1 can only contain letters, numbers, spaces, and certain special characters"),

  addressLine2: Yup.string()
    .trim()
    .min(2, "Address line 2 must be at least 2 characters")
    .max(100, "Address line 2 cannot exceed 100 characters")
    .matches(/^[a-zA-Z0-9\s,.'-]+$/, "Address line 2 can only contain letters, numbers, spaces, and certain special characters"),

  state: Yup.string().required('State is required'),
  zipcode: Yup.string()
    .required('Zipcode is required')
    .matches(/^\d{5}$/, 'Must be a valid 5-digit zipcode'),
  number: Yup.string()
    .required('Primary Phone Number is required')
    .matches(/^\(\d{3}\) \d{3}-\d{4}$/, 'Must be a valid phone number (XXX) XXX-XXXX'),
  secondarynumber: Yup.string()
    .matches(/^\(\d{3}\) \d{3}-\d{4}$/, 'Must be a valid phone number (XXX) XXX-XXXX')
    .nullable(),

  // Billing Address (conditionally validated)
  billingAddressLine1: Yup.string().when('isSameAsPrimary', {
    is: false,
    then: Yup.string().required('Billing Address Line 1 is required'),
    otherwise: Yup.string().notRequired()
  }),
  billingAddressLine2: Yup.string(),
  billingState: Yup.string().when('isSameAsPrimary', {
    is: false,
    then: Yup.string().required('Billing State is required'),
    otherwise: Yup.string().notRequired()
  }),
  billingCity: Yup.string().when('isSameAsPrimary', {

    is: false,
    then: Yup.string().required('Billing City is required'),
    otherwise: Yup.string().notRequired()
  }),
  billingZipcode: Yup.string().when('isSameAsPrimary', {
    is: false,
    then: Yup.string()
      .required('Billing Zipcode is required')
      .matches(/^\d{5}$/, 'Must be a valid 5-digit zipcode'),
    otherwise: Yup.string().notRequired()
  }),
  billingNumber: Yup.string().when('isSameAsPrimary', {
    is: false,
    then: Yup.string()
      .matches(/^\(\d{3}\) \d{3}-\d{4}$/, 'Must be a valid phone number (XXX) XXX-XXXX')
      .nullable(),
    otherwise: Yup.string().notRequired()
  }),

  // Other Information
  faxnumber: Yup.string()
    .matches(/^\(\d{3}\) \d{3}-\d{4}$/, 'Must be a valid phone number (XXX) XXX-XXXX')
    .nullable(),
  websiteUrl: Yup.string()
    .matches(
      /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}([\/\w\.-]*)*\/?$/,
      'Must be a valid URL'
    )
    .nullable()
});



export const createValidationSchema = (newSchoolStatus, states, cities) => {
  // console.log('createValidationSchema called with newSchoolStatus:', newSchoolStatus);
  return Yup.object().shape({
    primaryAddressLine1: Yup.string().when('$newSchoolStatus', {
      is: 0, // Optional when newSchoolStatus === 0
      then: (schema) => schema.notRequired().nullable(), // Allow empty, null, or undefined
      otherwise: (schema) =>
        schema
          .required('Address Line 1 is required')
          .test('not-empty', 'Address Line 1 is required', (value) => value && value.trim().length > 0),
    }),
    primaryZipcode: Yup.string().when('$newSchoolStatus', {
      is: 0, // Optional when newSchoolStatus === 0
      then: (schema) => schema.notRequired().nullable(), // Allow empty, null, or undefined
      otherwise: (schema) =>
        schema
          .required('ZIP required')
          .matches(/^\d{5}$/, '5-digit ZIP required')
          .test('not-empty', 'ZIP required', (value) => value && value.trim().length > 0),
    }),
    primaryPhone: Yup.string().when('$newSchoolStatus', {
      is: 0, // Optional when newSchoolStatus === 0
      then: (schema) => {
        // console.log('primaryPhone schema (newSchoolStatus === 0): Optional schema applied',schema);
        return schema.notRequired().nullable(); // Allow empty, null, or undefined
      },
      otherwise: (schema) =>
        schema
          .required('Phone number is required')
          .transform((value) => normalizePhoneNumber(value))
          .test('valid-phone', 'Must be a valid 10-digit number', (value) => !value || phoneRegex.test(value))
          .nullable(),
    }),
    primaryAddressLine2: Yup.string().nullable(),
    primaryCity: Yup.string().when('$newSchoolStatus', {
      is: 0, // Optional when newSchoolStatus === 0
      then: (schema) => schema.notRequired().nullable(), // Allow empty, null, or undefined
      otherwise: (schema) => schema.required('City is required'),
    }),
    Zipcode2: Yup.string()
      .matches(/^\d{0,4}$/, '4-digit extension required')
      .nullable(),
    secondaryPhone: Yup.string()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Use XXX-XXX-XXXX format')
      .nullable(),
    billingAddressLine1: Yup.string().when(['tcStatus', '$newSchoolStatus'], {
      is: (tcStatus, newSchoolStatus) => !tcStatus && newSchoolStatus !== 0,
      then: (schema) =>
        schema
          .required('Billing Address Line 1 is required')
          .max(50, 'Maximum 50 characters allowed')
          .test('not-empty', 'Billing Address Line 1 is required', (value) => value && value.trim().length > 0),
      otherwise: (schema) => schema.notRequired().nullable(), // Make optional in else case too
    }),
    billingAddressLine2: Yup.string()
      .max(50, 'Maximum 50 characters allowed')
      .nullable(),
    billingState: Yup.string().when(['tcStatus', '$newSchoolStatus'], {
      is: (tcStatus, newSchoolStatus) => !tcStatus && newSchoolStatus !== 0,
      then: (schema) =>
        schema
          .required('Billing State is required')
          .test('valid-state', 'Please select a valid state', (value) =>
            states.some((state) => state.state_name === value),
          ),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    billingCity: Yup.string().when(['tcStatus', '$newSchoolStatus'], {
      is: (tcStatus, newSchoolStatus) => !tcStatus && newSchoolStatus !== 0,
      then: (schema) =>
        schema
          .required('Billing City is required')
          .test('valid-city', 'Please select a valid city', (value) => {
            if (!value) return false;
            return cities.some((city) => city.name === value);
          }),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    billingZipcode: Yup.string().when(['tcStatus', '$newSchoolStatus'], {
      is: (tcStatus, newSchoolStatus) => !tcStatus && newSchoolStatus !== 0,
      then: (schema) =>
        schema
          .required('Billing ZIP code is required')
          .matches(/^\d{5}$/, 'Must be 5 digits')
          .test('valid-zip', 'Enter a valid ZIP code', (value) => /^\d{5}$/.test(value)),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    billingZipcode2: Yup.string()
      .matches(/^\d{0,4}$/, 'Must be 4 digits or empty')
      .nullable(),
    billingPhoneprimary: Yup.string().when(['tcStatus', '$newSchoolStatus'], {
      is: (tcStatus, newSchoolStatus) => !tcStatus && newSchoolStatus !== 0,
      then: (schema) =>
        schema
          .required('Billing primary phone is required')
          .test('len-10', 'Must be exactly 10 digits', (value) => {
            if (!value) return false;
            const digits = value.replace(/\D/g, '');
            return digits.length === 10;
          })
          .matches(/^\d{3}-\d{3}-\d{4}$/, 'Phone format: XXX-XXX-XXXX'),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    billingPhoneSecondary: Yup.string()
      .matches(/^(\d{3}-\d{3}-\d{4})?$/, 'Phone format: XXX-XXX-XXXX or empty')
      .nullable(),
    faxnumber: Yup.string()
      .nullable()
      .matches(/^\d{3}-\d{3}-\d{4}$/, 'Please enter a valid fax number'),
    websiteurl: Yup.string()
      .nullable()
      .test(
        'is-url',
        'Enter valid URL (e.g., example.com or www.example.com)',
        (value) =>
          !value || /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(value.toLowerCase()),
      ),
  });
};



const atLeastOneContact = (homeContact: string, mobileContact: string, workContact: string) => {
  return !!(homeContact || mobileContact || workContact);
};



// Helper function to check if phone number has minimum digits
const hasMinimumDigits = (value: string | undefined, minDigits: number) => {
  if (!value) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= minDigits;
};

export const MemberPreRegistrationSchema = Yup.object().shape({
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
  //   .optional(),
  // .required('Gender is required')
  // .oneOf(['1', '2', '3'], 'Please select a valid gender'),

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

  age: Yup.string().nullable(), // Computed field, no validation needed

  email: Yup.string()
    .required('Email/Username is required')
    .trim()
    .email('Please enter a valid email address')
    .max(100, 'Email cannot exceed 100 characters')
    .lowercase(),

  pickup: Yup.string()
    .required('Authorized pickup selection is required')
    .oneOf(['0', '1', '2'], 'Please select a valid option'),

  // ============================================
  // SECURITY SECTION
  // ============================================

  setPassword: Yup.string()
    .when('isAccountCreated', {
      is: false,
      then: (schema) =>
        schema
          .required('Password is required')
          .min(8, 'Password must be at least 8 characters')
          .max(50, 'Password cannot exceed 50 characters')
          .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]/,
            'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
          ),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),

  confirmPassword: Yup.string()
    .when('isAccountCreated', {
      is: false,
      then: (schema) =>
        schema
          .required('Confirm password is required')
          .oneOf([Yup.ref('setPassword')], 'Passwords must match'),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),

  tcStatus: Yup.boolean()
    .required('You must accept the terms and conditions')
    .oneOf([true], 'You must accept the terms and conditions'),

  // Password visibility flags (not validated)
  passwordVisible: Yup.boolean().nullable(),
  confirmPasswordVisible: Yup.boolean().nullable(),

  // ============================================
  // PRIMARY ADDRESS SECTION
  // ============================================

  addressLine1: Yup.string()
    .optional()
    // .required('Address Line 1 is required')
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(100, 'Address cannot exceed 100 characters'),

  addressLine2: Yup.string()
    .nullable()
    .optional()
    .max(100, 'Address Line 2 cannot exceed 100 characters'),

  state: Yup.string()
    // .optional()
    .required('State is required')
    .trim(),

  city: Yup.string()
    // .optional()
    .required('City is required')
    .trim(),

  zipcode: Yup.string()
    .required('ZIP code is required')
    .matches(/^\d{5}$/, 'ZIP code must be exactly 5 digits'),

  zipcode2: Yup.string()
    .nullable()
    .test('valid-extension', 'ZIP extension must be 4 digits', (value) =>
      !value || /^\d{4}$/.test(value)
    ),

  // ============================================
  // SECONDARY ADDRESS SECTION (CONDITIONAL)
  // ============================================

  secondaryAddressLine1: Yup.string()
   .optional()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(100, 'Address cannot exceed 100 characters'),
  // .optional().when('showSecondaryAddress', {
  //   is: true,
  //   then: (schema) =>
  //     schema
  //       .required('Secondary address is required')
  //       .trim()
  //       .max(100, 'Address Line 1 cannot exceed 100 characters'),
  //   otherwise: (schema) => schema.nullable(),
  // }),

  secondaryAddressLine2: Yup.string().nullable().optional().when('showSecondaryAddress', {
    is: true,
    then: (schema) =>
      schema.max(100, 'Address Line 2 cannot exceed 100 characters'),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryState: Yup.string().when('showSecondaryAddress', {
    is: true,
    then: (schema) =>
      schema.required('Secondary state is required').trim(),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryCity: Yup.string().when('showSecondaryAddress', {
    is: true,
    then: (schema) =>
      schema.required('Secondary city is required').trim(),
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

  secondaryZipcode2: Yup.string().optional()
    .nullable()
    .test('valid-secondary-extension', 'ZIP extension must be 4 digits', (value) => !value || /^\d{4}$/.test(value)),

  // ============================================
  // PRIMARY CONTACT NUMBERS (AT LEAST ONE REQUIRED)
  // ============================================

  homeContact: Yup.string()
    .nullable()
    .test('at-least-one-contact', 'At least one contact number is required', function (value) {
      const { mobileContact, workContact } = this.parent;
      return atLeastOneContact(value || '', mobileContact || '', workContact || '');
    }),

  mobileContact: Yup.string().nullable(),

  workContact: Yup.string().nullable(),

  // Country codes and dial codes for primary contacts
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
          return atLeastOneContact(
            value || '',
            secondaryMobileContact || '',
            secondaryWorkContact || ''
          );
        }
      ),
    otherwise: (schema) => schema.nullable(),
  }),

  secondaryMobileContact: Yup.string().nullable(),

  secondaryWorkContact: Yup.string().nullable(),

  // Country codes for secondary contacts
  secondaryWorkCountry: Yup.string().default('US'),
  secondaryWorkDialcode: Yup.string().default('1'),
  secondaryMobileCountry: Yup.string().default('US'),
  secondaryMobileDialcode: Yup.string().default('1'),
  secondaryHomeCountry: Yup.string().default('US'),
  secondaryHomeDialcode: Yup.string().default('1'),

  // Remove this field as it's redundant - use formik.isValid instead
  // isHomeContactValid: Yup.boolean(),
});

// Export type for TypeScript
export type MemberPreRegistrationFormValues = Yup.InferType<typeof MemberPreRegistrationSchema>;
