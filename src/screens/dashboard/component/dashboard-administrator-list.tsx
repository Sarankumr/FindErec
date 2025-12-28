import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import CustomTable, { TableHeader, TableRow } from "../../../components/table/custom-table";
import { colors, fontSize } from "../../../themes/theme";
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";



export interface DashboardAdministratorListProps {
    onCellPress?: (rowData: TableRow, rowIndex: number) => void;
    tableHead: TableHeader[];
    tableData: TableRow[];
    loading?: boolean;
}


const DashboardAdministratorList: React.FC<DashboardAdministratorListProps> = ({
    tableHead,
    tableData,
    loading = false,
    onCellPress = () => { },
}) => {


    // dashboard data from store
    const adminDashboard = useSelector((state: RootState) => state.groupAdmin.groupDashboard);
    const grouUserDashboard = useSelector((state: RootState) => state.groupUser.groupUserDashboard);
    const groupAdminDashboard = adminDashboard ?? grouUserDashboard;


    const publichomedata = groupAdminDashboard ?? {};
    const { getGroupAccount, isGroupAdmin, transaction } = publichomedata || {};

    const [listData, setListData] = React.useState(tableData);
    const [page, setPage] = React.useState(1);
    const [dropdownValues, setDropdownValues] = React.useState<'active' | 'inacitve'>('active');
  
    React.useEffect(() => {
        if (tableData.length > 0) {
            const checkStatus = dropdownValues === 'active' ? '1' : '0';
            let filteredData = tableData.filter((item) => item.other_data.status === checkStatus);

            const primaryAdmins = filteredData.filter(item => item.other_data.primary_admin === "1");
            const otherAdmins = filteredData
                .filter(item => item.other_data.primary_admin !== "1")
                .sort((a, b) => {
                    const nameA = String(a.rowValues[0] ?? '').toLowerCase();
                    const nameB = String(b.rowValues[0] ?? '').toLowerCase();
                    return nameA.localeCompare(nameB);
                });

            setListData([...primaryAdmins, ...otherAdmins]);
        }
    }, [tableData, dropdownValues]);




    const onChangeDropdown = (filterData: { value: 'active' | 'inactive' }) => {
        const checkStatus = filterData.value === 'active' ? '1' : '0';

        let filteredData = tableData.filter((item) => item.other_data.status === checkStatus);

        const primaryAdmins = filteredData.filter(item => item.other_data.primary_admin === "1");
        const otherAdmins = filteredData
            .filter(item => item.other_data.primary_admin !== "1")
            .sort((a, b) => {
                const nameA = String(a.rowValues[0] ?? '').toLowerCase();
                const nameB = String(b.rowValues[0] ?? '').toLowerCase();
                return nameA.localeCompare(nameB);
            });

        setListData([...primaryAdmins, ...otherAdmins]);
    };



    const FILTER = [
        { id: 1, title: 'Active', value: 'active' },
        { id: 2, title: 'Inactive', value: 'inactive' },
    ];

    return (
        <View>
            <Text style={styles.starTextStyle}>A star (
                <Icon name="star" size={15} color={colors.primary} />
                ) indicates the Primary Administrator.
            </Text>

            <View style={styles.filterContStyle}>
                <Text style={styles.filterTextStyle}>{'Filter user by:'}</Text>
                <Dropdown
                    placeholder={"Select type"}
                    placeholderStyle={styles.dropdownPlaceholderStyle}
                    style={styles.filterDropdownStyle}
                    containerStyle={styles.dropDownContainerStyle}
                    data={FILTER}
                    value={dropdownValues}
                    onChange={(item) => {
                        setDropdownValues(item.value);
                        onChangeDropdown?.(item);
                    }}
                    labelField={'title'}
                    valueField={"value"}
                    activeColor={colors.black_light2a}
                    itemTextStyle={styles.dropTextStyle}
                    selectedTextStyle={styles.dropdownSelectedTextStyle}
                />
            </View>
            {dropdownValues === 'inactive' && (
                <Text style={styles.inactiveNoteStyle}>
                    If font is red, that user has not logged on to eREC and entered a new password.
                </Text>
            )}

            <View style={styles.tableContainer}>
                <CustomTable
                    tableHead={tableHead}
                    tableData={listData}
                    hidePagination={false}
                    loading={loading}
                    onPageChange={(page) => { setPage(page); }}
                    currentPage={page}
                    onRowPress={(row, index) => { }}
                    onCellPress={(cell, row, col) => {
                        // console.log(`Cell pressed at row ${row}, col ${col} with value: ${cell}`);
                    }}
                />
            </View>
        </View>
    )
};



const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
    },
    inactiveNoteStyle: {
        fontSize: 14,
        //   color: 'red',
        marginTop: 10,
        marginBottom: 10,
        color: colors.black_light2a,
        fontWeight: '600',
        //   marginHorizontal: 10,
    },
    card: {
        marginVertical: 19,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    tableContainer: {
        marginTop: 12,
        borderRadius: 10,
        overflow: 'hidden',
    },
    tableHeader: {
        height: 40,
        backgroundColor: 'lightgrey',
    },
    headerCell: {
        textAlign: 'center',
        fontWeight: 'bold',
        color: colors.black,
    },
    starTextStyle: {
        color: colors.black,
        fontSize: 15,
        fontWeight: '500',
        marginVertical: 10
    },
    filterContStyle: {
        width: '100%',
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
        marginHorizontal: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },
    filterDropdownStyle: {
        height: 40,
        width: '55%',
        padding: 10,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderBottomWidth: 1,
        marginRight: 20,
        color: colors.black,
        borderColor: colors.black_light2a,
    },
    filterTextStyle: {
        textAlign: 'left',
        fontSize: 17,
        fontWeight: '500',
        width: '40%',
        marginTop: 10,
        justifyContent: 'center',
        color: colors.black_light2,
    },
    paymentTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '500',
        color: colors.primary,
        textDecorationLine: 'underline',
        // marginHorizontal: 10,
    },
    rowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 15,
        alignItems: 'flex-start',
        justifyContent: 'flex-start'
    },
    dropDownContStyle: {
        borderWidth: 1,
        borderColor: '#D9D9D9',
        padding: 10,
        borderRadius: 10,
        paddingHorizontal: 15,
        color: colors.black
    },
    dropDownMainContStyle: {
        gap: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 15,
        alignItems: 'center'
    },
    dropdownPlaceholderStyle: {
        fontSize: fontSize.lg,
        color: 'gray'
    },
    dropDownContainerStyle: {
        backgroundColor: colors.white,
        color: 'red',
    },
    dropTextStyle: {
        fontSize: fontSize.lg,
        color: colors.black
    },
    dropdownSelectedTextStyle: {
        fontSize: fontSize.lg,
        fontWeight: '500',
        color: colors.primary
    }
});


export default DashboardAdministratorList;