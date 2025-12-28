import * as Yup from 'yup';


export const PublicSchoolAddGroup = Yup.object({
  firstName: Yup.string()
    .required('First name is required')
    .max(20, 'Name cannot be more than 20 characters')
    .matches(/^[a-zA-Z ]*$/, 'First Name should only contain letters'),
  lastName: Yup.string()
    .required('Last name is required')
    .max(20, 'Name cannot be more than 20 characters')
    .matches(/^[a-zA-Z ]*$/, 'Last Name should only contain letters'),
  title: Yup.string().required('Title is required'),
  role: Yup.string().required('Primary Admin role is required'),
  phone: Yup.string()
    .required('Work contact number is required')
    .matches(/^\d{3}-\d{3}-\d{4}$/, 'Phone number must be valid'),
  extension: Yup.string().max(8, 'Extension cannot be more than 8 characters').matches(/^\d+$/, 'Only numbers are allowed'),
  notifyCheck: Yup.boolean(),
  email: Yup.string()
    .required("Email is required")
    .test("is-valid-email", "Enter a valid email", (value) => {
      if (!value) return false;
      const trimmed = value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(trimmed);
    }),
});