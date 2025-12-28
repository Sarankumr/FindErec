



export const onAddSameAsMemberAddress = ({
    formik = { current: { setFieldValue: (field: string, value: string) => {} } },
    stateList = [] as { label: string; value: any }[],
    memberDetails = {},
    onUpdateStateValues = (value?: any) => { }
}) => {
    const formikRef = formik;
    // console.log('@@@@@onAddSameAsMemberAddress ====>>>>>', memberDetails);
    // add the value ---
    formikRef.current.setFieldValue('addressLine1',memberDetails?.primary_address_line_1 ?? '');
    formikRef.current.setFieldValue('addressLine2', memberDetails?.primary_address_line_2 ?? '');
    formikRef.current.setFieldValue('city', memberDetails?.primary_city ?? '');
    formikRef.current.setFieldValue('zipcode', memberDetails?.primary_zip?.split('-')[0] ?? '');
    formikRef.current.setFieldValue('zipcode2', memberDetails?.primary_zip?.split('-')[1] ?? '');
    const filterStateCode = stateList.filter(item => item.value ===  memberDetails?.primary_state_code);
    formikRef.current.setFieldValue('state', filterStateCode[0]?.label ?? '');
    // console.log('@@@@@onAddSameAsMemberAddress stateList ====>>>>> setFieldValue', filterStateCode,stateList );
    onUpdateStateValues(filterStateCode[0]?.value);
}


export const onAddSecondarySameAsMemberAddress = ({
    formik = { current: { setFieldValue: (field: string, value: string) => {} } },
    stateList = [] as { label: string; value: any }[],
    memberDetails = {},
    onUpdateStateValues = (value?: any) => { }
}) => {
    const formikRef = formik;
    // add the value ---
    formikRef.current.setFieldValue('secondaryCity', memberDetails?.secondary_city);
    formikRef.current.setFieldValue('secondaryAddressLine1',memberDetails?.secondary_address_line_1);
    formikRef.current.setFieldValue('secondaryAddressLine2', memberDetails?.secondary_address_line_2 );
    formikRef.current.setFieldValue('secondaryZipcode', memberDetails?.secondary_zip?.split('-')[0] ?? '');
    formikRef.current.setFieldValue('secondaryZipcode2', memberDetails?.secondary_zip?.split('-')[1] ?? '');
    // let filterStateCode;
    let filterStateValues;
    const secondaryCity = memberDetails?.secondary_state_code?.toLowerCase()?.trim() || '';
    // for (let i = 0; i < stateList.length; i++) {
    //   if (stateList[i]?.label?.toLowerCase()?.trim() === secondaryCity) {
    //     filterStateCode = stateList[i]?.value;
    //     filterStateValues = stateList[i]?.label;
    //     break;
    //   }
    // }
    const filterStateCode = stateList.filter(item => item.value ===  memberDetails?.secondary_state_code);

    if (formikRef.current) {
      formikRef.current.setFieldValue('secondaryState', filterStateCode[0].label || '');
    }
    onUpdateStateValues(filterStateCode[0].value || '');
}