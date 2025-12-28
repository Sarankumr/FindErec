import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Pressable, Platform, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { Icon } from 'react-native-elements';
import { skipToken } from '@reduxjs/toolkit/query';
import { useToast } from '../../../../../contexts/ToastContext';
import { useAppFooter } from '../../../../../components/app-footer/use-app-footer';
import { RootState } from '../../../../../store/store';
import { TableHeader, TableRow, TableText } from '../../../../../components/table/custom-table';
import { CustomListAllMemberData } from '../../../../../api/endpoints/group-user-api/data-type';
import { MemberListApiParams } from '../../../../../api/endpoints/public-api/data-type';
import { useGetAllMeberListCustomApiQuery, usePostAddNewMeberCustomListMutation } from '../../../../../api/endpoints/group-user-api/custom-list-api';
import { ButtonAction } from '../../../../../components/app-footer/app-footer-provider';
import { colors } from '../../../../../themes/theme';
import GradientBackground from '../../../../../components/GradientBackground';
import CustomText from '../../../../../components/CustomText';
import FloatingLabelInput from '../../../../../components/FloatingLabelInput';
import ErecMemberListDetails from '../../../../school/component/erec-member-list';
import PreviewTableModal from '../../../component/preview-modal';
import LoaderComponent from '../../../../../components/LoaderComponent';
import { statusBarHeight } from '../../../../../utils/utils';

const AddNewCustomList: React.FC = () => {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const { setIsFooterVisible, setActions } = useAppFooter();

  const groupDashboardData = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
  const groupAdminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard);

  const dashboardData = groupDashboardData ?? groupAdminDashboard;
  const { getGroupAccount, isGroupAdmin, transaction } = dashboardData || {};
  const findAccountType = ['group', 'district', 'college'].includes(getGroupAccount?.account_type);


  // State
  const [allList, setAllList] = useState<TableRow[]>([]);
  const [listName, setListName] = useState<string>('');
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
    filtervalue: '',
  });

  // Memoized refID and companyID to prevent unnecessary updates
  const refID = useMemo(() => dashboardData.getGroupAccount?.ref_id ?? '', [dashboardData, groupDashboardData, groupAdminDashboard]);
  const companyID = useMemo(() => dashboardData.getGroupAccount?.company_id ?? '', [dashboardData, groupDashboardData, groupAdminDashboard]);

  // console.log('refID', refID);
  // console.log('companyID', companyID);
  // Query
  const shouldSkip = useMemo(() => !(apiParams.companyID), [apiParams.refID, apiParams.companyID]);
  const { data, isLoading, isSuccess, isFetching } = useGetAllMeberListCustomApiQuery(shouldSkip ? skipToken : apiParams, {
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });
  const [addNewMemberApi, { isLoading: addMeberLoading }] = usePostAddNewMeberCustomListMutation();

  // Memoized handlers
  const handleSelect = useCallback((id: number, member: CustomListAllMemberData) => {
    setSelectedIndices((prev) => {
      if (prev.includes(id)) {
        setSelectedMembers((prevMembers) => prevMembers.filter((m) => m.member_id !== id));
        return prev.filter((i) => i !== id);
      } else {
        setSelectedMembers((prevMembers) => [...prevMembers, member]);
        return [...prev, id];
      }
    });
  }, []);

  const handleAddNewMember = useCallback(async () => {
    if (!listName.length) {
      showToast({ message: 'Name is mandatory, please fill the field', type: 'error' });
      return;
    }
    const formatMcListBody = selectedMembers.map((m) => (m.user_type === 'member' ? `member_${m.member_id}` : `child_${m.child_id}`));
    try {
      const apiBody = {
        listName: listName,
        mcList: formatMcListBody,
      };
      const response = await addNewMemberApi(apiBody).unwrap();
      if (response.status === 'success') {
        navigation.navigate('customList');
        showToast({ message: response.message, type: 'success' });
      } else {
        showToast({ message: response.message, type: 'error' });
      }
    } catch (error: any) {
      showToast({ message: error.data?.message ?? 'Something went wrong!', type: 'error' });
    }
  }, [selectedMembers, listName, navigation, showToast, addNewMemberApi]);

  // Memoized custom actions
  const customActions = useMemo<ButtonAction[]>(
    () => [
      { id: 1, type: 'outline', label: 'View List', onPress: () => setIsPreviewModal(true) },
      {
        id: 2,
        type: 'solid',
        disabled: !(selectedMembers.length > 0 && listName.trim().length > 0),
        label: 'Save Details',
        onPress: handleAddNewMember,
        backgroundColor: '#AD113A',
        textColor: '#FFFFFF',
      },
    ],
    [selectedMembers.length, listName, handleAddNewMember]
  );

  // Memoized dropdown data
  const DropdownDataList = useMemo(() => [
    { id: 1, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Active' : 'Student', values: 'member' },
    { id: 2, title: ['group', 'district', 'college'].includes(getGroupAccount?.account_type) ? 'Inactive' : 'Staff', values: 'child' },
  ], []);

  // Memoized table headers
  const AddCustomTableHead = useMemo<TableHeader[]>(
    () => [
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
        id: 2,
        title: 'Member Name',
        key: 'm-name',
        renderCell: (rowData: TableRow, index: number) => {
          const rowCell = rowData.rowValues[1];
          return (
            <Pressable onPress={() => { }} style={{ width: '100%' }}>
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
      { id: 3, title: 'Co-Member Name', key: 'cm-name' },
    ],
    [selectedIndices, handleSelect]
  );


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
        // console.log("student rollllll",rowData)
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
    { id: 3, title: 'eREC ID', key: 'cm-name',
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
           onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true  }); }}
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

  useEffect(() => {
    setApiParams((prev) => {
      if (prev.companyID === companyID && prev.filtervalue === filter) {
        return prev;
      }
      return { ...prev, refID, companyID, filtervalue: filter };
    });
  }, [refID, companyID, filter]);


  useEffect(() => {
    if (isSuccess && data?.data?.members) {
      const formattedResponse = data.data.members.map((item, index) => {
        const fullName = `${item.m_first_name ?? ''} ${item.m_last_name ?? ''}`.trim();
        return {
          id: index + 1,
          other_data: item,
          rowValues: ['action', fullName, item.member_id],
        };
      });
      const filteredData = formattedResponse.filter(f => {
        const matches = f.other_data.user_type === filter;
        return matches;
      });
      setAllList(formattedResponse);
      setFilterListData(filteredData);
    } else {
      setAllList([]);
      setFilterListData([]);
    }
  }, [isSuccess, data, filter]);

  // Handle footer visibility and actions
  useFocusEffect(
    useCallback(() => {
      const footerVisible = navigation.canGoBack();
      setActions(customActions);
      setIsFooterVisible(!footerVisible);
      return () => {
        setIsFooterVisible(true);
      };
    }, [customActions, navigation, setActions, setIsFooterVisible])
  );

  // Reset state only on mount
  useFocusEffect(
    useCallback(() => {
      setListName('');
      setSelectedIndices([]);
      setSelectedMembers([]);
    }, [])
  );



  const onHandleFilterList = useCallback(async (filterVal: any) => {
    const filterList = allList.filter((f: any) => f.rowValues.other_data.user_type === filterVal)
    setFilterListData(filterList);
  }, [filter]);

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
              <View style={styles.horizontalLine} />
              <View>
                <Text style={styles.descripctionTextStyle}>
                  Easily locate your member's eREC by creating a custom quick list for a specific grouping. Find members, select and save to create your list.
                </Text>
                <FloatingLabelInput
                  showAsterisk
                  label={'List Name'}
                  value={listName}
                  onChangeText={(text) => setListName(text)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <ErecMemberListDetails
                  hideTotalText={false}
                  tableData={filterListData}
                  dropdownDefaultValues={filter}
                  // tableHead={AddCustomTableHead}
                  // tableHead={filter === 'member' ? StaffTableHead : StudentTableHead}
                  tableHead={findAccountType ? StaffTableHead : (filter === 'member' ? StaffTableHead : StudentTableHead)}
                  dropdownData={DropdownDataList}
                  tableLoading={isLoading ? false : isFetching}
                  searchPlaceholder={'Find Custom List Via Name'}
                  onChangeDropdown={(data) => { onHandleFilterList(data.values); setFilter(data.values as 'member' | 'child') }}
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
        onHandleSaveDetails={handleAddNewMember}
        onChangeValues={(ides, idDetails) => {
          setSelectedIndices(ides);
          setSelectedMembers(idDetails);
        }}
      />
      <LoaderComponent visible={isLoading || addMeberLoading} />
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
    paddingHorizontal: 5,
    textAlign: 'left',
    paddingVertical: 5,
  },
  descripctionTextStyle: {
    fontSize: 14,
    color: colors.black_light2,
    marginTop: 5,
    marginBottom: 10,
  },
});

export default AddNewCustomList;