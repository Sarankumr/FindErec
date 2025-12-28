import * as Yup from 'yup';


export const schoolValidationSchema = Yup.object().shape({
    groupType: Yup.string().required('Group type is required'),
    state: Yup.string().required('State is required'),
    city: Yup.string().required('City is required'),
    schoolType: Yup.string().required('School type is required'),
    schoolName: Yup.string().required('School name is required'),
    agreeTerms: Yup.boolean().oneOf([true], 'You must agree to the Terms and Conditions'),
    agreePrivacy: Yup.boolean().oneOf([true], 'You must agree to the Privacy Policy'),
});

export const districtValidationSchema = Yup.object().shape({
    groupType: Yup.string().required('Group type is required'),
    districtsState: Yup.string().required('State is required'),
    districtCity: Yup.string().required('District/City is required'),
    agreeTerms: Yup.boolean().oneOf([true], 'You must agree to the Terms and Conditions'),
    agreePrivacy: Yup.boolean().oneOf([true], 'You must agree to the Privacy Policy'),
});

export const organizationValidationSchema = Yup.object().shape({
    groupType: Yup.string().required('Group type is required'),
    orgState: Yup.string().required('State is required'),
    orgCity: Yup.string().required('City is required'),
    organizationName: Yup.string().required('Organization name is required'),
    agreeTerms: Yup.boolean().oneOf([true], 'You must agree to the Terms and Conditions'),
    agreePrivacy: Yup.boolean().oneOf([true], 'You must agree to the Privacy Policy'),
});