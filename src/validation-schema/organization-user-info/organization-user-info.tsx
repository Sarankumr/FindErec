import * as Yup from 'yup';


export const OrganizationUserInfoValSchema = Yup.object().shape({
    firstName: Yup.string()
        .required('First Name is required')
        .matches(/^[a-zA-Z]+$/, 'First Name should only contain letters'),

    lastName: Yup.string()
        .required('Last Name is required')
        .matches(/^[a-zA-Z]+$/, 'Last Name should only contain letters'),

    email: Yup.string()
        .required("Email is required")
        .email("Please enter a valid email address"),

    // Primary contact validation (required)
    primaryContact: Yup.string()
        .required("Primary contact number is required")
        .matches(
            /^[0-9]{10}$/,
            "Primary contact must be a 10-digit number"
        )
        .test(
            'not-same-as-secondary',
            'Primary contact cannot be same as secondary contact',
            function (value) {
                return !this.parent.secondaryContact || value !== this.parent.secondaryContact;
            }
        ),

    // Secondary contact validation (optional)
    secondaryContact: Yup.string()
        .nullable()
        .test(
            'valid-if-provided',
            'Must be a valid 10-digit number if provided',
            function (value) {
                if (!value) return true; // optional
                return /^[0-9]{10}$/.test(value) && value !== this.parent.primaryContact;
            }
        ),

    // Password validation
    setPassword: Yup.string()
        .required("Password is required")
        .min(8, "Password must be at least 8 characters long")
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
            "Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character"
        ),

    // Confirm password must match
    confirmPassword: Yup.string()
        .required("Please confirm your password")
        .oneOf([Yup.ref('setPassword')], "Passwords do not match")
});