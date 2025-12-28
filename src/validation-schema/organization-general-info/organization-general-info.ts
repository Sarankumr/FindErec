import * as Yup from 'yup';


export const OrganizationGeneralInfoValSchema = Yup.object().shape({
    // School Information
    schoolName: Yup.string()
      .required('School Name is required')
      .max(50, 'School Name must be at most 50 characters'),
    
    // General Information
    city: Yup.string().required('City is required'),
    AccTypeValue: Yup.string().required('Account Type is required'),
    
    // Primary Address
    addressLine1: Yup.string().required('Address Line 1 is required'),
    addressLine2: Yup.string(),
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
    websiteurl: Yup.string()
      .url('Must be a valid URL')
      .nullable()
  });