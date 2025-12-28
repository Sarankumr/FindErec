import * as Yup from 'yup';

// Helper function for phone number validation
const validatePhoneNumber = (value: string | undefined) => {
  if (!value) return false;
  
  // Remove all non-digit characters
  const digitsOnly = value.replace(/\D/g, '');
  
  // Validate based on common phone number lengths
  // Standard US phone number is 10 digits (with optional country code)
  return digitsOnly.length === 10 || digitsOnly.length === 11;
};

// Validation Schema
export const editSchoolInfoDetailSchema = Yup.object().shape({
  schoolName: Yup.string().required("School name is required").matches(/^[a-zA-Z0-9\s,.'-]+$/, "School name can only contain letters, numbers, spaces, and certain special characters"),
  addressLine1: Yup.string().required("Address line 1 is required").matches(/^[a-zA-Z0-9\s,.'-]+$/, "Address line 1 can only contain letters, numbers, spaces, and certain special characters"),
 
  addressLine2: Yup.string()
    .trim()
    .min(2, "Address line 2 must be at least 2 characters")
    .max(100, "Address line 2 cannot exceed 100 characters")
    .matches(/^[a-zA-Z0-9\s,.'-]+$/, "Address line 2 can only contain letters, numbers, spaces, and certain special characters"),
  
  state: Yup.string().required("State is required"),
  // country: Yup.string().required("Country is required"),
  
  zipCode: Yup.string()
    .required("Zip code is required")
    .matches(/^\d{5}$/, "Zip code must be 5 digits"),
  
  zipCodeExt: Yup.string()
    .notRequired()
    .matches(/^\d{0,4}$/, "Extension must be up to 4 digits"),
  
  primaryPhone: Yup.string()
    .required("Primary phone is required")
    .test('is-valid-phone', 'Please enter a valid phone number', validatePhoneNumber),
  
  secondaryPhone: Yup.string()
    .notRequired()
    .test('is-valid-phone', 'Please enter a valid phone number', (value) => 
      !value || validatePhoneNumber(value)),
  
  faxNumber: Yup.string()
    .notRequired()
    .test('is-valid-fax', 'Please enter a valid fax number', (value) => 
      !value || validatePhoneNumber(value)),
  
  websiteUrl: Yup.string()
    .url("Please enter a valid URL")
    .matches(
      /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
      "Please enter a valid URL"
    ),
      firstName: Yup.string()
      .required('First name is required')
      .max(20, 'Name cannot be more than 20 characters')
      .matches(/^[a-zA-Z\s]+$/, 'First Name should only contain letters and spaces'),

    lastName: Yup.string()
      .required('Last name is required')
      .max(20, 'Name cannot be more than 20 characters')
      .matches(/^[a-zA-Z\s]+$/, 'Last Name should only contain letters and spaces'),
      emailAndUser: Yup.string()
              .required('Email/username is required')
              .test('is-valid-email-or-username', 'Enter a valid email or username', (value) => {
                  if (!value) return false;
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  const usernameRegex = /^[a-zA-Z0-9._-]{3,}$/; 
                  return emailRegex.test(value) || usernameRegex.test(value);
              }),
              adminPrimaryPhone: Yup.string()
              .required("Primary phone is required")
              .test('is-valid-phone', 'Please enter a valid phone number', validatePhoneNumber),
            
            adminSecondaryPhone: Yup.string()
              .notRequired()
              .test('is-valid-phone', 'Please enter a valid phone number', (value) => 
                !value || validatePhoneNumber(value)),
  
              //  adminPrimaryPhone: Yup.string()
              //         .required("Primary contact number is required")
              //         .matches(
              //             /^[0-9]{10}$/,
              //             "Primary contact must be a 10-digit number"
              //         )
              //         .test(
              //             'not-same-as-secondary',
              //             'Primary contact cannot be same as secondary contact',
              //             function (value) {
              //                 return !this.parent.secondaryContact || value !== this.parent.secondaryContact;
              //             }
              //         ),
              
                  
              //     adminSecondaryPhone: Yup.string()
              //         .nullable()
              //         .test(
              //             'valid-if-provided',
              //             'Must be a valid 10-digit number if provided',
              //             function (value) {
              //                 if (!value) return true; 
              //                 return /^[0-9]{10}$/.test(value) && value !== this.parent.primaryContact;
              //             }
              //         ),
});