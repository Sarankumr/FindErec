import * as Yup from 'yup';

export const administratorValidationSchema = Yup.object().shape({
    firstName: Yup.string().required('First Name is required').max(20, 'Name cannot be more than 20 characters')
        .matches(/^[A-Za-z\s-]+$/, 'Only text is allowed'),

    lastName: Yup.string().required('Last Name is required').max(20, 'Name cannot be more than 20 characters')
        .matches(/^[A-Za-z\s-]+$/, 'Only text is allowed'),

        email: Yup.string().required("Email is required").email('Please enter a valid email address'),
        // Extension: Yup.string()
        //     .max(8, 'Extension cannot be more than 8 characters'),
            Extension: Yup.string()
                        // .required('Extension is required')
                        .max(8, 'Extension cannot be more than 8 characters')
                        .matches(/^\d+$/, 'Only numbers are allowed'),
        homeContact: Yup.string()
            .nullable()
            .test(
                'valid-phone',
                'Must be a valid 10-digit number',
                function (value) {
                    if (!value) return true; // Allow empty value
                    const cleaned = value.replace(/\D/g, ''); // Remove non-numeric characters
                    return cleaned.length === 10; // Ensure only 10 digits exist
                }
            )
            .test(
                'at-least-one-contact',
                'At least one contact number must be provided.',
                function (value) {
                    const { mobileContact, workContact } = this.parent;
                    return !!(value || mobileContact || workContact);
                }
            ),
        secondaryAddressLine1: Yup.string().when('showSecondaryAddress', {
            is: true,
            then: schema => schema.required('Secondary Address Line 1 is required'),
        }),
        title: Yup.string().required('Title is required'),
        secondaryAddressLine2: Yup.string(),
        secondaryState: Yup.string().when('showSecondaryAddress', {
            is: true,
            then: schema => schema.required('Secondary State is required'),
        }),
        secondaryCity: Yup.string().when('showSecondaryAddress', {
            is: true,
            then: schema => schema.required('Secondary City is required'),
        }),
        secondaryZipcode: Yup.string().when('showSecondaryAddress', {
            is: true,
            then: schema =>
                schema
                    .required('Secondary Zipcode is required')
                    .matches(/^\d{5,6}$/, 'Zipcode must be 5-6 digits'),
        })
    });
