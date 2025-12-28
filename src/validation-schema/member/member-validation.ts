import * as Yup from 'yup';
import moment from 'moment';
import { parsePhoneNumberFromString, getExampleNumber } from 'libphonenumber-js';

// ✅ get expected length by country
const getExpectedNationalNumberLength = (countryCode: string): number => {
  try {
    const example = getExampleNumber(countryCode);
    return example?.nationalNumber.length || 0;
  } catch {
    return 0;
  }
};

// ✅ dynamic validator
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

// ✅ require at least one primary contact
const atLeastOnePrimary = function () {
  const {
    homeContact = '',
    mobileContact = '',
    workContact = '',
  } = this.parent || {};

  // Return true if at least one contact has a non-empty trimmed value
  return !!(
    (homeContact && homeContact.trim().length) ||
    (mobileContact && mobileContact.trim().length) ||
    (workContact && workContact.trim().length)
  );
};

// ✅ common test
const phoneValidationTest = function (value: string, fieldPrefix: string) {
  if (!value) return true;
  const parent = this.parent || {};
  const countryCode = parent[`${fieldPrefix}_country`] || '';
  const dialCode = parent[`${fieldPrefix}_dialcode`] || '';
  if (!countryCode || !dialCode) return true;
  const country = { cca2: countryCode, callingCode: [dialCode] };
  return isValidByCountryDynamic(value, country);
};

// ✅ final schema
const createValidationSchema = (isLoggedIn: boolean = false) =>
  Yup.object().shape({
    // ---- basic info ----
    firstName: Yup.string()
      .required('First Name is required')
      .max(20, 'First Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'First Name should contain only alphabets'),
    lastName: Yup.string()
      .required('Last Name is required')
      .max(20, 'Last Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'Last Name should contain only alphabets'),
    gender: Yup.string()
    // .required('Gender is required') 
    .optional(),

    // UPDATED VALIDATION SCHEMA FOR DATE OF BIRTH
    dateOfBirth: Yup.string()
      .required('Date of birth is required')
      .test('valid-format', 'Please enter a valid date (MM/DD/YYYY)', function (value) {
        // Skip validation if field is being edited (not touched/blurred yet)
        if (!this.options.context?.validateOnChange && !value) return true;
        if (!value) return false;

        // Check if it matches the format MM/DD/YYYY
        const datePattern = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;
        if (!datePattern.test(value)) {
          // Don't show error while typing - wait for blur
          return !this.parent.dateOfBirth || this.parent.dateOfBirth.length === 10;
        }
        return true;
      })
      .test('valid-date', 'Please enter a valid date', function (value) {
        if (!value || value.length < 10) return true; // Skip until complete

        const date = new Date(value);
        return date instanceof Date && !isNaN(date.getTime());
      })
      .test('not-future', 'Date of birth cannot be in the future', function (value) {
        if (!value || value.length < 10) return true; // Skip until complete

        const today = new Date();
        const birthDate = new Date(value);
        return birthDate <= today;
      })
      .test('age-limit', 'Member must be at least 1 year old', function (value) {
        if (!value || value.length < 10) return true; // Skip until complete

        const today = new Date();
        const birthDate = new Date(value);
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          return age - 1 >= 1;
        }
        return age >= 1;
      }),

    email: Yup.string().email('Invalid email address').required('Email is required'),

    setPassword: Yup.string().when([], {
      is: () => !isLoggedIn,
      then: schema =>
        schema
          .required('Password is required')
          .min(6, 'Password must be at least 6 characters')
          .max(12, 'Password must not exceed 12 characters')
          .matches(/[a-zA-Z]/, 'Password must contain at least one letter')
          .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
          .matches(/\d/, 'Password must contain at least one number')
          .matches(/[~`@$!%*?&]/, 'Password must contain at least one special character (@, $, !, %, *, ?, &, ~, `)'),
      otherwise: schema =>
        schema
          .notRequired()
          .min(6, 'Password must be at least 6 characters')
          .max(12, 'Password must not exceed 12 characters')
          .matches(/[a-zA-Z]/, 'Password must contain at least one letter')
          .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
          .matches(/\d/, 'Password must contain at least one number')
          .matches(/[~`@$!%*?&]/, 'Password must contain at least one special character (@, $, !, %, *, ?, &, ~, `)'),
    }),

    zipcode: Yup.string()
      .matches(/^\d+$/, 'Only numbers are allowed')
      // .optional('Zipcode is required')
      .optional()
      .min(5, 'Enter valid zipcode'),
    zipcode2: Yup.string()
      .optional()
      .matches(/^\d+$/, 'Only numbers are allowed')
      .min(4, 'Enter valid zipcode'),

    secondaryZipcode: Yup.string()
      .matches(/^\d+$/, 'Only numbers are allowed')
      .min(5, 'Enter valid zipcode'),

    secondaryZipcode2: Yup.string()
      .matches(/^\d+$/, 'Only numbers are allowed')
      .min(4, 'Enter valid zipcode'),

    setSacode: Yup.string().matches(/^\d+$/, 'Only numbers are allowed').min(3, 'SA Code must be at least 3 characters'),

    confirmSacode: Yup.string()
      .matches(/^\d+$/, 'Only numbers are allowed')
      .oneOf([Yup.ref('setSacode'), ''], 'SA Codes must match')
      .when('setSacode', {
        is: (value: any) => value && value.length > 0,
        then: schema => schema.required('Confirm Sacode is required'),
      }),
    // ---- contacts ----
    homeContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'primary_phone');
    // }),

    mobileContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'primary_phone_mobile');
    // }),

    workContact: Yup.string()
      .nullable()
      .test('at-least-one', 'At least one contact number is required', atLeastOnePrimary),
    // .test('valid-format', 'Invalid phone number', function (value) {
    //   return phoneValidationTest.call(this, value, 'primary_number_work');
    // }),

    // ---- hidden fields (auto filled when number exists) ----
    primary_phone_country: Yup.string().nullable(),
    primary_phone_dialcode: Yup.string().nullable(),
    primary_phone_mobile_country: Yup.string().nullable(),
    primary_phone_mobile_dialcode: Yup.string().nullable(),
    primary_number_work_country: Yup.string().nullable(),
    primary_number_work_dialcode: Yup.string().nullable(),
  });

export default createValidationSchema;
export { getExpectedNationalNumberLength, isValidByCountryDynamic };
