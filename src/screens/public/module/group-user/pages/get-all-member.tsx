import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Pressable, Platform, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { skipToken } from '@reduxjs/toolkit/query';
import { Icon } from 'react-native-elements';
import LottieView from 'lottie-react-native';
import { useToast } from '../../../../../contexts/ToastContext';
import { TableHeader, TableRow, TableText } from '../../../../../components/table/custom-table';
import { MemberData, MemberListApiParams } from '../../../../../api/endpoints/public-api/data-type';
import { RootState } from '../../../../../store/store';
import { useDeleteMemberApiMutation, useGetMemberListApiQuery } from '../../../../../api/endpoints/public-api/group-member-list';
import { IMAGES } from '../../../../../assets';
import { colors } from '../../../../../themes/theme';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import ErecMemberListDetails from '../../../../school/component/erec-member-list';
import { Modal } from '../../../../homeScreens/component/CustomAlert';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight } from '../../../../../utils/utils';

const GetAllMemberList: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const isFilter = route?.params?.isFilter;

  const [onDataFilterSelected, setOnDateFilterSelected] = useState<boolean>(true);
  const [onSelectedIndex, setOnSelectedIndex] = useState<number | null>(null);
  const [filterListData, setFilterListData] = useState<TableRow[]>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedMemberDetails, setSelectedMemberDetails] = useState<MemberData | null>(null);
  const [filter, setFilter] = useState<MemberListApiParams['filtervalue']>('FilterStudent');
  const [apiParams, setApiParams] = useState<MemberListApiParams | null>(null);
  const didManuallySetApiParams = useRef(false);

  const adminDashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
  const groupDashboardData = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
  const dashboardData = groupDashboardData ?? adminDashboardData;
  const { getGroupAccount, isGroupAdmin, transaction } = dashboardData || {};
  const findAccountType = ['group', 'district', 'college'].includes(getGroupAccount?.account_type);

  // console.log('account_type', dashboardData);

  // Check if refID and companyID are available before making the API call
  const shouldSkip = !apiParams?.companyID;
  const [deleteMember, { isLoading: deleteIsLoading, data: isDeleteMemberSuccess, isSuccess: isDeletedSuccess }] = useDeleteMemberApiMutation();
  const { data, isLoading, isSuccess, isFetching, refetch } = useGetMemberListApiQuery(shouldSkip ? skipToken : apiParams, {
    refetchOnFocus: false,
    refetchOnMountOrArgChange: true,
  });

  // Debug API response
  useEffect(() => {
    // console.log('API Response:', { isSuccess, data: data?.members, filter, apiParams });
  }, [data, isSuccess, filter, apiParams]);

  useFocusEffect(
    useCallback(() => {
      setOnDateFilterSelected(false);
      if (!didManuallySetApiParams.current && dashboardData?.getGroupAccount) {
        const refID = dashboardData.getGroupAccount.ref_id;
        const companyID = dashboardData.getGroupAccount.company_id;
        if (companyID) {
          const status = filter === 'FilterStudent' ? 'active' : 'inactive';
          setApiParams({ companyID, accountType: getGroupAccount?.account_type, refID, status, filtervalue: findAccountType ? null : filter });
        }
      }
    }, [dashboardData, filter])
  );

  useEffect(() => {
    if (isSuccess && data?.members) {
      const formattedResponse = data.members.map((item, index) => {
        const userName = `${item.m_first_name} ${item.m_last_name ?? ''}`;
        const disabled = dashboardData?.getGroupAccount?.status === 'expired' ? true : false;
        return {
          id: index + 1,
          other_data: item,
          disabled: disabled,
          rowValues: [userName, item.member_id ?? '', 'action'],
        };
      });
      setFilterListData(formattedResponse);
      // console.log('Formatted filterListData:', formattedResponse);
    } else {
      setFilterListData([]);
    }
  }, [data, isSuccess]);

  useFocusEffect(
    useCallback(() => {
      if (isSuccess && data && isFilter) {
        setOnDateFilterSelected(true);
        onHandleDateFilter();
      }
    }, [isFilter, isSuccess, data])
  );

  const handleDelete = async () => {
    setDeleteModalVisible(false);
    if (!selectedMemberDetails) return;
    try {
      const groupID = getGroupAccount?.company_id;
      const apiBody = { delete_group_id: groupID, member_id: selectedMemberDetails.member_id };
      const deleteResponse = await deleteMember(apiBody).unwrap();
      // console.log(deleteResponse, "memberdeleteresponse===>>>");
      if (deleteResponse.status === 'success') {
        const removeData = filterListData.filter(
          (item) => item.other_data.member_id !== selectedMemberDetails.member_id
        );
        setFilterListData(removeData);
        setOnSelectedIndex(null);
        const successMsg = deleteResponse?.message ??
          `Member ${selectedMemberDetails?.m_first_name} ${selectedMemberDetails?.m_last_name} deleted successfully!`;
        showToast({ type: 'success', message: successMsg });
      } else {
        const errorMessage = deleteResponse?.message ?? 'Failed to delete member';
        showToast({ type: 'error', message: errorMessage });
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      showToast({
        type: 'error',
        message: error?.data?.message ?? 'Something went wrong while deleting the member.',
      });
    } finally {
      setSelectedMemberDetails(null);
    }
  };

  const DropdownDataList = [
    { id: 1, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Active' : 'Student', values: 'FilterStudent' },
    { id: 2, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Inactive' : 'Staff', values: 'FilterStaff' },
  ];

  const StudentTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Student',
      rowTextStyle: styles.rowTextStyle,
      key: 'student',
      renderCell: (rowData: any, rowIndex: number) => {
        const findMeberId = rowData?.other_data?.member_id;
        const studentName = `${rowData?.other_data?.child_first_name ?? ''} ${rowData?.other_data?.child_last_name ?? ''}`.trim();
        // console.log('StudentTableHead: studentName:', rowData);
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'child', isRedirection: true, findMeberId, userData: rowData?.other_data  }); }}
          >
            <TableText style={styles.rowTextStyle} numberOfLines={1}>{String(studentName)}</TableText>
          </Pressable>
        );
      },
    },
    { id: 2, title: 'eREC ID', key: 'erindirectlyerac-id' },
    {
      id: 3,
      title: 'Action',
      key: 'action',
      renderCell: (rowData: any, rowIndex: number) => {
        return (
          <Pressable
            disabled={deleteIsLoading}
            onPress={() => {
              setDeleteModalVisible(true);
              setOnSelectedIndex(rowIndex);
              setSelectedMemberDetails(rowData.other_data);
            }}
          >
            {onSelectedIndex === rowIndex && deleteIsLoading ? (
              <LottieView loop autoPlay source={IMAGES.LoadingSpinner} style={styles.loaderStyle} />
            ) : (
              <Icon type={'antdesign'} name={'delete'} size={20} color={colors.primary} />
            )}
          </Pressable>
        );
      },
    },
  ];

  const StaffTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Member',
      key: 'member-name',
      renderCell: (rowData: any, rowIndex: number) => {
        const rowCell = rowData.rowValues[0];
        const findMeberId = rowData?.other_data?.member_id;
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true, findMeberId, userData: rowData?.other_data  }); }}
          >
            <TableText style={styles.rowTextStyle} numberOfLines={1}>{String(rowCell)}</TableText>
          </Pressable>
        );
      },
    },
    {
      id: 2,
      title: 'Co-Member',
      key: 'co-name',
      renderCell: (rowData: any, rowIndex: number) => {
        const coMemberName = `${rowData?.other_data?.c_first_name ?? ''} ${rowData?.other_data?.c_last_name ?? ''}`.trim();
        const findMeberId = rowData?.other_data?.member_id;
        if (!coMemberName || coMemberName === '') {
          return <TableText textAlign={'center'}>{'-'}</TableText>;
        }
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'comember', isRedirection: true, findMeberId, userData: rowData?.other_data }); }}
          >
            <TableText style={styles.rowTextStyle} textAlign="center" numberOfLines={1}>{coMemberName}</TableText>
          </Pressable>
        );
      },
    },
    {
      id: 3,
      title: 'Action',
      key: 'action',
      renderCell: (rowData: any, rowIndex: number) => {
        return (
          <Pressable
            disabled={deleteIsLoading}
            onPress={() => {
              setDeleteModalVisible(true);
              setOnSelectedIndex(rowIndex);
              setSelectedMemberDetails(rowData.other_data);
            }}
          >
            {onSelectedIndex === rowIndex && deleteIsLoading ? (
              <LottieView loop autoPlay source={IMAGES.LoadingSpinner} style={styles.loaderStyle} />
            ) : (
              <Icon type={'antdesign'} name={'delete'} size={20} color={colors.primary} />
            )}
          </Pressable>
        );
      },
    },
  ];

  const handleFilterChange = (data: { values: MemberListApiParams['filtervalue'] }) => {
    didManuallySetApiParams.current = true;
    setOnSelectedIndex(null);
    setFilterListData([]);
    setFilter(data.values);
    setPage(1);
    const refID = dashboardData?.getGroupAccount?.ref_id;
    const companyID = dashboardData?.getGroupAccount?.company_id;
    if (companyID) {
      const findStatus = data.values === 'FilterStudent' ? 'active' : 'inactive';
      setApiParams({ refID, companyID, accountType: getGroupAccount?.account_type, status: findStatus, filtervalue: findAccountType ? null : data.values });
    }
  };

  const onHandleDateFilter = () => {
    setPage(1); // Reset page when date filter is toggled
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 6);

    if (!onDataFilterSelected && data?.members?.length) {
      const filtered = data.members
        .filter(mem => {
          const createdDate = new Date(mem.created_dt);
          createdDate.setHours(0, 0, 0, 0);
          return createdDate >= startDate && createdDate <= today;
        })
        .map((mem, index) => {
          const userName = `${mem.m_first_name} ${mem.m_last_name ?? ''}`;
          return {
            id: index + 1,
            other_data: mem,
            rowValues: [userName, mem.member_id ?? '', 'action'],
          };
        });
      setFilterListData(filtered);
      // console.log('Date filtered data:', filtered);
    } else {
      const allMembers = data?.members.map((mem, index) => {
        const userName = `${mem.m_first_name} ${mem.m_last_name ?? ''}`;
        return {
          id: index + 1,
          other_data: mem,
          rowValues: [userName, mem.member_id ?? '', 'action'],
        };
      });
      setFilterListData(allMembers || []);
      // console.log('All members data:', allMembers);
    }
  };

  return (
    <GradientBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name={'arrow-back'} type={'material'} size={30} color={colors.primary} />
          </TouchableOpacity>
          <CustomText text={'Member List'} fontSize={18} fontWeight={'bold'} color={colors.black} style={styles.headerText} />
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <View style={{ flexDirection: 'row' }}>
              <Icon name={'groups'} type={'material'} size={29} color={'brown'} />
              <CustomText text={'Members List'} fontSize={18} fontWeight={'bold'} style={{ marginLeft: 12, marginTop: 4 }} />
            </View>
            <View style={styles.horizontalLine} />
            <ErecMemberListDetails
              tableLoading={isLoading ? false : isFetching}
              tableData={filterListData}
              dropdownDefaultValues={filter}
              dropdownData={DropdownDataList}
              filterText={!onDataFilterSelected ? 'New Members' : (
                <View style={{ flexDirection: 'row', gap: 10, alignContent: 'center' }}>
                  <Text style={styles.clearFilterTextStyle}>Clear filter</Text>
                </View>
              )}
              filterCondition={'FilterStaff'}
              showInactiveInfo={filter === 'FilterStaff'}
              tableHead={findAccountType ? StaffTableHead : (filter === 'FilterStaff' ? StaffTableHead : StudentTableHead)}
              onChangeDropdown={handleFilterChange}
              onSelectTextFilter={() => {
                setOnDateFilterSelected(!onDataFilterSelected);
                onHandleDateFilter();
              }}
              listEmptyTitle='Member list is empty'
              listEmptyDesc='You will see the Member list, Once you add it'
              currentPage={page}
              onPageChange={setPage}
            />
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={deleteModalVisible}
        title={'Are you Sure?'}
        body={
          <View style={{ marginHorizontal: 10, marginBottom: 10 }}>
            <Text>
              Deleting the member{' '}
              <Text style={{ fontWeight: 'bold' }}>
                {selectedMemberDetails?.m_first_name} {selectedMemberDetails?.m_last_name}
              </Text>{' '}
              will permanently remove them from the group account
            </Text>
          </View>
        }

        actions={[
          { label: 'Cancel', onPress: () => setDeleteModalVisible(false) },
          { label: 'Yes, Delete', onPress: handleDelete, type: 'default' },
        ]}
        onClose={() => setDeleteModalVisible(false)}
      />
      <LoaderComponent visible={isLoading} />
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight + 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    marginLeft: 10,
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
    marginBottom: 50,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 10,
  },
  rowTextStyle: {
    textDecorationLine: 'underline',
    color: colors.primary,
    textDecorationStyle: 'solid',
    fontSize: 13,
    fontWeight: 'bold',
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  loaderStyle: {
    width: 20,
    height: 20,
  },
  clearFilterTextStyle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.black_light2a,
    textDecorationLine: 'none',
  },
});

export default GetAllMemberList;