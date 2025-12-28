import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store/store';
import ErecGroupInfo from '../../screens/groupScreens/preScreens/ErecGroupInfo';
import MyUserInfo from '../../screens/groupScreens/preScreens/MyUserInfo';
import GeneralInfo from '../../screens/groupScreens/preScreens/GeneralInfo';
import AccountSummary from '../../screens/groupScreens/preScreens/AccountSummary';
import GroupPaymentSummary from '../../screens/groupScreens/preScreens/GroupPaymentSummary';
import PaypalScreen from '../../screens/groupScreens/preScreens/paypalScreens/PaypalScreen';
import MemberList from '../../screens/publicschool/MemberList';
import PostMyUserInfo from '../../screens/publicschool/PostMyUserInfo';
import PublicHomePage from '../../screens/publicschool/PublicHomePage';
import Administrator from '../../screens/public/module/group-admin/pages/get-all-administrator';
import Administratorcreatenew from '../../screens/public/module/group-admin/pages/add-administrator';
import PreeAdminAccountSummary from '../../screens/pree-register/pages/pree-account-summary';
import PreePaymentSummary from '../../screens/pree-register/pages/pree-payement-summary';



export type AuthGroupStackParamList = {
  erecGroupInfo: undefined;
  MyUserInfo: undefined;
  GeneralInfo: undefined;
  AccountSummary: undefined;
  PaymentSummary: { upgradePlanIdSession: string, accountExpriedSession: string, oldPlanTypeSession: string } | undefined;
  PaypalScreen: { upgrade_plan_id: string, amountToPay: string, proRateAmount: string, deposit: string, mode: string, accountExpried: string, oldPlanType: string } | undefined;
  MemberList: undefined;
};

const Stack = createStackNavigator<AuthGroupStackParamList>();

const PreGroupStackNavigation = () => {

  return (
    <Stack.Navigator
      initialRouteName={"erecGroupInfo"}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="erecGroupInfo" component={ErecGroupInfo} />
      <Stack.Screen name="MyUserInfo" component={MyUserInfo} />
      <Stack.Screen name="GeneralInfo" component={GeneralInfo} />
      <Stack.Screen name="PostMyuserinfo" component={PostMyUserInfo} />
      <Stack.Screen name="Admin" component={Administrator} />
      <Stack.Screen name="Adminnew" component={Administratorcreatenew} />
      <Stack.Screen name="Homepage" component={PublicHomePage} />
      <Stack.Screen name="AccountSummary" component={AccountSummary} />
      <Stack.Screen name="PaymentSummary" component={GroupPaymentSummary} />
      <Stack.Screen name="PaypalScreen" component={PaypalScreen} />
      <Stack.Screen name="MemberList" component={MemberList} />
      <Stack.Screen name="PreeAdminAccountSummary" component={PreeAdminAccountSummary} />
      <Stack.Screen name="PreePaymentSummary" component={PreePaymentSummary} />
    </Stack.Navigator>
  );
};

export default PreGroupStackNavigation;
