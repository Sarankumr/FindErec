import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Pressable, Platform, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Icon } from 'react-native-elements';
import { skipToken } from '@reduxjs/toolkit/query';
import { useToast } from '../../../../../contexts/ToastContext';
import { useAppFooter } from '../../../../../components/app-footer/use-app-footer';
import { RootState } from '../../../../../store/store';
import { TableHeader, TableRow, TableText } from '../../../../../components/table/custom-table';
import { CustomListAllMemberData } from '../../../../../api/endpoints/group-user-api/data-type';
import { MemberListApiParams } from '../../../../../api/endpoints/public-api/data-type';
import { useGetAllMeberListCustomApiQuery, useUpdataMemeberCustomListMutation } from '../../../../../api/endpoints/group-user-api/custom-list-api';
import { ButtonAction } from '../../../../../components/app-footer/app-footer-provider';
import { colors } from '../../../../../themes/theme';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import ErecMemberListDetails from '../../../../school/component/erec-member-list';
import PreviewTableModal from '../../../component/preview-modal';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight } from '../../../../../utils/utils';


const EditCustomList: React.FC = () => {

  const route = useRoute();
  const navigation = useNavigation();
  const { showToast } = useToast();
  const { setIsFooterVisible, setActions, isFooterVisible } = useAppFooter();

  const listDetails = route.params.listDetails?.other_data;
  const groupDashboardData = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
  const groupAdminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard);

  const dashboardData = groupDashboardData ?? groupAdminDashboard;
  const { getGroupAccount, isGroupAdmin, transaction } = dashboardData || {};
  const findAccountType = ['group', 'district', 'college'].includes(getGroupAccount?.account_type);

  // console.log('@@@@@@@@@ EditNewCustomList ===>>>>>>>', listDetails)

  // State for multiple selections
  const [allList, setAllList] = useState<TableRow[]>([]);
  const [isPreviewModal, setIsPreviewModal] = useState<boolean>(false);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [filterListData, setFilterListData] = useState<TableRow[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<CustomListAllMemberData[]>([]);
  const [filter, setFilter] = useState<'member' | 'child'>('member');
  const [apiParams, setApiParams] = useState<MemberListApiParams>({
    refID: '',
    accountType: 'public',
    companyID: '',
    status: 'Active',
    filtervalue: 'FilterStudent',
  });

  // query ---
  const shouldSkip = useMemo(() => !(apiParams.companyID), [apiParams]);
  const { data, isLoading, isSuccess, isFetching, error } = useGetAllMeberListCustomApiQuery(shouldSkip ? skipToken : apiParams, {
    ...apiParams,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });
  const [updateMemberApi, { isLoading: isUpdataMeberLoading }] = useUpdataMemeberCustomListMutation()

  // Memoized refID and companyID to prevent unnecessary updates
  const refID = useMemo(() => dashboardData.getGroupAccount?.ref_id ?? '', [dashboardData, groupDashboardData, groupAdminDashboard]);
  const companyID = useMemo(() => dashboardData.getGroupAccount?.company_id ?? '', [dashboardData, groupDashboardData, groupAdminDashboard]);


  const customActions: ButtonAction[] = useMemo(() => [
    { id: 1, type: 'outline', label: 'View List', onPress: () => { setIsPreviewModal(true) } },
    { id: 2, type: 'solid', label: 'Save Details', onPress: () => { updateMemberDetails() }, backgroundColor: '#AD113A', textColor: '#FFFFFF' },
  ], [navigation, selectedMembers]);


  useFocusEffect(
    useCallback(() => {
      const footerVisible = navigation.canGoBack();
      setActions(customActions);
      setIsFooterVisible(!footerVisible);
      return () => { setIsFooterVisible(true); };
    }, [customActions, navigation]),
  );


  // useFocusEffect(
  //   useCallback(() => {
  //     const refID = dashboardData.getGroupAccount.ref_id;
  //     const companyID = dashboardData.getGroupAccount.company_id;
  //     if (companyID) {
  //       setApiParams({ refID, companyID, accountType: 'public', status: 'Active', filtervalue: filter });
  //     }
  //   }, [dashboardData])
  // );

  useEffect(() => {
    setApiParams((prev) => {
      if (prev.companyID === companyID && prev.filtervalue === filter) {
        return prev;
      }
      return { ...prev, refID, companyID, filtervalue: filter, accountType: getGroupAccount?.account_type  };
    });
  }, [refID, companyID, filter]);


  useEffect(() => {
    if (isSuccess && data?.data?.members) {
      const memberIdSet = new Set(listDetails.member_ids?.split('|') ?? []);
      const childIdSet = new Set(listDetails.child_ids?.split('|') ?? []);

      const formattedResponse = data.data.members.map((item, index) => {
        const fullName = `${item.m_first_name ?? ''} ${item.m_last_name ?? ''}`.trim();
        const isSelected =
          (item.user_type === 'member' && memberIdSet.has(item.member_id)) ||
          (item.user_type === 'child' && childIdSet.has(item.child_id));

        if (isSelected) {
          setSelectedMembers((prev) => [...prev, item]);
          setSelectedIndices((prev) => [...prev, index + 1]);
        }

        return {
          id: index + 1,
          other_data: item,
          rowValues: ['action', fullName, item.member_id],
        };
      });

      const filteredData = formattedResponse.filter((f) => f.other_data.user_type === filter);
      setAllList(formattedResponse);
      setFilterListData(filteredData);
    } else {
      setAllList([]);
      setFilterListData([]);
    }
  }, [isSuccess, data, filter]);


  const handleSelect = (index: number, member: CustomListAllMemberData) => {
    setSelectedIndices((prev) => {
      if (prev.includes(index)) {
        setSelectedMembers((prevMembers) => prevMembers.filter((m) => m.list_id !== member.list_id));
        return prev.filter((i) => i !== index);
      } else {
        setSelectedMembers((prevMembers) => [...prevMembers, member]);
        return [...prev, index];
      }
    });
  };


  const DropdownDataList = useMemo(() => [
    { id: 1, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Active' : 'Student', values: 'child' },
    { id: 2, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Inactive' : 'Staff', values: 'member' },
  ], []);



  const AddCustomTableHead = useMemo<TableHeader[]>(() => [
    {
      id: 1,
      title: 'Select',
      key: 'student',
      renderCell: (rowData: TableRow, index: number) => (
        <Pressable
          style={{ paddingVertical: 5 }}
          onPress={() => handleSelect(rowData.id, rowData.other_data)}
        >
          <Icon
            size={25}
            type={'material-community'}
            color={selectedIndices.includes(rowData.id) ? colors.primary : colors.black_light2}
            name={selectedIndices.includes(rowData.id) ? 'checkbox-marked' : 'checkbox-blank-outline'}
          />
        </Pressable>
      ),
    },
    {
      id: 2,
      title: 'Member Name',
      key: 'm-name',
      renderCell: (rowData: TableRow, index: number) => {
        const rowCell = rowData.rowValues[1];
        const findMeberId = rowData?.other_data?.member_id
        return (
          <Pressable style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true }); }}>
            <TableText style={[styles.rowTextStyle, { color: selectedIndices.includes(rowData.id) ? colors.primary : '#0279ff' }]} numberOfLines={1}>{String(rowCell)}</TableText>
          </Pressable>
        );
      },
    },
    { id: 3, title: 'Co-Member Name', key: 'cm-name' },
  ], [selectedIndices, colors.primary, colors.black_light2]);


  const StudentTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Select',
      key: 'student',
      renderCell: (rowData: TableRow, index: number) => (
        <Pressable style={{ paddingVertical: 5 }} onPress={() => handleSelect(rowData.id, rowData.other_data)}>
          <Icon
            size={25}
            type={'material-community'}
            color={selectedIndices.includes(rowData.id) ? colors.primary : colors.black_light2}
            name={selectedIndices.includes(rowData.id) ? 'checkbox-marked' : 'checkbox-blank-outline'}
          />
        </Pressable>
      ),
    },
    {
      id: 2, title: 'Student Name', key: 'erac-id',
      renderCell: (rowData: TableRow, index: number) => {
        const rowCell = `${rowData.other_data.child_first_name + ' ' + rowData.other_data.child_last_name}`.trim();
        const findMeberId = rowData?.other_data?.member_id
        if (!rowCell || rowCell === '') {
          return <TableText textAlign={"center"}>{'-'}</TableText>
        }
        return (
          <Pressable
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'comember', isRedirection: true }); }}
            style={{ width: '100%' }}
          >
            <TableText
              style={[styles.rowTextStyle, { color: selectedIndices.includes(rowData.id) ? colors.primary : '#0279ff' }]}
              numberOfLines={1}
            >
              {String(rowCell)}
            </TableText>
          </Pressable>
        );
      },
    },
    {
      id: 3, title: 'eREC ID', key: 'cm-name',
      renderCell: (rowData: TableRow, index: number) => {
        const rowCell = rowData.other_data.member_id;
        return (
          <TableText textAlign={"center"} numberOfLines={1}>{String(rowCell)}</TableText>
        );
      },
    },
  ];

  const StaffTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Select',
      key: 'student',
      renderCell: (rowData: TableRow, index: number) => (
        <Pressable style={{ paddingVertical: 5 }} onPress={() => handleSelect(rowData.id, rowData.other_data)}>
          <Icon
            size={25}
            type={'material-community'}
            color={selectedIndices.includes(rowData.id) ? colors.primary : colors.black_light2}
            name={selectedIndices.includes(rowData.id) ? 'checkbox-marked' : 'checkbox-blank-outline'}
          />
        </Pressable>
      ),
    },
    {
      id: 2, title: 'Member Name', key: 'co-name',
      renderCell: (rowData: TableRow, index: number) => {
        const rowCell = rowData.rowValues[1];
        const findMeberId = rowData?.other_data?.member_id
        return (
          <Pressable
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true }); }}
            style={{ width: '100%' }}
          >
            <TableText style={[styles.rowTextStyle, { color: selectedIndices.includes(rowData.id) ? colors.primary : '#0279ff' }]} numberOfLines={1}>
              {String(rowCell)}
            </TableText>
          </Pressable>
        );
      },
    },
    {
      id: 3, title: 'Co-Member Name', key: 'erac-id',
      renderCell: (rowData: any, rowIndex: number) => {
        const coMemberName = `${rowData?.other_data?.c_first_name ?? ''} ${rowData?.other_data?.c_last_name ?? ''}`.trim();
        const findMeberId = rowData?.other_data?.member_id;
        if (!coMemberName || coMemberName === '') {
          return <TableText textAlign={"center"}>{'-'}</TableText>
        }
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'comember', isRedirection: true }); }}
          >
            <TableText style={[styles.rowTextStyle, { color: selectedIndices.includes(rowData.id) ? colors.primary : '#0279ff' }]} numberOfLines={1}>{coMemberName}</TableText>
          </Pressable>
        );
      }
    },
  ];

  const updateMemberDetails = async () => {
    try {
      const formatMcListBody = selectedMembers.map((m) => (m.user_type === 'member' ? `member_${m.member_id}` : `child_${m.child_id}`));
      const apiBody = {
        listId: listDetails.list_id,
        listName: listDetails.list_name,
        mcList: formatMcListBody,
      }
      const responce = await updateMemberApi(apiBody).unwrap();
      if (responce.status === 'success') {
        navigation.navigate('customList')
        showToast({ message: responce.message, type: 'success' })
      } else {
        showToast({ message: responce.message, type: 'error' })
      }
    } catch (error) {
      // console.log('@@@@@ addNewMember  error ===>>>>>>', error)
      showToast({ message: error.data.message ?? 'Someting went wrong!', type: 'error' })
    }
  }


  return (
    <GradientBackground>
      <View style={{ flex: 1 }}>
        <View style={[styles.container, { flex: 1 }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon name={'arrow-back'} type={'material'} size={30} color={colors.primary} />
            </TouchableOpacity>
            <CustomText text={'Custom List'} fontSize={18} fontWeight={'bold'} color={colors.black} style={styles.headerText} />
          </View>
          <ScrollView>
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name={'bars'} type={'antdesign'} size={29} color={'brown'} />
                <CustomText text={'Custom List'} fontSize={18} fontWeight={'bold'} style={{ marginLeft: 12 }} />
              </View>
              <View>
                <Text style={styles.descripctionTextStyle}>
                  Easily locate your member's eREC by creating a custom quick list for a specific grouping. Find members, select and save to create your list.
                </Text>
                <FloatingLabelInput
                  showAsterisk
                  label={'List Name'}
                  value={listDetails.list_name}
                  onChangeText={(text) => { }}
                  editable={false}
                  backgroundColor={colors.black_light2b}
                />
              </View>
              <View style={styles.horizontalLine} />
              <View style={{ flex: 1 }}>
                <ErecMemberListDetails
                  tableLoading={isLoading ? false : isFetching}
                  tableData={filterListData}
                  // tableHead={AddCustomTableHead}
                  tableHead={findAccountType ? StaffTableHead : (filter === 'member' ? StaffTableHead : StudentTableHead)}
                  dropdownData={DropdownDataList}
                  dropdownDefaultValues={filter}
                  searchPlaceholder={'Find Custom List Via Name'}
                  onChangeDropdown={(data) => {
                    setFilter(data.values as 'member' | 'child');
                  }}
                  hideTotalText={false}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
      <PreviewTableModal
        listData={selectedMembers}
        isVisible={isPreviewModal}
        onCloseAction={() => setIsPreviewModal(false)}
        onHandleSaveDetails={updateMemberDetails}
        onChangeValues={(ides, idDetails) => {
          setSelectedIndices(ides);
          setSelectedMembers(idDetails);
        }}
      />
      <LoaderComponent visible={isLoading || isUpdataMeberLoading} />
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
    marginBottom: 100,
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
    paddingHorizontal: 5,
    textAlign: 'left',
    paddingVertical: 5
  },
  descripctionTextStyle: {
    fontSize: 14,
    color: colors.black_light2,
    marginTop: 5,
    marginBottom: 10,
  },
});

export default EditCustomList;