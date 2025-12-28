import * as Yup from 'yup';
import moment from 'moment';
import { parsePhoneNumberFromString, getExampleNumber } from 'libphonenumber-js';

// --- Utils ---

// Get expected length for a given country
const getExpectedNationalNumberLength = (countryCode: string): number => {
  try {
    const example = getExampleNumber(countryCode);
    return example?.nationalNumber.length || 0;
  } catch {
    return 0;
  }
};

// Validate dynamically with dial code + country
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

    const phoneNumber = parsePhoneNumberFromString(
      `+${callingCode}${nationalNumber}`,
      country.cca2
    );
    return phoneNumber?.isValid() ?? false;
  } catch {
    return false;
  }
};

// Require at least one of home, mobile, or work
const atLeastOnePrimary = function () {
  const { homeContact, mobileContact, workContact } = this.parent;
  return !!(homeContact || mobileContact || workContact);
};

// Generic phone validator
const phoneValidationTest = function (value: string, fieldPrefix: string) {
  if (!value) return true;
  const parent = this.parent || {};
  const countryCode = parent[`${fieldPrefix}_country`] || '';
  const dialCode = parent[`${fieldPrefix}_dialcode`] || '';
  if (!countryCode || !dialCode) return true;

  const country = { cca2: countryCode, callingCode: [dialCode] };
  return isValidByCountryDynamic(value, country);
};

// --- Main Schema ---
const EmergencyContactValidationSchema = () =>
  Yup.object().shape({
    // Basic Info
    firstName: Yup.string()
      .required('First Name is required')
      .max(20, 'First Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'First Name should contain only alphabets'),

    lastName: Yup.string()
      .required('Last Name is required')
      .max(20, 'Last Name should not be more than 20 characters')
      .matches(/^[A-Za-z\s]+$/, 'Last Name should contain only alphabets'),

    relationship: Yup.string().required('Relationship to Member is required'),
    
    email: Yup.string().email('Invalid email address'),

    // Contacts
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

    // Hidden fields
    primary_phone_country: Yup.string().nullable(),
    primary_phone_dialcode: Yup.string().nullable(),
    primary_phone_mobile_country: Yup.string().nullable(),
    primary_phone_mobile_dialcode: Yup.string().nullable(),
    primary_number_work_country: Yup.string().nullable(),
    primary_number_work_dialcode: Yup.string().nullable(),
    // ---- 
    
    // childe
    childRelations: Yup.array().of(
      Yup.object().shape({
        relationship: Yup.string().required('Relationship for child is required'),
        pickup: Yup.string().required('Pickup status is required'),
        emergency: Yup.string().required('Emergency contact status is required'),
      })
    ).test(
      'has-child-relations',
      'At least one child relationship must be provided if children exist.',
      function (value) {
        const { children } = this.options.context || {};
        return !children?.length || (value && value.length > 0);
      }
    ),
  });

export default EmergencyContactValidationSchema;
export { getExpectedNationalNumberLength, isValidByCountryDynamic };
