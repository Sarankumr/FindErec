import React, { useEffect, useState } from "react";
import { Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import GradientBackground from "../../../../components/GradientBackground";
import HeaderMenuSearch from "../../../../components/HeaderMenuSearch";
import { colors, fontSize } from "../../../../themes/theme";
import Carousel from "react-native-reanimated-carousel";
import DotIndicator from "../../../../components/DotIndicator";
import DashboardBannerCard from "../../component/dasboard-banner-card";
import DashboardGroupDetails, { GroupDetailsProps } from "../../component/dashboard-group-details";
import DashboardGroupPlanDetails from "../../component/dashboard-group-plan-details";
import DashboardAdministratorList from "../../component/dashboard-administrator-list";
import DashboardGeneralInfo from "../../component/dashboard-general-info";
import DashboardPaymentHistory from "../../component/dashboard-payment-history";
import DashboardMenu, { MenuItem } from "../../component/dashboard-menu";
import TrancationStatus from "../../component/trancation-status";
import Accordion from "../../../../components/Accordion";
import { useDispatch, useSelector } from "react-redux";
import { useGetPublicHomeDetailsQuery, useOnFindUserRoleQuery, useOnGroupCancelMembershipMutation } from "../../../../api/endpoints/public-api/publicHomePageApi";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { formatDate } from "../../dashboard-utils";
import StorageService from "../../../../utils/storageService";
import DownloadPDF from "../../../download-document/download-pdf";
import { API_URLS } from "../../../../utils/apiUrls";
import { RootState } from "../../../../store/store";
import { Modal as CustomAlert } from "../../../homeScreens/component/CustomAlert";
import { TableHeader, TableRow } from "../../../../components/table/custom-table";
import { Icon } from "react-native-elements";
import { GroupAdmin, PaymentTransaction } from "../../../../store/data-type";
import { setUserDetails } from "../../../../store/authSlice";
import { setGroupDashboard } from "../../../../store/group-user-slice";
import LoaderComponent from "../../../../components/LoaderComponent";
import MainCustomButton from "../../../../components/mainButtonComponents/MainCustomButton";
import CustomText from "../../../../components/CustomText";
import CustomModal from "../../../../components/CustomModal";
import Ionicon from 'react-native-vector-icons/Ionicons';
import TransactionDetailsModal, { PaymentDetails } from "../../component/transation-details-modal";
import { useToast } from "../../../../contexts/ToastContext";
import BiometricPermissionBottomSheet from "../../../homeScreens/component/biometric-permission-alert";
import { skipToken } from "@reduxjs/toolkit/query";
import AsyncStorage from "@react-native-async-storage/async-storage";


const { width: screenWidth, height: screenHeight } = Dimensions.get('window');



const menuItems: MenuItem[] = [
    { id: 1, label: "My User Information", icon: "account-outline", permmission: "eRecAdminProfile", isVisible: true },
    { id: 2, label: "Administrator", icon: "account-group-outline", permmission: "Administrators", isVisible: true },
    { id: 3, label: "Group Users", icon: "account-supervisor-outline", permmission: "GroupUsers", isVisible: true },
    { id: 4, label: "General Information", icon: "alert-circle-outline", permmission: "General", isVisible: true },
    { id: 5, label: "School", icon: "school", permmission: "School", isVisible: true },
    { id: 6, label: "Member List", icon: "account-multiple", permmission: "Memberships", isVisible: true },
    { id: 7, label: "Custom List", icon: "bars", iconType: 'antdesign', permmission: "CustomList", isVisible: true },
    { id: 8, label: "Account Summary", icon: "account-circle-outline", permmission: "AccountSummaryGroup", isVisible: true },
];

const data = [
    {
        id: 1,
        title: 'Did you know?',
        detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
    },
    {
        id: 2,
        title: 'Did you know?',
        detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
    },
    {
        id: 3,
        title: 'Did you know?',
        detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
    },
];



const GroupUserDashboard: React.FC = () => {

    const dispatch = useDispatch();

    const { showToast } = useToast()
    const isFocus = useIsFocused();
    const navigation = useNavigation<DrawerNavigationProp<any>>();

    const token = useSelector((state: RootState) => state.auth.token);
    const groupAdminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
    const findeBiometricPermissionStatus = useSelector((state: RootState) => state.auth.isBiometricPermission);


    const [userID, setUserID] = useState<number | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDownloadUrl, setIsDownloadUrl] = useState('');
    const [otherAdminList, setOtherAdminList] = useState<TableRow[]>([]);
    const [getPaymentHistory, setGetPaymentHistory] = useState<TableRow[]>([]);
    const [isAlertModalVisible, setAlertModalVisible] = useState(false);
    const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
    const [isPDFdownloadName, setIsPDFdownloadName] = useState('erec_invitation_parent');
    const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);
    const [isTransactionDetailsModal, setIsTransactionDetailsModal] = useState(false);
    const [onTransactionDetail, setOnTransactionDetails] = useState<PaymentDetails>();
    const [biometricPermissionModal, setBiometricPermissionModal] = useState(false);
    const [expanded, setExpanded] = useState({
        memberDetails: true,
        groupPlan: false,
        administratorList: false,
        generalInfo: false,
        paymentHistory: false,
    });
    const [onMenuTabs, setOnMenuTabs] = useState<MenuItem[]>([]);
    const dotCount = 3;


    useEffect(() => {
        if (findeBiometricPermissionStatus) {
            const biometricTimeout = setTimeout(() => {
                setBiometricPermissionModal(findeBiometricPermissionStatus);
            }, 1000);
            return () => clearTimeout(biometricTimeout);
        }
    }, [findeBiometricPermissionStatus]);


    useEffect(() => {
        const fetchUserId = async () => {
            const storedUserId = await StorageService.getUserId();
            if (storedUserId) {
                setUserID(storedUserId);
            }
        };
        fetchUserId();
    }, [isFocus]);

    const shouldSkip = !userID || !token;
    const { data: response, isSuccess, isLoading, refetch } = useGetPublicHomeDetailsQuery(shouldSkip ? skipToken : userID, {
        refetchOnFocus: true,
        keepPreviousData: true,
        refetchOnReconnect: true,
        continuePreviousData: true,
        refetchOnMountOrArgChange: true,
    });
    const [onCancelMember, { isLoading: isCancelLoading }] = useOnGroupCancelMembershipMutation();
    const { data: rolePersmissionResponse } = useOnFindUserRoleQuery(shouldSkip ? skipToken : userID, {
        refetchOnFocus: true,
        keepPreviousData: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    });

    // console.log('Full Public Home Response rolePersmissionResponse:', rolePersmissionResponse, response, groupAdminDashboard);

    const publichomedata = response?.data ?? {};
    const firstName = publichomedata?.isGroupAdmin?.first_name ?? 'User';
    const { getGroupAccount, isGroupAdmin, plans, transaction } = publichomedata || {};

    
    React.useEffect(() => {
        if (rolePersmissionResponse?.data?.length > 0) {
            const findTabs = menuItems.map((menuItem, index) => {
                const hasPermission = rolePersmissionResponse.data.some(
                    (perm) => perm.permission_name === menuItem.permmission
                );
    
                // If it's the school admin tab (assuming index 4), force visibility to true
                if (index === 4 && getGroupAccount?.account_type === 'district') {
                    return { ...menuItem, isVisible: true };
                }
    
                return { ...menuItem, isVisible: hasPermission };
            });
    
            setOnMenuTabs(findTabs);
        }
    }, [rolePersmissionResponse, getGroupAccount]);

    // console.log('Full setOnMenuTabs', onMenuTabs);





    // console.log('@@@@@@@@ getGroupAccount ====>>>>>>>', groupAdminDashboard)


    useEffect(() => {
        if (isSuccess && response?.data) {
            dispatch(setGroupDashboard(response.data));
            //AsyncStorage.setItem('company_id', response.data.getGroupAccount?.company_id || '');
            dispatch(setUserDetails({ userName: firstName }));
            const formatOtherAdminList = response?.data?.otherAdminList.map((admin: GroupAdmin, index) => {
                const userName = `${admin.first_name} ${admin.last_name ?? ''}`
                const status = admin.last_login ? "1" : "0";
                const disabled = response.data?.getGroupAccount?.status === 'expired' ? true : false;
                return {
                    id: index + 1,
                    disabled: disabled,
                    other_data: { ...admin, status: status },
                    rowValues: [userName, admin.role_name],
                };
            });

            const formatPaymentHistory = response.data.transaction.map((transaction: PaymentTransaction, index: number) => {
                const payedAmount = Number(transaction?.paid_amount).toFixed(2);
                const disabled = response.data?.getGroupAccount?.status === 'expired' ? true : false;
                return {
                    id: index + 1,
                    disabled: disabled,
                    other_data: transaction,
                    rowValues: [formatDate(transaction.created_dt), `$${payedAmount}`, transaction.order_status],
                };
            });
            setGetPaymentHistory(formatPaymentHistory);
            setOtherAdminList(formatOtherAdminList);
        }
    }, [isSuccess, response, dispatch]);


    const activationDate = new Date(getGroupAccount?.activation_date);
    const oneYearAfter = new Date(activationDate);
    const accountType = (isGroupAdmin?.type && getGroupAccount?.account_type) ? `${isGroupAdmin?.type} - ${getGroupAccount?.account_type}` : 'N/A';

    const GroupDetailsArray: GroupDetailsProps[] = [
        {
            label: 'Group Name',
            value: ['organization', 'group'].includes(getGroupAccount?.account_type) ? getGroupAccount?.name : getGroupAccount?.name?.toUpperCase(),
            valueStyle: [styles.groupNameTextStyle, !['organization', 'group'].includes(getGroupAccount?.account_type) && { textTransform: 'none' }]
        },
        { label: 'eREC Group ID', value: String(getGroupAccount?.company_id) },
        { label: 'Account Status', value: String(getGroupAccount?.status), status: getGroupAccount?.status === 'Active' ? 'active' : 'expired' },
        { label: 'Last Sign in', value: String(formatDate(isGroupAdmin?.last_login)) },
        { label: 'Account Type', value: response?.data?.displayAccount, valueStyle: styles.accountTypeTextStyle },
        { label: 'Expiration Date', value: activationDate ? String(formatDate(oneYearAfter.setFullYear(activationDate.getFullYear() + 1))) : '', status: 'expired' },
    ];

    // Group Plan Details 
    // const plans = response?.data?.plans;
    const memCount = Number(response?.data?.memcount ?? 0);
    const childCount = Number(response?.data?.totalChildren ?? 0);
    const totalActive = memCount + childCount;
    const availableMemberships = Number(plans?.no_of_member ?? 0) - totalActive;
    const remainTotal = response?.data?.remainTotal;

    const planType = (plans?.plan_name && plans?.no_of_member) ? `( ${plans?.plan_name} ) for ${plans?.no_of_member} Member` : 'N/A';
    const GroupPlanDetailsArray = [
        { label: 'Plan / Promotion', value: plans?.type ? plans.type.charAt(0).toUpperCase() + plans.type.slice(1) : 'N/A', hideRowCell: true },
        { label: '', value: planType ?? 'N/A', hideRowCell: true },
        { label: 'Active Membership', value: totalActive, status: 'expired' },
        { label: 'Available Memberships', value: remainTotal, status: 'active' },
    ];

    const districtData = getGroupAccount?.account_type === 'district' ? publichomedata?.districtData : null;
    const memberMemCount = getGroupAccount?.account_type === 'district' ? districtData.grandTotal ?? 0 : (Number(publichomedata?.memcount ?? 0) + Number(publichomedata?.totalChildren ?? 0));
    const tatalGroupMember = getGroupAccount?.account_type === 'district' ? ((Number(publichomedata?.totalStaffCount) ?? 0) + (Number(districtData?.districtMemberCount ?? 0))) : publichomedata?.totalStaffCount ?? 0;
    const childMemberCount = getGroupAccount?.account_type === 'district' ? (Number(districtData?.totalChildCount ?? 0) + Number(districtData?.totalChildrenMemberDistrict ?? 0)) : publichomedata?.totalChildCount ?? 0;
    const adminstrCount = getGroupAccount?.account_type === 'district' ? publichomedata?.groupAdminCount ?? 0 : publichomedata?.groupAdminCount ?? 0;
    const groupUsersCount = getGroupAccount?.account_type === 'district' ? publichomedata?.groupUsersCount ?? 0 : publichomedata?.groupUsersCount ?? 0;
    
    const memberTablesData = [
        {
            tableHead: [
                { title: 'MEMBERS / ADMINISTRATORS / USERS', id: 1, key: "members", rowContainerStyle: styles.ActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
                { title: '', id: 2, key: "count", hideRowCell: true }
            ],
            tableData: [
                { id: 0, rowValues: ['Total Memberships', String(memberMemCount) ?? '0'] },
                { id: 1, rowValues: ['Total Memberships', String(memberMemCount) ?? '0',] },
                { id: 2, rowValues: ['Child Members', String(childMemberCount) ?? '0'], hideRow: ['college', 'group'].includes(getGroupAccount?.account_type) },
                { id: 3, rowValues: ['Group Members', String(tatalGroupMember) ?? '0',] },
                { id: 4, rowValues: ['Administrators', String(adminstrCount) ?? '0',] },
                { id: 5, rowValues: ['Group Users', String(groupUsersCount) ?? '0',] },
            ]
        },
    ];



    const activityTableData = [
        {
            tableHead: [
                { title: 'ACTIVITY', id: 1, key: "activity", rowContainerStyle: styles.ActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
                { title: '', id: 2, key: "count", hideRowCell: true }
            ],
            tableData: [
                {
                    id: 6, rowValues: [
                        {
                            id: 1,
                            transformerContent: (rowData: any, rowIndex: number) => {
                                return (
                                    <Text style={styles.ActivePendingTableDetailsColom}>{'Pending Memberships'}</Text>
                                )
                            }
                        }, publichomedata?.pendingMemberships?.toString() || '0',]
                },
                {
                    id: 7, rowValues: [{
                        id: 1,
                        transformerContent: (rowData: any, rowIndex: number) => {
                            return (
                                <Pressable
                                    onPress={() => { navigation.navigate('memberList', { isFilter: true }); }}
                                >
                                    <Text style={styles.ActivePaymentTableDetailsColom}>{'New Memberships\n(last 7 Days)'}</Text>
                                </Pressable>
                            )
                        }
                    }, publichomedata?.groupMemberLast7Days?.toString() || '0',
                    ]
                },
                { id: 8, rowValues: ['Deleted Memberships\n(last 7 Days)', publichomedata?.deletedMembership?.toString() || '0',] },
            ]
        }
    ]


    const generalPrimaryAddress = (getGroupAccount?.address_1 ? getGroupAccount?.address_1 + ', ' : '') +
        (getGroupAccount?.address_2 ? getGroupAccount?.address_2 + ', ' : '') +
        (getGroupAccount?.city ? getGroupAccount?.city + ', ' : '') +
        (getGroupAccount?.state_code ? getGroupAccount?.state_code + ' - ' : '') +
        (getGroupAccount?.zip ?? '')


    const generalInfoData = [
        { label: "Primary Address", value: generalPrimaryAddress },
        { label: "Primary Phone Number", value: getGroupAccount?.phone ?? 'N/A' },
        { label: "Secondary Phone Number", value: getGroupAccount?.secondary_phone ?? 'N/A' },
        { label: "FAX Number", value: getGroupAccount?.fax ?? 'N/A' },
        { label: "Website URL", value: getGroupAccount?.website ?? 'N/A' },
    ];


    // Admin Table Head
    const AdminTableHead: TableHeader[] = [
        {
            id: 1,
            key: 'details',
            title: 'Admin Name',
            rowTextStyle: styles.paymentTableDetailsColom,
            rowContainerStyle: styles.rowContainerStyle,
            renderCell: (rowData, rowIndex) => {
                const cellData = rowData.rowValues;
                const checkPrimary = rowData?.other_data?.primary_admin === "1";
                const isInactive = rowData.other_data?.status === '0';
                return (
                    <TouchableOpacity
                        style={{ flexDirection: 'row', gap: 5, width: '100%', alignItems: 'center' }}
                        onPress={() => { navigation.navigate('Admindelupdate', { userDetails: rowData.other_data }); }}
                    >
                        <Text style={[styles.adminNameText, isInactive && { color: 'red' }]} numberOfLines={1}>{String(cellData[0])}</Text>
                        {checkPrimary && <Icon name="star" size={17} color={colors.primary} />}
                    </TouchableOpacity>
                )
            },
        },
        {
            id: 2,
            title: 'eREC Role',
            key: 'info',
            rowContainerStyle: styles.rowContainerStyle,
            renderCell: (rowData, rowIndex) => {
                const cellData = rowData.rowValues;
                const isInactive = rowData?.other_data?.status === "0";
                return (
                    <Text style={[styles.adminRoleText, { textTransform: 'none' }]}>
                        {String(cellData[1])}
                    </Text>
                );
            },
        },
    ];

    const PaymentTableHead: TableHeader[] = [
        {
            id: 1,
            key: "date",
            title: 'Transaction Date',
            renderCell: (rowData, rowIndex) => {
                const cellData = rowData.rowValues;
                return (
                    <TouchableOpacity
                        style={styles.paymentDateContainerStyle}
                        onPress={() => {
                            setOnTransactionDetails(rowData.other_data)
                            setIsTransactionDetailsModal(true);
                        }}
                    >
                        <Text style={styles.paymentTableDetailsColom1}>{String(cellData[0])}</Text>
                    </TouchableOpacity>
                )
            },
        },
        {   title: 'Amount', id: 2, key: "amount" },
        {
            title: 'Status', id: 2, key: "status",
            renderCell: (rowData, rowIndex) => {
                const cellData = rowData.rowValues?.[2];
                if (cellData == null || cellData === '') return null;
                return (
                    <View>
                        <Text style={styles.statusTextStyle}>{String(cellData)}</Text>
                    </View>
                );
            }

        }
    ];


    const renderBannerItem = (item: any, index: number) => {
        return (
            <View key={index} style={{ marginRight: 30 }}>
                <DashboardBannerCard bannerData={item} />
            </View>
        )
    };


    const onDisableAccountApicall = async () => {
        // Logic to disable account temporarily
        setAlertModalVisible(false);
        try {
            const apiBody = { userId: publichomedata?.orderIdForCancel };
            const response = await onCancelMember(apiBody).unwrap();
            if (response.status === 'success') {
                refetch();
                showToast({ message: response.message, type: 'success' });
            } else {
                showToast({ message: response.message ?? 'Something went wrong!', type: 'error' });
            }
        } catch (error: any) {
            setAlertModalVisible(false);
            showToast({ message: error.data.message ?? 'Something went wrong!', type: 'error' });
        }
    }

    return (
        <View style={{ flex: 1 }}>
            <GradientBackground>
                <View style={{ flex: 1 }}>
                    <View style={styles.container}>
                        <View style={styles.menuHeaderContainer}>
                            <HeaderMenuSearch
                                isSearching={false}
                                placeholder={"Search eREC Members"}
                                inputContainer={styles.inputContainer}
                                containerStyle={styles.headerMenuSearchContainer}
                                onInputPress={() => { navigation.navigate('SearchScreen'); }}
                                onMenuPress={() => { navigation.openDrawer(); }}
                            />
                        </View>
                        <ScrollView
                            style={styles.scrollContainer}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={{ flex: 1, marginHorizontal: 5 }}>
                                <View>
                                    <View>
                                        <Text style={styles.nameTextStyle}>Hi {firstName},</Text>
                                        <Text style={styles.descTextStyle}>Welcome back to your eREC profile!</Text>
                                    </View>
                                    <View>
                                        {/* <Image 
                                            source={require('../../../../assets/images/onBoarding/')}
                                            style={{ }}
                                            /> */}
                                    </View>
                                </View>
                                {/* <TrancationStatus type={"success"} message={""} /> */}
                                <View style={{ height: screenWidth / 2.3, marginTop: 15 }}>
                                    <Carousel
                                        loop
                                        width={screenWidth}
                                        height={screenWidth / 2}
                                        autoPlay={true}
                                        data={data}
                                        scrollAnimationDuration={3000}
                                        onSnapToItem={index => setCurrentIndex(index)}
                                        renderItem={({ item, index }) => renderBannerItem(item, index)}
                                    />
                                </View>
                                <View style={{ alignItems: 'center', marginTop: 5 }}>
                                    <DotIndicator
                                        currentIndex={currentIndex}
                                        dotCount={dotCount}
                                        dotColor="transparent"
                                        activeDotColor={colors.primary}
                                        dotSize={10}
                                        dotSpacing={15}
                                    />
                                </View>
                                <View style={{ width: '100%', marginTop: 10 }}>
                                    <Accordion
                                        title={"Group Basic Details"}
                                        icon={"star-circle-outline"}
                                        backgroundColor={"#3a3a3a"}
                                        isExpanded={expanded.memberDetails}
                                        onToggle={() => { }}
                                    >
                                        <DashboardGroupDetails
                                            groupDetails={GroupDetailsArray}
                                            buttonArray={[
                                                { label: "Invite New eREC Members", buttonText: "Invite Now", onPress: () => { setIsDownloadModalVisible(true); } },
                                                {
                                                    label: `${getGroupAccount?.is_membership_cance !== '0' ? 'Disable' : 'Enable'} Account Temporarily`,
                                                    buttonText: getGroupAccount?.is_membership_cance !== '0' ? "Disable" : 'Enable',
                                                    disable: true,
                                                    onHide: publichomedata?.showCancelMembership === 0,
                                                    loading: isCancelLoading,
                                                    onPress: () => { setAlertModalVisible(true) }
                                                },
                                            ]}
                                        />
                                    </Accordion>

                                    <Accordion
                                        title="Group Plan"
                                        icon="account-outline"
                                        isExpanded={expanded.groupPlan}
                                        onToggle={() => { setExpanded(prev => ({ ...prev, groupPlan: !prev.groupPlan })) }}
                                    >
                                        <View>
                                            {transaction?.length === 0 && (
                                                <View>
                                                    <TrancationStatus
                                                        type={'warning'}
                                                        children={<>
                                                            <Text style={styles.text}>{'Pay your Balance Due of $4500.00'}</Text>
                                                        </>}
                                                        onButtonPress={() => { navigation.navigate('postAccountSummary'); }}
                                                    />
                                                    <View>
                                                        <Text style={styles.payementTextStyle}>
                                                            Need Help on Payments? Contact Support team: {'\n'}
                                                            <Text style={styles.payementNumberSty}>888-514-eREC (3732)</Text>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}

                                            <DashboardGroupPlanDetails
                                                groupPlanDetails={GroupPlanDetailsArray}
                                                actionButttonList={[
                                                    { label: "View all Active Members", buttonText: "View More", onPress: () => navigation.navigate('GroupMemberList') },
                                                    ...(remainTotal === 0
                                                        ? [{
                                                            label: "Want to add more members \nin your group?",
                                                            buttonText: "Upgrade",
                                                            disable: true,
                                                            active: true,
                                                            onPress: () => console.log('Disable'),
                                                        }]
                                                        : [])
                                                    // { label: "Want to add more members \nin your group?", buttonText: "Upgrade", disable: true, active: true, onPress: () => console.log('Disable') },
                                                ]}
                                                activityTableData={memberTablesData}
                                                memberTableData={activityTableData}
                                            />
                                        </View>
                                    </Accordion>

                                    <Accordion
                                        title="Administrator List"
                                        icon="account-group-outline"
                                        isExpanded={expanded.administratorList}
                                        onToggle={() => { setExpanded(prev => ({ ...prev, administratorList: !prev.administratorList })) }}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardAdministratorList tableData={otherAdminList} tableHead={AdminTableHead} />
                                        </View>
                                    </Accordion>

                                    <Accordion
                                        title="General Information"
                                        icon="map-marker-outline"
                                        isExpanded={expanded.generalInfo}
                                        onToggle={() => { setExpanded(prev => ({ ...prev, generalInfo: !prev.generalInfo })) }}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardGeneralInfo generalInfoData={generalInfoData} />
                                        </View>
                                    </Accordion>

                                    <Accordion
                                        title="Payment History"
                                        icon="currency-usd"
                                        isExpanded={expanded.paymentHistory}
                                        onToggle={() => { setExpanded(prev => ({ ...prev, paymentHistory: !prev.paymentHistory })) }}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardPaymentHistory tableHead={PaymentTableHead} tableData={getPaymentHistory} />
                                        </View>
                                    </Accordion>

                                    <View>
                                        <DashboardMenu
                                            menuItems={onMenuTabs}
                                            onSelectedMenuAction={(item) => {
                                                // console.log('Selected Menu:', item.label);
                                                if (item.id === 1) {
                                                    navigation.navigate('Postuserinfo');
                                                } else if (item.id === 2) {
                                                    navigation.navigate('Admin');
                                                } else if (item.id === 3) {
                                                    navigation.navigate('publicSchoolGroupUser');
                                                } else if (item.id === 4) {
                                                    navigation.navigate('AdminGroupInfo');
                                                } else if (item.id === 5) {
                                                    navigation.navigate('SchoolInfo');
                                                } else if (item.id === 6) {
                                                    navigation.navigate('memberList', { isFilter: false });
                                                } else if (item.id === 7) {
                                                    navigation.navigate('customList');
                                                } else if (item.id === 8) {
                                                    navigation.navigate('postAccountSummary');
                                                }
                                            }}
                                        />
                                    </View>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </View>
                <DownloadPDF
                    PdfURL={isDownloadUrl}
                    isInvite={true}
                    token={token}
                    isScreen={false}
                    isVisible={isDownloadPdfModalVisible}
                    downloadFileName={isPDFdownloadName}
                    onClose={() => setIsDownloadPdfModalVisible(false)}
                />

                <CustomAlert
                    visible={isAlertModalVisible}
                    transparent
                    title={`${getGroupAccount?.is_membership_cance !== '0' ? 'Disable' : 'Enable'} Account Temporarily`}
                    body={`Are you sure you want to ${getGroupAccount?.is_membership_cance !== '0' ? 'disable' : 'enable'} your account temporarily? You can re-enable it later.`}
                    onClose={() => setAlertModalVisible(false)}
                    onRequestClose={() => setAlertModalVisible(false)}
                    actions={[
                        { label: "Cancel", onPress: () => setAlertModalVisible(false), },
                        { label: "Disable", onPress: () => { onDisableAccountApicall(); }, type: 'default' }
                    ]}
                />

                <CustomModal
                    visible={isDownloadModalVisible}
                    onClose={() => { setIsDownloadModalVisible(false) }}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <CustomText
                            text={'Download the PDF'}
                            color={colors.black}
                            fontSize={fontSize.lg}
                            fontWeight={'bold'}
                        />
                        <TouchableOpacity onPress={() => setIsDownloadModalVisible(false)}>
                            <Ionicon name="close-circle" size={22} color={colors.black} />
                        </TouchableOpacity>
                    </View>
                    {!['group', 'district', 'college'].includes(getGroupAccount?.account_type) && (
                        <View style={styles.downloadBtnContainerStyle}>
                            <CustomText
                                text={'Invite Parents / Guardians to join \nyour School eREC'}
                                color={colors.white}
                                fontSize={fontSize.base}
                                fontWeight={'bold'}
                            />
                            <MainCustomButton
                                title={'Download'}
                                backgroundColor={colors.white}
                                onPress={() => {
                                    setIsDownloadModalVisible(false);
                                    const downloadUrl = API_URLS.BASE_URL + 'group/erec-school-pdf';
                                    setIsDownloadUrl(downloadUrl ?? '');
                                    setIsDownloadPdfModalVisible(true);
                                    setIsPDFdownloadName('erec_invitation_school');
                                }}
                                style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                                textStyle={{ color: colors.primary, fontSize: fontSize.base }}
                            />
                        </View>
                    )}
                    <View style={styles.downloadBtnContainerStyle}>
                        <CustomText
                            text={'Invite Employees / Members to \njoin your Group eREC'}
                            color={colors.white}
                            fontSize={fontSize.base}
                            fontWeight={'bold'}
                        />
                        <MainCustomButton
                            title={'Download'}
                            backgroundColor={colors.white}
                            onPress={() => {
                                setIsDownloadModalVisible(false);
                                const downloadUrl = API_URLS.BASE_URL + 'group/erec-group-pdf';
                                setIsDownloadUrl(downloadUrl ?? '');
                                setIsDownloadPdfModalVisible(true);
                                setIsPDFdownloadName('erec_invitation_employee');
                            }}
                            style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                            textStyle={{ color: colors.primary, fontSize: fontSize.base }}
                        />
                    </View>
                </CustomModal>
            </GradientBackground>
            <LoaderComponent visible={isLoading} />
            <TransactionDetailsModal data={onTransactionDetail} visible={isTransactionDetailsModal} onClose={() => { setIsTransactionDetailsModal(false); }} />
            <BiometricPermissionBottomSheet isVisible={biometricPermissionModal} onClosed={() => { setBiometricPermissionModal(false) }} />
        </View>
    )
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
        // padding: 16,
        paddingHorizontal: 10
    },
    menuHeaderContainer: {
        marginTop: 60,
        paddingBottom: 10,
    },
    headerMenuSearchContainer: {
        // flex: 1,
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        flex: 1,
        paddingHorizontal: 10,
        elevation: 2, // Shadow on Android
        shadowColor: '#000', // Shadow on iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    nameTextStyle: {
        fontSize: 18,
        marginTop: 10,
        fontWeight: '600',
        color: colors.black,
        textTransform: 'capitalize'
    },
    descTextStyle: {
        fontSize: 14.5,
        marginTop: 2,
        fontWeight: '500',
        color: colors.black
    },
    groupDetailsContainer: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 2,
        // marginHorizontal:20
    },
    scrollContainer: {
        flex: 1,

    },
    text: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.black
    },
    payementTextStyle: {
        fontSize: 15,
        fontWeight: '600',
        marginTop: 10,
        marginBottom: 15,
        color: colors.black_light2a
    },
    payementNumberSty: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.primary,
        textDecorationLine: 'underline'
    },
    paymentTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        // width: '100%',
        color: colors.black_light2a,
        textDecorationLine: 'underline',
        textTransform: 'capitalize',
        marginVertical: 3,
    },
    paymentTableDetailsColom1: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        // width: '100%',
        color: colors.primary,
        textDecorationLine: 'underline',
        textTransform: 'capitalize',
        marginVertical: 3,
    },

    rowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 15,
        alignItems: 'flex-start',
        justifyContent: 'flex-start'
    },
    statusTextStyle: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '500',
        color: '#0e842e',
        textTransform: 'capitalize',
    },
    downloadBtnContainerStyle: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginTop: 20,
        backgroundColor: colors.black_light2,
        justifyContent: 'space-between',
        borderRadius: 10,
    },
    paymentDateContainerStyle: {
        flexDirection: 'row',
        width: '100%',
        paddingHorizontal: 10
    },
    ActivePaymentTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        width: '100%',
        color: colors.primary,
        textDecorationLine: 'underline',
        // paddingHorizontal: 10,
    },
    ActiveRowTextStyle: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        color: colors.black,
    },
    accountTypeTextStyle: {
        color: '#fff',
        fontSize: 14,
        textTransform: 'uppercase'
    },
    groupNameTextStyle: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'right',
        textTransform: 'uppercase'
    },
    ActiveRowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 10,
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
    },
    ActivePendingTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        width: '100%',
        color: colors.green,
        // paddingHorizontal: 10,
    },
        adminNameText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primary,
            textDecorationLine: 'underline',
            textTransform: 'capitalize'
        },
        adminRoleText: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.black_light2a,
            textTransform: 'capitalize'
        },
})

export default GroupUserDashboard;