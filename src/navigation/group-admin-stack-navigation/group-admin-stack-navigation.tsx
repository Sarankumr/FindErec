import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import CustomDrawerContent from '../../Drawer/CustomDrawer';
import SearchScreen from '../../screens/searchScreens/SearchScreen';
import SearchDetailView from '../../screens/searchScreens/SearchDetailView';
import GroupAdminDashboard from '../../screens/dashboard/page/group-admin-dashboard/group-admin-dashboard';
import Administrator from '../../screens/public/module/group-admin/pages/get-all-administrator';
import Administratorcreatenew from '../../screens/public/module/group-admin/pages/add-administrator';
import Administratordelupdate from '../../screens/public/module/group-admin/pages/edit-administrator';
import PostAdminAccountSummary from '../../screens/public/module/group-admin/pages/post-account-summary';
import PostPaymentSummary from '../../screens/public/module/group-admin/pages/post-payement-summary';
import AdminGroupInfo from '../../screens/public/module/group-admin/pages/generl-info';
import GetAllGroupUserList from '../../screens/public/module/group-user/pages/get-all-group-user';
import AddNewGroupUser from '../../screens/public/module/group-user/pages/add-group-user';
import EditGroupUser from '../../screens/public/module/group-user/pages/edit-group-user';
import GetAllMemberList from '../../screens/public/module/group-user/pages/get-all-member';
import PostMyUserInfo from '../../screens/public/module/group-user/pages/group-my-user-info';
import GroupMemberList from '../../screens/public/module/group-user/pages/group-member-list';
import CustomList from '../../screens/public/module/group-user/pages/custom-list';
import SchoolInfo from '../../screens/school/pages/school-info/school-info';
import AddNewSchoolInfo from '../../screens/school/pages/add-new-school-info/add-new-school-info';
import EditSchoolInfo from '../../screens/school/pages/edit-school-info/edit-school-info';
import AddNewCustomList from '../../screens/public/module/group-user/pages/add-custom-list';
import EditCustomList from '../../screens/public/module/group-user/pages/edit-custom-list';


export type GroupUserStackParamList = {
  Home: undefined;
  SearchScreen: undefined;
  accountSummary: undefined;
  adminPayement: undefined;
  postAccountSummary: undefined
  SearchDetailView: { memberData: any };
  PostPaymentSummary: undefined;
};



// const Drawer = createDrawerNavigator<GroupUserStackParamList>();
const Stack = createStackNavigator();

const GroupAdminStack = () => (
  <Stack.Navigator initialRouteName={'GroupAdminDashboard'} screenOptions={{ headerShown: false, freezeOnBlur: true }}>
    <Stack.Screen name="GroupAdminDashboard" component={GroupAdminDashboard} />
    <Stack.Screen name="SearchScreen" component={SearchScreen} />
    <Stack.Screen name="SearchDetailView" component={SearchDetailView} />
    <Stack.Screen name="publicSchoolGroupUser" component={GetAllGroupUserList} />
    <Stack.Screen name="CreateNewGroupUser" component={AddNewGroupUser} />
    <Stack.Screen name="EditGroupUser" component={EditGroupUser} />
    <Stack.Screen name="memberList" component={GetAllMemberList} />
    <Stack.Screen name="Admin" component={Administrator} />
    <Stack.Screen name="Adminnew" component={Administratorcreatenew} />
    <Stack.Screen name="Admindelupdate" component={Administratordelupdate} />
    <Stack.Screen name="Postuserinfo" component={PostMyUserInfo} />
    <Stack.Screen name="GroupMemberList" component={GroupMemberList} />
    <Stack.Screen name="postAccountSummary" component={PostAdminAccountSummary} />
    <Stack.Screen name="AdminGroupInfo" component={AdminGroupInfo} />
    <Stack.Screen name="PostPaymentSummary" component={PostPaymentSummary} />
    <Stack.Screen name="customList" component={CustomList} />
    <Stack.Screen name="SchoolInfo" component={SchoolInfo} />
    <Stack.Screen name="AddNewSchoolInfo" component={AddNewSchoolInfo} />
    <Stack.Screen name="EditSchoolInfo" component={EditSchoolInfo} />
    <Stack.Screen name="AddNewCustomList" component={AddNewCustomList} />
    <Stack.Screen name="EditNewCustomList" component={EditCustomList} />
    {/* <Stack.Screen name="PostPaymentSummary" component={PostPaymentSummary} /> */}
  </Stack.Navigator>
);

const Drawer = createDrawerNavigator();

const GroupAdminNavigation: React.FC = () => {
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
      initialRouteName="GroupAdmin"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen name="GroupAdmin" component={GroupAdminStack} />
    </Drawer.Navigator>
  );
};
export default GroupAdminNavigation;
