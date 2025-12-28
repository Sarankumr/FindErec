import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ScrollView
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../../../themes/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import GradientBackground from '../../../../components/GradientBackground';
import CustomText from '../../../../components/CustomText';
import MainCustomButton from '../../../../components/mainButtonComponents/MainCustomButton';
import { useNavigation } from '@react-navigation/native';
import CustomTable, { TableHeader, TableRow } from '../../../../components/table/custom-table';
import { Dropdown } from 'react-native-element-dropdown';

const OrganizationAdministratorList:React.FC = () => {


    const navigation = useNavigation();

    const tableHead: TableHeader[] = [
        { 
            id: 1, 
            key: 'details', 
            title: 'Admin Name', 
            rowTextStyle: styles.paymentTableDetailsColom, 
            rowContainerStyle: styles.rowContainerStyle,
            renderCell:(rowData, rowIndex) => {
                const cellData = rowData.rowValues;
                return(
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                        <Text style={styles.paymentTableDetailsColom}>{String(cellData[0])}</Text>
                        <Icon name="star" size={17} color={colors.primary} />
                    </View>
                )
            },
        },
        { id: 2, title: 'eREC Role', key: 'info', rowContainerStyle: styles.rowContainerStyle, },
    ];
    const tableData: TableRow[] = [
        { id: 1, rowValues: ['School Name', 'Brown High School'] },
        { id: 2, rowValues: ['Payment Purpose', 'Adding 1000 Members'] },
        { id: 3, rowValues: ['Regulatory Basis', 'U.S. financial regulations'] },
        { id: 4, rowValues: ['Total Members', '500'] },
        { id: 5, rowValues: ['Base Cost', '$200.00 (As per income calculations)'] },
        { id: 6, rowValues: ['Tax (7%)', '$14'] },
        { id: 7, rowValues: ['Processing Fee (2%)', '$4'] },
        { id: 8, rowValues: ['Payment Types', '💳 💳 💳 '] },
    ];

    return (
        <GradientBackground>
            {/* <View style={styles.topheader}>
                <Image source={require('../../../../assets/images/logoerec.png')} style={styles.logo} />
                <Icon name="menu" size={30} color={colors.primary} />
            </View> */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText text="Group User" fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                </View>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.card}>
                    <View style={styles.iconeContainer}>
                        <MaterialCommunityIcons name="account-group-outline" size={27} color='brown' />
                        <CustomText text="Administrators" fontSize={19} fontWeight="bold" color={colors.black} style={{ marginLeft: 6 }} />
                    </View>

                    <Text style={styles.starTextStyle}>A star (
                        <Icon name="star" size={17} color={colors.primary} />
                    ) indicates the Primary Administrator.</Text>
                    
                    <View style={styles.filterContStyle}>
                        <Text style={styles.filterTextStyle}>{'Filter user by:'}</Text>
                        <Dropdown
                            data={[]}
                            onChange={() => {}} 
                            labelField={''}
                            valueField={''}     
                            style={styles.filterDropdownStyle}                      
                        />
                    </View>

                    <View style={styles.tableContainer}>
                        <CustomTable
                            tableHead={tableHead}
                            tableData={tableData}
                            onCellPress={() => { }}
                        />
                    </View>

                <View style={styles.btnContainerStyle}>
                    <MainCustomButton
                        style={styles.btnStyle}
                        textStyle={styles.btnTextStyle}
                        backgroundColor={colors.primary}
                        title={'Add New Administrator'}
                        onPress={() => {
                            // console.log('Add New Group User button pressed');
                        }}
                    />
                </View>
                </View>
            </ScrollView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
    },
    header: {
        marginTop: 60,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    headerText: {
        marginLeft: 10,
    },
    topheader: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginTop: 60,
        marginHorizontal:16,
        // marginBottom: 10
    },
    logo: {
        marginRight: 17,
        width: '50%',
        height: '100%',
        resizeMode: 'cover',
    },
    paypal: {
        width: 60,
        height: 20,
        marginTop: 5,
        // alignItems:'center'
        marginLeft: 5,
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
    cell: {
        textAlign: 'left',
        padding: 8,
        color: colors.black,
        backgroundColor: '#f9f9f9',
    },
    row: {
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    amountRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        marginTop: 17,
        borderWidth: 0.7,
        backgroundColor: colors.black_light3,
        paddingHorizontal: 15,
        borderRadius: 10,
        borderColor: 'grey',
    },
    boldLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
    },
    boldValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.black,
    },
    paypalButton: {
        backgroundColor: '#FFC439',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    paypalText: {
        fontSize: 16,
        color: 'black',
        alignItems: 'center',
    },
    cardButton: {
        backgroundColor: 'black',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cardButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardIcon: {
        marginRight: 10,
    },
    cardText: {
        fontSize: 16,
        color: 'white',
    },
    goBackButton: {
        borderColor: 'black',
        borderWidth: 0.7,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    paymentMethTextStyle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
        color: colors.black,
        textAlign: 'center',
    },
    buttonGroupContainer: {
        gap: 12,
        marginTop: 15,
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
    filterTextStyle:{
        textAlign: 'left',
        fontSize: 17,
        fontWeight: '500',
        width: '40%',
        marginTop: 10,
        justifyContent: 'center',
        color: colors.black_light2,
    },
    filterContStyle:{
        width: '100%',
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
        marginHorizontal: 10,
        justifyContent: 'center'
    },
    filterDropdownStyle:{
        height: 40,
        width: '60%',
        padding: 10,
        paddingHorizontal: 15,
        borderRadius:10,
        borderWidth: 1,
        borderBottomWidth:1 ,
        marginRight: 20,
        borderColor: colors.black_light2a,
    },
    btnContainerStyle:{
        paddingTop: 20,
        paddingBottom: 10
    },
    btnStyle:{
        borderRadius: 10,
        paddingVertical: 15,
    },
    btnTextStyle: {
        color: colors.white,
        fontSize: 18,
        fontWeight: '600'
    },
    iconeContainer:{
        flexDirection: 'row',
        gap: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#E8E8E8',
        marginBottom: 10
    },
    starTextStyle:{
        color: colors.black,
        fontSize: 15,
        fontWeight: '500',
        marginVertical: 10
    }
});

export default OrganizationAdministratorList;