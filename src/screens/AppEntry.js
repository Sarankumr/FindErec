import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';
import LoaderComponent from '../components/LoaderComponent';
import GradientBackground from '../components/GradientBackground';
import { RootState } from '../store/store';

const AppEntry = ({ navigation, redirectTo, setRedirectTo }) => {
  const userRole = useSelector((state: RootState) => state.auth.userRole);
  const hasNavigated = useRef(false);

  // console.log('AppEntry: userRole ===>', userRole, 'redirectTo ===>', redirectTo); // Debug log

  const getTargetScreen = () => {
    let role = 'DefaultDrawer';
    if (userRole === 'SchoolAdministrator') {
      role = 'SchoolAdminDrawer';
    } else if (['Teacher', 'Transportation Staff'].includes(userRole ?? '')) {
      role = 'UserDrawer';
    } else {
      role = 'DefaultDrawer';
    }
    return role;
  };

  useEffect(() => {
    if (hasNavigated.current) {
      // console.log('AppEntry: Already navigated, skipping'); // Debug log
      return;
    }

    if (!userRole) {
      // console.log('AppEntry: userRole is undefined, waiting'); // Debug log
      return;
    }

    const targetScreen = getTargetScreen();
    // console.log('AppEntry: Navigating to ===>', targetScreen); // Debug log
    hasNavigated.current = true;

    // Use navigation.reset to clear the stack
    navigation.reset({
      index: 0,
      routes: [
        {
          name: targetScreen,
          params: redirectTo ? { screen: redirectTo } : undefined,
        },
      ],
    });

    if (redirectTo) {
      setRedirectTo(null);
    }
  }, [userRole, redirectTo, navigation, setRedirectTo]);

  return (
    <GradientBackground>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <LoaderComponent visible={true} />
      </View>
    </GradientBackground>
  );
};

export default AppEntry;