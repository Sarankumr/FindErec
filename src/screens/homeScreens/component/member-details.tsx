import React, { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, TextStyle, TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { MembershipResponse } from "../../../store/data-type";
import DownloadPDF from "../../download-document/download-pdf";
import CustomModal from "../../../components/CustomModal";
import CustomText from "../../../components/CustomText";
import { colors, fontSize } from "../../../themes/theme";
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainCustomButton from "../../../components/mainButtonComponents/MainCustomButton";
import moment from "moment";
import StorageService from "../../../utils/storageService";
import { useAccountActiveMembershipMutation, useAccountDeactiveMembershipMutation, useCancelMembershipMutation } from "../../../api/endpoints/accountSummaryApi";
import { API_URLS } from "../../../utils/apiUrls";
import { ActionButton, Modal } from "./CustomAlert";
import { Icon } from "react-native-elements";
import Clipboard from '@react-native-clipboard/clipboard';
import { useDeleteAccountMutation } from "../../../Drawer/api-action/drawer-api";
import AnalyticsService from "../../../firebase-analytics/analytics";
import CrashlyticsService from "../../../firebase-analytics/crash-analytics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { setGroupDashboard } from "../../../store/group-admin-slice";
import { clearStorage } from "../../../utils/utils";
import { logoutState, setCheckContactNumberList, setFindContactIsUpdate, setRecentContacts, setUserDetails } from "../../../store/authSlice";
import { setGetMemberEmergencyContacts, setMemberDashboardDetails, setUserAccountSummaryDetails } from "../../../store/MemberPreRegSlice";
import { useToast } from "../../../contexts/ToastContext";
import { useTranslation } from "react-i18next";
import { apiSlice } from "../../../api/apiSlice";


export interface MemberDetailsProps {
    userID: string;
    data: MembershipResponse
    navigation?: any
    onToastActionStatus?: (message: string, color: string, response: any, type: 'success' | 'error') => void
}

export interface AlertProps {
    alertType: string,
    title: string,
    body: string,
    action: ActionButton[]
}

export type AlertDataType = 'account' | 'cancel';


const MemberDetails: React.FC<MemberDetailsProps> = ({
    data = null,
    navigation,
    userID = null,
    onToastActionStatus = () => { }
}) => {

    const { t } = useTranslation();
    const drawer = `screens.drawer`;
    const { showToast } = useToast();
    const dispatch = useDispatch()
    const [copied, setCopied] = useState(false);
    const [userId, setUserId] = useState<number>(0);
    const [isDownloadUrl, setIsDownloadUrl] = useState('');
    const [isModalVisible, setModalVisible] = useState(false);
    const [isAlertActionArray, setIsAlertActionArray] = useState<AlertProps>({
        alertType: '',
        title: '',
        body: '',
        action: [{ label: '', onPress: () => { }, type: 'default', }]
    })
    const [isDownloadModalVisible, setIsDownloadModalVisible] = useState(false);
    const [isDownloadPdfModalVisible, setIsDownloadPdfModalVisible] = useState(false);
    const [isDownloadModalName, setIsDownloadModalName] = useState('School Authorization Form');
    const [deleteModalVisibel, setDeleteModalVisibel] = useState(false);


    // RTK API ---
    const [activateMembership, { data: activateData, isLoading: actLoading }] = useAccountActiveMembershipMutation();
    const [deactiveMembership, { data: deactivateData, isLoading }] = useAccountDeactiveMembershipMutation();
    const [cancelMembership, { data: cancelData, isLoading: cancelLoading }] = useCancelMembershipMutation();
    const [onDeleteAccountApi, { isLoading: isAccountDeleteLoading }] = useDeleteAccountMutation();



    useEffect(() => {
        const fetchUserId = async () => {
            const storedUserId = await StorageService.getUserId();
            if (storedUserId) {
                setUserId(storedUserId);
            }
        };
        fetchUserId();
    }, [navigation]);


    useEffect(() => {
        const initialUrl = getDownloadUrl(); // Default is 'member'
        setIsDownloadUrl(initialUrl);
    }, [navigation, data, userId, isDownloadModalName]);

    const onDeActivateMembership = async () => {
        try {
            const apiBody = { userId: userId };
            const response = await deactiveMembership(apiBody).unwrap();
            onToastActionStatus(response.message, '#14AE5C', response, 'success');
            setModalVisible(false);
        } catch (error: any) {
            setModalVisible(false);
            onToastActionStatus(error.message, 'red', error, 'error');
        }
    }
    const onActivateMembership = async () => {
        try {
            const apiBody = { userId: userId };
            const response = await activateMembership(apiBody).unwrap();
            onToastActionStatus(response.message, '#14AE5C', response, 'success');
            setModalVisible(false);
        } catch (error: any) {
            setModalVisible(false);
            onToastActionStatus(error.message, 'red', error, 'error');
        }
    }

    const onCancelMembership = async () => {
        try {

            const apiBody = { cancel_order_id: data?.orderIdForCancel };
            const response = await cancelMembership({ apiBody: apiBody, userId: userId }).unwrap();
            setModalVisible(false);
            if (response.status === 'success') {
                onToastActionStatus(response.message, '#14AE5C', response, 'success');
            } else {
                onToastActionStatus(response.message, 'red', response, 'error');
            }
        } catch (error: any) {
            setModalVisible(false);
            onToastActionStatus(error.message, 'red', error, 'error');
        }
    }

    const onSelectedTab = (tabData: any) => {
        const newUrl = getDownloadUrl(tabData.key);
        setIsDownloadUrl(newUrl);
    }


    const getDownloadUrl = (tabKey?: string) => {
        const baseURL = API_URLS.PDF_BASE_URL;
        if (isDownloadModalName === 'School Authorization Form') {
            return `${baseURL}school-autherization-form/${userId}`;
        } else {
            return `${baseURL}member-card/${userId}/${tabKey ?? 'member'}`;
        }
    };


    const handleActivate = () => {
        if (data?.memberInfo?.enabled === '0') {
            onActivateMembership();
        } else {
            onDeActivateMembership();
        }
        setModalVisible(false);
    };

    const handleCancel = () => {
        setModalVisible(false);
    };



    const memberInfo = data?.memberInfo;
    const isRegistered = memberInfo?.finish_registration === '1';
    const isEnabled = memberInfo?.enabled === '1';
    const memberType = memberInfo?.member_type ?? '';

    const statusText = isRegistered
        ? `${isEnabled ? 'Active' : 'Inactive'} - ${memberType.charAt(0).toUpperCase() + memberType.slice(1)}`
        : `Inactive - ${memberType.charAt(0).toUpperCase() + memberType.slice(1)}`;
    const statusTextColor =
        data?.memberInfo
            ?.enabled === '1' && data?.memberInfo
                ?.finish_registration === '1'
            ? false
            : true


    const onUpdateTheAlertData = (type: AlertDataType = 'account') => {
        if (type === 'account') {
            setIsAlertActionArray({
                alertType: 'account',
                title: 'Change Status',
                body: `Do you wish to ${data?.memberInfo?.enabled === '0' ? 'Activate' : 'de-activate'} your eREC account temporarily?`,
                action: [
                    {
                        label: 'Cancel',
                        onPress: handleCancel,
                    },
                    {
                        type: 'default',
                        loading: cancelLoading,
                        label: `Yes, ${String(data?.memberInfo?.enabled) === '0' ? 'Activate' : 'Deactivate'}`,
                        onPress: handleActivate,
                    },
                ]
            });
        } else {
            setIsAlertActionArray({
                alertType: type,
                title: 'Are your Sure?',
                body: "Do you wish to cancel your eREC memerbship?",
                action: [
                    {
                        label: 'Cancel',
                        onPress: handleCancel,
                    },
                    {
                        type: 'default',
                        label: `Yes`,
                        onPress: onCancelMembership,
                    },
                ]
            });
        }
        setModalVisible(true);
    }

    const logoutHandle = async () => {
        try {
            await clearStorage(); // await is important
            await AsyncStorage.multiRemove([
                'token',
                'loggedIn',
                'isOtpVerified',
                'isBiometricLogin',
                'rememberedCredentials',
            ]);
            // ✅ Remove only session-related keys
            await AsyncStorage.setItem('isLoggedOut', 'true');


            dispatch(setGroupDashboard({}));
            dispatch(setCheckContactNumberList([]));
            dispatch(setFindContactIsUpdate([]));
            dispatch(setUserAccountSummaryDetails(undefined));
            dispatch(setUserDetails({ userName: '' }));
            dispatch(setRecentContacts(''));
            dispatch(setMemberDashboardDetails(undefined));
            dispatch(setGetMemberEmergencyContacts(undefined))
            dispatch(setMemberDashboardDetails({ memberInfo: null, coMemberData: null }));
            dispatch(apiSlice.util.resetApiState());

            // On logout Crashlytic 
            await AnalyticsService.onSignOut();
            await CrashlyticsService.clearUserSession();
            // -------
            const logoutTimer = setTimeout(() => {
                // Redux resets
                dispatch(logoutState(false));
                showToast({ message: 'Logged out successfully', type: 'success' });
            }, 500);
            return () => clearTimeout(logoutTimer);
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
        }
    };


    const _deleteAccountApi = async () => {
        try {
            const deleteAccountRes = await onDeleteAccountApi({}).unwrap();
            console.log('@@@@ _deleteAccountApi ===>>>>', deleteAccountRes)
            if (deleteAccountRes.status === 'success') {
                logoutHandle();
                setDeleteModalVisibel(false)
                showToast({ message: deleteAccountRes.message, type: 'success' })
            } else {
                // setDeleteModalVisibel(false)
                console.log('@@@@ _deleteAccountApi ===>>>>', deleteAccountRes)
                showToast({ message: deleteAccountRes.message, type: 'error' })
            }
        } catch (err: any) {
            console.log('@@@@ _deleteAccountApi err  ===>>>>', err)
            showToast({ message: err.message, type: 'error' })
        }
    }



    const clipboardCopy = (text: string) => {
        Clipboard.setString(text);
        setCopied(true);
        onToastActionStatus('eREC Member ID copied to clipboard', '#14AE5C', { status: 'success' }, 'success');
        setTimeout(() => setCopied(false), 1500);
    };



    const hasChildData = data?.childMemberData?.length > 0;
    const checkMemberIsDisable = Number(data?.memberInfo?.revert_basic) === 1;
    return (
        <View style={styles.container}>
            <View style={styles.detailview}>
                <View style={styles.groupdetailsrow}>
                    <View style={{ flex: 0.5 }}>
                        <Text style={styles.grouplabel}>Member Name</Text>
                    </View>
                    <View style={{ flex: 0.5 }}>
                        <Text style={[styles.groupvalue, { textAlign: 'right' }]}>
                            {data?.memberInfo?.first_name}{' '}
                            {data?.memberInfo?.last_name}
                        </Text>
                    </View>
                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>eREC Member ID</Text>
                    <TouchableOpacity
                        onPress={() => clipboardCopy(data?.memberInfo?.member_id)}
                        style={styles.memberIdContainerView}
                    >
                        <Text style={styles.groupvalue}>
                            {data?.memberInfo?.member_id}
                        </Text>
                        {copied ? (
                            <Icon name="check" type="material" color={colors.white} size={16} />
                        ) : (
                            <Icon name="content-copy" type="material" color={colors.white} size={16} />
                        )}
                    </TouchableOpacity>

                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>Account Status</Text>
                    <Text style={[styles.groupvalue, styles.activeStatus(statusTextColor)]}>
                        {statusText}
                    </Text>
                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>Last Sign in</Text>
                    <Text style={styles.groupvalue}>{data?.lastLoginInfo?.created_dt ? moment(data?.lastLoginInfo?.created_dt).format('MM/DD/YYYY') : 'N/A'}</Text>
                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>Account Type</Text>
                    <Text style={styles.groupvalue}>Individual Member</Text>
                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>Expiration Date</Text>
                    <Text style={[styles.groupvalue, styles.expired]}>
                        {data?.memberInfo?.renewal_date
                            ? moment(
                                data?.memberInfo?.renewal_date,
                            ).format('MM/DD/YYYY')
                            : ''}
                    </Text>
                </View>

                <View style={styles.groupdetailsrow}>
                    <Text style={styles.grouplabel}>Online Display Settings</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('displaySetting')}>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            style={[styles.groupvaluenew, { maxWidth: Dimensions.get("window").width * 0.4 }]}
                        >
                            {data?.memberInfo?.public === '1'
                                ? `Full Access - ${data?.memberInfo?.display_mode === '1'
                                    ? 'Secure'
                                    : data?.memberInfo?.display_mode === '2'
                                        ? 'Secure/Private'
                                        : data?.memberInfo?.display_mode === '3'
                                            ? 'Secure/Anonymous'
                                            : ''
                                }`
                                : 'Restricted Access - Secure/Anonymous'}
                        </Text>


                    </TouchableOpacity>
                </View>

                {data?.showCancelMembership === 1 && (
                    <View style={styles.groupdetailsrow}>
                        <Text style={styles.grouplabel}>Membership</Text>
                        <TouchableOpacity
                            onPress={() => { onUpdateTheAlertData('cancel'); }}
                        >
                            <Text
                                numberOfLines={1}
                                ellipsizeMode={"tail"}
                                style={[styles.groupvaluenew,
                                styles.activeStatus(true),
                                { maxWidth: Dimensions.get("window").width * 0.4 }]}
                            >
                                Cancel
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            <View style={styles.containervalue}>

                <View style={styles.divider} />

                {data?.memberInfo?.enabled === '1' && (
                    <View style={styles.actionRow}>
                        <Text style={styles.grouplabel}>eREC Members Card(s)</Text>
                        <TouchableOpacity
                            style={styles.memberviewbutton}
                            onPress={() => {
                                const name = 'eREC Members Card(s)';
                                setIsDownloadModalName(name);
                                setIsDownloadUrl(getDownloadUrl('member'));
                                setIsDownloadModalVisible(true);
                            }}
                        >
                            <Text style={styles.memberviewbuttonText}>View</Text>
                        </TouchableOpacity>
                    </View>
                )}
                {data?.childMemberData?.length > 0 && (
                    <View style={styles.actionRow}>
                        <Text style={styles.grouplabel}>School Authorization Form</Text>
                        <TouchableOpacity
                            style={[styles.memberviewbutton]}
                            onPress={() => {
                                setIsDownloadModalName('School Authorization Form');
                                setIsDownloadModalVisible(true);
                            }}
                        >
                            <Text style={[styles.buttonText, styles.disableText]}>
                                View
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={styles.actionRow}>
                    <Text style={styles.grouplabel}>{data?.memberInfo?.enabled === '0' ? 'Activate' : 'De-activate'} Membership</Text>
                    <TouchableOpacity
                        style={[styles.memberdeactivebutton]}
                        onPress={() => { onUpdateTheAlertData('account'); }}
                    >
                        {isLoading || actLoading ? <ActivityIndicator size={20} color={colors.primary} /> : (
                            <Text style={[styles.buttonText, styles.disableText]}>
                                {data?.memberInfo?.enabled === '0' ? 'Activate' : 'De-activate'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.actionRow}>
                    <Text style={styles.grouplabel}>Delete My Account</Text>
                    <TouchableOpacity
                        style={[styles.memberdeactivebutton]}
                        onPress={() => { setDeleteModalVisibel(true); }}
                    >
                        {isAccountDeleteLoading ? <ActivityIndicator size={20} color={colors.primary} /> : (
                            <Text style={[styles.buttonText]}>
                                {"Delete"}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
            {/* download modal */}
            <View>
                <CustomModal
                    visible={isDownloadModalVisible}
                    onClose={() => { setIsDownloadModalVisible(false) }}
                >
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
                    <View style={styles.downloadBtnContainerStyle}>
                        <CustomText
                            text={isDownloadModalName}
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
            </View>
            <DownloadPDF
                PdfURL={isDownloadUrl}
                isVisible={isDownloadPdfModalVisible}
                onClose={() => setIsDownloadPdfModalVisible(false)}
                isSchool={isDownloadModalName === 'School Authorization Form'}
                onTabActionOnPress={(data: any) => { onSelectedTab(data); }}
                hasChildData={hasChildData}
            />
            {isModalVisible && (
                <Modal
                    transparent
                    modalType={'info'}
                    visible={isModalVisible}
                    title={isAlertActionArray.title}
                    body={isAlertActionArray.body}
                    onClose={() => setModalVisible(false)}
                    onRequestClose={() => setModalVisible(false)}
                    actions={isAlertActionArray.action}
                />
            )}

            <Modal
                modalType={'info'}
                visible={deleteModalVisibel}
                title={t(`${drawer}.delete_title`)}
                body={t(`${drawer}.delete_desc`)}
                onClose={() => setDeleteModalVisibel(false)}
                actions={[
                    { label: 'Cancel', onPress: () => setDeleteModalVisibel(false), type: 'default' },
                    { label: 'Yes, Delete', onPress: () => _deleteAccountApi(), loading: isAccountDeleteLoading },
                ]}
            />
        </View>
    )
}



const styles = StyleSheet.create({
    container: {
        // flex: 1,
    },
    detailview: {
        // flex: 1,
    },
    containernew: {
        flex: 1,
        padding: 15,
    },
    groupdetailsrow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    grouplabel: {
        color: '#fff',
        fontSize: fontSize.md,
        fontWeight: 'bold',
    },
    groupvalue: {
        color: '#fff',
        fontSize: fontSize.base,
        textTransform: 'capitalize'
    },
    groupvaluenew: {
        color: '#2563eb',
        fontSize: fontSize.base,
        textDecorationLine: 'underline',
        fontWeight: 'bold'
    },
    expired: {
        color: 'red'
    },
    containervalue: {
    },
    divider: {
        height: 1,
        backgroundColor: '#555',
        marginBottom: 10,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#444',
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },
    memberviewbutton: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        borderRadius: 5,
        width: 47,
        height: 32,
    },
    buttonText: {
        color: '#800000',
        fontSize: fontSize.base,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    memberviewbuttonText: {
        color: '#800000',
        fontSize: fontSize.base,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    disableButton: {
        backgroundColor: '#fff',
        width: 59,
        height: 32,
    },
    disableText: {
        color: '#800000',
    },
    activeStatus: (isActive: boolean) => {
        return {
            color: isActive ? 'red' : 'green',
        } as TextStyle
    },
    memberdeactivebutton: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        paddingHorizontal: 1,
        borderRadius: 5,
        width: 85,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center'
    },
    downloadBtnContainerStyle: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginTop: 20,
        backgroundColor: colors.black_light2,
        justifyContent: 'space-between',
        borderRadius: 10,
    },
    memberIdContainerView: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    }
})


export default MemberDetails;