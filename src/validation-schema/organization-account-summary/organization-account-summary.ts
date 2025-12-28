import * as Yup from 'yup';


export const OrganizationAccountSummarySchema = Yup.object().shape({
    districtName: Yup.string()
        .trim()
        .required('District name is required')
        .max(50, 'District name cannot exceed 50 characters'),

    accountType: Yup.string()
        .required('Please select an account type'),

    accountPlan: Yup.string()
        .required('Please select an account plan'),

    accountMemberPrice: Yup.string()
        .required('Please enter a membership price')
        .matches(/^\d+(\.\d{1,2})?$/, 'Enter a valid price'),
    
});