import React from "react";
import { StyleSheet, Text, View } from "react-native";
import CustomTable, { TableHeader, TableRow } from "../../../components/table/custom-table";
import { colors } from "../../../themes/theme";

export interface DashboardAdministratorListProps {
    onCellPress?: (rowData: TableRow, rowIndex: number) => void;
    tableHead: TableHeader[];
    tableData: TableRow[];
}


const DashboardPaymentHistory: React.FC<DashboardAdministratorListProps> = ({
    tableHead,
    tableData,
    onCellPress = () => { },
 }) => {

    return (
        <View style={styles.container}>
            <CustomTable
                tableHead={tableHead}
                tableData={tableData}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        // paddingHorizontal: 5,
    },
    paymentTableDetailsColom: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '500',
        color: colors.primary,
        marginHorizontal: 10,
        textDecorationLine: 'underline',
    },
    statusTextStyle: {
        textAlign: 'left',
        fontSize: 13,
        fontWeight: '500',
        color: '#0e842e',
    },
    rowContainerStyle: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'flex-start',
        justifyContent: 'flex-start'
    },
})
export default DashboardPaymentHistory;