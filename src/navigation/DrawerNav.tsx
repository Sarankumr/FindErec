import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { useDispatch } from 'react-redux';
import LoaderComponent from '../components/LoaderComponent';
import CustomDrawerContent from '../Drawer/CustomDrawer';
import { View } from 'react-native';

// ✅ Direct imports (lazy loading removed)
import HomeScreenMember from '../screens/homeScreens/HomeScreenMember';
import SearchScreen from '../screens/searchScreens/SearchScreen';
import SearchDetailView from '../screens/searchScreens/SearchDetailView';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import NotificationDetail from '../screens/notifications/NotificationDetail';

import AddMemberDetailsScreen from '../screens/authScreen/signUpScreens/AddMemberDetailsScreen';
import AddCoMemberDetailsScreen from '../screens/authScreen/signUpScreens/AddCoMemberDetailsScreen';
import AddChildMemberDetailsScreen from '../screens/authScreen/signUpScreens/AddChildMemberDetailsScreen';
import AddEmergencyContactsDetailsScreen from '../screens/authScreen/signUpScreens/AddEmergencyContactsDetailsScreen';
import SpecialAlertScreen from '../screens/authScreen/signUpScreens/SpecialAlertScreen';
import DisplaySettingsScreen from '../screens/authScreen/signUpScreens/DisplaySettingsScreen';
import GroupEmployerScreen from '../screens/authScreen/signUpScreens/GroupEmployerScreen';
import InformationSharingScreen from '../screens/authScreen/signUpScreens/InformationSharingScreen';
import AccountSummaryScreen from '../screens/authScreen/signUpScreens/AccountSummaryScreen';
import PaymentScreen from '../screens/paymentScreen/PaymentScreen';
import PaypalScreen from '../screens/paypalScreens/PaypalScreen';
import WelcomeScreen from '../screens/authScreen/myAccount/WelcomeScreen';
import EditChildMemberDetailsScreen from '../screens/authScreen/signUpScreens/EditChildMemberDetails';
import AddNewChildMemberDetails from '../screens/authScreen/signUpScreens/AddNewChildMemberDetails';
import MemberDetailViewScreen from '../screens/profileScreens/eRecMembers/MemberDetailViewScreen';
import CoMemberDetailViewScreen from '../screens/profileScreens/eRecMembers/CoMemberDetailViewScreen';
import ChildMemberDetailViewScreen from '../screens/profileScreens/eRecMembers/ChildMemberDetailViewScreen';
import EmergencyMemberContactsDetailScreen from '../screens/profileScreens/EmergencyContacts/EmergencyMemberContactsDetailScreen';
import GetAllMemberList from '../screens/public/module/group-user/pages/get-all-member';
import GetAllGroupUserList from '../screens/public/module/group-user/pages/get-all-group-user';
import MemberPostRegistration from '../screens/member/post-register/member-post-registraction';
import CoMemberPostRegistration from '../screens/member/post-register/comember-post-registraction';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const AppStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      detachPreviousScreen: true,
    }}
  >
    <Stack.Screen name="Home" component={HomeScreenMember} />
    <Stack.Screen name="Search" component={SearchScreen} />
    <Stack.Screen name="SearchDetailView" component={SearchDetailView} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="NotificationDetail" component={NotificationDetail} />

    {/* Auth & Member screens */}
    <Stack.Screen name="member" component={MemberPostRegistration} />
    <Stack.Screen name="coMember" component={CoMemberPostRegistration} />
    <Stack.Screen name="childMember" component={AddChildMemberDetailsScreen} />
    <Stack.Screen name="emergencyContact" component={AddEmergencyContactsDetailsScreen} />
    <Stack.Screen name="specialAlert" component={SpecialAlertScreen} />
    <Stack.Screen name="displaySetting" component={DisplaySettingsScreen} />
    <Stack.Screen name="groupEmployer" component={GroupEmployerScreen} />
    <Stack.Screen name="infoSharing" component={InformationSharingScreen} />
    <Stack.Screen name="accountSummary" component={AccountSummaryScreen} />
    <Stack.Screen name="paymentScreen" component={PaymentScreen} />
    <Stack.Screen name="PaypalScreen" component={PaypalScreen} />
    <Stack.Screen name="welcomeScreen" component={WelcomeScreen} />
    <Stack.Screen name="EditChildMember" component={EditChildMemberDetailsScreen} />
    <Stack.Screen name="AddNewChildMemberDetails" component={AddNewChildMemberDetails} />
    <Stack.Screen name="MemberDetailView" component={MemberDetailViewScreen} />
    <Stack.Screen name="CoMemberDetailView" component={CoMemberDetailViewScreen} />
    <Stack.Screen name="ChildMemberDetailView" component={ChildMemberDetailViewScreen} />
    <Stack.Screen name="EmergencyMemberContactsDetail" component={EmergencyMemberContactsDetailScreen} />
    <Stack.Screen name="MemberList" component={GetAllMemberList} />
    <Stack.Screen name="PublicSchoolGroupUser" component={GetAllGroupUserList} />
  </Stack.Navigator>
);

const DrawerNavigator: React.FC = () => {
  const dispatch = useDispatch();

  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        drawerStyle: {
          backgroundColor: '#800020',
          width: 330,
        },
      }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen name="Main" component={AppStack} />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
