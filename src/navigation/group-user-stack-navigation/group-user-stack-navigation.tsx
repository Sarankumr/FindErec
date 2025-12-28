import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import CustomDrawerContent from '../../Drawer/CustomDrawer';
import GroupUserStack from './group-stack';
import CustomList from '../../screens/public/module/group-user/pages/custom-list';


export type GroupUserStackParamList = {
    GroupUserStack: undefined;
    Home: undefined;
    SearchScreen: undefined;
    customList: undefined;
    AddNewCustomList: undefined;
    EditNewCustomList: undefined;
    memberList: undefined;
    publicSchoolGroupUser: undefined;
    SearchDetailView: { memberData: any };
};



const Drawer = createDrawerNavigator<GroupUserStackParamList>();
const Stack = createStackNavigator();
const SearchStack = createStackNavigator();

const GroupUserNavigation: React.FC = () => {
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
            initialRouteName='GroupUserStack'
            drawerContent={(props) => <CustomDrawerContent {...props} />}
        >
            <Drawer.Screen name="GroupUserStack" component={GroupUserStack} />
            <Stack.Screen name='customList' component={CustomList} />

        </Drawer.Navigator>
    );
};

export default GroupUserNavigation;
