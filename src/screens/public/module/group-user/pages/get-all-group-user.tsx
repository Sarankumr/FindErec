import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Pressable, Platform, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { skipToken } from '@reduxjs/toolkit/query';
import { Icon } from 'react-native-elements';
import LottieView from 'lottie-react-native';
import { useToast } from '../../../../../contexts/ToastContext';
import { MemberData, MemberListApiParams } from '../../../../../api/endpoints/public-api/data-type';
import { RootState } from '../../../../../store/store';
import { useDeleteMemberApiMutation } from '../../../../../api/endpoints/public-api/group-member-list';
import { useGetAdminUserListApiCallQuery } from '../../../../../api/endpoints/group-admin/group-user';
import { TableHeader, TableRow } from '../../../../../components/table/custom-table';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import { colors } from '../../../../../themes/theme';
import ErecMemberListDetails from '../../../../school/component/erec-member-list';
import MainCustomButton from '../../../../../components/mainButtonComponents/MainCustomButton';
import { Modal } from '../../../../homeScreens/component/CustomAlert';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight } from '../../../../../utils/utils';
import { IMAGES } from '../../../../../assets';



const GetAllGroupUserList: React.FC = () => {

  const navigation = useNavigation();

  const { showToast } = useToast();

  const adminDashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
  const groupDashboardData = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
  const dashboardData = groupDashboardData ?? adminDashboardData;

  const [onSelectedIndex, setOnSelectedIndex] = useState<number | null>(null);
  const [filterListData, setFilterListData] = useState<TableRow[]>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedMemberDetails, setSelectedMemberDetails] = useState<MemberData | undefined>();
  const [filter, setFilter] = useState<
    'FilterActiveList' | 'FilterInActiveList' | 'FilterStudent' | 'FilterStaff'
  >('FilterActiveList');
  const [apiParams, setApiParams] = useState<MemberListApiParams>({
    refID: '',
    accountType: 'public',
    companyID: '',
    status: 'Active',
    filtervalue: 'FilterActiveList',
  });

  // Check if refID and companyID are available before making the API call
  const shouldSkip = !apiParams?.refID || !apiParams?.companyID;
  const [deleteMember, { isLoading: deleteIsLoading, data: isDeleteMemberSuccess, isSuccess: isDeletedSuccess }] =
    useDeleteMemberApiMutation();
  const { data, isLoading, isSuccess, isFetching, isError, error, refetch } = useGetAdminUserListApiCallQuery(
    shouldSkip ? skipToken : apiParams,
    {
      refetchOnFocus: true,
      refetchOnMountOrArgChange: true,
      skip: shouldSkip,
    }
  );

  useEffect(() => {
    if (isSuccess && data?.data?.groupUsers?.length > 0) {
      const filteredList = data.data.groupUsers.filter((item) => {
        if (filter === 'FilterActiveList') {
          return item.last_login !== null;
        } else if (filter === 'FilterInActiveList') {
          return item.last_login === null;
        } else {
            return true; // for 'FilterStudent' or all
        }
      });
      const formattedData: TableRow[] = filteredList.map((item, index) => {
        const fullName = `${item.first_name}${item.last_name ? ' ' + item.last_name : ''}`;
        const disabled = dashboardData?.getGroupAccount?.status === 'expired' ? true : false;
        return {
          id: index + 1,
          other_data: item,
          disabled: disabled,
          rowValues: ['', item.role_name]
        };
      });
      setFilterListData(formattedData);
      // console.log('Formatted Data:', formattedData);
    } else {
      // Clear data if no results or API call fails
      setFilterListData([]);
    }
  }, [isSuccess, data, filter, dashboardData]);




  // useEffect(() => {
  //   if (isError) {
  //     showToast({ type: 'error', message: 'Failed to fetch group users details' });
  //     setFilterListData([]);
  //   }
  // }, [isError, showToast]);

  useFocusEffect(
    useCallback(() => {
      const refID = dashboardData?.getGroupAccount?.ref_id ?? ' ';
      const companyID = dashboardData?.getGroupAccount?.company_id ?? ' ';
      if (refID && companyID) {
        setApiParams({ refID, companyID, accountType: 'public', status: 'Active', filtervalue: filter });
      }
    }, [dashboardData, filter])
  );

  useFocusEffect(
    useCallback(() => {
      if (!shouldSkip) {
        // Clear old data before refetch
        // setFilterListData([]);
        setOnSelectedIndex(null);
        setFilter('FilterActiveList'); // Reset to default filter
        refetch();
      }
    }, [shouldSkip, refetch])
  );



  const handleDelete = async () => {
    if (!selectedMemberDetails?.member_id) return;
    const ApiBody = { delete_group_id: selectedMemberDetails.member_id };
    try {
      const deleteResponse = await deleteMember(ApiBody.delete_group_id).unwrap();
      const removeData = filterListData.filter((item) => item.other_data.member_id !== selectedMemberDetails.member_id);
      setFilterListData(removeData);
      setDeleteModalVisible(false);
      if (deleteResponse.status === 'success') {
        setOnSelectedIndex(null);
        const successMsg = deleteResponse?.message ?? `Member ${selectedMemberDetails?.first_name} ${selectedMemberDetails?.last_name} deleted successfully!`;
        showToast({ type: 'success', message: successMsg });
        setSelectedMemberDetails(undefined);
      } else {
        const errorMessage = deleteResponse?.message ?? 'Failed to delete member';
        setSelectedMemberDetails(undefined);
        showToast({ type: 'error', message: errorMessage });
      }
    } catch (error) {
      setSelectedMemberDetails(undefined);
      setDeleteModalVisible(false);
      showToast({ type: 'error', message: 'Failed to delete member' });
    }
  };


  const DropdownDataList = [
    { id: 1, title: 'Active', values: 'FilterActiveList' },
    { id: 2, title: 'Inactive', values: 'FilterInActiveList' },
  ];

    // Define the table headers for Student and Staff
  const StudentTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Group User Name',
      key: 'Groupuser',
      renderCell: (rowData: any) => {
        const fullName = `${rowData.other_data.first_name}${rowData.other_data.last_name ? ' ' + rowData.other_data.last_name : ''}`;
        const isActive = rowData.other_data.last_login !== null;
        return (
          <TouchableOpacity
            style={{ width: '100%' }}
            onPress={() => navigation.navigate('EditGroupUser', { userData: rowData.other_data })}
          >
            <Text
              style={{
                color: isActive ? colors.primary : 'red',
                textDecorationLine: 'underline',
                fontWeight: '500',
                textTransform: 'capitalize',
                marginHorizontal: 5,
              }}
            >
              {fullName}
            </Text>
          </TouchableOpacity>
        );
      },
    },
    { id: 2, title: 'eREC Role', key: 'erec-role', rowTextStyle: styles.roleTextStyle },
  ];

  const StaffTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Member Name',
      rowTextStyle: styles.rowTextStyle,
      key: 'member-name',
      renderCell: (rowData: any) => {
        const fullName = `${rowData.other_data.first_name}${rowData.other_data.last_name ? ' ' + rowData.other_data.last_name : ''}`;
        const isActive = rowData.other_data.last_login !== null;
        return (
          <TouchableOpacity
            style={{ width: '100%' }}
            onPress={() => navigation.navigate('EditGroupUser', { userData: rowData.other_data })}
          >
            <Text
              style={{
                color: isActive ? colors.primary : 'red',
                textDecorationLine: isActive ? 'underline' : 'none',
                fontWeight: '500',
                textTransform: 'capitalize',
                marginHorizontal: 5,
              }}
            >
              {fullName}
            </Text>
          </TouchableOpacity>
        );
      },
    },
    { id: 2, title: 'Co-Member Name', rowTextStyle: styles.rowTextStyle, key: 'co-name' },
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

  // console.log('Render: GetAllGroupUserList', filterListData);
  return (
    <GradientBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name={'arrow-back'} type={'material'} size={30} color={colors.primary} />
          </TouchableOpacity>
          <CustomText text={'Group User'} fontSize={18} fontWeight={'bold'} color={colors.black} style={styles.headerText} />
        </View>
        <ScrollView>
          <View style={styles.card}>
            <View style={{ flexDirection: 'row' }}>
              <Icon name={'groups'} type={'material'} size={29} color={'brown'} />
              <CustomText text={'Group Users List'} fontSize={18} fontWeight={'bold'} style={{ marginLeft: 12 }} />
            </View>
            <View style={styles.horizontalLine} />
            <View>
              <ErecMemberListDetails
                tableLoading={isLoading ? false : isFetching}
                tableData={filterListData}
                dropdownDefaultValues={filter}
                dropdownData={DropdownDataList}
                tableHead={filter === 'FilterStaff' ? StaffTableHead : StudentTableHead}
                onChangeDropdown={(data) => {
                  setOnSelectedIndex(null);
                  setFilterListData([]);
                  setFilter(data.values as MemberListApiParams['filtervalue']);
                  refetch();
                }}
                hideTotalText={false}
                hideSearchBar={false}
                showInactiveInfo={filter === 'FilterInActiveList'}
              />
              <MainCustomButton
                title='Add New Group User'
                backgroundColor={colors.white}
                onPress={() => navigation.navigate('CreateNewGroupUser')}
                style={styles.goBackButton}
                textStyle={{ color: colors.white }}
              />
            </View>
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={deleteModalVisible}
        title={'Are you Sure?'}
        body={
          <>
            Deleting the member{' '}
            <Text style={{ fontWeight: 'bold' }}>
              {selectedMemberDetails?.first_name} {selectedMemberDetails?.last_name}
            </Text>{' '}
            will permanently remove them from the group account
          </>
        }
        actions={[
          { label: 'Cancel', onPress: () => setDeleteModalVisible(false) },
          { label: 'Yes, Delete', onPress: handleDelete, type: 'default' },
        ]}
        onClose={() => {}}
      />
      <LoaderComponent visible={isLoading} />
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 10,
  },
  headerText: {
    marginLeft: 10,
  },
  goBackButton: {
    marginTop: 10,
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    paddingVertical: 14,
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
    marginBottom: 40,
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
    width: '100%',
  },
  roleTextStyle: {
    color: colors.black,
    textDecorationStyle: 'solid',
    fontSize: 13,
    fontWeight: 'bold',
    paddingVertical: 5,
    width: '100%',
  },
  loaderStyle: {
    width: 20,
    height: 20,
  },
});

export default GetAllGroupUserList;