import React, { memo, useEffect, useMemo } from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { Formik, FormikHelpers } from 'formik';
import { useTranslation } from 'react-i18next';
import EmergencyContactValidationSchema from '../../../../validation-schema/emergency-contact/emergency-validation';
import FloatingLabelInput from '../../../../components/FloatingLabelInput';
import CustomDropDown from '../../../../components/CustomDropDown';
import InputCountyCodePicker from '../../../../components/country-picker/input-county-code-picker';
import PageBagroundAppFooter from '../../../../components/page-provider/page-baground-footer';
import Accordion from '../../../../components/Accordion';
import CustomText from '../../../../components/CustomText';
import { colors, fontSize } from '../../../../themes/theme';
import CustomTable, { TableHeader, TableRow } from '../../../../components/table/custom-table';
import { RadioGroup } from 'react-native-radio-buttons-group';
import RadioSelector from '../../../../components/radio-selection';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store/store';


// --



type ChildRelation = {
    child_id?: string | number;
    is_emergency_contact?: string;
    authorized_to_pick_up?: string;
    relationship?: string;
};

export type FormValues = {
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    relationship?: string;
    email?: string;
    homeContact?: string;
    mobileContact?: string;
    workContact?: string;
    homeCountry?: string;
    homeDialCode?: string;
    mobileCountry?: string;
    mobileDialCode?: string;
    workCountry?: string;
    workDialCode?: string;
    pickup?: string; // '0' | '1'
    emergency?: string; // '0' | '1'
    memberChildRelations?: ChildRelation[];
    coMemberChildRelations?: ChildRelation[];
    isHomeContactValid?: boolean;
    // any other fields you use...
};

type Props = {
    initialValues: FormValues;
    isMember?: boolean; // true => member, false => comember
    isEdit?: boolean;
    onSubmit: (values: FormValues, helpers: FormikHelpers<FormValues>) => Promise<void> | void;
    onCancel?: () => void;
    validationDisabled?: boolean;
};

const EmergencyContactForm: React.FC<Props> = ({
    initialValues,
    isMember = true,
    isEdit = false,
    onSubmit,
    onCancel,
    validationDisabled = false,
}) => {

    const formRef = React.useRef(null);
    const { t } = useTranslation();
    const emergencycontact = `screens.emergencycontact`;
    const validationSchema = EmergencyContactValidationSchema();

    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);


    const ChildMemberList = useMemo(() => dashboardDetails?.childMemberData ?? [], [dashboardDetails?.childMemberData]);

    const handleOnSubmit = async (values: FormValues, helpers: FormikHelpers<FormValues>) => {
        await onSubmit(values, helpers);
    };


    const Relationships = [
        { label: t('relation_dropdown.Aunt'), value: 'Aunt' },
        { label: t('relation_dropdown.Attorney'), value: 'Attorney' },
        { label: t('relation_dropdown.Brother'), value: 'Brother' },
        { label: t('relation_dropdown.Brother-in-Law'), value: 'Brother-in-Law' },
        { label: t('relation_dropdown.Daughter'), value: 'Daughter' },
        // { label: t('relation_dropdown.Daughter-in-Law'), value: 'Daughter-in-Law' },
        { label: t('relation_dropdown.Doctor-Family'), value: 'Doctor-Family' },
        { label: t('relation_dropdown.Doctor-Pediatrician'), value: 'Doctor-Pediatrician' },
        { label: t('relation_dropdown.Doctor-Private'), value: 'Doctor-Private' },
        { label: t('relation_dropdown.Father'), value: 'Father' },
        { label: t('relation_dropdown.Father-in-Law'), value: 'Father-in-Law' },
        { label: t('relation_dropdown.Friend'), value: 'Friend' },
        { label: t('relation_dropdown.Grandfather'), value: 'Grandfather' },
        { label: t('relation_dropdown.Grandmother'), value: 'Grandmother' },
        { label: t('relation_dropdown.Manager/Supervisor'), value: 'Manager/Supervisor' },
        { label: t('relation_dropdown.Mother'), value: 'Mother' },
        { label: t('relation_dropdown.Mother-in-Law'), value: 'Mother-in-Law' },
        { label: t('relation_dropdown.Other'), value: 'Other' },
        { label: t('relation_dropdown.Relative'), value: 'Relative' },
        { label: t('relation_dropdown.Neighbor'), value: 'Neighbor' },
        { label: t('relation_dropdown.Partner'), value: 'Partner' },
        { label: t('relation_dropdown.Sister'), value: 'Sister' },
        { label: t('relation_dropdown.Sister-in-Law'), value: 'Sister-in-Law' },
        { label: t('relation_dropdown.Son'), value: 'Son' },
        { label: t('relation_dropdown.Son-in-Law'), value: 'Son-in-Law' },
        { label: t('relation_dropdown.Spouse'), value: 'Spouse' },
        { label: t('relation_dropdown.Uncle'), value: 'Uncle' },
    ];


    const AuthorizedPickup = [
        { id: '0', label: 'Yes', value: 'yes' },
        { id: '1', label: 'No', value: 'no' },
    ];


    const tableHead = (data: any): TableHeader[] => {
        console.log('data', data);
        return [
            {
                id: 1,
                key: 'member',
                rowContainerStyle: styles.memberRowContainer,
                rowTextStyle: styles.memberRowText,
                title: (
                    <View style={styles.childeNameContainer}>
                        <Text style={styles.childTitleTextStyle}>{`${data?.child_first_name ?? ''} ${data?.child_last_name ?? ''}`}</Text>
                        {data?.school_name && <Text style={styles.childNameTextStyle}>{data?.school_name ?? ''}</Text>}
                    </View>
                )
            },
            {
                id: 2,
                title: '',
                key: 'member',
                hideRowCell: true,
                rowContainerStyle: styles.memberRowContainer,
            },
        ]
    }

    const tableData = (data: any, formValues: any, setFieldValue: (field: string, value: any) => void): TableRow[] => {
        console.log('tableData data =====>>>>>>>>', data);
        const onFindRelaction = data.relationship ?? '';
        const checkEmergencyRadio = data?.is_emergency_contact === '1' ? '1' : '0';
        const pickupValue = data?.authorized_to_pick_up === '1' ? '1' : '0';

        const childId = data?.child_id ?? data?.id;
        const relationField = isMember ? 'memberChildRelations' : 'coMemberChildRelations';

        const updateChildRelation = (changes: Partial<import('./../../../..').ChildRelation> | any) => {
            try {
                const current = (formValues?.[relationField] ?? []) as any[];
                const idx = current.findIndex((c: any) => String(c?.child_id) === String(childId));
                let updated = [...current];
                if (idx >= 0) {
                    updated[idx] = { ...updated[idx], ...changes };
                } else {
                    updated.push({ child_id: childId, ...changes });
                }
                setFieldValue(relationField, updated);
            } catch (e) {
                // noop
                console.warn('updateChildRelation error', e);
            }
        };

        return [
            {
                id: 1,
                rowValues: [
                    {
                        id: 1,
                        title: t(`${emergencycontact}.emergency_contact`),
                        value: 'Emergency Contact',
                        cellStyle: { flex: 0.6 }
                    },
                    {
                        id: 2,
                        value: '',
                        transformerContent: () => {
                            return (
                                <View style={[styles.radioButtonContainer]}>
                                    <RadioSelector
                                        value={checkEmergencyRadio}
                                        onChange={value => { updateChildRelation({ is_emergency_contact: value === '1' ? '1' : '0' }) }}
                                        options={AuthorizedPickup}
                                    />
                                </View>
                            );
                        },
                    },
                ],
            },
            {
                id: 2,
                headerContainerStyle: styles.headerContainerStyle,
                rowValues: [
                    {
                        id: 1,
                        title: t(`${emergencycontact}.relationship`),
                        value: 'Relationship',
                        cellStyle: { flex: 0.6 }
                    },
                    {
                        id: 2,
                        value: '',
                        transformerContent: () => (
                            <View style={styles.dropdownContainer}>
                                <CustomDropDown
                                    data={Relationships}
                                    value={onFindRelaction}
                                    selectedItem={(item) => { updateChildRelation({ relationship: item?.value ?? item }); }}
                                />
                            </View>
                        ),
                    },

                ],
            },
            {
                id: 3,
                rowValues: [
                    {
                        id: 1,
                        title: t(`${emergencycontact}.authorized_pickup`),
                        value: 'Authorized School Pick up',
                        cellStyle: { flex: 0.6 }
                    },
                    {
                        id: 2,
                        value: '',
                        transformerContent: () => {
                            return (
                                <View style={[styles.radioButtonContainer]}>
                                    <RadioSelector
                                        value={pickupValue}
                                        onChange={value => { updateChildRelation({ authorized_to_pick_up: value === '1' ? '1' : '0' }); }}
                                        options={AuthorizedPickup}
                                    />
                                </View>
                            );
                        },
                    },
                ],
            },
        ]
    }

    return (
        <Formik
            innerRef={formRef}
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationDisabled ? undefined : validationSchema}
            validateOnChange
            validateOnBlur={false}
            onSubmit={onSubmit}
        >
            {({
                values,
                errors,
                touched,
                setFieldValue,
                handleBlur,
                isValid,
                handleSubmit,
                setFieldError
            }) => {
                return (
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1 }}
                    >
                        <ScrollView
                            contentContainerStyle={{ paddingHorizontal: 16 }}
                            showsHorizontalScrollIndicator={false}
                        >
                            <Accordion
                                isExpanded
                                isDividerVisible
                                onToggle={() => { }}
                                icon={"account-group-outline"}
                                title={t(`${emergencycontact}.add_member_contact`, { page_type: isEdit ? 'Add' : '' })}
                            >
                                <FloatingLabelInput
                                    label={t('screens.emergencycontact.first_name')}
                                    value={values.firstName}
                                    onChangeText={(v) => setFieldValue('firstName', v)}
                                    onBlur={() => handleBlur('firstName')}
                                    error={touched.firstName && errors.firstName ? errors.firstName : undefined}
                                    showAsterisk
                                />

                                <FloatingLabelInput
                                    label={t('screens.emergencycontact.last_name')}
                                    value={values.lastName}
                                    onChangeText={(v) => setFieldValue('lastName', v)}
                                    onBlur={() => handleBlur('lastName')}
                                    error={touched.lastName && errors.lastName ? errors.lastName : undefined}
                                    showAsterisk
                                />

                                <View style={{ marginTop: 8, marginBottom: 8 }}>
                                    <CustomDropDown
                                        data={Relationships ?? []}
                                        label={t('screens.emergencycontact.relationship')}
                                        value={values.relationship}
                                        selectedItem={(item) => setFieldValue('relationship', item.value)}
                                        placeholder={t('screens.emergencycontact.relationship_placeholder')}
                                        showAsterisk
                                        errorMsg={touched.relationship && errors.relationship ? errors.relationship : ''}
                                    />
                                </View>

                                <FloatingLabelInput
                                    label={t('screens.emergencycontact.email_address')}
                                    value={values.email}
                                    onChangeText={(v) => setFieldValue('email', v)}
                                    onBlur={() => handleBlur('email')}
                                    error={touched.email && errors.email ? errors.email : undefined}
                                />

                                <View>
                                    <CustomText
                                        color={colors.black}
                                        fontSize={fontSize.lg}
                                        fontWeight={'bold'}
                                        style={{ paddingVertical: 10 }}
                                        showAsterisk
                                    >
                                        {t(`${emergencycontact}.one_telephone`)}
                                    </CustomText>
                                </View>



                                <InputCountyCodePicker
                                    label={t('screens.emergencycontact.home_contact_number')}
                                    defaultCountry={values.homeCountry || 'US'}
                                    defaultValue={values.homeContact}
                                    onChange={(val: any) => {
                                        if (val?.isValid) setFieldError('homeContact', '');
                                        else setFieldError('homeContact', val?.errorMsg || '');
                                        setFieldValue('homeContact', val.phoneNumber);
                                        setFieldValue('homeCountry', val?.country?.cca2 || 'US');
                                        setFieldValue('homeDialCode', val?.countyCode || '1');
                                        setFieldValue('isHomeContactValid', !!val?.isValid);
                                    }}
                                    errorMsg={touched.homeContact && errors.homeContact ? errors.homeContact : ''}
                                />

                                <InputCountyCodePicker
                                    label={t('screens.emergencycontact.mobile_contact_number')}
                                    defaultCountry={values.mobileCountry || 'US'}
                                    defaultValue={values.mobileContact}
                                    onChange={(val: any) => {
                                        if (val?.isValid) setFieldError('mobileContact', '');
                                        else setFieldError('mobileContact', val?.errorMsg || '');
                                        setFieldValue('mobileContact', val.phoneNumber);
                                        setFieldValue('mobileCountry', val?.country?.cca2 || 'US');
                                        setFieldValue('mobileDialCode', val?.countyCode || '1');
                                    }}
                                    errorMsg={touched.mobileContact && errors.mobileContact ? errors.mobileContact : ''}
                                />

                                <InputCountyCodePicker
                                    label={t('screens.emergencycontact.work_contact_number')}
                                    defaultCountry={values.workCountry || 'US'}
                                    defaultValue={values.workContact}
                                    onChange={(val: any) => {
                                        if (val?.isValid) setFieldError('workContact', '');
                                        else setFieldError('workContact', val?.errorMsg || '');
                                        setFieldValue('workContact', val.phoneNumber);
                                        setFieldValue('workCountry', val?.country?.cca2 || 'US');
                                        setFieldValue('workDialCode', val?.countyCode || '1');
                                    }}
                                    errorMsg={touched.workContact && errors.workContact ? errors.workContact : ''}
                                />

                                <CustomText
                                    color={colors.primary}
                                    style={{ marginVertical: 20 }}
                                    text={t(`${emergencycontact}.required_fields`)}
                                />

                                {/* Additional child relations rendering can be passed in or implemented here */}

                                <View style={styles.dividerStyle} />
                                <CustomText
                                    text={t(`${emergencycontact}.emergency_contact_children`)}
                                    color={colors.black}
                                    fontSize={fontSize.lg}
                                    style={{ marginVertical: 20 }}
                                />

                                <View style={{ flex: 1 }}>
                                    {Array.isArray(ChildMemberList) && ChildMemberList?.length === 0 ? (
                                        <View style={styles.childEmptyContainer}>
                                            <CustomText
                                                text={t(`${emergencycontact}.no_data_available`)}
                                                fontSize={fontSize.base}
                                                style={{ color: colors.black_light2a }}
                                            />
                                        </View>
                                    ) : (
                                        <View style={{ flex: 1 }}>
                                            {ChildMemberList.map((data: any, index: number) => {
                                                return (
                                                    <CustomTable
                                                        pageLimit={5}
                                                        tableData={tableData(data, values, setFieldValue)}
                                                        tableHead={tableHead(data)}
                                                    />
                                                )
                                            })}
                                        </View>
                                    )}
                                </View>
                            </Accordion>
                        </ScrollView>

                        <View style={{ paddingHorizontal: 10 }}>
                            <PageBagroundAppFooter
                                actions={[
                                    {
                                        id: 1,
                                        type: 'outline',
                                        label: t(`${emergencycontact}.add_cancel`),
                                        onPress: () => onCancel && onCancel(),
                                    },
                                    {
                                        id: 2,
                                        type: 'solid',
                                        label: t(`${emergencycontact}.add_save`),
                                        onPress: () => handleSubmit(),
                                        disabled: !isValid,
                                    },
                                ]}
                            />
                        </View>
                    </KeyboardAvoidingView>
                );
            }}
        </Formik>
    );
};


const styles = StyleSheet.create({
    dividerStyle: {
        height: 6,
        backgroundColor: colors.primary,
        width: '100%',
        marginTop: 5,
        marginBottom: 15
    },
    childEmptyContainer: {
        alignItems: 'center',
        paddingVertical: 50,
        backgroundColor: colors.white,
        borderRadius: 10
    },
    memberRowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        minHeight: 55,
    },
    radioButtonContainer: {
        marginVertical: 0,
        alignContent: 'center',
        paddingBottom: 5,
    },
    headerContainerStyle: {
        flex: 2,
        paddingHorizontal: 12,
    },
    memberRowText: {
        fontSize: fontSize.sm,
        fontWeight: '600',
        color: colors.black,
        paddingHorizontal: 0,
        textTransform: 'capitalize',
    },
    dropdownContainer: {
        flex: 1,
        width: '100%',
        paddingTop: 6,
        paddingHorizontal: 6
    },
    childTitleTextStyle: {
        fontWeight: 'bold',
        marginTop: 6,
        textTransform: 'uppercase',
        textAlign: 'center',
        color: colors.black,
        fontSize: fontSize.lg
    },
    childNameTextStyle: {
        fontWeight: '600',
        marginTop: 4,
        textTransform: 'uppercase',
        textAlign: 'center', color:
            colors.black,
        fontSize: fontSize.lg
    },
    childeNameContainer: {
        alignItems: 'center',
        padding: 5,
    }
})

export default memo(EmergencyContactForm);
