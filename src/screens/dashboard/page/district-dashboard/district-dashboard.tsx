import React, { useState } from "react";
import { Dimensions, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import GradientBackground from "../../../../components/GradientBackground";
import HeaderMenuLogo from "../../../../components/HeaderMenuLogo";
import HeaderMenuSearch from "../../../../components/HeaderMenuSearch";
import { colors } from "../../../../themes/theme";
import CustomText from "../../../../components/CustomText";
import MainCustomButton from "../../../../components/mainButtonComponents/MainCustomButton";
import Carousel from "react-native-reanimated-carousel";
import DotIndicator from "../../../../components/DotIndicator";
import DashboardBannerCard from "../../component/dasboard-banner-card";
import DashboardGroupDetails from "../../component/dashboard-group-details";
import GlobalAccordionButton from "../../../../components/HomePageAccordion";
import DashboardGroupPlanDetails from "../../component/dashboard-group-plan-details";
import DashboardAdministratorList from "../../component/dashboard-administrator-list";
import DashboardGeneralInfo from "../../component/dashboard-general-info";
import DashboardPaymentHistory from "../../component/dashboard-payment-history";
import DashboardMenu, { MenuItem } from "../../component/dashboard-menu";
import TrancationStatus from "../../component/trancation-status";

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');


const DistrictDashboard: React.FC = () => {

    const [currentIndex, setCurrentIndex] = useState(0);
    const dotCount = 3;



    const Banner_Array = [
        {}
    ]

    const data = [
        {
            id: 1,
            title: 'Did you know?',
            detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
        },
        {
            id: 2,
            title: 'Did you know?',
            detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
        },
        {
            id: 3,
            title: 'Did you know?',
            detail: 'Earn reward points & get Discounts Up to 20% at the time of Renewal',
        },
    ];


    const GroupDetailsArray = [
        { label: 'Group Name', value: 'Bronx High School' },
        { label: 'eREC Group ID', value: '999999' },
        { label: 'Account Status', value: 'Active - Premium', status: 'active' },
        { label: 'Last Sign in', value: '01/02/2025' },
        { label: 'Account Type', value: 'School - Public' },
        { label: 'Expiration Date', value: '01/02/2025', status: 'expired' },
    ];

    const GroupPlanDetailsArray = [
        { label: 'Plan / Promotion', value: 'Promotion' },
        { label: '', value: '12 Months - Max, 1000 Members' },
        { label: 'Active Membership', value: '180', status: 'expired' },
        { label: 'Available Memberships', value: '820', status: 'active' },
    ];

    const memberTablesData = [
        {
            tableHead: [
                { title: 'MEMBERS / ADMINISTRATORS / USERS', id: 1, key: "members", },
                { title: '', id: 2, key: "count", hideRowCell: true }
            ],
            tableData: [
                { id: 1, rowValues: ['Total Memberships', '10'] },
                { id: 2, rowValues: ['Child Members', '20'] },
                { id: 3, rowValues: ['Group Members', '10'] },
                { id: 4, rowValues: ['Administrators', '20'] },
                { id: 5, rowValues: ['Group Users', '10'] },
            ]
        },
    ];

    const activityTableData = [
        {
            tableHead: [
                { title: 'ACTIVITY', id: 1, key: "activity" },
                { title: '', id: 2, key: "count", hideRowCell: true }
            ],
            tableData: [
                { id: 6, rowValues: ['Pending Memberships', '10'] },
                { id: 7, rowValues: ['New Memberships (last 7 Days)', '20'] },
                { id: 8, rowValues: ['Deleted Memberships (last 7 Days)', '10'] },
            ]
        }
    ]
    const generalInfoData = [
        { label: "Primary Address", value: "Main Street, City Hall Park,\nAlbertville, AL - 12345" },
        { label: "Primary Phone Number", value: "890-908-0987" },
        { label: "Secondary Phone Number", value: "890-908-0987" },
        { label: "FAX Number", value: "890-908-0987" },
        { label: "Website URL", value: "www.school.com" },
    ];

    const menuItems: MenuItem[] = [
        { id: 1, label: "My User Information", icon: "account-outline" },
        { id: 2, label: "Administrator", icon: "account-group-outline" },
        { id: 3, label: "Group Users", icon: "account-supervisor-outline" },
        { id: 4, label: "General Information", icon: "alert-circle-outline" },
        { id: 7, label: 'School', icon: 'school'},
        { id: 5, label: "Member List", icon: "account-multiple" },
        { id: 6, label: "Account Summary", icon: "account-circle-outline" },
    ];

    const renderBannerItem = (item: any, index: number) => {
        return (
            <View key={index} style={{ marginRight: 30 }}>
                <DashboardBannerCard bannerData={item} />
            </View>
        )
    }

    return (
        <View style={{ flex: 1 }}>
            <GradientBackground>
                <View style={{ flex: 1 }}>
                    <View style={styles.container}>
                        <View style={styles.menuHeaderContainer}>
                            <HeaderMenuSearch
                                inputContainer={styles.inputContainer}
                                containerStyle={styles.headerMenuSearchContainer}
                            />
                        </View>
                        <ScrollView
                            style={styles.scrollContainer}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={{ flex: 1, marginHorizontal: 5 }}>
                                <View>
                                    <View>
                                        <Text style={styles.nameTextStyle}>Hi James,</Text>
                                        <Text style={styles.descTextStyle}>Welcome back to your eREC profile!</Text>
                                    </View>
                                    <View>
                                        {/* <Image 
                                            source={require('../../../../assets/images/onBoarding/')}
                                            style={{ }}
                                            /> */}
                                    </View>
                                </View>
                                <TrancationStatus type={"success"} message={""} />
                                <View style={{ height: screenWidth / 2.3, marginTop: 15 }}>
                                    <Carousel
                                        loop
                                        width={screenWidth}
                                        height={screenWidth / 2}
                                        autoPlay={true}
                                        data={data}
                                        scrollAnimationDuration={3000}
                                        onSnapToItem={index => setCurrentIndex(index)}
                                        renderItem={({ item, index }) => renderBannerItem(item, index)}
                                    />
                                </View>
                                <View style={{ alignItems: 'center' }}>
                                    <DotIndicator
                                        currentIndex={currentIndex}
                                        dotCount={dotCount}
                                        dotColor="transparent"
                                        activeDotColor={colors.primary}
                                        dotSize={10}
                                        dotSpacing={15}
                                    />
                                </View>
                                <View style={{ width: '100%', marginTop: 20, marginBottom: 100 }}>
                                    <GlobalAccordionButton
                                        title={"Group Basic Details"}
                                        icon={"star-circle-outline"}
                                        backgroundColor={"#3a3a3a"}
                                        textColor={colors.white}
                                        accordionContainer={styles.groupDetailsContainer}
                                    >
                                        <DashboardGroupDetails
                                            groupDetails={GroupDetailsArray}
                                            buttonArray={[
                                                { label: "Invite New eREC Members", buttonText: "Invite Now", onPress: () => console.log('Invite') },
                                                { label: "Disable Account Temporarily", buttonText: "Disable", disable: true, onPress: () => console.log('Disable') },
                                            ]}
                                        />
                                    </GlobalAccordionButton>

                                    <GlobalAccordionButton
                                        title="Group Plan"
                                        icon="account-outline"
                                        textColor={colors.black}
                                        backgroundColor={colors.white}
                                    >
                                        <View>
                                            <TrancationStatus 
                                                type={'warning'} 
                                                children={<>
                                                    <Text style={styles.text}>{'Pay your Balance Due of $4500.00'}</Text>
                                                </>} 
                                            />
                                            
                                            <View>
                                                <Text style={styles.payementTextStyle}>
                                                    Need Help on Payments? Contact Support team: {'\n'}
                                                    <Text style={styles.payementNumberSty}>888-514-eREC (3732)</Text>
                                                </Text>
                                            </View>
                                            
                                            <DashboardGroupPlanDetails
                                                groupPlanDetails={GroupPlanDetailsArray}
                                                actionButttonList={[
                                                    { label: "Invite New eREC Members", buttonText: "Invite Now", onPress: () => console.log('Invite') },
                                                    { label: "Want to add more members \nin your group?", buttonText: "Disable", disable: true, active: true, onPress: () => console.log('Disable') },
                                                ]}
                                                activityTableData={memberTablesData}
                                                memberTableData={activityTableData}
                                            />
                                        </View>
                                    </GlobalAccordionButton>

                                    <GlobalAccordionButton
                                        title="Administrator List"
                                        icon="account-group-outline"
                                        textColor={colors.black}
                                        backgroundColor={colors.white}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardAdministratorList />
                                        </View>
                                    </GlobalAccordionButton>

                                    <GlobalAccordionButton
                                        title="General Information"
                                        icon="map-marker-outline"
                                        textColor={colors.black}
                                        backgroundColor={colors.white}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardGeneralInfo generalInfoData={generalInfoData}/>
                                        </View>
                                    </GlobalAccordionButton>

                                    <GlobalAccordionButton
                                        title="Payment History"
                                        icon="currency-usd"
                                        textColor={colors.black}
                                        backgroundColor={colors.white}
                                    >
                                        <View style={{ paddingBottom: 20 }}>
                                            <DashboardPaymentHistory />
                                        </View>
                                    </GlobalAccordionButton>

                                    <View>
                                        <DashboardMenu
                                            menuItems={menuItems} 
                                            onSelectedMenuAction={(item) => {
                                                // console.log('Selected Menu:', item.label);
                                            }}
                                        />
                                    </View>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </GradientBackground>
        </View>
    )
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
        // padding: 16,
        paddingHorizontal: 10
    },
    menuHeaderContainer: {
        marginTop: 60
    },
    headerMenuSearchContainer: {
        // flex: 1,
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        flex: 1,
        paddingHorizontal: 10,
        elevation: 2, // Shadow on Android
        shadowColor: '#000', // Shadow on iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    nameTextStyle: {
        fontSize: 18,
        marginTop: 20,
        fontWeight: '600',
        color: colors.black
    },
    descTextStyle: {
        fontSize: 14.5,
        marginTop: 2,
        fontWeight: '500',
        color: colors.black
    },
    groupDetailsContainer: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 2,
        // marginHorizontal:20
    },
    scrollContainer: {
        flex: 1,

    },
    text: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.black
    },
    payementTextStyle:{
        fontSize: 15,
        fontWeight: '600',
        marginTop: 10,
        marginBottom: 15,
        color: colors.black_light2a
    },
    payementNumberSty:{
        fontSize: 15,
        fontWeight: '600',
        color: colors.primary,
        textDecorationLine: 'underline'
    }
})

export default DistrictDashboard;