import React, { useRef, useState } from "react";
import {
    Alert,
    Dimensions,
    findNodeHandle,
    ScrollView,
    StatusBar,
    StyleProp,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    UIManager,
    View,
    Pressable,
    ViewStyle
} from "react-native";
import { useFormik } from "formik";
import { Icon } from "react-native-elements";
import { useNavigation } from "@react-navigation/native";
import { useGetSchoolsListQuery,useGetschoolsmemberListQuery ,useCreateSchoolInfoMutation} from "../../../../api/Groupendpoints/Schoolsapi";
import GradientBackground from "../../../../components/GradientBackground";
import CustomText from "../../../../components/CustomText";
import { colors } from "../../../../themes/theme";
import GlobalAccordionComponent from "../../../../components/GlobalAccordionComponent";
import SchoolInfoDetails from "../../component/school-info-details";
import GroupAdminInfoDetails from "../../component/group-admin-info-details";
import KeyboardAvoidingScrollView from "../../../../components/KeyboardAvoidingScrollView";
import { editSchoolInfoDetailSchema } from "../../../../validation-schema";
import ErecMemberListDetails from "../../component/erec-member-list";
import Accordion from "../../../../components/Accordion";
import { useRoute,useFocusEffect } from "@react-navigation/native";
import { RootState } from "../../../../store/store";
import { useSelector } from "react-redux";
import LoaderComponent from '../../../../components/LoaderComponent';
import { useToast } from '../../../../contexts/ToastContext';
import { useCallback, useEffect } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import LottieView from 'lottie-react-native';
import { IMAGES } from '../../../../assets';
import { TableHeader, TableRow, TableText } from '../../../../components/table/custom-table';
import { MemberData, MemberListApiParams } from '../../../../api/endpoints/public-api/data-type';
import { statusBarHeight } from '../../../../utils/utils';
import { useGetMemberListApiQuery, useDeleteMemberApiMutation } from "../../../../api/endpoints/public-api/group-member-list";
 
 
const EditSchoolInfo: React.FC = () => {
    const { showToast } = useToast()
    const route = useRoute();
    const { schoolId } = route.params;
    //  console.log("Received schoolId:", schoolId);
   const [createSchoolInfo, { isCreatingLoading }] = useCreateSchoolInfoMutation();
    const {
  data: schoolData,
  error: schoolError,
  isLoading: isSchoolLoading,
  isFetching: isSchoolFetching,
  refetch: refetchSchoolData,
  isUninitialized: isSchoolUninitialized
} = useGetschoolsmemberListQuery(schoolId)
 
     const companyId = useSelector((state: RootState) => state.groupAdmin?.company_id);
    //  console.log("Member school Data:", schoolData);
 
    const scrollRef = useRef<ScrollView>(null);
    const erecAccordionRef = useRef<View>(null);
     const [expanded, setExpanded] = useState({
            schoolList: false,
            groupAdminInfo: false,
            erecMemberList: false,
          });
 
    const navigation = useNavigation();
    const [isEditStatus, setIsEditStatus] = useState(false);
    const [erecMemberListDetails, setErecMemberListDetails] = useState([])
 
// member list
 
 
  const isFilter = route?.params?.isFilter;
 
  const [onDataFilterSelected, setOnDateFilterSelected] = useState<boolean>(true);
  const [onSelectedIndex, setOnSelectedIndex] = useState<number | null>(null);
  const [filterListData, setFilterListData] = useState<TableRow[]>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedMemberDetails, setSelectedMemberDetails] = useState<MemberData | null>(null);
  const [filter, setFilter] = useState<MemberListApiParams['filtervalue']>('FilterStudent');
  const [apiParams, setApiParams] = useState<MemberListApiParams | null>(null);
  const didManuallySetApiParams = useRef(false);
 
  const dashboardData = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
  const findAccountType = dashboardData?.getGroupAccount?.account_type === 'college';
 
  // Check if refID and companyID are available before making the API call
  const shouldSkip = !apiParams?.refID || !apiParams?.companyID;
  const [deleteMember, { isLoading: deleteIsLoading, data: isDeleteMemberSuccess, isSuccess: isDeletedSuccess }] = useDeleteMemberApiMutation();
  const { data, isLoading, isSuccess, isFetching, refetch } = useGetMemberListApiQuery(shouldSkip ? skipToken : apiParams, {
      refetchOnFocus: false,
      refetchOnMountOrArgChange: true,
    });
 
 useFocusEffect(
  useCallback(() => {
    setOnDateFilterSelected(false);
    if (!didManuallySetApiParams.current && schoolData?.data) {
      const refID = schoolData.data.schoolDetails?.school_id.toString();
      const companyID = schoolData.data.adminInfo?.company_id;
      const accountType = 'district';
     
      if (refID && companyID) {
        const status = filter === 'FilterStudent' ? 'active' : 'inactive';
        setApiParams({
          companyID,
          accountType,
          refID,
          status,
          filtervalue: findAccountType ? null : filter
        });
      }
    }
  }, [schoolData, filter])
);
 
  useEffect(() => {
    if (isSuccess && data?.members) {
      const formattedResponse = data.members.map((item, index) => {
        const userName = `${item.m_first_name} ${item.m_last_name ?? ''}`;
        return {
          id: index + 1,
          other_data: item,
          rowValues: [userName, item.member_id ?? '', 'action'],
        };
      });
      setFilterListData(formattedResponse);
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
      const groupID = dashboardData?.isGroupAdmin?.group_admin_id;
      const apiBody = { delete_group_id: groupID, member_id: selectedMemberDetails.member_id };
      const deleteResponse = await deleteMember(apiBody).unwrap();
      // console.log(deleteResponse,"memberdeleteresponse===>>>")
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
    { id: 1, title: 'Student', values: 'FilterStudent' },
    { id: 2, title: 'Staff', values: 'FilterStaff' },
  ];
 
  const StudentTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Student Name',
      rowTextStyle: styles.rowTextStyle,
      key: 'student',
      renderCell: (rowData: any, rowIndex: number) => {
        //  console.log('Member data:', rowData.other_data);
        const findMeberId = rowData?.other_data?.member_id;
        const studentName = `${rowData?.other_data?.m_first_name ?? ''} ${rowData?.other_data?.m_last_name ?? ''}`.trim();
        // console.log('StudentTableHead: studentName:', rowData);
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => { navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true }); }}
          >
            <TableText style={styles.rowTextStyle} numberOfLines={1}>{String(studentName)}</TableText>
          </Pressable>
        );
      },
    },
    { id: 2, title: 'eREC ID', key: 'erac-id' },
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
      title: 'Member Name',
      key: 'member-name',
      renderCell: (rowData: any, rowIndex: number) => {
        const rowCell = rowData.rowValues[0];
        //  console.log('Member data:', rowData.other_data);
        const findMeberId = rowData?.other_data?.member_id;
        return (
          <Pressable
            style={{ width: '100%' }}
            onPress={() => navigation.navigate('SearchScreen', { searchQuery: findMeberId, type: 'member', isRedirection: true })}
          >
            <TableText style={styles.rowTextStyle} numberOfLines={1}>{String(rowCell)}</TableText>
          </Pressable>
        );
      },
    },
    {
      id: 2, title: 'Co-Member Name', key: 'co-name',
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
            <TableText style={styles.rowTextStyle} textAlign="center" numberOfLines={1}>{coMemberName}</TableText>
          </Pressable>
        );
      }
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
 
  if (schoolData?.data) {
    const refID = schoolData.data.schoolDetails.school_id.toString();
    const companyID = schoolData.data.adminInfo?.company_id;
    const accountType = 'district';
   
    if (refID && companyID) {
      const findStatus = data.values === 'FilterStudent' ? 'active' : 'inactive';
      setApiParams({
        refID,
        companyID,
        accountType,
        status: findStatus,
        filtervalue: findAccountType ? null : data.values
      });
    }
  }
};
 
 
 
  const onHandleDateFilter = () => {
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
    }
  };
//  console.log("formikstatecode==>>.", schoolData);
const formik = useFormik({
 
  enableReinitialize: true,
 
   initialValues: {
    schoolName: schoolData?.data.schoolDetails?.school_name || '',
    addressLine1: schoolData?.data.schoolDetails?.address_line_1 || '',
    addressLine2: schoolData?.data.schoolDetails?.address_line_2 || '',
    state: schoolData?.data.schoolDetails?.state_name|| '',
    city: schoolData?.data.schoolDetails?.city || '',
    zipCode: schoolData?.data.schoolDetails?.zip || '',
    zipCodeExt: schoolData?.data.schoolDetails?.zip_four_digit || '',
    primaryPhone: schoolData?.data.schoolDetails?.contact_phone || '',
    secondaryPhone: schoolData?.data.schoolDetails?.secondary_contact_phone || '',
    faxNumber: schoolData?.data.schoolDetails?.fax_number || '',
    websiteUrl: schoolData?.data.schoolDetails?.website || '',
    groupAdminCheckStatus: schoolData?.data.adminInfo?.notify_login === 1 ? true : false,
   
    // Group Admin Info
    firstName: schoolData?.data.adminInfo?.first_name || '',
    lastName: schoolData?.data.adminInfo?.last_name || '',
    emailAndUser: schoolData?.data.adminInfo?.email || '',
    adminPrimaryPhone: schoolData?.data.adminInfo?.phone || '',
    adminSecondaryPhone: schoolData?.data.adminInfo?.secondary_phone || '',
    selectedStateValues: schoolData?.data.schoolDetails?.state_code || '',
  },
  validationSchema: editSchoolInfoDetailSchema,
 
  onSubmit: async (values) => {
    // console.log("Form submitted:", values);
    const payload = {
    schoolname: values.schoolName,
    address_line1: values.addressLine1,
    address_line2: values.addressLine2,
    primary_state: values.selectedStateValues,
    primary_city: values.city,
    primary_zip_1: values.zipCode,
    primary_zip_2: values.zipCodeExt,
    primary_phone: values.primaryPhone,
    secondary_phone: values.secondaryPhone,
    fax_number: values.faxNumber,
    web_url: values.websiteUrl,
 
    admin_first_name: values.firstName,
    admin_last_name: values.lastName,
    email: values.emailAndUser,
    admin_primary_phone: values.adminPrimaryPhone,
    admin_secondary_phone: values.adminSecondaryPhone,
    notify_login: values.groupAdminCheckStatus ? 1 : 0,
   
      editSchoolId: schoolId,
      editCompanyId: companyId,
      editGroupUserId: schoolData?.data?.adminInfo?.user_id,
  };
// console.log("Payload for API:", payload);
  try {
    const response = await createSchoolInfo(payload).unwrap();
       if (response.status === "success") {
      //  console.log('Success:', response);
       showToast({ message: 'School information updated successfully', type: 'success' });
       navigation.goBack();
       }
  } catch (error) {
    console.error('Error:', error);
    showToast({ message: 'Failed to update school information', type: 'error' });
   
  }
  },
});
 
 
 
    return (
        <View style={styles.container}>
            <GradientBackground>
                <View style={styles.container}>
                    <View style={styles.headerContainer}>
                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <Icon type={'material'} name={"arrow-back"} size={30} color={colors.primary} />
                            </TouchableOpacity>
                            <CustomText
                                fontSize={18}
                                fontWeight={"bold"}
                                color={colors.black}
                                style={{ marginLeft: 12,marginVertical:5 }}
                                text={"Schools"}
                            />
                        </View>
                        <TouchableOpacity
                            style={{ alignContent: 'center', marginRight: 5 }}
                            onPress={() => { setIsEditStatus(!isEditStatus); }}
                        >
                            <Icon type={'feather'} name={"edit"} size={25} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView
                        ref={scrollRef}
                        style={{ flex: 1 }}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ padding: 16 }}
                    >
                        <KeyboardAvoidingScrollView>
                            <View style={{ flex: 1 }}>
                                <Accordion title={"School Information"} icon={"school-outline"} isExpanded={expanded.schoolList}
                                onToggle={() =>
                                setExpanded(prev => ({ ...prev, schoolList: !prev.schoolList }))
                                } >
                                <View style={styles.horizontalLine} />
                                    <View style={styles.accordionContainer}>
                                      <SchoolInfoDetails formik={formik} isEditable={isEditStatus} />
                                    </View>
                                </Accordion>
 
                                <Accordion title={"School Group Administrator Information"} icon={"account-outline"} isExpanded={expanded.groupAdminInfo}
                                onToggle={() =>
                                setExpanded(prev => ({ ...prev, groupAdminInfo: !prev.groupAdminInfo }))
                                } >
                                    <View style={styles.horizontalLine} />
                                    <View style={styles.accordionContainer}>
                                       <GroupAdminInfoDetails formik={formik} isEditable={isEditStatus} />
                                    </View>
                                </Accordion>
                           {!isEditStatus && (
                                <View ref={erecAccordionRef}>
                                    <Accordion
                                       
                                        icon={"account-group-outline"}
                                        title={"School’s eREC Members List"}
                                         isExpanded={expanded.erecMemberList}
                                        onToggle={() =>
                                        setExpanded(prev => ({ ...prev, erecMemberList: !prev.erecMemberList }))
                                        }
                                        onChange={(status: boolean) => {
                                            // console.log('@@@ GlobalAccordionComponent ====>>>>>>', status);
                                            if (!status) {
                                                setTimeout(() => {
                                                    const scrollNode = findNodeHandle(scrollRef.current);
                                                    const erecNode = findNodeHandle(erecAccordionRef.current);
                                                    if (scrollNode && erecNode) {
                                                        UIManager.measureLayout(erecNode, scrollNode,
                                                            (error) => {
                                                                // console.log("measureLayout error:", error);
                                                            },
                                                            (x, y) => {
                                                                scrollRef.current?.scrollTo({ y, animated: true });
                                                            }
                                                        );
                                                    }
                                                }, 300);
                                            }
                                        }}
                                    >
                                    <View style={styles.horizontalLine} />
                                        <View style={styles.accordionContainer}>
                                            {erecMemberListDetails && !erecMemberListDetails.length ? (
                                               <ErecMemberListDetails
                                                tableLoading={isLoading || isFetching}
                                                tableData={filterListData}
                                                dropdownDefaultValues={filter}
                                                dropdownData={DropdownDataList}
                                                filterText={!onDataFilterSelected ? 'New Members' : 'Clear filter'}
                                                filterCondition={filter}
                                                tableHead={StudentTableHead}
                                                onChangeDropdown={handleFilterChange}
                                                onSelectTextFilter={onHandleDateFilter}
                                                listEmptyTitle='Member list is empty'
                                                listEmptyDesc='You will see the Member list, Once you add it'
                                                />) : (
                                                <View style={styles.listEmptyContainer}>
                                                    <Icon type={'feather'} name={'user-minus'} color={colors.primary} size={50} />
                                                    <Text style={styles.memberListTextSty}>Members list is empty</Text>
                                                    <Text style={styles.eRECTextSty}>You will see the member list, Once they join in eREC</Text>
                                                </View>
                                            )}
                                        </View>
                                    </Accordion>
                                </View>
                              )}
                               
                            </View>
                        </KeyboardAvoidingScrollView>
                    </ScrollView>
                  {isEditStatus && (
                     <View style={styles.btnContainer}>
                                    <TouchableOpacity
                                        activeOpacity={0.5}
                                        style={styles.cancelBtnContStyle}
                                         onPress={() => {
                                        formik.resetForm(); 
                                        setIsEditStatus(false); 
                                        navigation.goBack(); }}
                                    >
                                        <Text style={styles.cancelBtnTextStyle}>Cancel</Text>
                                    </TouchableOpacity>

                                    {/* <TouchableOpacity
                                        disabled={!isEditStatus}
                                        activeOpacity={0.8}
                                        onPress={formik.handleSubmit}
                                        style={styles.saveBtnContStyle(false)}
                                    >
                                      
                                        <Text style={styles.saveBtnTextStyle(false)}>Save & Continue</Text>
                                    </TouchableOpacity> */}
                                    <TouchableOpacity
                                        disabled={!formik.isValid || !formik.dirty}
                                        
                                        activeOpacity={0.8}
                                        onPress={() => {
                                            // console.log("Save button pressed");
                                            formik.handleSubmit();
                                            // console.log(formik.errors);
                                        }}
                                        
                                        style={styles.saveBtnContStyle(!isEditStatus || formik.isSubmitting)}
                                        >
                                        <Text style={styles.saveBtnTextStyle(!isEditStatus || formik.isSubmitting)}>
                                            {formik.isSubmitting ? "Saving..." : "Save & Continue"}
                                        </Text>
                                        </TouchableOpacity>
                                </View>
                  )}

                </View>
                <LoaderComponent visible={isSchoolLoading || formik.isSubmitting} />

            </GradientBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
     horizontalLine: {
    height: 1,
      
   marginVertical: 2, 
    backgroundColor: '#ddd',
  },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 16,
    },
    headerContainer: {
        flexDirection: "row",
        justifyContent: 'space-between',
        alignItems: "center",
        padding: 16,
        marginTop: 40,
    },
    accordionContainer: {
       paddingTop: 2,  
        marginTop: 0,   
        backgroundColor: colors.white,
        paddingBottom: 0,
    },
    btnContainer: {
        gap: 15,
        marginHorizontal: 10,
        marginBottom: 20,
        flexDirection: 'row',
        marginTop: 20
    },
    cancelBtnContStyle: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#767676',
        backgroundColor: colors.white
    },
    cancelBtnTextStyle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.black
    },
    //@ts-ignore
    saveBtnContStyle: (btnStatus: boolean) => {
        const btnBg = btnStatus ? '#d9d9d9' : colors.primary;
        const btnBorderColor = btnStatus ? colors.black_light2a : colors.primary;
        return {
            flex: 1,
            padding: 15,
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: btnBorderColor,
            backgroundColor: btnBg
        } as StyleProp<ViewStyle>
    },
    //@ts-ignore
    saveBtnTextStyle: (btnStatus: boolean) => {
        const btnColor = btnStatus ? colors.black_light2a : colors.white;
        return {
            fontSize: 17,
            fontWeight: 'bold',
            color: btnColor
        } as StyleProp<TextStyle>
    },
    listEmptyContainer: {
        // flex: 1,
        padding: 30,
        justifyContent: 'center',
        alignItems: 'center'
    },
    memberListTextSty: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colors.black,
        marginTop: 7,
    },
    eRECTextSty: {
        fontSize: 14,
        marginTop: 5,
        textAlign: 'center',
        fontWeight: '400',
        color: colors.black,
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
});

export default EditSchoolInfo;