import React from "react";
import { Alert, Dimensions, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import GradientBackground from "../../../../components/GradientBackground";
import { useNavigation } from "@react-navigation/native";
import {useState,useEffect} from "react";
import CustomText from "../../../../components/CustomText";
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { Icon } from "react-native-elements";
import GlobalAccordionComponent from "../../../../components/GlobalAccordionComponent";
import CustomSearchBar from "../../../../components/CustomSearchBar";
import Pagination from "../../../../components/table/pagination";
import CustomTable from "../../../../components/table/custom-table";
import MainCustomButton from "../../../../components/mainButtonComponents/MainCustomButton";
import { useGetSchoolsListQuery ,useEnableDisableSchoolMutation } from "../../../../api/Groupendpoints/Schoolsapi";
import Accordion from "../../../../components/Accordion";
import LoaderComponent from "../../../../components/LoaderComponent";
import { Modal as CustomAlertModal } from '../../../homeScreens/component/CustomAlert';
import { API_URLS } from "../../../../utils/apiUrls";
import DownloadPDF from "../../../download-document/download-pdf";
import { useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CustomModal from "../../../../components/CustomModal";
import Ionicon from "react-native-vector-icons/Ionicons";
import { RootState } from "../../../../store/store";
import { colors, fontSize } from "../../../../themes/theme";
import { Linking } from 'react-native';
import { useToast } from '../../../../contexts/ToastContext';
import { downloadFile, DocumentDirectoryPath } from 'react-native-fs';

const SchoolInfo: React.FC = () => {
     const { showToast } = useToast()
   const { data, error, isLoading:isGetloading, isFetching, refetch, isUninitialized } = useGetSchoolsListQuery();
   const [enableDisableSchool, { isLoading: toggleLoading }] = useEnableDisableSchoolMutation();
   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const isFocus = useIsFocused();
    const [searchTerm, setSearchTerm] = useState('');
    const [confirmToggleVisible, setConfirmToggleVisible] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState<any>(null);
    // const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
    const [filteredData, setFilteredData] = useState([]);
    const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
    const [isDownloadUrl, setIsDownloadUrl] = useState('');
    const [isPDFdownloadName, setIsPDFdownloadName] = useState('district_members');
    const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
  
    const userData = useSelector((state: any) => state.userData);
   
   const navigation = useNavigation<any>(); 

       const handleSearch = (text: string) => {
        setSearchTerm(text);
          setCurrentPage(1);
        if (text === '') {
            setFilteredData([]);
        } else {
            const filtered = data?.data.getSchoolList.filter(school => 
                school.school_name.toLowerCase().includes(text.toLowerCase())
            ) || [];
            setFilteredData(filtered);
        }
    };
    const handleEdit = (schoolData: any) => {
    navigation.navigate("EditSchoolInfo", { 
        schoolId: schoolData.school_id
    });
};



 
const companyId = useSelector((state: RootState) => state.groupAdmin.company_id);

// console.log("company id :",companyId)

    const [expanded, setExpanded] = useState({
        schoolList: false,
      });

    const [toggleSwitch, setToggleSwitch] = React.useState(false);
    const [toggleStates, setToggleStates] = React.useState<boolean[]>([false, false]);
 

const handleToggle = async (index: number) => {
  const school = paginatedData[index];
  const schoolId = school.school_id;
  const currentStatus = school.enabled === "1";

  try {
    const payload = {
      delete_id: schoolId,
      delete_status: currentStatus ? 0 : 1,
    };

    const response = await enableDisableSchool(payload).unwrap();

    if (response.status === true) {
      refetch(); 
    } else {
      Alert.alert("Error", response.message || "Failed to update school status");
    }
  } catch (err) {
    Alert.alert("Error", "Something went wrong while updating the status.");
  }
};

const onConfirmToggle = async () => {
  if (!selectedSchool) return;

  const payload = {
    delete_id: selectedSchool.school_id,
    delete_status: selectedSchool.enabled === "1" ? 0 : 1,
  };

  try {
    const response = await enableDisableSchool(payload).unwrap();
    if (response.status) {
      refetch();
      setConfirmToggleVisible(false);
    } else {
      Alert.alert("Error", response.message || "Failed to update school status");
    }
  } catch (error) {
    Alert.alert("Error", "Something went wrong.");
  }
};

const ITEMS_PER_PAGE = 10; // Add this constant near your other state declarations

// ... (other code remains the same until the pagination calculation)


const unsortedData = searchTerm && filteredData.length ? filteredData : data?.data.getSchoolList || [];
const currentData = [...unsortedData].sort((a, b) => a.school_name.localeCompare(b.school_name));

const totalItems = currentData.length;
const startEntry = (currentPage - 1) * ITEMS_PER_PAGE + 1;
const endEntry = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);
const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
const paginatedData = currentData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
);

    const tableHead = [
    { 
        title: 'School Name',
        
        headerContainerStyle: styles.headerContainerStyle,
        rowContainerStyle: styles.rowContainerStyle,
        renderCell: (rowData, rowIndex) => {
      return (
        <TouchableOpacity onPress={() => handleEdit(rowData.originalData)}>
          <Text style={styles.rowTextStyle}> {rowData.rowValues[0].toUpperCase()}</Text>
        </TouchableOpacity>
      );
    }
        
    },
    {
        title: 'Action',
        headerContainerStyle: styles.headerContainerStyle2,
        rowContainerStyle: styles.rowContainerStyle2,
        renderCell: (rowData: any, rowIndex: number) => {
            const isEnabled = rowData.enabled === "1";
            return (
                 <View style={styles.toggleContainer}>
                   <TouchableOpacity
                    disabled={toggleLoading}
                    activeOpacity={0.8}
                   onPress={() => {
                        setSelectedSchool(rowData.originalData);
                        setConfirmToggleVisible(true);
                        }}
                    >
                    <Icon
                        type="material-community"
                       name={isEnabled ? "toggle-switch" : "toggle-switch-off"}
                       size={43}
                       color={isEnabled ? colors.primary : colors.black_light2a}
                    />
                    </TouchableOpacity>

                </View>
            )
        },
    },
];

    const tableData = paginatedData.map(school => ({
    id: school.school_id,
    rowValues: [school.school_name],
    enabled: school.enabled,
    originalData: school  
}));
  useFocusEffect(
        React.useCallback(() => {
            if (isFocus && !isUninitialized) {
                // console.log('Screen focused, triggering refetch...');
                refetch();
            }
        }, [isFocus, refetch, isUninitialized])
    );

    
const downloadExcelFile = async () => {
  try {
    const baseUrl= API_URLS.BASE_URL;
    const downloadUrl = `${baseUrl}group/erec-district-school-members/${companyId}`;
    
   
    const supported = await Linking.canOpenURL(downloadUrl);
    
    if (supported) {
      await Linking.openURL(downloadUrl);
       showToast({ type: 'Success Downloaded Successfully', });
    } else {
     
      showToast({ type: 'Could not open the download link', });
    }
  } catch (error) {
    
    showToast({ type: 'Failed to download the file.', });
  }
};
    return (
        <View style={styles.container}>
            <GradientBackground>
                <View style={styles.container}>
                    <View style={styles.headerContainer}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon type={'material'} name="arrow-back" size={30} color={colors.primary} />
                        </TouchableOpacity>
                        <CustomText
                            style={{ marginLeft: 12 }}
                            text="Schools"
                            fontSize={18}
                            fontWeight="bold"
                            color={colors.black}
                        />
                    </View>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ padding: 16 }}
                        style={{ flex: 1 }}
                    >
                        <View style={{ flex: 1 }}>
                          
                             <View style={styles.card}>
                                            <View style={{ flexDirection: 'row' ,marginBottom:15}}>
                                              <Icon name={'school'} type={'material'} size={29} color={'brown'} />
                                              <CustomText text={'Schools list'} fontSize={18} fontWeight={'bold'} style={{ marginLeft: 12, marginTop: 4 }} />
                                            </View>
                                <View style={styles.horizontalLine} />
                                <View style={styles.accordionContainer}>
                                   <CustomSearchBar 
                                    placeholder={"Find School Name"}
                                    onChangeText={handleSearch}
                                    value={searchTerm}
                                />
                                  <View style={styles.totalInfoContainer}>
                                    <Text style={styles.totalInfoTextStyle}>Total Active Memberships: {data?.data.totalActiveMembership}</Text>
                                    <Text style={styles.totalInfoTextStyle}>Total Schools in the District: {data?.data.getSchoolList.length || 0}</Text>
                                   <TouchableOpacity  onPress={() => setIsDownloadModalVisible(true)}>
                                    <Text style={styles.memberTextStyle}>Download District Members</Text>
                                  </TouchableOpacity>

                                </View>

                                    <View style={{ marginTop: 16 }}>
                                     <CustomTable
                                    tableHead={tableHead}
                                    tableData={tableData}
                                    loading={isGetloading ? false : isFetching ? true : false}
                                    rowTextStyle={() => styles.rowTextStyle}
                                    onRowPress={(rowData: any) => {
                                        // console.log("Row pressed - full data:", rowData);
                                        navigation.navigate("EditSchoolInfo", {
                                            schoolData: rowData.originalData
                                        });
                                    }}
                                        
                                    />

                                    </View>
                                   <View style={styles.pagenationContainer}>
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        totalEntries={totalItems}
                                        onPageChange={setCurrentPage}
                                        entriesContainerStyle={{ display: 'none' }}
                                    />
                                    <Text style={styles.showEntTextStyle}>
                                        Showing {
                                            (currentPage - 1) * ITEMS_PER_PAGE + 1
                                        } to {
                                            Math.min(currentPage * ITEMS_PER_PAGE, totalItems)
                                        } of {totalItems} entries
                                    </Text>
                                    </View>
                                    <View style={{}}>
                                        <MainCustomButton
                                            title="Add New School"
                                            style={styles.CustomButton2Style}
                                            onPress={() => { navigation.navigate("AddNewSchoolInfo") }}
                                        />
                                    </View>
                                </View>
                            </View>
                            {/* </Accordion> */}
                            <CustomAlertModal
                                visible={confirmToggleVisible}
                                title="Confirm Action"
                                body={
                                    <View style={{marginHorizontal:15,marginBottom:10}}>
                                    <Text>
                                        Are you sure you want to{" "}
                                        <Text style={{ fontWeight: "bold" }}>
                                            {selectedSchool?.enabled === "1" ? "disable" : "enable"}
                                        </Text>{" "}
                                        <Text style={{ fontWeight: "bold" }}>
                                            {selectedSchool?.school_name}
                                        </Text>
                                        ?
                                    </Text>
                                    </View>
                                }

                                actions={[
                                    { label: 'Cancel', onPress: () => setConfirmToggleVisible(false) },
                                    { label: 'Yes, Confirm', onPress: onConfirmToggle, type: 'default' },
                                ]}
                                onClose={() => setConfirmToggleVisible(false)}
                            />

                        </View>
                    </ScrollView>
                </View>
                <CustomModal
                    visible={isDownloadModalVisible}
                    onClose={() => setIsDownloadModalVisible(false)}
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

   
    <View style={styles.downloadBtnContainerStyle}>
        <CustomText
            text={'Download list of all members under your district schools'}
            color={colors.white}
            fontSize={fontSize.base}
            fontWeight={'bold'}
        />
        <MainCustomButton
            title={'Download'}
            backgroundColor={colors.white}
          onPress={() => downloadExcelFile()}  
            style={{ paddingVertical: 6, paddingHorizontal: 10 }}
            textStyle={{ color: colors.primary, fontSize: fontSize.base }}
        />
    </View>

    
  
</CustomModal>

<DownloadPDF
    PdfURL={isDownloadUrl}
    isInvite={true}
   
    isScreen={false}
    isVisible={isDownloadPdfModalVisible}
    downloadFileName={isPDFdownloadName}
    onClose={() => setIsDownloadPdfModalVisible(false)}
/>

                                        <LoaderComponent visible={isGetloading} />
                                    </GradientBackground>
                                </View>
                            );
                            }

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 16,
    },
     toggleContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        width: '100%', 
        // alignSelf:'center',
       
    },
     card: {
   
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
    CustomButton2Style: {
    marginTop: 20,
    backgroundColor: colors.primary,
    paddingVertical: 17,
    borderRadius: 10,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    
  },
    showEntTextStyle: {
        fontSize: 16,
        color: colors.black_light2a,
        fontWeight: "500",
        textAlign: "right",
        marginTop: 8,
        marginHorizontal: 35,
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        marginTop: 40,
    },
    headerContainerStyle:{
        flex: 5, 
        paddingHorizontal:12
    },
    headerContainerStyle2:{
        flex: 2,
       
    },

    accordionContainer: {
        // flex: 1,
        marginVertical: 16,
        backgroundColor: colors.white,
    },
    horizontalLine: {
    height: 1,
    marginBottom:7,
    backgroundColor: '#ddd',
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
    totalInfoContainer: {
        marginTop: 16,
        gap: 15,
    },
    totalInfoTextStyle: {
        fontSize: 16,
        color: colors.black_light2,
        fontWeight: "bold",
    },
    memberTextStyle: {
        fontSize: 16,
        color: colors.primary,
        fontWeight: "bold",
        textDecorationLine: "underline",
        textDecorationColor: colors.primary,
        textDecorationStyle: "solid",
    },
    pagenationContainer: {
        // width: Dimensions.get("window").width * 0.9,
        marginTop: 16,
    },
    rowTextStyle: {
        textDecorationLine: "underline",
        color: colors.primary,
        textDecorationStyle: "solid",
        fontSize: 12,
        flexShrink: 1,
        paddingLeft: 8,
        fontWeight: "bold",
    },
     rowContainerStyle: {
        flex: 5,
        paddingVertical: 0,  
        paddingHorizontal: 0,
        height: 40,         
        alignItems: 'flex-start',
       
    },
     rowContainerStyle2: {
        flex: 2,
        paddingVertical: 0,  
        paddingHorizontal: 0,
        height: 40, 
        alignItems: 'center',
        justifyContent: 'center',  
    },
});

export default SchoolInfo;