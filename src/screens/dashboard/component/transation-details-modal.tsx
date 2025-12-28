import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import Ionicons from 'react-native-vector-icons/Ionicons';
import MeterialIcone from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomTable, { TableHeader, TableRow } from "../../../components/table/custom-table";
import moment from "moment";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import { useOnGetTransactionDetailsQuery } from "../../../api/endpoints/public-api/publicHomePageApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { CompanyData, TransactionDetails, TransactionResponse } from "../../../api/endpoints/public-api/data-type";



export interface PaymentDetails {
    id: number;
    order_id: string;
    order_status: string;
    payer_id: string;
    payer_name: string;
    payer_email: string;
    payer_country: string;
    paid_amount: string;
    paid_amount_currency: string;
    transaction_id: string;
    transaction_status: string;
    payment_source: string;
    item_number: string;
    item_name: string;
    item_price: string;
    item_price_currency: string;
    first_name: string;
    last_name: string;
    member_id: string | null;
    group_name: string;
    group_id: string;
    type: string;
    bill_id: string;
    bill_type: string;
    bill_amount: string;
    tax_percent: string | null;
    app_charge: string | null;
    pay_type: string;
    created_by: string | null;
    updated_by: string | null;
    created_dt: string; // ISO 8601 date string
    updated_dt: string; // ISO 8601 date string
}

interface TransactionDetailsModalProps {
    visible: boolean;
    onClose: () => void;
    data: PaymentDetails;
}


const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
    visible,
    onClose,
    data = {}
}) => {

    const token = useSelector((state: RootState) => state.auth.token);
    const shouldSkip = !data?.id || !token;
    const { data: transactionData, isLoading } = useOnGetTransactionDetailsQuery(shouldSkip ? skipToken : data?.id, {
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true,
    })
    const transactionDetails = transactionData?.data?.transactionDetails


    // Table Head
    const transactionTableHead: TableHeader[] = [
        {
            id: 1,
            key: 'details',
            title: 'Details',
            rowTextStyle: styles.tableCell,
            rowContainerStyle: styles.tableRow
        },
        {
            id: 2,
            key: 'overviewInformation',
            title: 'Overview Information',
            rowTextStyle: styles.tableCell,
            rowContainerStyle: styles.tableRow
        },
    ];



    const totalAmountPaied = (
        parseFloat(transactionDetails?.base_cost ?? '0') +
        (transactionDetails?.proCharges ?? 0) +
        (transactionDetails?.totalTax ?? 0)
    ).toFixed(2);

    const baseCost = parseFloat(transactionDetails?.base_cost ?? '0');
    const totalTax = parseFloat(transactionDetails?.totalTax ?? '0');
    const calculatedTaxPercent = baseCost
        ? Math.round((totalTax / baseCost) * 100)
        : 0;

    const proCharges = parseFloat(transactionDetails?.proCharges ?? '0');
    const calculatedProcessingPercent = baseCost
        ? Math.round((proCharges / baseCost) * 100)
        : 0;
        
    // Table Data
    const transactionTableData: TableRow[] = [
        { id: 1, rowValues: ['School Name', String(transactionDetails?.group_name ?? '')] },
        { id: 2, rowValues: ['Payment Purpose', transactionDetails?.pay_purpose ?? ''] },
        // { id: 3, rowValues: ['Regulatory Basis', transactionDetails?.regular_basis ?? ''] },
        // { id: 4, rowValues: ['Total Members', transactionDetails?.total_members ?? ''] },
        { id: 5, rowValues: ['Base Cost', transactionDetails?.base_cost ? `$${transactionDetails?.base_cost}` : ''] },
        {
            id: 6,
            rowValues: [
                `Tax (${calculatedTaxPercent}%)`,
                totalTax ? `$${totalTax}` : '',
            ],
        },
        {
            id: 7,
            rowValues: [
                `Application Charges (${calculatedProcessingPercent}% Processing Fee)`,
                proCharges ? `$${proCharges}` : '',
            ],
        },
        { id: 8, rowValues: ['Total Amount Paid to eREC', totalAmountPaied ? `$${totalAmountPaied}` : ''] },
        { id: 9, rowValues: ['Payment Done Via', transactionDetails?.paid_via ?? ''] },
        { id: 10, rowValues: ['Transaction Date & Time', transactionDetails?.date_time ?? ''] },
        { id: 11, rowValues: ['Transaction ID', transactionDetails?.trans_id ?? ''] },
    ];


    return (
        <Modal
            transparent
            visible={visible}
            onRequestClose={onClose}
            animationType={"slide"}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <MeterialIcone name={"currency-usd"} size={24} color={"#c62828"} />
                            <Text style={styles.headerTitle}>Transaction Details</Text>
                        </View>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name={"close-circle"} size={24} color={"#000"} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.horizontalLine1} />

                    {/* Table */}
                    <ScrollView>
                        <CustomTable
                            loading={isLoading}
                            tableData={transactionTableData}
                            tableHead={transactionTableHead}
                        />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        width: '100%',
        maxHeight: '90%',
    },
    horizontalLine1: {
    height: 1,
    backgroundColor: '#ddd',
  },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        marginTop: 5
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#000',
    },
    tableRow: {
        paddingVertical: 10,
        alignItems: 'flex-start'
    },
    tableCell: {
        textAlign: 'left',
        color: '#000',
        fontSize: 13,
        marginHorizontal: 10,
        // textTransform: 'capitalize'
    },
});

export default TransactionDetailsModal;
