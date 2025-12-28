import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import GroupUserDashboard from '../../screens/dashboard/page/group-user-dashboard/group-user-dashboard';
import SearchScreen from '../../screens/searchScreens/SearchScreen';
import SearchDetailView from '../../screens/searchScreens/SearchDetailView';
import CustomList from '../../screens/public/module/group-user/pages/custom-list';
import AddNewCustomList from '../../screens/public/module/group-user/pages/add-custom-list';
import EditNewCustomList from '../../screens/public/module/group-user/pages/edit-custom-list';
import GroupUserGroupInfo from '../../screens/public/module/group-user/pages/generl-info';
import GroupMemberList from '../../screens/public/module/group-user/pages/group-member-list';
import GetAllGroupUserList from '../../screens/public/module/group-user/pages/get-all-group-user';
import PostMyUserInfo from '../../screens/public/module/group-user/pages/group-my-user-info';
import AdminGroupInfo from '../../screens/public/module/group-admin/pages/generl-info';
import GetAllMemberList from '../../screens/public/module/group-user/pages/get-all-member';




export type GroupUserStackParamList = {
    Home: undefined;
    SearchScreen: undefined;
    customList: undefined;
    AddNewCustomList: undefined;
    EditNewCustomList: undefined;
    memberList: undefined;
    publicSchoolGroupUser: undefined;
    GroupUserHome: undefined;
    userInformation: undefined;
    PostMyUserInfo: undefined
    GroupUserGroupInfo: undefined;
    SearchDetailView: { memberData: any };
};



const Drawer = createDrawerNavigator<GroupUserStackParamList>();
const Stack = createStackNavigator();
const SearchStack = createStackNavigator();

const GroupUserStack: React.FC = () => {
    return (
        <Stack.Navigator 
            initialRouteName={'GroupUserDashboard'} 
            screenOptions={{ headerShown: false, freezeOnBlur: true }}
        >
            <Stack.Screen name="GroupUserDashboard" component={GroupUserDashboard} />
            <Stack.Screen name="SearchScreen" component={SearchScreen} />
            <Stack.Screen name="SearchDetailView" component={SearchDetailView} />
            <Stack.Screen name='customList' component={CustomList} />
            <Stack.Screen name='publicSchoolGroupUser' component={GetAllGroupUserList} />
            <Stack.Screen name="AddNewCustomList" component={AddNewCustomList} />
            <Stack.Screen name="EditNewCustomList" component={EditNewCustomList} />
            <Stack.Screen name="AdminGroupInfo" component={AdminGroupInfo} />
            <Stack.Screen name="GroupMemberList" component={GroupMemberList} />
            <Stack.Screen name="memberList" component={GetAllMemberList} />
            <Stack.Screen name="Postuserinfo" component={PostMyUserInfo} />
        </Stack.Navigator>
    );
};

export default GroupUserStack;
