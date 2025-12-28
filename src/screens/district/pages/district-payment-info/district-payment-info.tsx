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
import { Table, Row, Rows } from 'react-native-table-component';
import { colors } from '../../../../themes/theme';
import GradientBackground from '../../../../components/GradientBackground';
import CustomText from '../../../../components/CustomText';
import MainCustomButton from '../../../../components/mainButtonComponents/MainCustomButton';
import { useNavigation } from '@react-navigation/native';

const DistrictPaymentInfo = ({ }) => {


    const navigation = useNavigation();

    const tableHead = ['Details', 'Overview Information'];
    const tableData = [
        ['School Name', 'Brown High School'],
        ['Payment Purpose', 'Adding 1000 Members'],
        ['Regulatory Basis', 'U.S. financial regulations'],
        ['Total Members', '500'],
        ['Base Cost', '$200.00 (As per income calculations)'],
        ['Tax (7%)', '$14'],
        ['Processing Fee (2%)', '$4'],
        ['Payment Types', '💳 💳 💳 '],
    ];

    return (
        <GradientBackground>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.topheader}>
                    <Image source={require('../../../../assets/images/logoerec.png')} style={styles.logo} />
                    <Icon name="menu" size={30} color={colors.primary} style={styles.hamburgerIcon} />
                </View>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={30} color={colors.primary} />
                    </TouchableOpacity>
                    <CustomText text="District Enrollment" fontSize={18} fontWeight="bold" color={colors.black} style={styles.headerText} />
                </View>

                <View style={styles.card}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name="attach-money" size={26} color='brown' />
                        <CustomText text="Payment Summary" fontSize={18} fontWeight="bold" style={{ marginLeft: 6 }} />
                    </View>

                    <View style={styles.tableContainer}>
                        <Table borderStyle={{ borderWidth: 1, borderColor: '#ddd' }}>
                            <Row data={tableHead} style={styles.tableHeader} textStyle={styles.headerCell} />
                            <Rows data={tableData} textStyle={styles.cell} style={styles.row} />
                        </Table>
                    </View>

                    <View style={styles.amountRow}>
                        <Text style={styles.boldLabel}>Amount Due:</Text>
                        <Text style={styles.boldValue}>$218.00</Text>
                    </View>

                    <CustomText text="Select Payment Method:" fontSize={16} fontWeight="bold" style={styles.paymentMethTextStyle} />


                <View style={styles.buttonGroupContainer}>
                    
                    <TouchableOpacity style={styles.paypalButton} onPress={() => navigation.navigate('Loading')}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={styles.paypalText}>Pay with</Text>
                            <Image source={require('../../../../assets/images/paypal.png')} style={styles.paypal} />
                        </View>
                    </TouchableOpacity>


                    <TouchableOpacity style={styles.cardButton}>
                        <View style={styles.cardButtonContent}>
                            <Icon name="credit-card" size={20} color="white" style={styles.cardIcon} />
                            <Text style={styles.cardText}>Debit or Credit Card</Text>
                        </View>
                    </TouchableOpacity>


                    <MainCustomButton
                        icon="arrow-back"
                        iconColor={colors.black}
                        title=" Go Back"
                        backgroundColor={colors.white}
                        onPress={() => navigation.goBack()}
                        style={styles.goBackButton}
                        textStyle={{ color: colors.black }}
                    />
                </View>
                </View>
            </ScrollView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerText: {
        marginLeft: 10,
    },
    topheader: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginVertical: 20,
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
        marginTop: 19,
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
        paddingHorizontal: 10,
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
    buttonGroupContainer:{
        gap: 12,
        marginTop: 15,
    }
});

export default DistrictPaymentInfo;