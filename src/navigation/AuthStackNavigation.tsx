import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/authScreen/LoginScreen';
import ForgetPassword from '../screens/authScreen/forgetPassword/ForgetPassword';
import ResetPassword from '../screens/authScreen/forgetPassword/ResetPassword';
import ResetSuccess from '../screens/authScreen/forgetPassword/ResetSuccess';
import LogInOtpScreen from '../screens/authScreen/LogInOtpScreen';
import OnBoardingScreen from '../screens/onBoardingScreen/OnBoardingScreen';
import { useSelector } from 'react-redux';
import JoinAsScreen from '../screens/JoinAsScreen';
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
import WelcomeScreen from '../screens/authScreen/myAccount/WelcomeScreen';
import PaypalScreen from '../screens/paypalScreens/PaypalScreen';
import MemberDetailViewScreen from '../screens/profileScreens/eRecMembers/MemberDetailViewScreen';
import CoMemberDetailViewScreen from '../screens/profileScreens/eRecMembers/CoMemberDetailViewScreen';
import ChildMemberDetailViewScreen from '../screens/profileScreens/eRecMembers/ChildMemberDetailViewScreen';
import EmergencyMemberContactsDetailScreen from '../screens/profileScreens/EmergencyContacts/EmergencyMemberContactsDetailScreen';
import EditChildMemberDetailsScreen from '../screens/authScreen/signUpScreens/EditChildMemberDetails';
import AddNewChildMemberDetails from '../screens/authScreen/signUpScreens/AddNewChildMemberDetails';
import ErecGroupInfo from '../screens/groupScreens/preScreens/ErecGroupInfo';
import MyUserInfo from '../screens/groupScreens/preScreens/MyUserInfo';
import GeneralInfo from '../screens/groupScreens/preScreens/GeneralInfo';
import Administrator from '../screens/public/module/group-admin/pages/get-all-administrator';
import Administratorcreatenew from '../screens/public/module/group-admin/pages/add-administrator';
import AccountSummary from '../screens/groupScreens/preScreens/AccountSummary';
import GroupPaymentSummary from '../screens/groupScreens/preScreens/GroupPaymentSummary';
import PreeAdminAccountSummary from '../screens/pree-register/pages/pree-account-summary';
import PreePaymentSummary from '../screens/pree-register/pages/pree-payement-summary';
import PostMyUserInfo from '../screens/public/module/group-user/pages/group-my-user-info';
import OtpScreen from '../screens/authScreen/forgetPassword/OtpScreen';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { DrawerStackParamList } from './DrawerNav';
import CustomDrawer from '../Drawer/CustomDrawer';
import MemberPreRegistration from '../screens/member/pre-register/member-pre-registraction';
import CoMemberPreRegistration from '../screens/member/pre-register/comember-pre-registraction';
import { RootState } from '../store/store';
export type AuthStackParamList = {
  Login: undefined;
  Forgotpassword: undefined;
  OtpScreen: { userId: any };
  Resetpassword: undefined;
  ResetSuccess: undefined;
  OnBoardingScreen: undefined;
  Joinas: undefined;
  member: undefined;
  coMember: undefined;
  childMember: undefined;
  emergencyContact: undefined;
  specialAlert: undefined;
  displaySetting: undefined;
  groupEmployer: undefined;
  infoSharing: undefined;
  accountSummary: undefined;
  paymentScreen: undefined;
  PaypalScreen: undefined;
  welcomeScreen: { handleLogin: () => void };
  myAccount: undefined;
  MemberDetailView: undefined;
  CoMemberDetailView: undefined;
  ChildMemberDetailView: undefined;
  EmergencyMemberContactsDetail: undefined;
  EditChildMember: undefined;
  AddNewChildMemberDetails: undefined;
};
const Stack = createStackNavigator<AuthStackParamList>();
const Drawer = createDrawerNavigator();


function AuthStackScreens({ handleLogin }) {
    const  hasOnboarded  = useSelector((state: RootState) => state.auth.onboardingStatus);

  return (
    <Stack.Navigator initialRouteName={hasOnboarded ? 'Login' : 'OnBoardingScreen'} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Forgotpassword" component={ForgetPassword} />
      <Stack.Screen name="ForgotOtpScreen" component={OtpScreen} />
      <Stack.Screen name="OtpScreen" component={LogInOtpScreen} />
      <Stack.Screen name="Resetpassword" component={ResetPassword} />
      <Stack.Screen name="ResetSuccess" component={ResetSuccess} />
      <Stack.Screen name="OnBoardingScreen" component={OnBoardingScreen} />
      <Stack.Screen name="Joinas" component={JoinAsScreen} />
      {/* Add your signup flow */}
       <Stack.Screen name="MemberPreRegistration" component={MemberPreRegistration} />
      <Stack.Screen name="CoMemberPreRegistration" component={CoMemberPreRegistration} />
      <Stack.Screen name="member" component={AddMemberDetailsScreen} />     
      <Stack.Screen name="coMember" component={AddCoMemberDetailsScreen} />
      {/* ... other screens ... */}
      <Stack.Screen name="childMember" component={AddChildMemberDetailsScreen} />
      <Stack.Screen name="emergencyContact" component={AddEmergencyContactsDetailsScreen} />
      <Stack.Screen name="specialAlert" component={SpecialAlertScreen} />
      <Stack.Screen name="displaySetting" component={DisplaySettingsScreen} />
      <Stack.Screen name="groupEmployer" component={GroupEmployerScreen} />
      <Stack.Screen name="infoSharing" component={InformationSharingScreen} />
      <Stack.Screen name="accountSummary" component={AccountSummaryScreen} />
      <Stack.Screen name="paymentScreen" component={PaymentScreen} />
      <Stack.Screen name="PaypalScreen" component={PaypalScreen} />
      <Stack.Screen name="welcomeScreen">
        {props => <WelcomeScreen {...props} handleLogin={handleLogin} />}
      </Stack.Screen>
      <Stack.Screen name="MemberDetailView" component={MemberDetailViewScreen} />
      <Stack.Screen name="CoMemberDetailView" component={CoMemberDetailViewScreen} />
      <Stack.Screen name="ChildMemberDetailView" component={ChildMemberDetailViewScreen} />
      <Stack.Screen name="EmergencyMemberContactsDetail" component={EmergencyMemberContactsDetailScreen} />
      <Stack.Screen name="EditChildMember" component={EditChildMemberDetailsScreen} />
      <Stack.Screen name="AddNewChildMemberDetails" component={AddNewChildMemberDetails} />
      {/* group */}
      <Stack.Screen name="erecGroupInfo" component={ErecGroupInfo} />
      <Stack.Screen name="MyUserInfo" component={MyUserInfo} />
      <Stack.Screen name="GeneralInfo" component={GeneralInfo} />
      <Stack.Screen name="PostMyuserinfo" component={PostMyUserInfo} />
      <Stack.Screen name="Admin" component={Administrator} />
      <Stack.Screen name="Adminnew" component={Administratorcreatenew} />
      <Stack.Screen name="AccountSummary" component={AccountSummary} />
      <Stack.Screen name="PaymentSummary" component={GroupPaymentSummary} />
      {/* <Stack.Screen name="PaypalScreen" component={PaypalScreen} /> */}
      <Stack.Screen name="PreeAdminAccountSummary" component={PreeAdminAccountSummary} />
      <Stack.Screen name="PreePaymentSummary" component={PreePaymentSummary} />
    </Stack.Navigator>
  );
}
export default function AuthStackNavigation({ handleLogin }) {
  return (
    <Drawer.Navigator
      initialRouteName={"AuthStack"}
      screenOptions={{ headerShown: false }}
      drawerContent={(props) => <CustomDrawer {...props} hideLogoutAndTouchID={true} />}// ✅ custom drawer here
    >
      <Drawer.Screen
        name="AuthStack"
        options={{ drawerLabel: 'Auth Flow' }}
      >
        {() => <AuthStackScreens handleLogin={handleLogin} />}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}