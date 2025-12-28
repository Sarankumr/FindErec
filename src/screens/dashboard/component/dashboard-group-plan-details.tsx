import React from "react";
import { StyleSheet, TouchableOpacity, View, Text, GestureResponderEvent } from "react-native";
import { colors } from "../../../themes/theme";
import CustomTable, { TableHeader, TableRow, TableText } from "../../../components/table/custom-table";
import { Pressable } from "react-native";
import { RootState } from "../../../store/store";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

interface GroupDetailsProps {
    label: string;
    value: string;
    status?: 'active' | 'expired' | string;
}

interface ButtonArrayProps {
    data: {
        label: string;
        buttonText: string;
        disable?: boolean;
        active?: boolean;
        onPress?: (event: GestureResponderEvent) => void;
    }
}

interface DashboardGroupPlanDetailsProps {
    groupPlanDetails: GroupDetailsProps[];
    actionButttonList: {
        label: string;
        buttonText: string;
        disable?: boolean;
        active?: boolean;
        onPress?: (event: GestureResponderEvent) => void;
    }[];
    memberTableData: {
        tableHead: { title: string; id: number; key: string; hideRowCell?: boolean }[];
        tableData: { id: number; rowValues: string[] }[];
    }[];
    activityTableData: {
        tableHead: { title: string; id: number; key: string; hideRowCell?: boolean }[];
        tableData: { id: number; rowValues: string[], }[];
    }[];
}


const ActionRow: React.FC<ButtonArrayProps> = ({ data }) => {
    const { label, buttonText, disable, onPress, active } = data;
    return (
        <View style={[styles.actionRow, active && styles.activeBtnBgColor]}>
            <View style={{ flexWrap: 'wrap' }}>
                <Text style={[styles.groupLabel, active && styles.activeBtnTxtColor]}>{label}</Text>
            </View>
            <TouchableOpacity
                onPress={onPress}
                style={[styles.button, disable && styles.disableButton]}
            >
                <Text style={[styles.buttonText, disable && styles.disableText]}>
                    {buttonText}
                </Text>
            </TouchableOpacity>
        </View>
    )
};


const DashboardGroupPlanDetails: React.FC<DashboardGroupPlanDetailsProps> = ({
    groupPlanDetails,
    actionButttonList,
    memberTableData,
    activityTableData
}) => {


    const navigation = useNavigation();

    // dashboard data from store
    const adminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
    const grouUserDashboard = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
    const groupAdminDashboard = adminDashboard && Object.keys(adminDashboard).length > 0
      ? adminDashboard
      : grouUserDashboard;


    const publichomedata = groupAdminDashboard ?? {};
    const { getGroupAccount, isGroupAdmin, transaction } = publichomedata || {};

    const findAccountType = ['district'].includes(getGroupAccount?.account_type);
    const districtData = getGroupAccount?.account_type === 'district' ? publichomedata?.districtData : null;
    const memberMemCount = getGroupAccount?.account_type === 'district' ? districtData.grandTotal ?? 0 : (Number(publichomedata?.memcount ?? 0) + Number(publichomedata?.totalChildren ?? 0));
    const tatalGroupMember = getGroupAccount?.account_type === 'district' ? ((Number(publichomedata?.totalStaffCount) ?? 0) + (Number(districtData?.districtMemberCount ?? 0))) : publichomedata?.totalStaffCount ?? 0;
    const childMemberCount = getGroupAccount?.account_type === 'district' ? (Number(districtData?.totalChildCount ?? 0) + Number(districtData?.totalChildrenMemberDistrict ?? 0)) : publichomedata?.totalChildCount ?? 0;
    const adminstrCount = getGroupAccount?.account_type === 'district' ? publichomedata?.groupAdminCount ?? 0 : publichomedata?.groupAdminCount ?? 0;
    const groupUsersCount = getGroupAccount?.account_type === 'district' ? publichomedata?.groupUsersCount ?? 0 : publichomedata?.groupUsersCount ?? 0;


    const DistrictTotalMebership = districtData?.grandTotal ?? 0;
    const DistrictChildMember = Number(districtData?.totalChildCount ?? 0) + Number(districtData?.totalChildrenMemberDistrict ?? 0);
    const DistrictGroupMemer = Number(districtData?.totalStaffCount ?? 0) + Number(districtData?.districtMemberCount ?? 0);

    const DistrictTotalMemberSchoolCount = Number(districtData?.totalMembership ?? 0) + Number(districtData?.totalChildrenPublic ?? 0);
    const DistrictTotalMemberDistrictCount = Number(districtData?.totalChildrenDistrict ?? 0) + Number(districtData?.districtMemberCount ?? 0);
    const DistrictChildMemberschoolCount = districtData?.totalChildCount ?? 0;
    const DistrictChildMemberdistrictCount = districtData?.totalChildrenMemberDistrict ?? 0;
    const DistrictGroupMemberschoolCount = districtData?.totalStaffCount ?? 0;
    const DistrictGroupMemberdistrictCount = districtData?.districtMemberCount ?? 0;

    // active membership
    const ActivityPendingSchoolCount = Number(groupAdminDashboard?.totalPendingSchoolWithGroups ?? 0);
    const ActivityPendingDistrictCount = Number(groupAdminDashboard?.districtPending ?? 0) + Number(groupAdminDashboard?.totalDistrictPendingCount ?? 0);
    const ActivityNewMemberSchoolCount = Number(groupAdminDashboard?.totalSchoolWithGroups ?? 0);
    const ActivityNewMemberDistrictCount = Number(groupAdminDashboard?.districtMember7days ?? 0) + Number(groupAdminDashboard?.totalDistrict7daysCount ?? 0);
    const ActivityDeletedMembershipSchoolCount = Number(groupAdminDashboard?.schoolGroupDeletedMemberships ?? 0);
    const ActivityDeletedMembershipDistrictCount = Number(groupAdminDashboard?.districtSchoolDeletedMemberships ?? 0);

    // console.log('DistrictTotalMebership', DistrictTotalMebership, DistrictChildMember, DistrictGroupMemer);

    const MemberAdminitratorTableHead: TableHeader[] = [
        { title: 'MEMBERS / ADMINISTRATORS / USERS', id: 1, key: "members", rowContainerStyle: styles.ActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
        { title: '', id: 2, key: "count", hideRowCell: true }
    ];

    const MemberAdminitratorTableRowData: TableRow[] = [
        { id: 1, rowValues: ['Total Memberships', String(memberMemCount) ?? '0',] },
        { id: 2, rowValues: ['Child Members', String(childMemberCount) ?? '0'], hideRow: ['college', 'group'].includes(getGroupAccount?.account_type) },
        { id: 3, rowValues: ['Group Members', String(tatalGroupMember) ?? '0',] },
        { id: 4, rowValues: ['Administrators', String(adminstrCount) ?? '0',] },
        { id: 5, rowValues: ['Group Users', String(groupUsersCount) ?? '0',] },
    ]

    const DistrictMemberAdminitratorTableHead: TableHeader[] = [
        { title: 'MEMBERS / ADMINISTRATORS / USERS', id: 1, key: "members", rowContainerStyle: styles.memberActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
        { title: '', id: 2, key: "count", hideRowCell: true, rowContainerStyle: styles.registerActiveRowContainerStyle, rowTextStyle: { textAlign: 'center' } },
        { title: '', id: 3, key: "count", hideRowCell: true, rowContainerStyle: { flex: 0.6, backgroundColor: '#E8E8E8' } },
    ];


    const DistrictMemberAdminitratorTableRowData: TableRow[] = [
        {
            id: 1,
            disabled: true,
            bgColor: '#E8E8E8',
            rowValues: [' ', 'Registered with', ' ']
        },
        {
            id: 2,
            disabled: true,
            bgColor: '#E8E8E8',
            rowValues: [' ', {
                id: 1,
                key: 'sch-dist',
                subCell: ['School', 'District'],
            }, 'Total']
        },
        {
            id: 3,
            rowValues: ['Total Memberships', {
                id: 1,
                subCell: [String(DistrictTotalMemberSchoolCount), String(DistrictTotalMemberDistrictCount)],
            }, String(DistrictTotalMebership)]
        },
        {
            id: 4,
            rowValues: ['Child Members', {
                id: 1,
                subCell: [String(DistrictChildMemberschoolCount), String(DistrictChildMemberdistrictCount)],
            }, String(DistrictChildMember)]
        },
        {
            id: 5,
            rowValues: ['Group Members', {
                id: 1,
                subCell: [String(DistrictGroupMemberschoolCount), String(DistrictGroupMemberdistrictCount)],
            }, String(DistrictGroupMemer)]
        },
        {
            id: 6,
            rowValues: ['Administrators', { id: 1, subCell: [' ', String(adminstrCount)] }, ' ']
        },
        {
            id: 7,
            rowValues: ['Group Users', { id: 1, subCell: [' ', String(groupUsersCount)] }, ' ']
        }
    ];


    const DistrictActivityMemberTableHead: TableHeader[] = [
        { title: 'ACTIVITY', id: 1, key: "activity", rowContainerStyle: styles.ActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
        { title: '', id: 2, key: "count", hideRowCell: true, rowContainerStyle: styles.registerActiveRowContainerStyle, }
    ];

    const DistictActivityMemberTableRowData: TableRow[] = [
        {
            id: 5,
            disabled: true,
            bgColor: '#E8E8E8',
            rowValues: [' ', 'Memberships'],
        },
        {
            id: 2,
            disabled: true,
            bgColor: '#E8E8E8',
            rowValues: [' ', {
                id: 1,
                subCell: ['School', 'District'],
            },
            ]
        },
        {
            id: 6,
            rowValues: [{
                id: 1,
                transformerContent: (rowData: any, rowIndex: number) => {
                    return (
                        <Text style={styles.ActivePendingTableDetailsColom}>{'Pending Memberships'}</Text>
                    )
                }
            },
            {
                id: 2,
                subCell: [String(ActivityPendingSchoolCount), String(ActivityPendingDistrictCount)],
            },
            ]
        },
        {
            id: 7,
            rowValues: [{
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
            },
            {
                id: 2,
                subCell: [String(ActivityNewMemberSchoolCount), String(ActivityNewMemberDistrictCount)],
            },
            ]
        },
        {
            id: 8,
            rowValues: ['Deleted Memberships\n(last 7 Days)', {
                id: 1,
                subCell: [String(ActivityDeletedMembershipSchoolCount), String(ActivityDeletedMembershipDistrictCount)],
            },
            ]
        },
    ];


    const ActivityMemberTableHead: TableHeader[] = [
        { title: 'ACTIVITY', id: 1, key: "activity", rowContainerStyle: styles.ActiveRowContainerStyle, rowTextStyle: styles.ActiveRowTextStyle },
        { title: '', id: 2, key: "count", hideRowCell: true }
    ];

    const ActivityMemberTableRowData: TableRow[] = [{
        id: 6,
        rowValues: [{
            id: 1,
            transformerContent: (rowData: any, rowIndex: number) => {
                return (
                    <Text style={styles.ActivePendingTableDetailsColom}>{'Pending Memberships'}</Text>
                )
            }
        }, publichomedata?.pendingMemberships?.toString() || '0',]
    },
    {
        id: 7,
        rowValues: [
            {
                id: 1,
                transformerContent: (rowData: any, rowIndex: number) => {
                    return (
                        <Pressable
                            onPress={() => { navigation.navigate('memberList', { isFilter: true }); }}
                        >
                            <Text style={styles.ActivePaymentTableDetailsColom}>
                                {`New Memberships\n(last ${publichomedata?.newMemberInterval ?? 7} Days)`}
                            </Text>
                        </Pressable>
                    );
                }
            },
            publichomedata?.childMemberLast7Days?.toString() || '0',
        ]
    },

    {
        id: 8,
        rowValues: [
            `Deleted Memberships\n(last ${publichomedata?.deleteMemberInterval ?? 7
            } Days)`,
            publichomedata?.deletedMembership?.toString() || '0',
        ]
    },
    ]



    return (
        <View style={styles.container}>
            {groupPlanDetails.map((item, index) => {
                return (
                    <View style={styles.groupDetailsRow} key={index}>
                        <Text style={styles.groupLabel}>{item.label}</Text>
                        <Text style={[
                            styles.groupValue,
                            item.status === 'active' && styles.activeStatus,
                            item.status === 'expired' && styles.expiredStatus,
                        ]}>
                            {item.value}
                        </Text>
                    </View>
                )
            })}
            <View>
                {/* First Table */}
                <CustomTable
                    tableHead={findAccountType ? DistrictMemberAdminitratorTableHead : MemberAdminitratorTableHead}
                    tableData={findAccountType ? DistrictMemberAdminitratorTableRowData : MemberAdminitratorTableRowData}
                    tableContainerPadding={0}
                />

                {/* Second Table */}
                <CustomTable
                    tableContainerPadding={0}
                    tableHead={findAccountType ? DistrictActivityMemberTableHead : ActivityMemberTableHead}
                    tableData={findAccountType ? DistictActivityMemberTableRowData : ActivityMemberTableRowData}
                />

                <View style={styles.btnContainerStyle}>
                    {actionButttonList.map((item, index) => (
                        <ActionRow key={index} data={item} />
                    ))}
                </View>
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // paddingHorizontal: 15,
    },
    groupDetailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        marginHorizontal: 5
    },
    groupLabel: {
        color: '#000',
        fontSize: 14,
        fontWeight: 'bold',
    },
    groupValue: {
        color: '#000',
        fontSize: 14,
    },
    activeStatus: {
        color: 'green',
    },
    expiredStatus: {
        color: 'red',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#e8e8e8',
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    button: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 5,
        minWidth: 81,
        height: 32,
        justifyContent: 'center',
    },
    buttonText: {
        color: '#800000',
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    disableButton: {
        minWidth: 59,
    },
    disableText: {
        color: '#800000',
    },
    btnContainerStyle: {
        marginTop: 20
    },
    activeBtnBgColor: {
        backgroundColor: '#0e842e',
    },
    activeBtnTxtColor: {
        color: colors.white,
    },
    memberActiveRowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 10,
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
    },
    registerActiveRowContainerStyle: {
        flex: 1.5,
        overflow: 'hidden',
    },
    ActiveRowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 10,
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
    },
    meberSubtitleContainer: {
        flex: 1,
        flexDirection: 'row',
        width: '100%',
        paddingHorizontal: 10,
        justifyContent: 'space-between',
        alignItems: 'center',
        // overflow: 'hidden',
    },
    memberDivider: {
        flex: 1,
        height: 1,
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ rotate: '90deg' }],
        backgroundColor: '#A4A4A4'
    },
    ActivePendingTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        width: '100%',
        color: colors.green,
        // paddingHorizontal: 10,
    },
    ActiveRowTextStyle: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        color: colors.black,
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
    leftContainerStyle: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rightContainerStyle: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default DashboardGroupPlanDetails;
