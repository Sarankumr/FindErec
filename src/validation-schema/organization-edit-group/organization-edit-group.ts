import * as Yup from 'yup';

export const organizationEditGroup = Yup.object().shape({
       firstName: Yup.string().required('First name is required'),
       lastName: Yup.string().required('Last name is required'),
       title: Yup.string().required('Title is required'),
       role: Yup.string().required('Primary Admin role is required'),
       phone: Yup.string()
            .required('Work contact number is required')
           .matches(/^[0-9]{10,15}$/, 'Phone number must be valid'),
       extension: Yup.string().nullable(),
       resetAdminPassword: Yup.string()
           .required('Reset Admin Password is required')
           .min(6, 'Password must be at least 6 characters'),
       confirmAdminPassword: Yup.string()
           .required('Confirm Admin Password is required')
           .oneOf([Yup.ref('resetAdminPassword')], 'Passwords must match'),
       notifyCheck: Yup.boolean(),
});
