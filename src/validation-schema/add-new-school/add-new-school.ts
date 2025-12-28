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


export const addSchoolInfoDetailSchema = Yup.object().shape({
  
  schoolName: Yup.string().required("School name is required"),
  addressLine1: Yup.string().required("Address line 1 is required"),
  addressLine2: Yup.string()
    .trim()
    .min(2, "Address line 2 must be at least 2 characters")
    .max(100, "Address line 2 cannot exceed 100 characters"),
  
  state: Yup.string().required("State is required"),
  
  city: Yup.string().required("City is required"),
  
  zipCode: Yup.string()
    .required("Zip code is required")
    .matches(/^\d{5}$/, "Zip code must be 5 digits"),
  
zipCodeExt: Yup.string()
  .nullable()
  .trim()
  .test('zipCodeExt', 'Zip code extension must be 4 digits', function (value) {
    if (!value || value === '') return true; 
    return /^\d{4}$/.test(value); 
  }),



  primaryPhone: Yup.string()
    .required("Primary phone is required")
    .transform((value) => value?.replace(/\D/g, ''))
    .matches(/^\d{10}$/, "Phone must be 10 digits"),

    adminPrimaryPhone: Yup.string()
    .required("Primary phone is required")
    .transform((value) => value?.replace(/\D/g, ''))
    .matches(/^\d{10}$/, "Phone must be 10 digits"),
    
  
  secondaryPhone: Yup.string()
    .transform((value) => value?.replace(/\D/g, ''))
    .matches(/^\d{10}$/, "Phone must be 10 digits"),
  
  faxNumber: Yup.string()
    .transform((value) => value?.replace(/\D/g, ''))
    .matches(/^\d{10}$/, "Fax must be 10 digits"),
  
  websiteUrl: Yup.string()
  .matches(
    /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/,
    "Enter valid URL (e.g., example.com, school.in, mysite.co, myschool.org.in)"
  ),

  
  firstName: Yup.string()
    .required("First name is required")
    .matches(
      /^[A-Za-z\s'-]+$/,
      "First name can only contain letters, spaces, hyphens, and apostrophes"
    ),
  
  lastName: Yup.string()
    .required("Last name is required")
    .matches(
      /^[A-Za-z\s'-]+$/,
      "Last name can only contain letters, spaces, hyphens, and apostrophes"
    ),
    
  emailAndUser: Yup.string()
    .email("Invalid email")
    .required("Email is required"),
  groupAdminCheckStatus: Yup.boolean()
    .required("Notification preference is required"),
});