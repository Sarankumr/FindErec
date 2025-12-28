import React, { useRef } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMemberEmergencyContactMutation } from '../../../api/endpoints/memberEmergencyContactApi';
import { useCoMemberEmergencyContactMutation } from '../../../api/endpoints/coMemberEmergencyContactApi';
import EmergencyContactForm, { FormValues } from './component/emergency-contact-form';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import { useTranslation } from 'react-i18next';
import { colors, fontSize } from '../../../themes/theme';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';

type RouteProps = {
    params?: {
        type?: 'member' | 'comember';
        actionType?: 'add' | 'edit';
    };
};

const PreAddEmergencyContactScreen: React.FC = () => {

    const { t } = useTranslation();
    const emergencycontact = `screens.emergencycontact`;
    const navigation = useNavigation();
    const route = useRoute() as RouteProps;
    const type = route?.params?.type ?? 'member';
    const actionType = route?.params?.actionType ?? 'add';
    const isMember = type === 'member';

    const authToken = useSelector((state: RootState) => state.auth.token);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
    const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);


    console.log('@@@@ dashboardDetails ====>>>>>>>', dashboardDetails);
    const [memberEmergencyContact, { isLoading: isMemberLoading }] = useMemberEmergencyContactMutation();
    const [coMemberEmergencyContact, { isLoading: isCoMemberLoading }] = useCoMemberEmergencyContactMutation();

    const initialValues: FormValues = {
        firstName: '',
        lastName: '',
        relationship: '',
        email: '',
        homeContact: '',
        mobileContact: '',
        workContact: '',
        homeCountry: 'US',
        homeDialCode: '1',
        mobileCountry: 'US',
        mobileDialCode: '1',
        workCountry: 'US',
        workDialCode: '1',
        pickup: '0',
        emergency: '0',
        memberChildRelations: [],
        coMemberChildRelations: [],
        isHomeContactValid: false,
    };

    const handleSubmit = async (values: FormValues) => {
        const payload = {
            type: isMember ? 'member' : 'comember',
            firstName: values.firstName,
            lastName: values.lastName,
            relation: values.relationship,
            auth: values.pickup,
            emergency: values.emergency,
            primary_phone: values.homeContact,
            primary_phone_mobile: values.mobileContact,
            primary_number_work: values.workContact,
            primary_email_work: values.email,
            memberType: isMember ? 'member' : 'comember',
            primary_phone_country: values.homeContact ? values.homeCountry : '',
            primary_phone_dialcode: values.homeContact ? values.homeDialCode : '',
            primary_phone_mobile_country: values.mobileContact ? values.mobileCountry : '',
            primary_phone_mobile_dialcode: values.mobileContact ? values.mobileDialCode : '',
            primary_number_work_country: values.workContact ? values.workCountry : '',
            primary_number_work_dialcode: values.workContact ? values.workDialCode : '',
            child_relations: (isMember ? values.memberChildRelations : values.coMemberChildRelations) ?? [],
        };

        try {
            const res: any = isMember
                ? await memberEmergencyContact(payload as any).unwrap()
                : await coMemberEmergencyContact(payload as any).unwrap();

            // mimic original behavior: on success navigate back / refetch
            if (res?.status === 'success') {
                navigation.goBack();
            } else {
                // show toast (use your toast util)
                // showToast(res?.message || 'Failed');
            }
        } catch (err) {
            // showToast(err?.message || 'Error saving');
            console.error(err);
        }
    };

    return (
        <PageBackgroundProvider
            showHeader
            isPreRegister={true}
            title={t(`${emergencycontact}.member_enrollment`)}
            subtitle={{
                isVisible: true,
                text: t("last_page_update", { currentStep: 4, lastStep: 9 }),
                textStyle: {
                    fontWeight: '600',
                    fontSize: fontSize.base,
                    color: last_page_updated?.includes('contacts') ? colors.primary : colors.black,
                },
            }}
            hideBackIcone={{
                isVisible: true,
                onPress: () => { }
            }}
            isLoading={isMemberLoading || isCoMemberLoading}
        >
            <View style={{ flex: 1 }}>
                <EmergencyContactForm
                    initialValues={initialValues}
                    onSubmit={handleSubmit}
                    isMember={isMember}
                    isEdit={actionType}
                    onCancel={() => navigation.goBack()}
                />
            </View>
        </PageBackgroundProvider>
    );
};

export default PreAddEmergencyContactScreen;
