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
  Pressable,
} from 'react-native';
import { Formik, FormikProps } from 'formik';
import * as Yup from 'yup';
import GradientBackground from '../../../components/GradientBackground';
import { colors, fontSize } from '../../../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicon from 'react-native-vector-icons/Ionicons';
import IoniconFA from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import CustomText from '../../../components/CustomText';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../redux/store/store';
import RadioGroup from 'react-native-radio-buttons-group';
import CustomModal from '../../../components/CustomModal';
import { ppData, tcData } from '../../../data/agreementData';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { DrawerActions, useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  useGetInformationSharingListQuery,
  useAddInformationMutation,
} from '../../../api/endpoints/informationSharingApi';
import LoaderComponent from '../../../components/LoaderComponent';
import Share from 'react-native-share';
import StorageService from '../../../utils/storageService';
import HeaderMenuLogo from '../../../components/HeaderMenuLogo';
import ToastComponent from '../../../components/toast/ToastComponent';
import { RootState } from '../../../store/store';
import { IndividualStackParamList } from '../../../navigation/IndividualStack';
import { setGroupInfo, setSchoolList } from '../../../store/authSlice';
import Feather from 'react-native-vector-icons/Feather';
import CustomTable, { TableHeader, TableRow } from '../../../components/table/custom-table';
import { statusBarHeight } from '../../../utils/utils';
import { Modal as CustomAlert } from '../../homeScreens/component/CustomAlert';
import DownloadPDF from '../../download-document/download-pdf';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { skipToken } from '@reduxjs/toolkit/query';
import { API_URLS } from '../../../utils/apiUrls';
import { useGetAccountSummaryQuery } from '../../../api/endpoints/accountSummaryApi';
import { setMemberDashboardDetails } from '../../../store/MemberPreRegSlice';
import PageBackgroundProvider from '../../../components/page-provider/page-background-provider';
import PageBagroundAppFooter from '../../../components/page-provider/page-baground-footer';
import { useToast } from '../../../contexts/ToastContext';

const InformationSharingScreen = () => {

  const { t } = useTranslation();
  const { showToast } = useToast();
  const infosharing = `screens.infosharing`;

  const memberEnrollmentData = useSelector((state: RootState) => state.auth.memberEnrollmentData);
  const last_page_updated = useSelector((state: RootState) => state.memberForm.memberDashboardDetails?.memberInfo?.last_page_updated) ?? '';
  const isPreRegister = useSelector((state: RootState) => state.auth.preRegisterStatus);

  const isFocused = useIsFocused();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoggedIn, token } = useSelector((state: RootState) => state.auth);
  const memberAndScreenType = useSelector((state: RootState) => state.auth.memberAndScreenType)
  const navigation = useNavigation<NativeStackNavigationProp<IndividualStackParamList>>();
  const navigationroute = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const formRef = useRef<FormikProps<any>>(null);

  const [informationSharingResponse, setInformationSharingResponse] = useState<any>([]);
  const [schoolGroupInfoList, setSchoolGroupInfoList] = useState<any>([]);
  const [addMemberEmgStatus, setAddMemberEmgStatus] = useState(false);
  const [addCoMemberEmgStatus, setAddCoMemberEmgStatus] = useState(false);


  const [keyboardEdit, setKeyboardEdit] = useState(isLoggedIn ? false : true);
  const [AlertVisible, setalertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [errorMessage, seterrorMessage] = useState('');
  const [date, setDate] = useState(new Date());
  const [openDate, setOpenDate] = useState(false);
  const [age, setAge] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [customBgColor, setCustomBgColor] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
  const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);
  const [isDownloadUrl, setIsDownloadUrl] = useState('');
  const [userId, setUserId] = useState<number | null>(null);


  const [addInformation] = useAddInformationMutation();

  const openDrawerSafely = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const onSharePress = async () => {
    const options = {
      title: 'Share via',
      message: `Member Name: ${getInformationResponse?.memberDetail?.first_name} ${getInformationResponse?.memberDetail?.last_name}\n` +
        `eREC ID: ${getInformationResponse?.memberDetail?.member_id}\n\n` +
        `To find individuals listed as my emergency contacts, click on:\n` +
        `My eREC : ${getInformationResponse?.memberDetail?.profile_link}\n` +
        `Or visit https://finderec.com\n` +
        `Or call toll-free 888-514-eREC (3732)`,
      subject: 'Emergency Contact Info', // For iOS
    };

    try {
      const res = await Share.open(options);
    } catch (err) {
      if (err) console.log('Sharing error:', err);
    }
  };

  // Function to close the modal
  const closeModal = () => {
    setIsModalVisible(false);
  };


  const handleBackPress = () => {
    if (isLoggedIn) {
      navigation.navigate('Home');
    }
    else {
      if (isPreRegister) navigation.navigate('groupEmployer' as never);
      navigation.goBack();
    }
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
    if (typeof memberAndScreenType === 'object' && memberAndScreenType.screenTypeAction === 'edit') {
      if (isLoggedIn) {
        setKeyboardEdit(true);
      }
    }
  }, [memberAndScreenType, isLoggedIn, isFocused]);


  const {
    data: getInformationResponse,
    isLoading: myGroupsLoading,
    isSuccess,
    refetch: refetchInformation,
  } = useGetInformationSharingListQuery(undefined, {
    skip: !token,
    refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
    refetchOnReconnect: true
  });


  const { data: accountSummary, refetch: accountSumRefetch, isSuccess: isAccountSummary } = useGetAccountSummaryQuery(undefined, { // Pass undefined instead of skipToken
    refetchOnFocus: true,
    refetchOnReconnect: true,
    refetchOnMountOrArgChange: true,
    // keepPreviousData: false,
    pollingInterval: 0,
    skip: !token
  });


  useEffect(() => {
    if (accountSummary && isAccountSummary) {
      dispatch(setMemberDashboardDetails(accountSummary));
    }
  }, [accountSummary]);


  useEffect(() => {
    if (getInformationResponse?.schoolGroupInfo) {
      dispatch(setGroupInfo(getInformationResponse.schoolGroupInfo));
    }
    if (getInformationResponse?.schoolList) {
      dispatch(setSchoolList(getInformationResponse.schoolList));
    }
  }, [getInformationResponse]);




  useFocusEffect(
    useCallback(() => {
      token && refetchInformation();
      return () => {
        // Optional: cleanup if needed
        setOrganizationList([]);
      };
    }, [refetchInformation])
  );
  useEffect(() => {
    if (getInformationResponse && isSuccess) {
      const mergeSchoolAndGroup = [...getInformationResponse?.schoolGroupInfo, ...getInformationResponse?.schoolList]
      const fonmateResponce = mergeSchoolAndGroup?.map((item, index) => {
        const formateName = item.name ?? item.school_name;
        const memberAvail = item.availabilty ?? 'NONE';
        return {
          id: index + 1,
          other_data: { ...item, availabilty: memberAvail },
          rowValues: [formateName, memberAvail, 'action']
        }
      });

      setSchoolGroupInfoList(fonmateResponce);
      setInformationSharingResponse(getInformationResponse);
    }
  }, [getInformationResponse, isFocused]);


  const saveInformation = async (type: string, screenType: string, saveType: string) => {
    if (saveType === 'skip') {
      setLoading(false);
      if (isLoggedIn) setKeyboardEdit(false);
      navigation.navigate('accountSummary');
      return;
    }

    const data: Record<string, string> = {};

    organizationList.forEach(org => {
      const isConnectedByDistrict = org.other_data?.isConnectedByDistrict;
      const isSchool = getInformationResponse?.schoolList?.some(school =>
        String(school.school_id) === String(org.id)
      );

      // For Connected by District, use the ID (which is not_joined_school_id)
      // For others, use the normal ID
      const orgId = org.id;

      if (isConnectedByDistrict || isSchool) {
        data[`info_sharing_school[${orgId}]`] = org.other_data.authorized ? '1' : '0';
      } else {
        data[`info_sharing_group[${orgId}]`] = org.other_data.authorized ? '1' : '0';
      }
    });

    try {
      setLoading(true);
      const response = await addInformation(data).unwrap();

      if (response?.status === 'success' || response?.success) {
        showToast({ message: response?.message || 'Information saved successfully', type: 'success' });
        refetchInformation();

        setTimeout(() => {
          setLoading(false);
          if (isLoggedIn) {
            if (type === 'continue') {
              navigation.reset({ index: 0, routes: [{ name: 'accountSummary' }] });
            } else {
              setKeyboardEdit(false);
            }
          } else {
            navigation.navigate('accountSummary');
          }
        }, 2000);
      } else {
        throw new Error(response?.message || 'Failed to save information');
      }
    } catch (error) {
      setLoading(false);
      showErrorAlert(error);
      showToast({ message: 'Error saving information', type: 'error' });
    }
  };


  const showErrorAlert = (error) => {
    setAlertTitle(error?.data?.errors ? 'Information Error' : 'Error');
    seterrorMessage(
      error?.data?.errors?.join('\n') ||
      error?.data?.message ||
      'Something went wrong'
    );
    setalertVisible(true);
  };

  const saveMemberEmgData = () => {
    setAddMemberEmgStatus(false);
  };

  const saveCoMemberEmgData = () => {
    setAddCoMemberEmgStatus(false);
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

  // Organiation Table  data formate and header
  useFocusEffect(
    useCallback(() => {
      if (getInformationResponse && isSuccess) {
        const checkInfoSharingGroup = getInformationResponse?.infoSharingGroup ?? {};
        const checkInfoSharingSchool = getInformationResponse?.infoSharingSchool ?? {};

        const mergedData = [
          ...(getInformationResponse?.schoolGroupInfo || []).map(item => {
            const isConnectedByDistrict = item.not_joined_school_id &&
              item.not_joined_school_id !== "0" &&
              item.not_joined_school_id !== 0;

            let displayName = item.name;
            if (isConnectedByDistrict) {
              displayName = `${item.name} {Connected by District}`;
            }

            // For Connected by District, use not_joined_school_id as ID
            // For regular groups, use ref_id or company_id
            const id = isConnectedByDistrict
              ? item.not_joined_school_id
              : item.ref_id || item.company_id;

            const authorized = isConnectedByDistrict
              ? Number(checkInfoSharingSchool?.[item.not_joined_school_id] ?? 1) === 1
              : Number(checkInfoSharingGroup?.[item.ref_id || item.company_id] ?? 1) === 1;

            return {
              id: id,
              name: displayName,
              action: item.action,
              authorized: authorized,
              otherDate: item,
              isConnectedByDistrict: isConnectedByDistrict,
              originalId: item.ref_id || item.company_id, // Keep original for reference
              notJoinedSchoolId: item.not_joined_school_id // Store this separately
            };
          }),
          ...(getInformationResponse?.schoolList || []).map(item => ({
            id: item.school_id,
            name: item.school_name,
            action: "INVITE",
            authorized: Number(checkInfoSharingSchool?.[item?.school_id] ?? 1) === 1,
            otherDate: item,
            isConnectedByDistrict: false,
            originalId: item.school_id
          })),
          ...(getInformationResponse?.trialPromotionList || []).map(item => ({
            id: item.promotion_id,
            name: item.description,
            action: "CONNECTED",
            authorized: Number(checkInfoSharingGroup?.[item?.promotion_id] ?? 1) === 1,
            otherDate: item,
            isConnectedByDistrict: false,
            originalId: item.promotion_id
          })),
        ].filter(item => item.name);

        const formattedData = mergedData.map((item, index) => ({
          id: item.id,
          rowValues: [item.name],
          other_data: {
            action: item.action,
            authorized: item.authorized,
            mergedData: item,
            isConnectedByDistrict: item.isConnectedByDistrict,
            originalId: item.originalId,
            notJoinedSchoolId: item.notJoinedSchoolId
          },
        }));

        setOrganizationList(formattedData);
      }
    }, [getInformationResponse, isSuccess])
  );




  const OrganizationTableHead: TableHeader[] = [
    {
      id: 1,
      title: 'Action',
      key: 'action',
      rowContainerStyle: { opacity: isLoggedIn && !keyboardEdit ? 0.5 : 1 },
      renderCell: (rowData: TableRow, rowIndex: number) => {
        const action = rowData.other_data.action;
        let iconName = "square-outline";
        let iconColor = colors.primary;
        let iconBgColor = colors.primary + "20";
        let iconElement: React.ReactNode = null;

        switch (action) {
          case 'CONNECTED':
            iconName = "link-outline";
            break;
          case "INVITE":
            iconName = "mail-outline";
            iconBgColor = colors.primary + "20";
            break;
          case 'UPGRADE':
            iconName = "albums-outline";
            displayText = 'Upgrade';
            break;
          case 'RENEW':
            iconName = "refresh-outline";
            break;
          default:
            iconName = "help-circle-outline";

        }

        return (
          <Pressable
            onPress={() => {
              if (action === 'INVITE') {
                const schoolId = rowData.id;
                const baseUrl = API_URLS.PDF_BASE_URL;
                const PdfURL = `${baseUrl}school-group-invite-card/${userId}/${schoolId}`;
                setIsDownloadUrl(PdfURL);
                setIsDownloadModalVisible(true);
                setIsDownloadModalVisible(true);
              }
            }}
            style={({ pressed }) => [
              styles.orgActionContainer,
              action === "INVITE" && {
                backgroundColor: colors.primary + '20',
                borderRadius: 8,
                padding: 8,
                justifyContent: 'center',
                alignItems: 'center',
                minWidth: 40,
                // Add opacity only when pressed for INVITE
                opacity: pressed && action === "INVITE" ? 0.6 : 1,
              }
            ]}
          >
            <Ionicon
              name={iconName}
              size={20}
              color={action === "INVITE" ? colors.primary : iconColor}
            />
          </Pressable>

        );
      }
    },
    {
      id: 2,
      title: 'Group/School Name',
      key: 'name',
      headerContainerStyle: { flex: 2 },
      rowContainerStyle: { flex: 2, opacity: isLoggedIn && !keyboardEdit ? 0.5 : 1 },
      renderCell: (rowData: TableRow, rowIndex: number) => {
        const name = rowData.rowValues[0] as string;
        return (
          <Text style={styles.orgNameText}>{name}</Text>
        );
      }
    },

    {
      id: 3,
      title: 'AUTHORIZED Yes/No',
      key: 'authorized',
      headerContainerStyle: { flex: 2 },
      rowContainerStyle: { flex: 2, opacity: isLoggedIn && !keyboardEdit ? 0.5 : 1 },
      renderCell: (rowData: TableRow, rowIndex: number) => {
        const isAuthorized = rowData.other_data?.authorized;
        return (
          <View style={styles.authorizedContainer} key={rowIndex}>
            <View style={styles.radioRow}>
              {/* Yes */}
              <View style={styles.radioCellWithBorder}>
                <TouchableOpacity
                  style={styles.radioOption}
                  onPress={() => handleAuthorizationChange(rowData, 'yes')}
                  disabled={!keyboardEdit}
                >
                  <View style={styles.radioCircle}>
                    {isAuthorized && <View style={styles.radioSelected} />}
                  </View>
                  <Text style={styles.radioLabel}>Yes</Text>
                </TouchableOpacity>
              </View>

              {/* No */}
              <View style={styles.radioCell}>
                <TouchableOpacity
                  style={styles.radioOption}
                  onPress={() => handleAuthorizationChange(rowData, 'no')}
                  disabled={!keyboardEdit}
                >
                  <View style={styles.radioCircle}>
                    {!isAuthorized && <View style={styles.radioSelected} />}
                  </View>
                  <Text style={styles.radioLabel}>No</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      }
    }

  ];

  const [organizationList, setOrganizationList] = useState<TableRow[]>([]);
  // const [organizationList, setOrganizationList] = useState<TableRow[]>([

  //   {
  //     id: 1,
  //     rowValues: ["Al Inst of Deaf and Blind"],
  //     other_data: { 
  //       selected: false,
  //       authorized: false,
  //       status: "invite", 
  //       availability: "available"
  //     }
  //   },
  //   {
  //     id: 2,
  //     rowValues: ["TEST SCHOOL"],
  //     other_data: { 
  //       selected: false,
  //       authorized: false,
  //       status: "upgrade",
  //       availability: "full"
  //     }
  //   },
  //   {
  //     id: 3,
  //     rowValues: ["Test Organization Company"],
  //     other_data: { 
  //       selected: true,
  //       authorized: true,
  //       status: "connected", 
  //       availability: "available"
  //     }
  //   },
  //   {
  //     id: 4,
  //     rowValues: ["Test District"],
  //     other_data: { 
  //       selected: false,
  //       authorized: false,
  //       status: "renew",
  //       availability: "expired"
  //     }
  //   }
  // ]);

  // Handler functions

  const handleRowSelection = (rowData: TableRow) => {
    const updatedList = organizationList.map(org =>
      org.id === rowData.id
        ? {
          ...org,
          other_data: {
            ...org.other_data,
            selected: !org.other_data.selected
          }
        }
        : org
    );
    setOrganizationList(updatedList);
  };

  const handleAuthorizationChange = (rowData: TableRow, selectedValue: string) => {
    const isAuthorized = selectedValue === 'yes';

    const updatedList = organizationList.map(org =>
      org.id === rowData.id
        ? {
          ...org,
          other_data: {
            ...org.other_data,
            authorized: isAuthorized
          }
        }
        : org
    );
    setOrganizationList(updatedList);
  };

  // ################

  const EmergencyContactListHead: TableHeader[] = [
    {
      id: 1,

      title: 'Group/School Name',
      key: 'g-name',
      renderCell: (rowData, rowIndex) => {
        const isGroupNameGreen = rowData.other_data.active_plan || rowData.other_data.active_promotion;
        const isAvailabilityGreen = rowData.other_data.availabilty === "AVAILABLE" ? true :
          rowData.other_data.availabilty === "FULL" ? false : false;
        return (
          //@ts-ignore
          <Text style={styles.tableRowSchoolNameTxtStyle(isAvailabilityGreen, false)}>{String(rowData.rowValues[0])}</Text>
        )
      }
    },
    {
      id: 2,
      title: 'Member Availability',
      key: 'mem-ava',
      renderCell: (rowData, rowIndex) => {
        const isAvailabilityGreen = rowData.other_data.availabilty === "AVAILABLE" ? true :
          rowData.other_data.availabilty === "FULL" ? false : false;
        return (
          //@ts-ignore
          <Text style={styles.tableRowSchoolNameTxtStyle(isAvailabilityGreen, true)}>{String(rowData.rowValues[1])}</Text>
        )
      }
    },

    {
      id: 3,
      title: 'Action',
      key: 'action',
      renderCell: (rowData, rowIndex) => {
        const isGroupNameGreen = rowData.other_data.active_plan || rowData.other_data.active_promotion;
        const isAvailabilityGreen = rowData.other_data.availabilty === "AVAILABLE";
        const shouldShowNothing = isGroupNameGreen && isAvailabilityGreen;
        const shouldShowInvite = !isGroupNameGreen && rowData.other_data.availabilty === "NONE";
        const shouldShowAlert = (rowData.other_data.availabilty === "FULL" || rowData.other_data.availabilty === "EXPIRED");
        const buttonText = shouldShowNothing ? "" : shouldShowInvite ? "Invite" : shouldShowAlert ? "Alert" : "";
        if (shouldShowNothing) return <Text style={styles.emptyCellTextStyle}>-</Text>;
        return (
          <Pressable
            onPress={() => {
              if (buttonText === "Invite") {
                // console.log('@@@@@@ buttonText ====>>>>>>>>', buttonText, userId)
                setIsDownloadModalVisible(true);
              }
            }}
            //@ts-ignore
            style={styles.tableActionBtnContainer(buttonText)}
          >
            {/* @ts-ignore */}
            <Text style={styles.tableActionBtnTxtStyle(buttonText)}>{buttonText}</Text>
          </Pressable>
        );
      }
    },
  ]

  function handleOnSubmit(values: any) {
    throw new Error('Function not implemented.');
  }

  const insets = useSafeAreaInsets();

  return (
    <PageBackgroundProvider
      showHeader
      isLoading={myGroupsLoading || loading}
      isPreRegister={!isLoggedIn}
      hideBackIcone={{ isVisible: true, onPress: handleBackPress }}
      subtitle={{
        isVisible: !isLoggedIn,
        text: t("last_page_update", { currentStep: 8, lastStep: 9 }),
        textStyle: {
          color: last_page_updated?.includes('sharing') ? colors.primary : colors.black,
          fontWeight: '600',
          fontSize: fontSize.base
        },
      }}
      isEditIcone={isLoggedIn && !keyboardEdit}
      onEditAction={() => { setKeyboardEdit(true) }}
      title={isLoggedIn ? t(`${infosharing}.info_sharing`) : t(`${infosharing}.member_enrollment`)}
    >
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
      <>
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}>
              <View style={styles.container}>
                {!myGroupsLoading && <KeyboardAwareScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  enableAutomaticScroll
                  extraScrollHeight={100}
                  keyboardDismissMode="on-drag"
                  enableOnAndroid>

                  <Formik
                    innerRef={formRef}
                    initialValues={{
                      firstName: '',
                      lastName: '',
                      dateOfBirth: '',
                      relationship: '',
                      state: '',
                      schoolType: '',
                      schoolName: '',
                      city: '',
                    }}
                    validationSchema={validationSchema}
                    onSubmit={values => {
                      // console.log(values);
                      handleOnSubmit(values);
                    }}
                    validateOnMount
                    validateOnBlur={true}
                    enableReinitialize>
                    {({
                      handleChange,
                      handleBlur,
                      handleSubmit,
                      values,
                      errors,
                      touched,
                      setFieldValue,
                      validateForm,
                      setTouched,
                      isValid,
                      isSubmitting,
                    }) => (
                      <>

                        <View
                          style={{
                            borderRadius: 14,
                            backgroundColor: colors.white,
                            padding: 16,
                          }}>
                          <View
                            style={{ flexDirection: 'row', marginBottom: 10 }}>
                            <MaterialIcons
                              name="account-group-outline"
                              size={24}
                              color={colors.primary}
                            />
                            <CustomText
                              text={t(`${infosharing}.connect_to_your_children`)}
                              fontSize={fontSize.xl}
                              fontWeight={'bold'}
                              style={{ marginLeft: 10 }}
                            />
                          </View>
                          <View style={styles.customBottomBorder} />
                          <>
                            <CustomText
                              text={t(`${infosharing}.forgetting_to_update`)}
                              color={colors.black}
                              fontSize={fontSize.lg}
                              fontWeight={'bold'}
                              style={{ marginVertical: 10 }}
                            />
                            <CustomText
                              text={t(`${infosharing}.share_your_information`)}
                              color={colors.black}
                              fontSize={fontSize.lg}
                              fontWeight='500'
                              style={{ marginVertical: 10 }}
                            />

                            {/* <CustomText
                            text={t(`${infosharing}.authorize_erec_school`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                          />
                          <RadioGroup
                            layout="row"
                            radioButtons={childrenStatusButtons}
                            onPress={setSelectedSchoolStatus}
                            selectedId={selectedSchoolStatus}
                            containerStyle={{ marginVertical: 10 }}
                          />
                          <CustomText
                            text={t(`${infosharing}.authorize_erec_group`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                          />
                          <RadioGroup
                            layout="row"
                            radioButtons={groupStatusButtons}
                            onPress={setSelectedGroupStatus}
                            selectedId={selectedGroupStatus}
                            containerStyle={{ marginVertical: 10 }}
                          />  */}

                            {/* <CustomText
                            text={t(`${infosharing}.no_active_account`)}
                            color={colors.black}
                            fontSize={fontSize.lg}
                            style={{ marginVertical: 10 }}
                          /> */}

                            {/*  */}
                            <>

                              <View style={{
                                borderWidth: 2,
                                borderColor: colors.primary,
                                borderRadius: 12,
                                padding: 16,
                                marginVertical: 16,
                                backgroundColor: colors.white,
                              }}>

                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 }}>
                                  <View style={{

                                    borderRadius: 8,
                                    padding: 8,
                                    marginRight: 12,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minWidth: 40,
                                    minHeight: 40,
                                  }}>
                                    <Ionicon name="link-outline" size={24} color={colors.primary} />
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <CustomText
                                      text={t(`${infosharing}.you're_electronically_connected`)}
                                      fontWeight="600"
                                      color={colors.black}
                                      fontSize={fontSize.base}
                                      style={{ marginBottom: 4 }}
                                    />

                                  </View>
                                </View>

                                {/* Second item */}
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 }}>
                                  <View style={{
                                    backgroundColor: colors.primary + '20',
                                    borderRadius: 8,
                                    padding: 8,
                                    marginRight: 12,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minWidth: 40,
                                    minHeight: 40,
                                  }}>

                                    <Ionicon name="mail-outline" size={24} color={colors.primary} />
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <CustomText
                                      text={t(`${infosharing}.invite_school`)}
                                      fontWeight="600"
                                      color={colors.black}
                                      fontSize={fontSize.base}
                                      style={{ marginBottom: 4 }}
                                    />

                                  </View>
                                </View>

                                {/* Third item */}
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 }}>
                                  <View style={{

                                    borderRadius: 8,
                                    padding: 8,
                                    marginRight: 12,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minWidth: 40,
                                    minHeight: 40,
                                  }}>
                                    <Ionicon name="refresh-outline" size={24} color={colors.primary} />
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <CustomText
                                      text={t(`${infosharing}.renew_subscription`)}
                                      fontWeight="600"
                                      color={colors.black}
                                      fontSize={fontSize.base}
                                      style={{ marginBottom: 4 }}
                                    />

                                  </View>
                                </View>

                                {/* Fourth item */}
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                  <View style={{

                                    borderRadius: 8,
                                    padding: 8,
                                    marginRight: 12,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minWidth: 40,
                                    minHeight: 40,
                                  }}>
                                    <Ionicon name="albums-outline" size={24} color={colors.primary} />
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <CustomText
                                      text={t(`${infosharing}.upgrade_premium`)}
                                      fontWeight="600"
                                      color={colors.black}
                                      fontSize={fontSize.base}
                                      style={{ marginBottom: 4 }}
                                    />

                                  </View>
                                </View>
                              </View>

                              {/* Share Button - Separate from the info box */}


                            </>
                            <TouchableOpacity style={{
                              width: '90%',
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }} onPress={onSharePress}>


                              <View style={{
                                backgroundColor: colors.primary + '20',
                                borderRadius: 8,
                                padding: 8,
                                marginRight: 12,
                                justifyContent: 'center',
                                alignItems: 'center',
                                minWidth: 40,
                                minHeight: 40,
                              }}>
                                <IoniconFA
                                  name={'share-square-o'}
                                  size={20}
                                  color={colors.primary}
                                />
                              </View>

                              <CustomText
                                text={t(`${infosharing}.share_your_emergency`)}
                                color={colors.black}
                                fontSize={15}
                                fontWeight={'bold'}

                              />
                            </TouchableOpacity>

                            <>

                              {/* 
                            {informationSharingResponse?.schoolGroupInfo?.length >
                              0 ? (
                              <View style={{ marginTop: 5 }}>
                                <CustomTable
                                  tableData={schoolGroupInfoList}
                                  tableHead={EmergencyContactListHead}
                                />
                              </View>
                            ) : (
                              <View
                                style={{
                                  marginTop: 10,
                                  alignItems: 'center',
                                  paddingVertical: 20,
                                  backgroundColor: colors.white,
                                  borderRadius: 10,
                                }}>
                                <CustomText
                                  text={t(`${infosharing}.no_data_available`)}
                                  fontSize={fontSize.base}
                                  style={{ color: colors.black_light2a }}
                                />
                              </View>
                            )} */}
                              {getInformationResponse && (
                                getInformationResponse.schoolGroupInfo?.length > 0 ||
                                  getInformationResponse.schoolList?.length > 0 ||
                                  getInformationResponse.trialPromotionList?.length > 0 ? (
                                  <View style={{ marginTop: 5 }}>
                                    <CustomTable
                                      tableData={organizationList}
                                      tableHead={OrganizationTableHead}
                                    />
                                  </View>
                                ) : (
                                  <View
                                    style={{
                                      marginTop: 10,
                                      alignItems: 'center',
                                      paddingVertical: 20,
                                      backgroundColor: colors.white,
                                      borderRadius: 10,
                                    }}>
                                    <CustomText
                                      text={t(`${infosharing}.no_data_available`)}
                                      fontSize={fontSize.base}
                                      style={{ color: colors.black_light2a }}
                                    />
                                  </View>
                                )
                              )}

                            </>
                          </>

                        </View>

                        {addMemberEmgStatus || addCoMemberEmgStatus ? (
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                            }}>
                            <MainCustomButton
                              title={t(`${infosharing}.go_back`)}
                              backgroundColor={colors.white}
                              onPress={() =>
                                addMemberEmgStatus
                                  ? setAddMemberEmgStatus(false)
                                  : setAddCoMemberEmgStatus(false)
                              }
                              style={styles.CustomButton1Style}
                              textStyle={{ color: colors.black }}
                              icon="arrow-back"
                              iconColor={colors.black}
                            />
                            <MainCustomButton
                              title={t(`${infosharing}.save_continue`)}
                              backgroundColor={colors.primary}
                              onPress={() =>
                                addMemberEmgStatus
                                  ? saveMemberEmgData()
                                  : saveCoMemberEmgData()
                              }
                              style={styles.CustomButton2Style}
                            />
                          </View>
                        ) : null}
                      </>
                    )}
                  </Formik>
                </KeyboardAwareScrollView>
                }
              </View>
              <CustomModal
                visible={isDownloadModalVisible}
                onClose={() => { setIsDownloadModalVisible(false) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <CustomText
                    text={'Download the PDF'}
                    color={colors.black}
                    fontSize={fontSize.lg}
                    fontWeight={'bold'}
                  />
                  <TouchableOpacity onPress={() => setIsDownloadModalVisible(false)}>
                    <Ionicon name="close-circle" size={22} color={colors.black} />
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 16,
                    marginTop: 20,
                    backgroundColor: colors.black_light2,
                    justifyContent: 'space-between',
                    borderRadius: 10,
                  }}>
                  <CustomText
                    text={'eREC Invitation'}
                    color={colors.white}
                    fontSize={fontSize.base}
                    fontWeight={'bold'}
                  />
                  <MainCustomButton
                    title={'Download'}
                    backgroundColor={colors.white}
                    onPress={() => {
                      setIsDownloadModalVisible(false);
                      setIsDownloadPdfModalVisible(true)
                    }}
                    style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                    textStyle={{ color: colors.primary, fontSize: fontSize.base }}
                  />
                </View>
              </CustomModal>
              <DownloadPDF
                isInvite={true}
                isSchool={false}
                PdfURL={isDownloadUrl}
                downloadFileName={'eREC_Invitation'}
                isVisible={isDownloadPdfModalVisible}
                onClose={() => {
                  setIsDownloadModalVisible(false);
                  setIsDownloadPdfModalVisible(false);
                }}
              />
            </KeyboardAvoidingView>
            {keyboardEdit && !addMemberEmgStatus && !addCoMemberEmgStatus ? (
              <PageBagroundAppFooter
                actions={[
                  {
                    id: 1,
                    type: 'outline',
                    icon: !isLoggedIn ? "arrow-back" : undefined,
                    onPress: handleBackPress,
                    label: isLoggedIn ? t(`${infosharing}.cancel`) : t(`${infosharing}.go_back`)
                  },
                  {
                    id: 2,
                    type: 'solid',
                    label: isLoggedIn ? t(`${infosharing}.save`) : t(`${infosharing}.save_continue`),
                    onPress: () => { saveInformation('finish', 'view', 'save') },
                  },
                  {
                    id: 3,
                    type: !isLoggedIn ? 'outline' : 'finish',
                    hidden: isLoggedIn,
                    label: t(`${infosharing}.skip_for_now`),
                    onPress: () => { saveInformation('finish', 'view', 'skip') },
                  },
                ]}
              />
            ) : null}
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
          </View>
        </View>
      </>
    </PageBackgroundProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  } as ViewStyle,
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
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.black_light2,
    width: '100%',
  },
  CustomButton4Style: {
    marginTop: 10,
    // marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
    width: '100%',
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
  icon: {
    marginRight: 5,
  },
  item: {
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.black_light2a,
    borderRadius: 10,
    marginVertical: 5,
  },
  row: {
    flexDirection: 'row',
  },
  customBottomBorder: {
    width: '100%',
    height: 2,
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    opacity: 0.4,
  },
  tableRowSchoolNameTxtStyle: (isStats: string = '', isCapitalize: boolean = false) => {
    return {
      fontSize: fontSize.base,
      fontWeight: '500',
      padding: 2,
      paddingVertical: 6,
      textAlign: 'center',
      color: isStats ? 'green' : 'red',
    } as TextStyle
  },
  tableActionBtnContainer: (buttonText: string) => {
    return {
      backgroundColor: buttonText === "Invite" ? colors.primary : 'red',
      paddingVertical: 7,
      marginHorizontal: 5,
      paddingHorizontal: 14,
      borderRadius: 5,
      justifyContent: 'center',
      alignItems: 'center'
    } as ViewStyle
  },
  tableActionBtnTxtStyle: (buttonText: string) => {
    const btTextColor = buttonText === "Invite" ? colors.white : buttonText !== "Invite" ? colors.white : "red";
    return {
      color: btTextColor,
      fontSize: fontSize.base,
      padding: 2,
      fontWeight: '500',
      textAlign: 'center',
      textTransform: 'capitalize'
    } as TextStyle
  },
  emptyCellTextStyle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.black,
    textAlign: 'center',
    marginHorizontal: 10,
    textTransform: 'capitalize'
  },
  orgCellContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },

  orgCategoryText: {
    fontSize: fontSize.sm,
    color: colors.black_light2a,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  permissionsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },



  singleRadioContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  orgActionIconContainer: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
  } as ViewStyle,


  authorizedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  } as ViewStyle,


  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  } as ViewStyle,
  radioLabel: {
    fontSize: fontSize.sm,
    color: colors.black,
    fontWeight: '500',
  } as TextStyle,
  radioSeparator: {
    color: colors.black_light2a,
    fontSize: fontSize.sm,
    fontWeight: 'bold',
    marginHorizontal: 4,
  } as TextStyle,

  orgActionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    // backgroundColor: colors.primary,
    padding: 4,
  } as ViewStyle,

  orgActionText: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.black,
  } as TextStyle,
  orgNameText: {
    fontSize: fontSize.base,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 4,
    color: colors.black,
  } as TextStyle,
  radioRow: {
    flexDirection: 'row',

    alignItems: 'stretch',

  } as ViewStyle,

  radioCellWithBorder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',


    alignSelf: 'stretch',
  },
  radioCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    alignSelf: 'stretch',
  },


});

export default InformationSharingScreen;
