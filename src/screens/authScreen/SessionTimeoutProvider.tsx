import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Keyboard,
  PanResponder,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  logoutState,
  setCheckContactNumberList,
  setFindContactIsUpdate,
  setRecentContacts,
  setUserDetails,
} from '../../store/authSlice';
import { RootState } from '../../store/store';
import { clearStorage } from '../../utils/utils';
import { setGroupDashboard } from '../../store/group-admin-slice';
import { setUserAccountSummaryDetails } from '../../store/MemberPreRegSlice';
import { useToast } from '../../contexts/ToastContext';
import { Modal as CustomAlert } from '../homeScreens/component/CustomAlert';

type SessionContextType = {
  resetTimer: () => void;
};

const SessionContext = createContext<SessionContextType>({
  resetTimer: () => {},
});

// 1 minute for testing, change to 10 min in production
const TIMEOUT = 15 * 60 * 1000;

export const SessionTimeoutProvider = ({ children }: { children: React.ReactNode }) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const appState = useRef(AppState.currentState);
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);

  const [timeoutModal, setTimeoutModal] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);

  /** ---------- Helpers ---------- */
  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      if (isLoggedIn) {
        logoutNow();
        AsyncStorage.removeItem('lastActivity').catch(() => {});
      }
    }, TIMEOUT);
  };

  const resetTimer = () => {
    if (isLoggedIn) {
      AsyncStorage.setItem('lastActivity', Date.now().toString()).catch(() => {});
      startTimer();
    } else {
      clearTimer();
    }
  };

  const checkLastActivity = async () => {
    try {
      const last = await AsyncStorage.getItem('lastActivity');
      if (last) {
        const diff = Date.now() - parseInt(last, 10);
        if (diff >= TIMEOUT) {
          logoutNow();
        } else {
          startTimer();
        }
      }
    } catch (e) {
      // console.log('checkLastActivity error', e);
    }
  };

  /** ---------- Logout ---------- */
  const clearCatchData = async () => {
    setIsLogoutLoading(true);
    try {
      await clearStorage();
      dispatch(setGroupDashboard({}));
      dispatch(setCheckContactNumberList([]));
      dispatch(setFindContactIsUpdate([]));
      dispatch(setUserAccountSummaryDetails(undefined));
      dispatch(setUserDetails({ userName: '' }));
      dispatch(setRecentContacts(''));

      dispatch(logoutState(false));
      showToast({ message: 'You have been logged out due to inactivity.', type: 'success' });
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLogoutLoading(false);
      setTimeoutModal(false);
    }
  };

  const logoutNow = () => {
    setTimeoutModal(true);
  };

  /** ---------- PanResponder ---------- */
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        resetTimer();
        return false;
      },
      onPanResponderGrant: () => resetTimer(),
    }),
  ).current;

  /** ---------- Effects ---------- */


  // Cold-start check: handle app kill -> reopen
useEffect(() => {
  const checkStartupTimeout = async () => {
    try {
      const last = await AsyncStorage.getItem('lastActivity');
      const wasLoggedIn = await AsyncStorage.getItem('wasLoggedIn');

      if (wasLoggedIn === 'true' && last) {
        const diff = Date.now() - parseInt(last, 10);

        if (diff >= TIMEOUT) {
          // expired BEFORE relaunch
          setTimeoutModal(true);  // 👈 show CustomAlert
          await AsyncStorage.multiRemove(['lastActivity', 'wasLoggedIn']);
          dispatch(logoutState(false)); // 👈 reset Redux
          return;
        }
      }

      if (wasLoggedIn === 'true') {
        resetTimer(); // restart session tracking
      }
    } catch (e) {
      // console.log('[SessionInit] error', e);
    }
  };

  checkStartupTimeout();
}, []); // only run once on cold start


  // Init session on login/logout
  useEffect(() => {
    if (isLoggedIn) {
      AsyncStorage.multiSet([
        ['wasLoggedIn', 'true'],
        ['lastActivity', Date.now().toString()],
      ]).catch(() => {});
      startTimer();
    } else {
      clearTimer();
      AsyncStorage.multiRemove(['lastActivity', 'wasLoggedIn']).catch(() => {});
    }
    return () => clearTimer();
  }, [isLoggedIn]);

  // Check timeout on app start
  useEffect(() => {
    const init = async () => {
      try {
        const [last, wasLoggedIn] = await AsyncStorage.multiGet(['lastActivity', 'wasLoggedIn']);
        const lastVal = last[1];
        const loggedIn = wasLoggedIn[1];

        if (loggedIn === 'true' && lastVal) {
          const diff = Date.now() - parseInt(lastVal, 10);
          if (diff >= TIMEOUT) {
            logoutNow();
            return;
          }
        }

        if (loggedIn === 'true') {
          resetTimer();
        }
      } catch (e) {
        // console.log('init error', e);
      }
    };
    init();
  }, []);

  // AppState + Keyboard listeners
  useEffect(() => {
    const subAppState = AppState.addEventListener('change', async nextAppState => {
      if (nextAppState === 'background') {
        AsyncStorage.setItem('lastActivity', Date.now().toString()).catch(() => {});
        clearTimer();
      } else if (nextAppState === 'active' && isLoggedIn) {
        await checkLastActivity();
      }
      appState.current = nextAppState;
    });

    const showSub = Keyboard.addListener('keyboardDidShow', resetTimer);
    const hideSub = Keyboard.addListener('keyboardDidHide', resetTimer);

    if (isLoggedIn) {
      checkLastActivity();
    } else {
      clearTimer();
    }

    return () => {
      subAppState.remove();
      showSub.remove();
      hideSub.remove();
      clearTimer();
    };
  }, [isLoggedIn]);

  /** ---------- Render ---------- */
  return (
    <SessionContext.Provider value={{ resetTimer }}>
      <View style={{ flex: 1 }} {...panResponder.panHandlers}>
        {children}
      </View>
      <CustomAlert
        visible={timeoutModal}
        title="Session Expired"
        modalType="info"
        body="You have been logged out due to inactivity."
        onClose={() => setTimeoutModal(false)}
        actions={[
          // { label: 'cancel', onPress: clearTimer},
          { label: 'Okay', onPress: clearCatchData, loading: isLogoutLoading },
        ]}
      />
    </SessionContext.Provider>
  );
};

export const useSession = () => useContext(SessionContext);
