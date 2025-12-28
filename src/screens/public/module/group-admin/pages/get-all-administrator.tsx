import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Pressable, TouchableOpacity, Text, Platform } from 'react-native';
import GradientBackground from '../../../../../components/GradientBackground';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../../../../themes/theme';
import CustomText from '../../../../../components/CustomText';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import CustomTable, { TableHeader } from '../../../../../components/table/custom-table';
import { useGetGroupUsersListApiQuery } from '../../../../../api/Groupendpoints/Admingetapi';
import LoaderComponent from '../../../../../components/LoaderComponent';
import DashboardAdministratorList from '../../../../dashboard/component/dashboard-administrator-list';
import { GroupAdmin } from '../../../../../store/data-type';
import { statusBarHeight } from '../../../../../utils/utils';
import { useDispatch, useSelector } from 'react-redux';
import { setAdminAdministratorDropdownList } from '../../../../../store/group-admin-slice';
import { RootState } from '../../../../../store/store';

const Administrator = () => {

    const dispatch = useDispatch();
    const navigation = useNavigation();
    const isFocus = useIsFocused();
    const [adminList, setAdminList] = useState([]);
    const { data, error, isLoading: isGetLoading, isFetching, refetch, isUninitialized } = useGetGroupUsersListApiQuery();
    const [activeFilter, setActiveFilter] = useState('active'); // Default to 'active'

    const adminDashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
    const groupDashboardData = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
    const dashboardData = groupDashboardData ?? adminDashboardData;

    useFocusEffect(
        useCallback(() => {
            if (data?.data?.groupOtherAdmins) {
                // Sort admins: Primary Admin first, then others
                const sortedAdmins = [...data.data.groupOtherAdmins].sort((a, b) => {
                    if (a.primary_admin === "1") return -1; // Primary admin comes first
                    if (b.primary_admin === "1") return 1;
                    return 0;
                });

                const formatOtherAdminList = sortedAdmins.map((admin: GroupAdmin, index) => {
                    const userName = `${admin.first_name} ${admin.last_name ?? ''}`;
                    const status = admin.last_login ? "1" : "0";
                    const disabled = dashboardData?.getGroupAccount?.status === 'expired' ? true : false;
                    return {
                        id: index + 1,
                        disabled: disabled,
                        other_data: { ...admin, status: status },
                        rowValues: [userName, admin.role_name],
                    };
                });

                setAdminList(formatOtherAdminList);
                dispatch(setAdminAdministratorDropdownList(data.data.relationshipDropdown));
            }
        }, [data])
    );
    useFocusEffect(
        React.useCallback(() => {
            if (isFocus && !isUninitialized) {
                // console.log('Screen focused, triggering refetch...');
                refetch();
            }
        }, [isFocus, refetch, isUninitialized])
    );

    const AdminTableHead: TableHeader[] = [
        {
            id: 1,
            key: 'details',
            title: 'Admin Name',
            rowTextStyle: styles.paymentTableDetailsColom,
            rowContainerStyle: styles.rowContainerStyle,
            renderCell: (rowData, rowIndex) => {
                const cellData = rowData.rowValues;
                const isPrimary = rowData?.other_data?.primary_admin === "1";
                const isInactive = rowData?.other_data?.status === "0";

                return (
                    <TouchableOpacity
                        style={{ flexDirection: 'row', gap: 5, width: '100%' }}
                        onPress={() => { navigation.navigate('Admindelupdate', { userDetails: rowData.other_data }); }}
                    >
                        <Text
                            style={[styles.paymentTableDetailsColom, isInactive && { color: 'red' }]}
                            numberOfLines={1}
                        >
                            {String(cellData[0])}
                        </Text>
                        {isPrimary && <Icon name="star" size={17} color={colors.primary} />}
                    </TouchableOpacity>
                );
            },
        },
       {
    id: 2,
    title: 'eREC Role',
    key: 'info',
    rowContainerStyle: styles.rowContainerStyle,
    renderCell: (rowData, rowIndex) => {
        const cellData = rowData.rowValues;
        const isActiveFilter = activeFilter === 'active'; 

        return (
            <Text
                style={[
                    styles.paymentTableDetailsColom,
                    { textDecorationLine: 'none', textTransform: 'none' },
                    isActiveFilter && { color: colors.black_light2a }, 
                    !isActiveFilter && rowData?.other_data?.status === "0" && { color: colors.black_light2a } 
                ]}
            >
                {String(cellData[1])}
            </Text>
        );
    },
}
    ];


    return (
        <GradientBackground>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Pressable
                        onPress={() => navigation.goBack()}
                        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                    >
                        <Icon name="arrow-back" size={30} color={colors.primary} />
                    </Pressable>
                    <CustomText text="Administrators" fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                </View>

                <View style={styles.card}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name="groups" size={29} color="brown" />
                        <CustomText
                            text="Administrators List"
                            fontSize={18}
                            fontWeight="bold"
                            style={{ marginLeft: 12, marginTop: 3 }}
                        />
                    </View>

                    <View style={styles.horizontalLine} />

                    <DashboardAdministratorList
                        loading={isGetLoading ? false : isFetching}
                        tableData={adminList}
                        tableHead={AdminTableHead}
                    />

                    <MainCustomButton
                        title="Add New Administrator"
                        backgroundColor={colors.white}
                        onPress={() => navigation.navigate('Adminnew')}
                        style={styles.goBackButton}
                        textStyle={{ color: colors.white }}
                    />
                </View>
            </View>
            <LoaderComponent visible={isGetLoading} />
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 10,
        marginTop: Platform.OS === 'ios' ? statusBarHeight + 50 : statusBarHeight + 10,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,

    },
    headerText: {
        marginLeft: 10,
        marginVertical: 18,
    },
    card: {
        marginTop: 12,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    filterSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 15,
        marginBottom: 10,
        justifyContent: 'space-between',
    },
    horizontalLine: {
        height: 1,
        backgroundColor: '#ddd',
        marginVertical: 10,
    },
    goBackButton: {
        marginTop: 10,
        padding: 12,
        backgroundColor: colors.primary,
        borderRadius: 8,
        alignItems: 'center',
    },
    paymentTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '600',
        color: colors.primary,
        textDecorationLine: 'underline',
        textTransform: 'capitalize',
    },
    rowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 15,
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
    },
});

export default Administrator;