import React, { useCallback, useEffect, useMemo, useState } from "react";
import CustomTable, { TableHeader, TableText } from "../../../components/table/custom-table";
import { useTranslation } from "react-i18next";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../store/store";
import { ImageStyle, Platform, Pressable, StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from "react-native";
import PageBackgroundProvider from "../../../components/page-provider/page-background-provider";
import { colors, fontSize } from "../../../themes/theme";
import { useGetAccountSummaryQuery } from "../../../api/endpoints/accountSummaryApi";
import { setMemberDashboardDetails } from "../../../store/MemberPreRegSlice";
import { ScrollView } from "react-native";
import Accordion from "../../../components/Accordion";
import { useGetMemberEmergencyContactQuery } from "../../../api/endpoints/memberEmergencyContactApi";
import { skipToken } from "@reduxjs/toolkit/query";
import StorageService from "../../../utils/storageService";
import CustomText from "../../../components/CustomText";
import { Linking } from "react-native";
import { useToast } from "../../../contexts/ToastContext";
import PageBagroundAppFooter from "../../../components/page-provider/page-baground-footer";


const PreEmergencyList: React.FC = () => {

    const { t } = useTranslation();
    const emergencycontact = `screens.emergencycontact`;
    const route = useRoute();
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();
    const { showToast } = useToast();


    const authToken = useSelector((state: RootState) => state.auth.token);
    const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);
    const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
    const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
    const getMemberEmergencyContactDetails = useSelector((state: RootState) => state.memberForm.getMemberEmergencyContact);
    const getAccountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);


    const [buttonDisabled, setButtonDisabled] = useState(true);
    const [addCoMemberEmergencyContactList, setAddCoMemberEmergencyContactList] = useState([]);
    const [memberEmergencyContactData, setMemberEmergencyContactData] = useState<any>([]);
    const [addMemberEmergencyContactList, setAddMemberEmergencyContactList] = useState([]);
    const [userId, setUserId] = useState<number | null>(null);
    const [expanded, setExpanded] = useState({
        memberOnly: true,
        memberWithComember: true,
        comember: true,
    });

    const { data: accountSummary, refetch: accountSumRefetch, isSuccess, isLoading: isAsLoading } = useGetAccountSummaryQuery(undefined, {
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
        skip: !authToken
    });
    const { data: getMemberEmergencyContact, refetch, isLoading: isContactLoading } = useGetMemberEmergencyContactQuery(authToken ? { authToken } : skipToken, {
        keepPreviousData: false,
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });

    const { memberInfo, coMemberData } = dashboardDetails || {};
    const { memberFullname, comemberFullname } = useMemo(() => {
        const memberFirst = memberInfo?.first_name;
        const memberLast = memberInfo?.last_name;
        const coMemberFirst = coMemberData?.first_name;
        const coMemberLast = coMemberData?.last_name;
        return { memberFullname: `${memberFirst} ${memberLast}`.trim(), comemberFullname: `${coMemberFirst} ${coMemberLast}`.trim(), };
    }, [memberInfo, coMemberData]);

    const getMemberEmergencyContactResponse = useMemo(() => getMemberEmergencyContact ?? getMemberEmergencyContactDetails, [getMemberEmergencyContact, getMemberEmergencyContactDetails]);


    useFocusEffect(
        useCallback(() => {
            userId && refetch();
            userId && accountSumRefetch();
        }, [userId]),
    );

    useEffect(() => {
        const fetchUserId = async () => {
            const storedUserId = await StorageService.getUserId();
            if (storedUserId) {
                setUserId(storedUserId);
            }
        };
        fetchUserId();
    }, []);


    useEffect(() => {
        if (accountSummary && isSuccess) {
            dispatch(setMemberDashboardDetails(accountSummary));
        }
    }, [accountSummary]);


    useEffect(() => {

        if (!getMemberEmergencyContactResponse?.data || !getMemberEmergencyContactResponse?.data.memberContacts) return;
        const memberContacts = getMemberEmergencyContactResponse.data.memberContacts || [];
        const coMemberContacts = getMemberEmergencyContactResponse.data.coMemberContacts || [];
        const hasUserIdKey = (obj: any) => obj && Object.prototype.hasOwnProperty.call(obj, "user_id");

        const formattedMemberResponse = memberContacts.map((item: any, index: number) => {
            const findCoMemberList = coMemberContacts.length > 0 ? 1 : 0;
            const disabled = (Number(getAccountSummaryResponse?.memberInfo?.revert_basic) === 1 && index > findCoMemberList) || hasUserIdKey(item);
            return {
                id: index + 1,
                other_data: item,
                disabled,
                rowValues: [`${item.first_name} ${item.last_name ?? ""}`, item.relationship ?? "", "contact",],
            };
        });

        const formattedCoMemberResponse = coMemberContacts.map((item: any, index: number) => {
            const findMemberList = coMemberContacts.length > 0 ? 1 : 0;
            const disabled = (String(getAccountSummaryResponse?.memberInfo?.revert_basic) === "1" && index > findMemberList) || hasUserIdKey(item);
            return {
                id: index + 1,
                other_data: item,
                disabled,
                rowValues: [`${item.first_name} ${item.last_name ?? ""}`, item.relationship ?? "", "contact"],
            };
        });

        console.log('getMemberEmergencyContactResponse', getMemberEmergencyContactResponse);
        setMemberEmergencyContactData(getMemberEmergencyContactResponse.data);
        setAddMemberEmergencyContactList(formattedMemberResponse);
        setAddCoMemberEmergencyContactList(formattedCoMemberResponse);

    }, [getMemberEmergencyContactResponse, getAccountSummaryResponse]);


    useEffect(() => {
        const memberCount = memberEmergencyContactData?.memberContacts?.length ?? 0;
        const coMemberCount = memberEmergencyContactData?.coMemberContacts?.length ?? 0;
        const disabled = (memberCount + coMemberCount === 0) || (coMemberCount > 0 && memberCount === 1);
        setButtonDisabled(disabled);
    }, [memberEmergencyContactData]);

    const handleBackPress = () => {
        if (isPreRegister) navigation.navigate('childMember', { actionStatus: 'skip' } as any);
        else {
            // route.params?.onGoBack?.({ actionStatus: 'skip' });
            // navigation.goBack();
            //@ts-ignore
            navigation.navigate({
                name: route.name,
                params: { actionStatus: 'skip' },
                merge: true,
            });
        }
    };


    const handleCall = async (phone: any) => {
        const cleanedNumber = phone.replace(/-/g, '');
        let phoneNumber = cleanedNumber;
        if (Platform.OS !== 'android') {
            phoneNumber = `telprompt:${phone}`;
        } else {
            phoneNumber = `tel:${phone}`;
        }
        Linking.openURL(phoneNumber)
            .then(supported => {
                if (!supported) {
                    showToast({ message: "Phone number is not available", type: 'error' });
                } else {
                    return Linking.canOpenURL(phoneNumber);
                }
            })
            .catch(err => console.log(err));
    };


    const ChilderMemberTable: TableHeader[] = [
        {
            id: 1,
            title: t(`${emergencycontact}.name`),
            key: 'dob',
            headerContainerStyle: { paddingVertical: 10 },
            headerTextStyle: { marginHorizontal: 10, },
            rowContainerStyle: styles.memberRowContainerStyle,
            renderCell: (rowData, rowIndex) => {
                const rawValue = rowData?.rowValues?.[0];
                const cellValue =
                    typeof rawValue === 'object' && rawValue !== null
                        ? rawValue.value
                        : rawValue;

                if (cellValue === undefined || cellValue === null || cellValue === '') {
                    return <Text style={styles.emptyCellTextStyle}>-</Text>;
                }

                const textStyle = { ...styles.memberStatusRowTextStyle, ...(rowData?.disabled && rowData.id === 1) && styles.disableTextStyle }
                return (
                    <Pressable
                        style={{ width: "100%" }}
                        disabled={(rowData?.disabled && rowData.id === 1) ? true : false}
                    >
                        <TableText style={textStyle} textAlign="left" ellipsizeMode="tail" numberOfLines={1}>
                            {String(cellValue)}
                        </TableText>
                    </Pressable>
                );
            },
        },
        {
            id: 2,
            key: 'rela',
            title: t(`${emergencycontact}.relationship_column`),
            headerContainerStyle: { flex: 1.1, },
            rowContainerStyle: { flex: 1.1 },
        },
        {
            id: 3,
            title: t(`${emergencycontact}.emergency_contact`),
            key: 'contact',
            headerContainerStyle: { flex: 1.55, },
            rowContainerStyle: { flex: 1.5 },
            headerTextStyle: { marginHorizontal: 10 },
            renderCell: (rowData, rowIndex) => {
                const { other_data: otherData = {} } = rowData || {};
                const phoneFields = [
                    { label: 'Home', number: otherData.primary_phone_home, dial: otherData.phone_dial_code ?? otherData?.phone_home_dial_code },
                    { label: 'Mobile', number: otherData.primary_phone_mobile, dial: otherData.phone_mobile_dial_code },
                    { label: 'Work', number: otherData.primary_phone_work, dial: otherData.phone_work_dial_code },
                ];
                const validPhones = phoneFields.filter((item) => item.number);
                return (
                    <View style={{ gap: 10, marginTop: 10, width: '100%', marginBottom: 5 }}>
                        {validPhones.map((item, index) => {
                            const nextHasValue = validPhones[index + 1]?.number;
                            const textStyle = { textDecorationLine: 'none', color: colors.black, }
                            const isDisabledRow = (rowData?.disabled && rowData.id === 1) ? true : false;
                            return (
                                // @ts-ignore
                                <View key={item.label} pointerEvents={isDisabledRow ? 'none' : 'auto'} style={styles.emergencyContactCellContainer(!!nextHasValue)}>
                                    <TableText style={{ ...styles.emptyCellTextStyle, textAlign: 'left', marginHorizontal: 7, }}>
                                        {item.label}
                                    </TableText>
                                    <Pressable
                                        disabled={!item.number.length}
                                        onPress={() => handleCall(`+${item.dial}` + item.number)}
                                    >
                                        <TableText style={{ ...styles.memberStatusRowTextStyle, ...isDisabledRow && textStyle }}>
                                            {item.dial ? `+${item.dial}` : null} {item.number}
                                        </TableText>
                                    </Pressable>
                                </View>
                            );
                        })}
                    </View>
                );
            }
        },
    ];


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
                onPress: () => { handleBackPress(); }
            }}
            isLoading={isAsLoading || isContactLoading}
        >
            <View style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    showsVerticalScrollIndicator={false}
                    style={{ paddingHorizontal: 16, flex: 1 }}
                >
                    <View style={{ flex: 1 }}>
                        <Accordion
                            title={t(`${emergencycontact}.member_emergency_contact`)}
                            icon="account-group-outline"
                            isExpanded={expanded.memberOnly}
                            isDividerVisible
                            onToggle={() => {
                                setExpanded(prev => ({
                                    ...prev,
                                    memberOnly: !prev.memberOnly
                                }))
                            }}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.descriptionTextStyle}>
                                    {t(`${emergencycontact}.emergency_fetch_member`)}
                                    {memberFullname && (<>{": "}<Text style={{ fontWeight: "bold" }}>{memberFullname}</Text></>)}
                                </Text>
                                {Array.isArray(memberEmergencyContactData?.memberContacts)
                                    && memberEmergencyContactData?.memberContacts?.length > 0
                                    ? (
                                        <View style={{ flex: 1 }}>
                                            <CustomTable
                                                pageLimit={5}
                                                hidePagination={false}
                                                tableContainerPadding={0}
                                                tableData={addMemberEmergencyContactList}
                                                tableHead={ChilderMemberTable}
                                                onRowPress={(row, index) => { }}
                                            />
                                        </View>
                                    ) : (
                                        <View style={styles.emptyListContainer}>
                                            <CustomText
                                                text={t(`${emergencycontact}.no_data_available`)}
                                                fontSize={fontSize.base}
                                                style={{ color: colors.black_light2a }}
                                            />
                                        </View>
                                    )}
                                <TouchableOpacity onPress={() => { navigation.navigate('PreAddEmergencyContact' as never, { memberType: 'member' } as never) }}>
                                    <CustomText
                                        text={t(`${emergencycontact}.add_member_emergency_contact`)}
                                        color={colors.primary}
                                        fontSize={fontSize.lg}
                                        fontWeight={'bold'}
                                        style={styles.addMemberEmergencyContactTextStyle}
                                    />
                                </TouchableOpacity>
                            </View>
                        </Accordion>
                        {Array.isArray(memberEmergencyContactData?.coMemberContacts)
                            && memberEmergencyContactData?.coMemberContacts?.length > 0
                            && (
                                <Accordion
                                    isDividerVisible
                                    title={t(`${emergencycontact}.comember_emergency_contact`)}
                                    icon="account-group-outline"
                                    isExpanded={expanded.comember}
                                    onToggle={() =>
                                        setExpanded(prev => ({ ...prev, comember: !prev.comember }))
                                    }>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.descriptionTextStyle}>
                                            {t(`${emergencycontact}.emergency_fetch_member`)}
                                            {comemberFullname && (<>{": "}<Text style={{ fontWeight: "bold" }}>{comemberFullname}</Text></>)}
                                        </Text>
                                        {memberEmergencyContactData?.coMemberContacts?.length > 0 ? (
                                            <View style={{ flex: 1 }}>
                                                <CustomTable
                                                    pageLimit={5}
                                                    hidePagination={false}
                                                    tableContainerPadding={0}
                                                    tableData={addCoMemberEmergencyContactList}
                                                    tableHead={ChilderMemberTable}
                                                    onRowPress={(row, index) => { }}
                                                />
                                            </View>
                                        ) : (
                                            <View style={styles.emptyListContainer}>
                                                <CustomText
                                                    text={t(`${emergencycontact}.no_data_available`)}
                                                    fontSize={fontSize.base}
                                                    style={{ color: colors.black_light2a }}
                                                />
                                            </View>
                                        )}
                                        <TouchableOpacity onPress={() => { }}>
                                            <CustomText
                                                text={t(`${emergencycontact}.comember_emergency_contact_details`)}
                                                color={colors.primary}
                                                fontSize={fontSize.lg}
                                                fontWeight={'bold'}
                                                style={styles.addMemberEmergencyContactTextStyle}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </Accordion>
                            )}
                    </View>
                </ScrollView>
                <PageBagroundAppFooter
                    style={{ paddingHorizontal: 17 }}
                    actions={[
                        {
                            id: 1,
                            type: 'outline',
                            icon: 'arrow-back',
                            onPress: handleBackPress,
                            label: t(`${emergencycontact}.go_back`)
                        },
                        {
                            id: 2,
                            type: 'solid',
                            disabled: buttonDisabled,
                            label: t(`${emergencycontact}.save_continue`),
                            onPress: () => { navigation.navigate('specialAlert' as never); },
                        },
                    ]}
                />
            </View>
        </PageBackgroundProvider>
    )
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    memberRowContainerStyle: {
        paddingVertical: 10,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    emptyCellTextStyle: {
        fontSize: fontSize.sm,
        fontWeight: '600',
        color: colors.black,
        textAlign: 'center',
        textTransform: 'capitalize',
    },
    memberStatusRowTextStyle: {
        fontSize: fontSize['2xs'],
        fontWeight: '600',
        color: colors.primary,
        marginHorizontal: 7,
        textTransform: 'capitalize',
        textDecorationLine: 'underline',
    },
    descriptionTextStyle: {
        fontSize: fontSize.lg,
        fontWeight: '400',
        color: colors.black,
        paddingBottom: 20,
        paddingTop: 10
    },
    emptyListContainer: {
        marginTop: 10,
        alignItems: 'center',
        paddingVertical: 20,
        backgroundColor: colors.white,
        borderRadius: 10,
    },
    separator: {
        height: 1,
        backgroundColor: colors.black_light2a,
        marginVertical: 10,
    },
    memberRowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 10,
        backgroundColor: colors.white,
        borderRadius: 10,
        marginVertical: 10,
    },
    disableTextStyle: {
        textDecorationLine: 'none',
        color: colors.black,
        fontWeight: '600'
    },
    addMemberEmergencyContactTextStyle: {
        marginVertical: 20,
        textDecorationLine: 'underline',
        textAlign: 'center',
    },
    //@ts-ignore
    emergencyContactCellContainer: (isBottomBorder: boolean) => {
        return {
            gap: 1,
            paddingBottom: isBottomBorder ? 10 : 7,
            width: '100%',
            alignSelf: 'stretch',
            borderBottomWidth: isBottomBorder ? 1 : 0,
            borderBottomColor: '#A4A4A4',
        } as StyleProp<ViewStyle | TextStyle | ImageStyle>;
    },
});
export default PreEmergencyList;