import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Platform,
  PermissionsAndroid,
  KeyboardAvoidingView,
  TextInput,
  Pressable,
  Keyboard,
  Dimensions
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import { RootState } from '../../../store/store';
import BottomSheetComponent, {
  BottomSheetComponentRef,
} from '../../../components/BottomSheetComponent';
import Contacts from 'react-native-contacts';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  useGetGroupsMutation,
  usePostEmployerStatusMutation,
  useAddGroupMutation,
  useGetMyGroupsQuery,
  useDeleteGroupActionMutation,
  useDeleteGroupTableMutation
} from '../../../api/endpoints/groupApi';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { statusBarHeight } from '../../../utils/utils';
import CustomTable, {
  TableHeader,
  TableRow,
  TableText,
} from '../../../components/table/custom-table';
import { ActivityIndicator } from 'react-native';
import ToastComponent from '../../../components/toast/ToastComponent';
import { Modal as CustomAlert, Modal } from '../../homeScreens/component/CustomAlert';
import { useToast } from '../../../contexts/ToastContext';
import { setMemberAndScreenType } from '../../../store/authSlice';
import Accordion from '../../../components/Accordion';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { skipToken } from '@reduxjs/toolkit/query';
import CustomDropDown from '../../../components/CustomDropDown';

import { Picker } from '@react-native-picker/picker';
import LoaderComponent from '../../../components/LoaderComponent';
import { useGetAccountSummaryQuery } from '../../../api/endpoints/accountSummaryApi';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
type ValueProps = {
  dateOfBirth: string;
  Addressline1: string;
  homeNo: string;
  group_id: string;
  zipCode: string;
  city: string;
  state: string;
  mobileNo: string;
  workNo: string;
};

const memberEmergencyContactData = [];
const comemberEmergencyContactData = [];

const { width, height } = Dimensions.get('window');

const GroupEmployerScreen = () => {


  const { t } = useTranslation();
  const groupemployer = `screens.groupemployer`;
  const [hasSearched, setHasSearched] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<any>(null);
  const [deleteIndex, setDeleteIndex] = useState<number>(-1);
  const { showToast: handleToastAction } = useToast();
  const [showNoData, setShowNoData] = useState(false);
  // const getAccountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);

  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { isLoggedIn } = useSelector((state: RootState) => state.auth);

  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [expanded, setExpanded] = useState({ connectGroup: true, myGroup: false });
  const [searchText, setSearchText] = useState('');
  const [saveButtonDisabled, setSaveButtonDisabled] = useState(true);
  const [onDeleteGroupIndex, setOnDeleteGroupIndex] = useState(0);
  const [groupDataResponse, setGroupDataResponse] = useState<any>([]);
  const [groupAddedInSession, setGroupAddedInSession] = useState(false);
  const [myGroupDataResponse, setMyGroupDataResponse] = useState<any>([]);
  const [searchError, setSearchError] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [userId, setUserId] = useState<number | null>(null);
  const [AlertVisible, setalertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [errorMessage, seterrorMessage] = useState('');
  // 88888888888888888
  const [selectedStatuses, setSelectedStatuses] = useState<any[]>([]);
  const [showSaveButtons, setShowSaveButtons] = useState(false);

  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);


  const {
    data: getAccountSummaryResponse,
    refetch: accountRefetch,
    isSuccess: isAccountSummarySuccess,
  } = useGetAccountSummaryQuery(
    userId ? { userId } : skipToken,
    {
      skip: !userId,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );

  useEffect(() => {
    if (getAccountSummaryResponse && isAccountSummarySuccess) {
      dispatch(setMemberDashboardDetails(getAccountSummaryResponse));
      dispatch(setUserAccountSummaryDetails(getAccountSummaryResponse));
    }
  }, [getAccountSummaryResponse]);

useEffect(() => {
  const memberInfo = getAccountSummaryResponse?.memberInfo;

  const isFinished = memberInfo?.finish_registration === "1";
  const isModified = memberInfo?.is_modified === "1";

  const shouldEnable = isLoggedIn && isFinished && isModified;
  console.log('getAccountSummaryResponse useEffect', getAccountSummaryResponse?.memberInfo, isLoggedIn, isFinished, isModified, isLoggedIn && isFinished && isModified);

  setGroupAddedInSession(shouldEnable);
}, [isLoggedIn,
  getAccountSummaryResponse?.memberInfo?.finish_registration,
  getAccountSummaryResponse?.memberInfo?.is_modified, getAccountSummaryResponse
]);


  console.log('getAccountSummaryResponse', getAccountSummaryResponse?.memberInfo);

  const handleStatusChange = async (
    type: string,
    value: string,
    groupId: string,
    childNumber?: string
  ) => {


    const dropdownId = `${groupId}-${type}-${childNumber || "main"}`;

    if (value === 'N/A') {
      try {
        const payload = {
          group_employer_status_data: [{
            groupId,
            type,
            status: value,
            child_id: childNumber || ""
          }],
        };

        const res = await postEmployerStatus(payload).unwrap();

        if (res.status === 'success') {
          handleToastAction({
            message: res?.message || "Status updated",
            type: "success",
          });

          setSelectedStatuses(prev =>
            prev.filter(item =>
              `${item.groupId}-${item.type}-${item.child_id}` !== dropdownId
            )
          );
          await refetch();
          // accountRefetch();
          setSaveButtonDisabled(false);
          setGroupAddedInSession(true);
        } else {
          console.log("res", res)
          handleToastAction({
            message: res?.message || "Failed to update status",
            type: "error",
          });
        }
      } catch (err: any) {
        console.log("res", err)
        handleToastAction({
          message: err?.data?.message || "Failed to update status",
          type: "error",
        });
      }
    } else {

      setSelectedStatuses((prev) => {
        const filtered = prev.filter(item =>
          `${item.groupId}-${item.type}-${item.child_id}` !== dropdownId
        );

        filtered.push({
          groupId,
          type,
          status: value,
          child_id: childNumber || ""
        });

        return filtered;
      });

      setShowSaveButtons(true);
      setSaveButtonDisabled(false);
    }
  };

  const getCurrentValue = (groupId: string, type: string, childId: string = "") => {

    const pendingChange = selectedStatuses.find(
      item =>
        item.groupId === groupId &&
        item.type === type &&
        item.child_id === childId
    );

    if (pendingChange) return pendingChange.status;


    const groupItem = groupUsersResponse?.data?.displayGroupData?.find(
      (g: any) => g.group_id === groupId
    );

    if (!groupItem) return "";

    if (type === 'member') return groupItem.member;
    if (type === 'comember') return groupItem.comember;
    if (type === 'child' && childId) {
      const childNum = childId.replace('child', '');
      return groupItem[`child${childNum}`];
    }

    return "";
  };
  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('groupEmployer' as never);
      navigation.goBack();
    }
  };


  const [postEmployerStatus, { isLoading: postEmployerStatusLoading }] =
    usePostEmployerStatusMutation();

  const saveEmployerStatus = async (actionType: "continue" | "goback" | "later") => {

    try {
      const payload = {
        group_employer_status_data: selectedStatuses,
      };

      const res = await postEmployerStatus(payload).unwrap();


      handleToastAction({
        message: res?.message || "Employer status saved",
        type: "success",
      });

      if (actionType === "continue" && !isLoggedIn) {
        navigation.navigate("infoSharing");
      }
      else if (actionType === "later") {

      }
    } catch (err: any) {

      handleToastAction({
        message: err?.data?.message || "Failed to save employer status",
        type: "error",
      });
    }
  };



  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


  const { data: groupUsersResponse, error: groupUsersError, isLoading: groupUsersLoading, refetch } = useGetMyGroupsQuery(undefined, {
    refetchOnMountOrArgChange: true, // This ensures fresh data on mount
    refetchOnFocus: true
  });

  useFocusEffect(
    useCallback(() => {
      setSearchText('');
      setGroupDataResponse([]);
      setGroupAddedInSession(false);
      setSearchError(false);
      refetch();
      userId && accountRefetch();
    }, [refetch, accountRefetch, userId]),
  );

  const [addGroupData, { data: addData, isLoading: addLoading, reset: resetAddGroup }] = useAddGroupMutation();
  const [fetchGroups, { data: getGroupsResponse, error: groupsError, isLoading: groupsLoading }] = useGetGroupsMutation();


  const onSearchPress = (text: string) => {
    Keyboard.dismiss();
    if (text) {
      setSearchError(false);
      setHasSearched(false);
      setGroupDataResponse([]);
      fetchGroups({ groupId: text })
        .unwrap()
        .then(response => {

          const formateResponce = response.map((item, index) => {
            // Check if it's a trial group (has trial_promotion_id or description field)
            const isTrialGroup = item.trial_promotion_id || (item.description && item.description.includes('Trial'));

            // Use description for trial groups, name for regular groups
            const displayName = isTrialGroup ? item.description : item.name;

            return {
              id: index + 1,
              other_data: item,
              rowValues: [displayName, 'contact'],
            };
          });
          setGroupDataResponse(formateResponce);
          setHasSearched(true);
          if (formateResponce.length === 0) {
            setShowNoData(true);
            setTimeout(() => {
              setShowNoData(false);
            }, 3000);
          }
        })

        .catch(err => {
          setHasSearched(true);
          setShowNoData(true);
          setTimeout(() => {
            setShowNoData(false);
          }, 3000);
        });
    } else {
      setSearchError(true);
      setHasSearched(false);
    }
  };

  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (addData?.status === 'success') {
      refetch();
    }
  }, [addData]);


  const addGroup = async (group: any) => {

    if (!userId) {
      handleToastAction({
        message: 'User not authenticated. Please log in again.',
        type: 'error',
      });
      return;
    }

    const isTrialGroup = group.trial_promotion_id || (group.description && group.description.toLowerCase().includes('trial'));
    const groupId = isTrialGroup ? group.trial_promotion_id : group.company_id;

    if (!groupId) {
      console.error('Invalid group ID:', { trial_promotion_id: group.trial_promotion_id, company_id: group.company_id });
      handleToastAction({
        message: 'Invalid group data: missing ID',
        type: 'error',
      });
      return;
    }

    const data = { userId, groupId };

    try {
      const response = await addGroupData(data).unwrap();
      if (response?.status === 'success') {
        setSaveButtonDisabled(false);
        setShowSaveButtons(true);
        setGroupAddedInSession(true);
        resetAddGroup();
        handleToastAction({
          message: response?.message ?? 'Group added successfully',
          type: 'success',
        });
        refetch();
      } else {
        handleToastAction({
          message: response?.message ?? 'Failed to add group',
          type: 'error',
        });
      }

    } catch (error: any) {
      console.error('addGroupData error:', error);
      if (isMountedRef.current) {
        const errorMessage =
          error?.data?.errors?.length > 0
            ? error.data.errors.join('\n')
            : error?.data?.message || 'Failed to add group. Please try again.';
        handleToastAction({
          message: errorMessage,
          type: 'error',
        });
      }
    }
  };



  const AddGroupTableArray: TableHeader[] = [
    {
      id: 1,
      title: 'Group Name',
      key: 'name',
      rowContainerStyle: styles.memberRowContainerStyle,
      rowTextStyle: styles.emptyCellTextStyle,
    },
    {
      id: 2,
      title: 'Action',
      key: 'action',
      rowContainerStyle: styles.memberRowContainerStyle,
      rowTextStyle: styles.emptyCellTextStyle,
      renderCell: (rowData, rowIndex) => {
        return (
          <Pressable
            disabled={addLoading}
            onPress={() => { addGroup(rowData?.other_data); }}
          >
            <TableText color={addLoading ? colors.black_light2a : colors.primary} textAlign={'center'} style={styles.memberStatusRowTextStyle}>{addLoading ? 'Adding...' : 'Add Group'}</TableText>
          </Pressable>
        )
      },
    },
  ];

  useFocusEffect(
    useCallback(() => {
      setSaveButtonDisabled(true);
      return () => {
        setSaveButtonDisabled(false);
      };
    }, [])
  );



  const insets = useSafeAreaInsets();

  const openDrawerSafely = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const [deleteGroupTable, { isLoading: dLoading }] = useDeleteGroupTableMutation();

  const onDeleteGroup = async (data: any, index: number) => {
    setOnDeleteGroupIndex(index);


    try {
      const groupId = data.group_id || data.company_id || data.id;

      if (!groupId) {
        throw new Error('Group ID is missing.');
      }

      const response = await deleteGroupTable(groupId).unwrap();
      if (response?.status === 'success') {
        refetch();
        resetAddGroup();
        setSaveButtonDisabled(false);
        setGroupAddedInSession(true);
        setDeleteModalVisible(false);

        // Show toast ONLY on success
        showToast(response.message, '#14AE5C'); // ← Moved inside if condition

      } else {
        throw new Error(response?.message || 'Failed to delete group.');
      }
    } catch (err: any) {
      console.error("Delete error:", err);
      const errorMessage = err?.data?.message || err?.message || 'Something went wrong.';
      showToast(errorMessage, 'red');
      setDeleteModalVisible(false);
    }
  };
  const showToast = (message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  };

  const isLoading = groupUsersLoading || addLoading || groupsLoading || dLoading || postEmployerStatusLoading;
  return (
    <View style={{ flex: 1 }}>
      <PageBackgroundProvider
        showHeader
        isLoading={isLoading}
        isPreRegister={!isLoggedIn}
        hideBackIcone={{ isVisible: true, onPress: handleBackPress }}
        subtitle={{
          isVisible: !isLoggedIn,
          text: t("last_page_update", { currentStep: 7, lastStep: 9 }),
          textStyle: {
            color: last_page_updated?.includes('groups') ? colors.primary : colors.black,
            fontWeight: '600',
            fontSize: fontSize.base
          },
        }}
        title={isLoggedIn ? t(`${groupemployer}.group_employer`) : t(`${groupemployer}.member_enrollment`)}
      >
        <View style={{ flex: 1 }}>

          <View style={styles.container}>
            <View style={{ flex: 1 }}>
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                // keyboardVerticalOffset={Platform.OS === 'ios' ? height * 0.15 : 0}
                style={{ flex: 1 }}
              >
                <ScrollView
                  keyboardDismissMode="on-drag"
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ flexGrow: 1, paddingBottom: 150, paddingHorizontal: 16, }}
                >
                  <Accordion
                    title={t(`${groupemployer}.connect_to_group`)}
                    icon="account-group-outline"
                    isExpanded={expanded.connectGroup}
                    onToggle={() =>
                      setExpanded(prev => ({ ...prev, connectGroup: !prev.connectGroup }))
                    }>
                    <View style={styles.horizontalLine} />
                    <>
                      <CustomText
                        text={t(`${groupemployer}.employer_organization`)}
                        color={colors.black}
                        fontWeight={'bold'}
                        fontSize={fontSize.md}
                        style={{ marginTop: 16 }}
                      />
                      <CustomText
                        text={t(`${groupemployer}.keep_organization`)}
                        color={colors.black}
                        // opacity={0.6}
                        fontSize={fontSize.md}
                        style={{ marginVertical: 10 }}
                      />
                      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                        <CustomText
                          text={t(`${groupemployer}.find_a_group`)}
                          fontSize={fontSize.md}
                          color={colors.black}
                          fontWeight={'bold'}
                        />
                        <CustomText
                          text="*"
                          color={'red'}
                          fontSize={fontSize.base}
                          fontWeight={'bold'}
                        />
                      </View>

                      <View style={styles.inputContainer}>
                        <TextInput
                          style={styles.searchInput}
                          placeholder={'Enter Group ID'}
                          placeholderTextColor="#aaa"
                          value={searchText}
                          keyboardType="email-address"
                          onChangeText={(text) => {
                            setSearchText(text);
                            setHasSearched(false); // Reset hasSearched when typing
                            setSearchError(false); // Reset error when typing
                          }}
                        />
                      </View>
                      {searchError && (
                        <Text style={{ color: 'red', marginTop: 5 }}>
                          {t(`${groupemployer}.enter_group_id`)}
                        </Text>
                      )}
                      <MainCustomButton
                        title={t(`${groupemployer}.search_id`)}
                        backgroundColor={colors.primary}
                        onPress={() => {
                          onSearchPress(searchText);
                        }}
                        loading={addLoading}
                        style={styles.SearchButton1Style}
                        textStyle={{ color: colors.white }}
                      />
                    </>

                    {groupDataResponse.length > 0 ? (
                      <>
                        <CustomTable
                          tableContainerPadding={0}
                          tableData={groupDataResponse}
                          tableHead={AddGroupTableArray}
                          onRowPress={(row, index) => { }}
                          onCellPress={(cell, row, col) => {
                            // console.log(`Cell pressed at row ${row}, col ${col} with value: ${cell}`);
                          }}
                        />
                      </>
                    ) : showNoData ? ( // CHANGE: hasSearched to showNoData
                      <View style={styles.noDataContainer}>
                        <CustomText
                          text={t(`${groupemployer}.no_data_available`)}
                          fontSize={fontSize.base}
                          style={{ color: colors.black_light2a }}
                        />
                      </View>
                    ) : null}
                  </Accordion>

                  <Accordion
                    title={t(`${groupemployer}.my_erec_group`)}
                    icon="account-group-outline"
                    isExpanded={expanded.myGroup}
                    onToggle={() =>
                      setExpanded(prev => ({ ...prev, myGroup: !prev.myGroup }))
                    }>
                    <View style={styles.horizontalLine} />

                    <>
                      <View style={{ marginTop: 16 }} />

                      <CustomText
                        text={t(`${groupemployer}.direct_access`)}
                        fontWeight="bold"
                        color={colors.black}
                        fontSize={fontSize.lg}
                        style={{ marginBottom: 16 }}
                      />
                      <CustomText
                        text={t(`${groupemployer}.formore_info`)}
                        fontWeight="regular"
                        color={colors.black}
                        fontSize={fontSize.lg}
                        style={{ marginBottom: 16 }}
                      />

                      {groupUsersResponse?.data?.displayGroupData?.length > 0 ? (
                        groupUsersResponse.data.displayGroupData.map((groupItem, groupIndex) => {

                          let tableData: TableRow[] = [];


                          if (groupItem.member_name && groupItem.member_name !== "N/A") {
                            // ADD THIS CONDITION: Show '--' text instead of dropdown if value is '--'
                            if (groupItem.member === '--') {
                              tableData.push({
                                id: 1,
                                screenName: 'member',
                                rowValues: [
                                  groupItem.member_name,
                                  <Text style={styles.dashText}>--</Text>
                                ],
                              });
                            } else {
                              const memberOptions = groupItem.member === "Trial"
                                ? groupUsersResponse?.data?.memberOptionsTrial
                                : groupUsersResponse?.data?.memberOptions;

                              const dropdownData = Object.keys(memberOptions || {}).map(key => ({
                                label: key,
                                value: memberOptions[key]
                              }));

                              const defaultValue = groupItem.member;

                              tableData.push({
                                id: 1,
                                screenName: 'member',
                                rowValues: [
                                  groupItem.member_name,
                                  <CustomDropDown
                                    key={`member-${groupItem.group_id}`}
                                    data={dropdownData}
                                    value={getCurrentValue(groupItem.group_id, "member", "")}
                                    selectedItem={(item) => {
                                      handleStatusChange("member", item.value, groupItem.group_id, "");
                                    }}
                                    disabled={groupItem.disabled}
                                  />
                                ],
                              });
                            }
                          }

                          if (groupItem.comember_name && groupItem.comember_name !== "N/A") {
                            // ADD THIS CONDITION: Show '--' text instead of dropdown if value is '--'
                            if (groupItem.comember === '--') {
                              tableData.push({
                                id: 2,
                                screenName: 'comember',
                                rowValues: [
                                  groupItem.comember_name,
                                  <Text style={styles.dashText}>--</Text>
                                ],
                              });
                            } else {
                              const memberOptions = groupUsersResponse?.data?.memberOptions;

                              const dropdownData = Object.keys(memberOptions || {}).map(key => ({
                                label: key,
                                value: memberOptions[key]
                              }));

                              const defaultValue = groupItem.comember;

                              tableData.push({
                                id: 2,
                                screenName: 'comember',
                                rowValues: [
                                  groupItem.comember_name,
                                  <CustomDropDown
                                    key={`comember-${groupItem.group_id}`}
                                    data={dropdownData}
                                    value={getCurrentValue(groupItem.group_id, "comember", "")}
                                    selectedItem={(item) => {
                                      handleStatusChange("comember", item.value, groupItem.group_id, "");
                                    }}
                                    disabled={groupItem.disabled}
                                  />
                                ],
                              });
                            }
                          }

                          if (groupItem.has_child) {
                            // Use childNames array for display names only
                            if (groupItem.childNames && Array.isArray(groupItem.childNames)) {
                              groupItem.childNames.forEach((childName, index) => {
                                if (childName && childName !== "N/A") {
                                  const childNumber = index + 1;
                                  const childKey = `child${childNumber}`;
                                  const childId = groupItem[`child${childNumber}_id`] || `child-${childNumber}`;
                                  const childValue = groupItem[childKey]; // Get value from usual child field

                                  if (childValue === '--') {
                                    tableData.push({
                                      id: 3 + index,
                                      screenName: 'child',
                                      rowValues: [
                                        childName, // Name from childNames array
                                        <Text style={styles.dashText}>--</Text>
                                      ],
                                    });
                                  } else {
                                    const childOptions = groupUsersResponse?.data?.childOptions;
                                    const childDropdownData = Object.keys(childOptions || {}).map(key => ({
                                      label: key,
                                      value: childOptions[key]
                                    }));

                                    tableData.push({
                                      id: 3 + index,
                                      screenName: 'child',
                                      rowValues: [
                                        childName, // Name from childNames array
                                        <CustomDropDown
                                          key={`child-${childId}-${groupItem.group_id}`}
                                          data={childDropdownData}
                                          value={getCurrentValue(groupItem.group_id, "child", childId)}
                                          selectedItem={(item) => {
                                            handleStatusChange("child", item.value, groupItem.group_id, childId);
                                          }}
                                          disabled={groupItem.disabled}
                                        />
                                      ],
                                    });
                                  }
                                }
                              });
                            } else {
                              // Fallback to original logic if childNames doesn't exist
                              const childKeys = Object.keys(groupItem).filter(key =>
                                key.startsWith('child') &&
                                !key.endsWith('_id') &&
                                !key.endsWith('_name') &&
                                key !== 'has_child'
                              );

                              const childOptions = groupUsersResponse?.data?.childOptions;
                              const childDropdownData = Object.keys(childOptions || {}).map(key => ({
                                label: key,
                                value: childOptions[key]
                              }));

                              childKeys.forEach((childKey, index) => {
                                const childNumber = childKey.replace('child', '');
                                const childNameKey = `child${childNumber}_name`;
                                const childName = groupItem[childNameKey];

                                if (childName && childName !== "N/A") {
                                  if (groupItem[childKey] === '--') {
                                    tableData.push({
                                      id: 3 + index,
                                      screenName: 'child',
                                      rowValues: [
                                        childName,
                                        <Text style={styles.dashText}>--</Text>
                                      ],
                                    });
                                  } else {
                                    const defaultValue = groupItem[childKey];

                                    tableData.push({
                                      id: 3 + index,
                                      screenName: 'child',
                                      rowValues: [
                                        childName,
                                        <CustomDropDown
                                          key={`child-${childNumber}-dropdown-${groupIndex}`}
                                          data={childDropdownData}
                                          value={defaultValue}
                                          selectedItem={(item) => {
                                            // console.log("Dropdown changed:", item);
                                            handleStatusChange("child", item.value, groupItem.group_id, groupItem[`${childKey}_id`]);
                                            setShowSaveButtons(true);
                                            setSaveButtonDisabled(false);
                                          }}
                                          disabled={groupItem.disabled}
                                        />
                                      ],
                                    });
                                  }
                                }
                              });
                            }
                          }

                          const groupTableHeaders: TableHeader[] = [
                            {
                              id: 1,
                              title: (
                                <View style={styles.headerContainer}>
                                  <View style={styles.headerTextContainer}>
                                    <Text
                                      style={[
                                        styles.groupNameheaderTextStyle,
                                        { color: (groupItem.group_id === '-' || groupItem.group_id === null) ? colors.primary : colors.black }
                                      ]}
                                      numberOfLines={2}
                                      ellipsizeMode="tail"
                                    >
                                      {(() => {
                                        const removeSpecialCharacter = (text: string) => {
                                          if (!text) return '';
                                          return text.replace(/[^a-zA-Z0-9\s]/g, '').trim();
                                        };

                                        const cleanGroupId = removeSpecialCharacter(groupItem.group_id);
                                        const cleanGroupName = removeSpecialCharacter(groupItem.group_name);

                                        return cleanGroupId && cleanGroupName
                                          ? `${cleanGroupId} - ${cleanGroupName}`
                                          : cleanGroupName || cleanGroupId || 'Group';
                                      })()}
                                    </Text>
                                  </View>

                                  {(groupItem.group_id !== '-' && groupItem.group_id !== null) && (
                                    <TouchableOpacity
                                      onPress={() => {
                                        setGroupToDelete(groupItem);
                                        setDeleteModalVisible(true);
                                        setDeleteIndex(groupIndex);
                                      }}
                                      style={styles.deleteButton}
                                    >
                                      <Icon name="trash" size={20} color={colors.primary} />
                                    </TouchableOpacity>
                                  )}
                                </View>
                              ),
                              key: 'name',
                              headerContainerStyle: {
                                // flex: 1,
                                ...(Platform.OS === 'ios' && {
                                  paddingBottom: 0,
                                  paddingHorizontal: 0,
                                }),
                              },
                              rowContainerStyle: styles.nameCell,
                              rowTextStyle: styles.nameText,
                              renderCell: (rowData, rowIndex) => (
                                <Text
                                  style={[
                                    styles.nameText,
                                    { color: colors.black },

                                  ]}
                                  numberOfLines={2}
                                  ellipsizeMode="tail"
                                >
                                  {rowData.rowValues[0]}
                                </Text>
                              ),
                            },
                            {
                              id: 2,
                              hideRowCell: true,
                              key: 'status',
                              rowContainerStyle: [styles.statusCell, { minHeight: 50, flex: 2 }],
                              renderCell: (rowData, rowIndex) => (
                                <View style={{ flex: 1, width: '100%', paddingHorizontal: 8 }}>
                                  {React.isValidElement(rowData.rowValues[1])
                                    ? React.cloneElement(rowData.rowValues[1], {
                                      style: [{ flex: 1, minHeight: 45 }, rowData.rowValues[1].props.style],
                                    })
                                    : null}
                                </View>
                              ),
                            },
                          ];
                          return (
                            <View key={`group-${groupIndex}`} style={styles.groupContainer}>
                              {/* Group Table */}
                              {tableData.length > 0 ? (
                                <View style={styles.tableWrapper}>
                                  <CustomTable
                                    tableContainerPadding={0}
                                    tableHead={groupTableHeaders}
                                    tableData={tableData}
                                    onRowPress={(row, index) => { }}
                                    onCellPress={(cell, row, col) => { }}
                                  />
                                </View>
                              ) : (
                                <CustomText
                                  text="No members in this group"
                                  color={colors.gray}
                                  fontSize={fontSize.sm}
                                  style={{ textAlign: 'center', marginVertical: 12 }}
                                />
                              )}
                            </View>
                          );
                        })
                      ) : (
                        <View style={styles.noDataContainer}>
                          <CustomText
                            text={t(`${groupemployer}.no_data_available`)}
                            fontSize={fontSize.base}
                            style={{ color: colors.black_light2a }}
                          />
                        </View>
                      )}
                    </>

                  </Accordion>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </View>
          <View style={{}}>
            {isLoggedIn ? (
              <View style={{ marginHorizontal: 5 }}>
                {(groupAddedInSession) && (
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1,
                        type: 'finish',
                        label: isLoggedIn ? t(`${groupemployer}.finish_update`) : t(`${groupemployer}.skip_for_now`),
                        onPress: () => { navigation.navigate('accountSummary') },
                      },
                    ]}
                  />
                )}
              </View>
            ) : (
              <View>
                {(groupAddedInSession || showSaveButtons || !isLoggedIn) && (
                  <PageBagroundAppFooter
                    actions={[
                      {
                        id: 1,
                        type: 'outline',
                        icon: !isLoggedIn ? "arrow-back" : undefined,
                        onPress: handleBackPress,
                        label: isLoggedIn ? t(`${groupemployer}.cancel`) : t(`${groupemployer}.go_back`)
                      },
                      {
                        id: 2,
                        type: 'solid',
                        label: isLoggedIn ? t(`${groupemployer}.save`) : t(`${groupemployer}.save_continue`),
                        onPress: () => {
                          saveEmployerStatus('continue');
                          if (isLoggedIn) {
                            dispatch(
                              setMemberAndScreenType({
                                userType: 'infoSharing',
                                screenType: 'infoSharing',
                                screenTypeAction: 'edit',
                              }),
                            );
                            navigation.navigate('accountSummary');
                          }
                        },
                        disabled: saveButtonDisabled,
                      },
                      {
                        id: 3,
                        type: !isLoggedIn ? 'outline' : 'finish',
                        hidden: !isLoggedIn && saveButtonDisabled,
                        label: isLoggedIn ? t(`${groupemployer}.finish_update`) : t(`${groupemployer}.skip_for_now`),
                        onPress: () => {
                          if (!isLoggedIn) navigation.navigate('infoSharing')
                          else navigation.navigate('accountSummary')
                        },
                      },
                    ]}
                  />
                )}
              </View>
            )}
          </View>

          <CustomAlert
            visible={deleteModalVisible}
            transparent={true}
            title="Delete Group"
            modalType={'info'}
            body="Are you sure you want to delete this group?"
            onClose={() => setDeleteModalVisible(false)}
            onRequestClose={() => setDeleteModalVisible(false)}
            actions={[
              {
                label: (
                  <Text style={{ color: colors.white, fontSize: 16, fontWeight: '500' }}>Cancel</Text>
                ),
                onPress: () => setDeleteModalVisible(false),
                type: "default",
                style: {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              },
              {
                label: dLoading ? "Deleting..." : "Yes, Delete",
                onPress: () => {
                  if (groupToDelete && !dLoading) {
                    onDeleteGroup(groupToDelete, deleteIndex);
                  }
                },
                type: "default",
                loading: dLoading,
                style: {
                  backgroundColor: "#ffff",

                }
              }
            ]}
            icone={{
              size: 40,
              name: "user-x",
              type: "feather"
            }}
          />
          <CustomAlert
            visible={AlertVisible}
            transparent
            title={alertTitle}
            body={errorMessage}
            onClose={() => setalertVisible(false)}
            onRequestClose={() => setalertVisible(false)}
          />
          <ToastComponent
            bgColor={customBgColor}
            icon1="checkmark-circle-outline"
            icon2="close"
            message={toastMessage}
            visible={toastVisible}
            onClose={() => setToastVisible(false)}
          />
        </View>
      </PageBackgroundProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingHorizontal: 16,
  } as ViewStyle,
  error: {
    color: 'red',
  } as TextStyle,
  CustomButton1Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
  },
  SearchButton1Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    // borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton2Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  CustomButton3Style: {
    marginTop: 10,
    marginBottom: 5,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton4Style: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '100%',
  },
  CustomButtomPrimaryStyle: {
    marginTop: 10,
    marginBottom: 5,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.green,
    backgroundColor: colors.green,
    width: '100%',
  },
  icon: {
    marginRight: 5,
  },
  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  separator: {
    height: 1, // Thickness of the separator
    backgroundColor: '#ccc', // Light gray color
  },
  // Radio button styles
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    marginVertical: 5,
  },
  //search style
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: fontSize.base,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    // flex: 1,
    paddingHorizontal: 10,
    elevation: 2, // Shadow on Android
    shadowColor: '#000', // Shadow on iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    color: colors.black,
    textAlignVertical: 'center',
  },
  memberRowContainerStyle: {
    paddingVertical: 10,
  },
  memberStatusRowTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginHorizontal: 10,
    textAlign: 'center',
  },
  emptyCellTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  groupContainer: {

    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 2
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",


  },
  tableWrapper: {
    backgroundColor: colors.white,
    borderRadius: 6,
  },
  nametitleText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'left',
    marginLeft: 12,
    flexWrap: 'wrap',

  },
  dashText: {
    fontSize: fontSize.md,
    color: colors.black_light2a,
    textAlign: 'center',
    paddingVertical: 12,
  } as TextStyle,

  noDataContainer: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: colors.white,
    borderRadius: 10,
  },

  dropdownContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  dropdown: {
    flex: 1,
    minHeight: 45,
  },

  headerText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,

  },

  noBorderRight: {
    borderRightWidth: 0,
  },
  noBorderLeft: {
    borderLeftWidth: 0,
  },

  headerActionContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',  // ← Aligns icon to right end
    paddingVertical: 4,
    paddingRight: 8,  // ← Optional: Add padding for better spacing
    borderLeftWidth: 1,
    borderLeftColor: '#ddd',
  },

  headerContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  headerTextContainer: {
    flex: 1,
    marginRight: 10,
  },

  groupNameheaderTextStyle: {
    fontWeight: 'bold',
    color: colors.black,
    fontSize: fontSize.base,
    textAlign: 'left',
    flexWrap: 'wrap',
    flexShrink: 1,
  },

  deleteButton: {
    padding: 4,
  },

  nameCell: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: '50%',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },

  nameText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'left',
  },

  statusCell: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '50%',
  },
});

export default GroupEmployerScreen;
