import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  Text,
  Platform,
  KeyboardAvoidingView,
  TextInput,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import { RootState } from '../../../store/store';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import {
  BottomSheetComponentRef,
} from '../../../components/BottomSheetComponent';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import KeyboardAvoidingScrollView from '../../../components/KeyboardAvoidingScrollView';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useShowAlertMessageQuery, useSpecialAlertMessageMutation } from '../../../api/endpoints/specialAlertMessageApi';
import LoaderComponent from '../../../components/LoaderComponent';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import Feather from 'react-native-vector-icons/Feather';
import ToastComponent from '../../../components/toast/ToastComponent';
import {
  useGetAccountSummaryQuery
} from '../../../api/endpoints/accountSummaryApi';
import { skipToken } from '@reduxjs/toolkit/query';
import { Dimensions } from 'react-native';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { Appearance } from 'react-native';
import { statusBarHeight } from '../../../utils/utils';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import { setMemberAndScreenType } from '../../../store/authSlice';
import { useTranslation } from 'react-i18next';
import { setMemberDashboardDetails, setUserAccountSummaryDetails } from '../../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';

type ValueProps = {
  dateOfBirth: string;
  Addressline1: string;
  homeNo: string;
  zipCode: string;
  city: string;
  state: string;
  mobileNo: string;
  workNo: string;
};

const MAX_CHAR_LIMIT = 300;
const { width, height } = Dimensions.get('window');

const SpecialAlertScreen = () => {

  const { t } = useTranslation();
  const specialalert = `screens.specialalert`;

  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const colorScheme = Appearance.getColorScheme();

  const bottomSheetRef = useRef<BottomSheetComponentRef>(null);
  const formRef = useRef<FormikProps<any>>(null);


  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [nextPage, setNextPage] = useState<'displaySetting' | 'accountSummary'>('displaySetting');
  const [actionType, setActionType] = useState<'continue' | 'finish'>('finish');
  const [addMemberEmgStatus, setAddMemberEmgStatus] = useState(false);
  const [alertTexts, setAlertTexts] = useState<{ text: string, type: 'member' | 'coMember' | 'child' }[]>([]);
  const [childIds, setChildIds] = useState<number[]>([]);

  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [age, setAge] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [AlertVisible, setalertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [errorMessage, seterrorMessage] = useState('');
  const [enableSaveBtn, setEnableSaveBtn] = useState(!isLoggedIn);

  const authToken = useSelector((state: RootState) => state.auth.token);
  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);


  const { data: getAccountSummaryResponse, error: accountSummaryError, isLoading: accountSummaryLoading, refetch, isSuccess } = useGetAccountSummaryQuery(userId !== null ? { userId } : skipToken,
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const [specialAlertMessage] = useSpecialAlertMessageMutation();
  const { data, isLoading, refetch: refetchAlertMessage } = useShowAlertMessageQuery(userId, {
    skip: !userId,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });


  useEffect(() => {
    if (getAccountSummaryResponse && isSuccess) {
      dispatch(setMemberDashboardDetails(getAccountSummaryResponse));
      dispatch(setUserAccountSummaryDetails(getAccountSummaryResponse));
    }
  }, [getAccountSummaryResponse]);
  // const handleTextChange = (text, key) => {
  //    setEnableSaveBtn(true);
  //   if (isLoggedIn) setEnableSaveBtn(true);

  //   setAlertTexts(prev =>
  //     prev.map(item =>
  //       item.key === key ? { ...item, text } : item
  //     )
  //   );

  //   const currentValues = formRef.current?.values?.alertTexts || [];
  //   const updatedValues = currentValues.map(item =>
  //     item.key === key ? { ...item, text } : item
  //   );
  //   formRef.current?.setFieldValue('alertTexts', updatedValues);
  // };
  const handleTextChange = (text, key) => {

    setEnableSaveBtn(true);


    setAlertTexts(prev =>
      prev.map(item =>
        item.key === key ? { ...item, text } : item
      )
    );


    const currentValues = formRef.current?.values?.alertTexts || [];
    const updatedValues = currentValues.map(item =>
      item.key === key ? { ...item, text } : item
    );
    formRef.current?.setFieldValue('alertTexts', updatedValues);
  };

  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    } else {
      if (isPreRegister) navigation.navigate('emergencyContact' as never);
      else navigation.goBack();
    }
    //  if (memberEnrollmentData?.member?.finish_registration === "0") {
    //     navigation.navigate('emergencyContact');
    //  } else {
    //     navigation.goBack();
    //  }

  };

  const showToast = useCallback((message: string, bgColor: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setCustomBgColor(bgColor);
  }, []);


  const closeModal = () => { setIsModalVisible(false); };

  const handleOnSubmit = (values: ValueProps) => {
    const data = {
      dateOfBirth: values.dateOfBirth,
      Addressline1: values.Addressline1,
      homeNo: values.homeNo,
      zipCode: values.zipCode,
      city: values.city,
      state: values.state,
      mobileNo: values.mobileNo,
      workNo: values.workNo,
    };
    navigation.navigate('displaySetting');
  };


  useEffect(() => {
    const fetchUserId = async () => {
      const storedUserId = await StorageService.getUserId();
      if (storedUserId) {
        setUserId(storedUserId);
      }
    };
    fetchUserId();
  }, []);


  useEffect(() => {
    if (getAccountSummaryResponse || data?.data) {
      // Populate members from getAccountSummaryResponse with fallbacks
      const updatedMembers = [
        getAccountSummaryResponse?.memberInfo?.first_name || getAccountSummaryResponse?.memberInfo?.last_name
          ? {
            name: `${getAccountSummaryResponse.memberInfo.first_name ?? ''} ${getAccountSummaryResponse.memberInfo.last_name ?? ''}`.trim() || 'Unknown Member',
            type: 'member',
          }
          : null,
        getAccountSummaryResponse?.coMemberData?.first_name || getAccountSummaryResponse?.coMemberData?.last_name
          ? {
            name: `${getAccountSummaryResponse.coMemberData.first_name ?? ''} ${getAccountSummaryResponse.coMemberData.last_name ?? ''}`.trim() || 'Unknown Co-Member',
            type: 'coMember',
          }
          : null,
        ...(Array.isArray(getAccountSummaryResponse?.childMemberData)
          ? getAccountSummaryResponse.childMemberData.map((child: any) => {
            const name = `${child.child_first_name ?? ''} ${child.child_last_name ?? ''}`.trim() || `Child ${child.child_id || 'Unknown'}`;
            return { name, otherData: child, type: 'child' };
          })
          : []),
      ].filter(Boolean);

      const memberAlertMsg = data?.data?.memberAlert?.alert_message || '';
      const coMemberAlertMsg = data?.data?.comemberAlert?.alert_message || '';
      const childData = Array.isArray(data?.data?.childData) ? data?.data?.childData : [];

      const updatedAlertTexts = [
        { key: 'member', text: memberAlertMsg, type: 'member' },
        { key: 'coMember', text: coMemberAlertMsg, type: 'coMember' },
        ...updatedMembers
          .filter(member => member.type === 'child')
          .map(member => {
            const child = childData.find((c: any) => c.child_id === member.otherData.child_id);
            return {
              key: `child-${member.otherData.child_id}`,
              text: child?.special_alert_message || '',
              type: 'child',
              child_id: member.otherData.child_id,
            };
          }),
      ].filter(Boolean);

      // ✅ Only update if user hasn't started editing
      setMembers(updatedMembers);
      setChildIds(childData.map((child: any) => child.child_id));
      setAlertTexts(prev => (prev.length === 0 ? updatedAlertTexts : prev));
    }
  }, [getAccountSummaryResponse, data]);


  const saveAlertMessage = async (type: string = 'continue') => {
    // Ensure alertTexts is always an array

    const findType = Array.isArray(formRef?.current?.values?.alertTexts) ? formRef?.current?.values?.alertTexts : Object.values(formRef?.current?.values?.alertTexts || []);
    // Separate member, coMember, child alerts
    const members = alertTexts.filter(i => i.type === 'member').map(i => i.text);
    const coMembers = alertTexts.filter(i => i.type === 'coMember').map(i => i.text);
    const children = alertTexts.filter(i => i.type === 'child').map(i => i.text);

    // console.log('members', members, 'coMembers', coMembers, 'children', children, { formik: formRef?.current?.values?.alertTexts });
    const API_BODY: Record<string, any> = {
      userId,
      member_alert_1: members[0] ?? '',
      member_alert_2: coMembers[0] ?? '',
      ...Object.fromEntries((childIds ?? []).map((childId, idx) => [
        `member_alert_child_${childId}`, children[idx] ?? ''
      ])
      )
    };


    // console.log('data childIds ====>>>>>>>', API_BODY, childIds, formRef.current.values.alertTexts);

    try {
      setLoading(true);
      const response = await specialAlertMessage(API_BODY).unwrap();
      if (response?.status === 'success') {
        showToast(response?.message, '#14AE5C');

        setTimeout(() => {
          setEnableSaveBtn(false);
          setLoading(false);
          //     if (isLoggedIn) {
          //       if (type === 'continue') {
          //         dispatch(
          //           setMemberAndScreenType({
          //             userType: nextPage,
          //             screenType: nextPage,
          //             screenTypeAction: 'edit'
          //           })
          //         );
          //         navigation.navigate(nextPage);
          //       } else {
          //         setLoading(false);
          //         setKeyboardEdit(false);
          //       }
          //     } else {
          //       navigation.navigate(nextPage);
          //     }
          //   }, 2000);
          // } else {
          //   setLoading(false);
          //   showErrorAlert({ data: { message: response?.message || 'Something went wrong' } });
          // }
          // ✅ FIXED: Only navigate if user is NOT logged in
          if (!isLoggedIn) {
            if (type === 'continue') {
              dispatch(
                setMemberAndScreenType({
                  userType: nextPage,
                  screenType: nextPage,
                  screenTypeAction: 'edit'
                })
              );
              navigation.navigate(nextPage);
            } else {
              navigation.navigate(nextPage);
            }
          } else {
            // ✅ For logged-in users: stay on the same page, just exit edit mode
            setKeyboardEdit(false);
          }
        }, 2000);
      } else {
        setLoading(false);
        showErrorAlert({ data: { message: response?.message || 'Something went wrong' } });
      }
    } catch (error) {
      setLoading(false);
      console.error('Special Alert Message Error:', error);
      showErrorAlert(error);
      showToast('error response', 'red');
    }
  };

  const openDrawerSafely = () => {
    // console.log('Attempting to open drawer. Navigation object:', navigation);
    navigation.dispatch(DrawerActions.openDrawer());
  };



  const showErrorAlert = (error) => {
    setAlertTitle(error?.data?.errors ? 'Special Alert Message Error' : 'Something went wrong');
    seterrorMessage(error?.data?.errors?.join('\n') || error?.data?.message || 'Something went wrong');
    setalertVisible(true);
  };

  const validationSchema = Yup.object().shape({
    firstName: Yup.string().required('First Name is required'),
    lastName: Yup.string().required('Last Name is required'),
    relationship: Yup.string().required('Relationship to Member is required'),
    state: Yup.string().required('State is required'),
    schoolType: Yup.string().required('School Type is required'),
    schoolName: Yup.string().required('School Name is required'),
    city: Yup.string().required('City is required'),
  });



  useEffect(() => {
    if (data?.data) {
      const memberAlertMsg = data.data.memberAlert?.alert_message || "";
      const coMemberAlertMsg = data.data.comemberAlert?.alert_message || "";

      const childData = Array.isArray(data.data.childData) ? data.data.childData : [];

      const childIdsFromResponse = childData.map((child: any) => child.child_id);
      setChildIds(childIdsFromResponse);

      const updatedAlertTexts = [
        { key: 'member', text: memberAlertMsg, type: 'member' },
        { key: 'coMember', text: coMemberAlertMsg, type: 'coMember' },
        ...childData.map((child: any) => ({ key: `child-${child.child_id}`, text: child?.special_alert_message || "", type: 'child', child_id: child.child_id }))
      ];
      setAlertTexts(updatedAlertTexts);
    }
  }, [data?.data]);

  useEffect(() => {
    if (alertTexts.length > 0 && formRef.current?.values?.alertTexts?.length === 0) {
      formRef.current?.setFieldValue('alertTexts', alertTexts);
    }
  }, [alertTexts]);



  useFocusEffect(
    useCallback(() => {

      if (isLoggedIn) {
        setKeyboardEdit(false);
      }
      return () => { };
    }, [isLoggedIn])
  );

  useFocusEffect(
    useCallback(() => {
      let mounted = true;

      const fetchData = async () => {
        if (userId) {
          try {
            setLoading(true);
            await Promise.all([refetch(), refetchAlertMessage()]); // Refetch both queries
            if (mounted) {
              setLoading(false);
              setMembers(prev => [...prev]); // Force re-render with updated data
            }
          } catch (error) {
            if (mounted) {
              setLoading(false);
              console.error('Error refetching data:', error);
              showToast('Failed to refresh data', 'red');
            }
          }
        }
      };

      fetchData();

      return () => {
        mounted = false;
      };
    }, [userId, refetch, refetchAlertMessage, showToast])
  );
  useEffect(() => {
    setKeyboardEdit(!isLoggedIn);
  }, [isLoggedIn]);
  // console.log('isLoggedIn:', isLoggedIn, 'keyboardEdit:', keyboardEdit);

  return (
    <View style={{ flex: 1, }}>
      <DatePicker
        maximumDate={new Date()}
        minimumDate={new Date('1950-01-01')}
        modal
        open={openDate}
        date={date}
        mode="date"
        onConfirm={(selectedDate: any) => {
          // console.log(selectedDate);
          setOpenDate(false);
          setDate(selectedDate);
          setAge(moment().diff(moment(selectedDate), 'years').toString());
        }}
        onCancel={() => {
          setOpenDate(false);
        }}
      />
      <CustomModal visible={isModalVisible} onClose={closeModal}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={modalType === 'pp' ? 'Privacy Policy' : 'Terms and Condition'}
            color={colors.primary}
          />
          <TouchableOpacity onPress={() => closeModal()}>
            <Ionicon name="close-circle" size={22} color={colors.black} />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flex: 1,
            borderRadius: 10,
            borderColor: colors.black_light,
            borderWidth: 1,
            padding: 10,
            marginTop: 10,
          }}>
          <ScrollView>
            {(modalType === 'pp' ? ppData : tcData).map((item, index) => (
              <View key={index}>
                {Object.keys(item)[0] === 'point' ? (
                  <CustomText
                    text={item.point}
                    color={colors.black}
                    fontSize={fontSize.base}
                    style={{ marginTop: 10 }}
                  />
                ) : (
                  <CustomText
                    text={item.heading}
                    color={colors.black}
                    fontSize={fontSize.lg}
                    style={{ marginTop: 10 }}
                    fontWeight={'bold'}
                  />
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </CustomModal>
      <View style={{ flex: 1, }}>
        <PageBackgroundProvider
          showHeader
          isLoading={loading || isLoading}
          isPreRegister={!isLoggedIn}
          hideBackIcone={{ isVisible: true, onPress: handleBackPress }}
          title={isLoggedIn ? "Special Alerts" : t(`${specialalert}.member_enrollment`)}
          subtitle={{
            isVisible: !isLoggedIn,
            text: t("last_page_update", { currentStep: 5, lastStep: 9 }),
            textStyle: {
              color: last_page_updated?.includes('alerts') ? colors.primary : colors.black,
              fontWeight: '600',
              fontSize: fontSize.base
            },
          }}
          isEditIcone={isLoggedIn && !keyboardEdit}
          onEditAction={() => { setKeyboardEdit(true); }}
        >
          <View style={styles.container}>
            <Formik
              innerRef={formRef}
              initialValues={{
                alertTexts,
              }}
              validationSchema={validationSchema}
              onSubmit={values => {
                console.log(values);
                handleOnSubmit(values);
              }}
              validateOnMount
              validateOnBlur={true}
            >
              {({ }) => (
                <View style={{ flex: 1 }}>
                  <KeyboardAwareScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    enableOnAndroid={true}
                    enableAutomaticScroll={true}
                    extraScrollHeight={100}
                    keyboardShouldPersistTaps="handled"
                  >
                    <ScrollView
                      // keyboardDismissMode="on-drag"
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={{ flexGrow: 1 }}>
                      <View
                        style={{
                          borderRadius: 14,
                          backgroundColor: colors.white,
                          paddingHorizontal: 16,
                          paddingTop: 16,
                          marginHorizontal: 16
                        }}>
                        <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                          <MaterialIcons
                            name="mail-outline"
                            size={22}
                            color={colors.primary}
                          />
                          <CustomText
                            text={t(`${specialalert}.special_alert_message`)}
                            fontSize={fontSize.xl}
                            fontWeight={'bold'}
                            color={colors.black}
                            style={{ marginLeft: 10 }}
                          />
                        </View>
                        <View style={styles.customBottomBorder} />
                        <>
                          <CustomText
                            text={t(`${specialalert}.enter_special_alert`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                            style={{ marginVertical: 10 }}
                          />

                          <View style={{ paddingBottom: 30 }}>
                            {members?.map((item) => {
                              const key =
                                item.type === 'child'
                                  ? `child-${item?.otherData?.child_id}`
                                  : item.type;

                              const alertItem = alertTexts.find(alert => alert.key === key);

                              return (
                                <View key={key}>
                                  <CustomText text={item.name} color={colors.black} fontSize={fontSize.lg} style={{ marginBottom: 10, marginTop: 10 }} />
                                  <TextInput
                                    style={[
                                      styles.alertInput,
                                      {
                                        backgroundColor:
                                          getAccountSummaryResponse?.memberInfo?.revert_basic === "1" &&
                                            item.type === 'child'
                                            ? "#D9D9D9"
                                            : keyboardEdit
                                              ? "white"
                                              : "#D9D9D9",
                                        color: "black",
                                      },
                                    ]}
                                    multiline
                                    maxLength={MAX_CHAR_LIMIT}
                                    value={alertItem?.text || ''}
                                    onChangeText={text => handleTextChange(text, key)}
                                    placeholder={t(`${specialalert}.alert_placeholder`)}
                                    editable={!isLoggedIn || keyboardEdit}
                                    placeholderTextColor={colorScheme === 'dark' ? '#BBBBBB' : '#888888'}
                                  />
                                  {(!isLoggedIn || keyboardEdit) && (
                                    <Text style={styles.charCount}>
                                      {MAX_CHAR_LIMIT - (alertItem?.text?.length || 0)} characters remaining
                                    </Text>
                                  )}
                                </View>
                              );
                            })}

                          </View>
                        </>
                      </View>
                    </ScrollView>
                  </KeyboardAwareScrollView>
                  {!addMemberEmgStatus && (!isLoggedIn || keyboardEdit) && (
                    <PageBagroundAppFooter
                      actions={[
                        {
                          id: 1,
                          type: 'outline',
                          icon: !isLoggedIn ? "arrow-back" : undefined,
                          onPress: handleBackPress,
                          label: isLoggedIn ? t(`${specialalert}.cancel`) : t(`${specialalert}.go_back`)
                        },
                        {
                          id: 2,
                          type: 'solid',
                          label: isLoggedIn ? t(`${specialalert}.save`) : t(`${specialalert}.save_continue`),
                          onPress: () => {
                            setNextPage('displaySetting');
                            setActionType('continue')
                            if (isLoggedIn) saveAlertMessage('finish');
                            else saveAlertMessage('continue');
                          },
                          disabled: !enableSaveBtn,
                        },
                        {
                          id: 3,
                          type: 'outline',
                          hidden: isLoggedIn,
                          label: t(`${specialalert}.skip_for_now`),
                          onPress: () => navigation.navigate('displaySetting'),
                        },
                      ]}
                    />
                  )}

                </View>
              )}
            </Formik>
          </View>
          <CustomAlert
            visible={AlertVisible}
            transparent
            title={alertTitle}
            body={errorMessage}
            onClose={() => setalertVisible(false)}
            onRequestClose={() => setalertVisible(false)}

          />
          <ToastComponent
            bgColor={customBgColor}
            icon1="checkmark-circle-outline"
            icon2="close"
            message={toastMessage}
            visible={toastVisible}
            onClose={() => setToastVisible(false)}
          />
        </PageBackgroundProvider>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  } as ViewStyle,
  leftComponentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accordion: {
    marginBottom: 20,
  } as ViewStyle,
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 8,
  } as TextStyle,
  error: {
    color: 'red',
  } as TextStyle,
  CustomButton1Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '45%',
  },
  CustomButton2Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '52%',
  },
  CustomButton3Style: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton4Style: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '100%',
  },
  CustomButton5Style: {
    marginTop: 10,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    width: '100%',
  },
  radioButtonContainer: {
    marginTop: 8,
  },
  agreementContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  // Dropdown style
  dropdownContainer: {
    // backgroundColor: 'white',
    paddingVertical: 16,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: fontSize.base,
  },
  dropdown: {
    // margin: 16,
    height: 60,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,

    elevation: 2,
  },
  icon: {
    marginRight: 5,
  },
  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textItem: {
    flex: 1,
    fontSize: fontSize.lg,
  },
  placeholderStyle: {
    fontSize: fontSize.lg,
  },
  selectedTextStyle: {
    fontSize: fontSize.lg,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: fontSize.lg,
  },
  errorText: {
    color: '#FF7F7F',
    fontSize: fontSize.base,
  },
  // contact list style
  contactItem: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 2,
  },
  contactName: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.white,
  },
  listContainer: {
    paddingBottom: 16,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#ccc',
  },
  alertInput: {
    color: colors.black,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    padding: 10,
    fontSize: fontSize.lg,
    minHeight: 40,
    maxHeight: 150,
    textAlignVertical: 'center',
    justifyContent: 'center',
  },
  charCount: {
    textAlign: 'right',
    marginTop: 5,
    fontSize: fontSize.base,
    color: 'gray',
  },
  customBottomBorder: {
    width: '100%', // Length of the border
    height: 2,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
});

export default SpecialAlertScreen;
