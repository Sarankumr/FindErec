import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Pressable,
} from 'react-native';
import { colors, fontSize } from '../../../themes/theme';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import {
  useGetChildMembersQuery,
} from '../../../api/endpoints/childMemberEnrollmentApi';
import StorageService from '../../../utils/storageService';
import { RootState } from '../../../store/store';
import ToastComponent from '../../../components/toast/ToastComponent';
import CustomTable, { TableHeader } from '../../../components/table/custom-table';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import { useTranslation } from 'react-i18next';
import { skipToken } from '@reduxjs/toolkit/query';
import { setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { useGetAccountSummaryScreenQuery } from '../../../api/endpoints/accountSummaryApi';



const AddChildMemberDetailsScreen = () => {



  const { t } = useTranslation();
  const addchild = `screens.addchild`;
  const route = useRoute();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  const actionStatus = route?.params?.actionStatus;

  const dispatch = useDispatch<AppDispatch>();

  const { isLoggedIn, token: authToken } = useSelector((state: RootState) => state.auth);
  const getAccountSummaryResponse = useSelector((state: RootState) => state.memberForm.userAccountSummaryDetails);
  const dashboardDetails = useSelector((state: RootState) => state.memberForm.memberDashboardDetails);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);


  const [userId, setUserId] = useState<number | null>(null);
  const [addChildStatus, setAddChildStatus] = useState(false);
  const [childMemberData, setChildMemberData] = useState<any>([]);
  const [childMemberDataList, setChildMemberDataList] = useState<any>([]);
  const [buttonActive, setButtonActive] = useState('');



  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


  const { data: getChildMembersResponse, isFetching: getChildMembersIsFetching, isLoading: getChildMembersLoading, refetch, } = useGetChildMembersQuery(userId ? { userId: userId } : skipToken, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  },
  );


  const { data: accountSummaryRes, refetch: accountSummaryRefetch, isSuccess } = useGetAccountSummaryScreenQuery(undefined, {
    skip: !authToken,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
  });




  useFocusEffect(
    useCallback(() => {
      const refetchData = async () => {
        if (!userId || !authToken) return;
        try {
          await refetch();
          await accountSummaryRefetch();
        } catch (err) {
          console.error('Refetch error:', err);
        }
      };
      refetchData();
    }, [refetch, userId, authToken])
  );

  useEffect(() => {
    if (accountSummaryRes?.data?.memberInfo?.finish_registration === "1" && accountSummaryRes?.data?.memberInfo?.is_modified === "1") {
      const checkLoading = isLoggedIn;
      const checkButton = accountSummaryRes?.data?.memberInfo?.finish_registration === "1" && accountSummaryRes?.data?.memberInfo?.is_modified === "1"
      const buttonType = checkLoading ? (checkButton ? 'finish' : 'next') : actionStatus;
      setButtonActive(buttonType);
    }
    if (actionStatus) {
      setButtonActive(actionStatus);
    }
  }, [actionStatus, accountSummaryRes?.data?.memberInfo]);


  console.log('buttonActive', buttonActive, accountSummaryRes?.data?.memberInfo?.finish_registration, accountSummaryRes?.data?.memberInfo?.is_modified)


  useEffect(() => {
    if (getChildMembersResponse) {
      const childernResponce = getChildMembersResponse?.childData;
      const childernConvertRess = Array.isArray(childernResponce) && childernResponce.length > 0
        ? childernResponce.map((item, index) => {
          const disableRow = getAccountSummaryResponse?.memberInfo?.revert_basic === "1" ? true : false;
          return {
            id: index + 1,
            other_data: item,
            disabled: disableRow,
            rowValues: [`${item.child_first_name} ${item.child_last_name}`, item.age, item.relationship],
          };
        }).sort((a, b) => a.other_data.age - b.other_data.age)
        : [];
      setChildMemberData(getChildMembersResponse);
      setChildMemberDataList(childernConvertRess);
      dispatch(setMemberDashboardDetails(getChildMembersResponse));
    }
  }, [getChildMembersResponse]);





  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('CoMemberPreRegistration' as any);
      else navigation.goBack();
    }
  };

  const childernTableHeadeArray: TableHeader[] = [
    {
      id: 1,
      title: t(`${addchild}.name`),
      key: 'member',
      colSpan: 2,
      rowContainerStyle: styles.memberRowContainerStyle,
      renderCell: (rowData, rowIndex) => {
        const rawValue = rowData?.rowValues?.[0];
        const cellValue = typeof rawValue === 'object' && rawValue !== null
          ? rawValue.value
          : rawValue;

        if (cellValue === undefined || cellValue === null || cellValue === '') {
          return <Text style={styles.emptyCellTextStyle}>-</Text>;
        }
        const findIndex = getChildMembersResponse?.childData?.findIndex(
          (item) => item?.child_id === rowData.other_data.child_id
        );
        return (
          <Pressable
            style={{ width: "100%" }}
            onPress={() => {
              navigation.navigate('EditChildMember', {
                userDetails: rowData?.other_data,
                userId: userId,
                actionStatus: 'edit'
              })
            }}
          >
            <Text style={styles.memberStatusRowTextStyle} numberOfLines={1}>{String(cellValue)}</Text>
          </Pressable>
        );
      }
    },
    { id: 2, title: t(`${addchild}.age_column`), key: 'member' },
    { id: 3, title: t(`${addchild}.relationship_column`), key: 'rel' }
  ];





  return (
    <View style={{ flex: 1 }}>
      <PageBackgroundProvider
        showHeader
        isPreRegister={!isLoggedIn}
        hideBackIcone={{
          isVisible: true,
          onPress: () => {
            if (isLoggedIn) {
              navigation.navigate('Home');
            } else {
              if (isPreRegister) navigation.navigate('CoMemberPreRegistration');
              else navigation.goBack();
            }
          }
        }}
        subtitle={{
          isVisible: !isLoggedIn,
          text: t("last_page_update", { currentStep: 3, lastStep: 9 }),
          textStyle: {
            fontWeight: '600',
            fontSize: fontSize.base,
            color: last_page_updated?.includes('child') ? colors.primary : colors.primary,
          },
        }}
        title={!isLoggedIn ? t(`${addchild}.member_enrollment`) : t(`${addchild}.child_member`)}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.container}>
            {!addChildStatus ? (
              <CustomText
                text={t(`${addchild}.child_member_optional`)}
                color={colors.black}
                fontSize={fontSize.lg}
                style={{ marginVertical: 10 }}
              />
            ) : null}

            {!addChildStatus ? (
              <>
                <View
                  style={{
                    borderRadius: 10,
                    padding: 10,
                    paddingHorizontal: 15,
                    backgroundColor: colors.white,
                  }}>
                  <CustomTable
                    loading={getChildMembersLoading || getChildMembersIsFetching}
                    tableData={childMemberDataList}
                    tableHead={childernTableHeadeArray}
                    pageLimit={5}
                    hidePagination={false}
                  />
                </View>
              </>
            ) : null}
            <MainCustomButton
              title={t(`${addchild}.add_child_member`)}
              backgroundColor={colors.primary}
              onPress={() => { navigation.navigate('AddNewChildMemberDetails', { userId: userId }) }}
              style={styles.CustomButton4Style}
            />
          </View>

          <View>
            {!(getChildMembersLoading || getChildMembersIsFetching) ? (
              <View>
                {isLoggedIn ? (
                  <View style={{}}>
                    {buttonActive === "finish" && (
                      <PageBagroundAppFooter
                        style={{ paddingHorizontal: 20 }}
                        actions={
                          [
                            {
                              id: 1,
                              type: 'finish',
                              label: t(`${addchild}.finish_update`),
                              onPress: () => navigation.navigate('accountSummary'),
                            },
                          ]
                        }
                      />
                    )}
                  </View>
                ) : (
                  <View>
                    {(buttonActive === "finish" || buttonActive === 'skip') && (
                      <PageBagroundAppFooter
                        style={{ paddingHorizontal: 20 }}
                        actions={[
                          {
                            id: 1,
                            type: 'outline',
                            icon: !isLoggedIn ? "arrow-back" : undefined,
                            onPress: handleBackPress,
                            label: isLoggedIn ? t(`${addchild}.cancel`) : t(`${addchild}.go_back`)
                          },
                          {
                            id: 2,
                            type: 'solid',
                            label: isLoggedIn ? t(`${addchild}.save`) : t(`${addchild}.save_continue`),
                            onPress: () => navigation.navigate('emergencyContact'),
                            disabled: !isLoggedIn && childMemberData?.childData?.length <= 0,
                          },
                          {
                            id: 3,
                            type: isLoggedIn ? 'finish' : 'outline',
                            // hidden: actionStatus === 'skip' && getChildMembersResponse?.childData?.length === 0,
                            hidden: actionStatus !== 'skip' || getChildMembersResponse?.childData?.length > 0,
                            label: isLoggedIn ? t(`${addchild}.finish_update`) : t(`${addchild}.skip_for_now`),
                            onPress: () => {
                              if (!isLoggedIn) navigation.navigate('emergencyContact')
                              else navigation.navigate('accountSummary')
                            },
                          },
                        ]}
                      />

                    )}
                  </View>
                )}
              </View>
            ) : null}
          </View>
        </View>
      </PageBackgroundProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // padding: 16,
    paddingHorizontal: 16,

  } as ViewStyle,
  leftComponentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accordion: {
    marginBottom: 20,
  } as ViewStyle,
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 8,
  } as TextStyle,
  error: {
    color: 'red',
  } as TextStyle,
  CustomButton1Style: {
    marginTop: 20,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  CustomButton2Style: {
    marginTop: 20,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  CustomButton3Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton4Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '100%',
  },
  CustomButton5Style: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderColor: colors.black_light2,
    width: '100%',
  },
  radioButtonContainer: {
    marginTop: 8,
  },
  agreementContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  dropdownContainer: {
    paddingBottom: 14,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: fontSize.base,
  },
  dropdown: {
    height: 60,
    borderWidth: 1,
    borderColor: colors.black_light3,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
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
  textItem: {
    flex: 1,
    fontSize: fontSize.lg,
  },
  placeholderStyle: {
    fontSize: fontSize.lg,
  },
  selectedTextStyle: {
    fontSize: fontSize.lg,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: fontSize.lg,
  },
  errorText: {
    color: '#FF7F7F',
    fontSize: fontSize.base,
  },
  contactItem: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 2,
  },
  contactName: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.white,
  },
  listContainer: {
    paddingBottom: 16,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
  },
  tableContainer: {
    margin: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    backgroundColor: colors.black_light3,
  },
  headerCell: {
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
  },
  namecell: {
    flex: 4,
    textAlign: 'center',
    padding: 10,
    borderWidth: 0.7,
    borderColor: colors.black_light2a,
    color: 'black'
  },
  relationship: {
    flex: 3,
    textAlign: 'center',
    padding: 10,
    borderWidth: 0.7,
    borderColor: colors.black_light2a,
    color: 'black'
  },
  relationship1: {
    flex: 3,
    textAlign: 'center',
    padding: 10,
    borderWidth: 0.7,
    borderColor: colors.black_light2a,
    color: "#808080"
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    padding: 10,
    borderWidth: 0.7,
    borderColor: colors.black_light2a,
    color: 'black'
  },
  cell1: {
    flex: 1,
    textAlign: 'center',
    padding: 10,
    borderWidth: 0.7,
    borderColor: colors.black_light2a,
    color: "#808080"
  },
  customBottomBorder: {
    width: '100%',
    height: 2,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
  memberRowContainerStyle: {
    paddingVertical: 10,
    alignItems: 'flex-start',
    justifyContent: 'flex-start'
  },
  memberRowTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    paddingHorizontal: 10,
    textTransform: 'capitalize'
  },
  memberStatusRowTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
    marginHorizontal: 10,
    textTransform: 'capitalize',
    textDecorationLine: 'underline'
  },
  emptyCellTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
    marginHorizontal: 10,
  }
});

export default AddChildMemberDetailsScreen;