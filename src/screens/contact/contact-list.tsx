import React, { memo, useCallback, useEffect, useState, useRef } from "react";
import {
    PermissionsAndroid,
    StyleSheet,
    View,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    Dimensions,
    Platform,
    StatusBar,
    SectionList,
    ToastAndroid,
    SafeAreaView,
    Linking,
    AppState,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Contacts from "react-native-contacts";
import GradientBackground from "../../components/GradientBackground";
import CustomText from "../../components/CustomText";
import { colors } from "../../themes/theme";
import CustomSearchBar from "../../components/CustomSearchBar";
import LottieView from "lottie-react-native";
import { IMAGES } from "../../assets";
import { Icon, Overlay as RNModal } from "react-native-elements";
import { useDispatch, useSelector } from "react-redux";
import { setContactList, setRecentContacts } from "../../store/authSlice";
import { Contact } from "react-native-contacts/type";
import { RootState } from "../../store/store";
import { TouchableOpacity } from "react-native";
import ContactCard from "./component/contact-card";
import { useToast } from "../../contexts/ToastContext";
import { ActivityIndicator } from "react-native-paper";
import ToastComponent from "../../components/toast/ToastComponent";
import { MMkvstorage } from "../../..";
import PageBackgroundProvider from "../../components/page-provider/page-background-provider";

// Custom debounce function
const debounce = <T extends (...args: any[]) => void>(func: T, wait: number) => {
    let timeout: NodeJS.Timeout | null = null;

    return (...args: Parameters<T>) => {
        if (timeout) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(() => {
            func(...args);
        }, wait);
    };
};

interface ContactsListProps {
    isVisible: boolean;
    onClose: () => void;
    onChangeValues: (val: string | undefined, data: Contact) => void;
}

export const CONTACT_CACHE_KEY = "cached_contacts_v3";
const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
const INITIAL_CONTACTS = 20; // Initial load
const CONTACTS_PER_PAGE = 10; // Additional contacts per page

const ContactsList: React.FC<ContactsListProps> = memo(
    ({ isVisible = false, onClose = () => { }, onChangeValues = () => { } }) => {

        const dispatch = useDispatch();

        const [isLoadingState, setIsLoadingState] = useState(true);
        const [search, setSearch] = useState("");
        const [isRefresh, setIsRefresh] = useState(false);
        const [contactSearchLoading, setContactSearchLoading] = useState(false);
        const [isModalVisible, setIsModalVisible] = useState(false);
        const [contactsList, setContactsList] = useState<Contact[]>([]);
        const [hasPermission, setHasPermission] = useState<boolean | null>(null);
        const [page, setPage] = useState(1);
        const [hasMore, setHasMore] = useState(true);
        const [toastAction, setToastAction] = useState<{ message: string; bgColor: string; isVisible: boolean; type: 'success' | 'error' | 'warning' | 'info' }>({
            message: '',
            bgColor: '',
            isVisible: false,
            type: ''
        });


        // ref ---
        const alertShownRef = useRef(false);
        const isPermissionCheckingRef = useRef(false);
        const appState = useRef(AppState.currentState);
        const currentPermissionRef = useRef<boolean | null>(null);


        // redux state ---
        const contactListSelector = useSelector((state: RootState) => state.auth.contactList);
        const recentContactsSelector = useSelector((state: RootState) => state.auth.recentContacts || []);
        const statusBarHeight = Platform.OS === "android" ? StatusBar.currentHeight || 0 : 50;


        // Load cached contacts on mount
        useEffect(() => {
            setSearch('');
            const loadCachedContacts = async () => {
                try {
                    const cached = await MMkvstorage.getStringAsync(CONTACT_CACHE_KEY);
                    if (cached) {
                        const { contacts, timestamp } = JSON.parse(cached);
                        if (Date.now() - timestamp < CACHE_EXPIRY_MS) {
                            dispatch(setContactList(contacts));
                            setContactsList(contacts.slice(0, INITIAL_CONTACTS));
                            setHasMore(contacts.length > INITIAL_CONTACTS);
                            setIsLoadingState(false);
                            return true;
                        }
                    }
                    return false;
                } catch (error) {
                    console.error("Error loading cached contacts:", error);
                    return false;
                }
            };


            loadCachedContacts().then((cached) => {
                if (!cached) checkAndRequestPermission();
            });
        }, [dispatch, hasPermission]);

        // Update modal visibility and contacts
        useEffect(() => {
            if (isVisible) {
                setSearch('');
                setIsModalVisible(true);
                if (contactListSelector.length > 0) {
                    setContactsList(contactListSelector.slice(0, INITIAL_CONTACTS));
                    setHasMore(contactListSelector.length > INITIAL_CONTACTS);
                    setIsLoadingState(false);
                } else {
                    checkAndRequestPermission();
                }
            } else {
                setIsModalVisible(false);
                setPage(1);
                setContactsList([]);
            }
        }, [isVisible, contactListSelector]);

        const checkAndRequestPermission = useCallback(async () => {
            if (isPermissionCheckingRef.current) return;
            isPermissionCheckingRef.current = true;

            try {
                if (Platform.OS === "android") {
                    const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                    if (granted) {
                        setHasPermission(true);
                        await fetchContacts();
                    } else {
                        await requestPermission();
                    }
                } else {
                    try {
                        await fetchContacts();
                        setHasPermission(true);
                    } catch (error) {
                        setHasPermission(false);
                    }
                }
            } catch (error) {
                console.error("Permission check error:", error);
                setHasPermission(false);
            } finally {
                isPermissionCheckingRef.current = false;
                setIsLoadingState(false);
            }
        }, []);

        const requestPermission = useCallback(async () => {
            if (alertShownRef.current) return;
            try {
                if (Platform.OS === "android") {
                    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                        await fetchContacts();
                        setHasPermission(true);
                        alertShownRef.current = false;
                    } else {
                        setHasPermission(false);
                        if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                            alertShownRef.current = true;
                        }
                    }
                } else {
                    const status = await Contacts.requestPermission();
                    if (status === "authorized") {
                        await fetchContacts();
                        setHasPermission(true);
                    } else {
                        setHasPermission(false);
                    }
                }
            } catch (error) {
                console.error("Permission error:", error);
                setHasPermission(false);
            } finally {
                setIsRefresh(false);
                setIsLoadingState(false);
            }
        }, []);

        const fetchContacts = useCallback(async (loading = true, refetch = false) => {
            if (loading) setIsRefresh(true);
            try {
                const contacts = await Contacts.getAll();
                const uniqueContacts = [
                    ...new Map(
                        contacts.filter((c) => c.phoneNumbers.length > 0)
                            .map((c) => {
                                const fullName = [c.givenName, c.middleName, c.familyName].filter(Boolean).join(" ").trim();
                                return [
                                    (fullName || c.displayName || "").toLowerCase(), {
                                        recordID: c.recordID,
                                        fullName: fullName || c.displayName || "",
                                        givenName: c.givenName,
                                        middleName: c.middleName,
                                        familyName: c.familyName,
                                        phoneNumbers: c.phoneNumbers,
                                    },
                                ];
                            })
                    ).values(),
                ].sort((a, b) => a.fullName.toLowerCase().localeCompare(b.fullName.toLowerCase()));
                dispatch(setContactList(uniqueContacts));
                await MMkvstorage.setStringAsync(
                    CONTACT_CACHE_KEY,
                    JSON.stringify({ contacts: uniqueContacts, timestamp: refetch ? 0 : Date.now() })
                );
                setContactsList(uniqueContacts.slice(0, INITIAL_CONTACTS));
                setHasMore(uniqueContacts.length > INITIAL_CONTACTS);
            } catch (error) {
                console.error("Error fetching contacts:", error);
            } finally {
                setIsRefresh(false);
                setIsLoadingState(false);
            }
        }, [dispatch]);


        useEffect(() => {

            // Permission checkers
            const checkPermissions = async () => {
                try {
                    if (Platform.OS === "android") {
                        return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
                    } else {
                        const status = await Contacts.checkPermission();
                        return status === "authorized";
                    }
                } catch (err) {
                    console.warn("Permission check failed:", err);
                    return false;
                }
            };

            // Handler when app comes back to foreground
            const handleAppActive = async () => {
                const granted = await checkPermissions();
                if (granted && !currentPermissionRef.current) {
                    setHasPermission(true);
                    await fetchContacts(true);
                } else if (!granted && currentPermissionRef.current) {
                    setHasPermission(false);
                    setContactsList([]);
                }
                currentPermissionRef.current = granted;
            };

            // AppState subscription
            const subscription = AppState.addEventListener("change", async (nextAppState) => {
                if (appState.current.match(/inactive|background/) && nextAppState === "active") {
                    await handleAppActive();
                }
                appState.current = nextAppState;
            });

            // Initial permission check just on mount
            (async () => {
                const granted = await checkPermissions();
                currentPermissionRef.current = granted;
                if (granted) {
                    setHasPermission(true);
                    await fetchContacts(true);
                } else {
                    await requestPermission();
                }
            })();

            // Cleanup
            return () => subscription.remove();
        }, [fetchContacts, requestPermission]);



        const loadMoreContacts = useCallback(() => {
            if (!hasMore || isLoadingState || contactSearchLoading) return;
            setPage((prev) => prev + 1);
            const startIndex = INITIAL_CONTACTS + (page - 1) * CONTACTS_PER_PAGE;
            const endIndex = startIndex + CONTACTS_PER_PAGE;
            setContactsList((prev) => [
                ...prev,
                ...contactListSelector.slice(startIndex, endIndex),
            ]);
            setHasMore(contactListSelector.length > endIndex);
        }, [hasMore, isLoadingState, contactSearchLoading, contactListSelector, page]);



        const filterSearch = useCallback(
            debounce((val: string) => {
                setContactSearchLoading(true);
                if (val.length > 0) {
                    const filterArray = contactListSelector.filter((item) => {
                        const nameMatch = (item.displayName ?? item.givenName ?? "")
                            .toLowerCase()
                            .includes(val.toLowerCase());
                        const phoneMatch = item.phoneNumbers?.some((phone) =>
                            phone.number
                                ?.replace(/[\s-+()]/g, "")
                                .toLowerCase()
                                .includes(val.toLowerCase())
                        );
                        return nameMatch || phoneMatch;
                    });
                    setContactsList(filterArray.slice(0, INITIAL_CONTACTS));
                    setHasMore(filterArray.length > INITIAL_CONTACTS);
                    setPage(1);
                } else {
                    setContactsList(contactListSelector.slice(0, INITIAL_CONTACTS));
                    setHasMore(contactListSelector.length > INITIAL_CONTACTS);
                    setPage(1);
                }
                setContactSearchLoading(false);
            }, 300),
            [contactListSelector]
        );

        const _listEmptyComponent = useCallback(() => {
            if (isLoadingState || contactSearchLoading) {
                return (
                    <View style={styles.listEmptyContainer}>
                        <LottieView
                            source={IMAGES.LoadingSpinner}
                            style={{ width: 50, height: 50, marginBottom: 10 }}
                            autoPlay
                            loop
                        />
                        <Text style={styles.listEmptyTextContainer}>{contactSearchLoading ? "Loading please wait!" : "Contact is fetching, Please wait!"}</Text>
                    </View>
                );
            }
            return (
                <View style={styles.listEmptyContainer}>
                    <Icon name="phone-off" type="feather" size={70} color="gray" />
                    <Text style={styles.listEmptyTextContainer}>No contacts found</Text>
                </View>
            );
        }, [isLoadingState, contactSearchLoading, search, hasPermission]);

        const _renderPermissionDeniedUI = () => {
            return (
                <View style={styles.permissionDeniedContainer}>
                    <Icon name="shield-off" type="feather" size={60} color={colors.primary} />
                    <CustomText
                        text="Permission Required"
                        color={colors.black}
                        fontWeight="600"
                        style={styles.permissionDeniedTitle}
                    />
                    <CustomText
                        text="Grant contact access in settings."
                        color={colors.black}
                        style={styles.permissionDeniedText}
                    />
                    <Pressable style={styles.settingsButton} onPress={() => Linking.openSettings()}>
                        <Text style={styles.settingsButtonText}>Open Settings</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.settingsButton, { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.primary }]}
                        onPress={onClose}
                    >
                        <Text style={[styles.settingsButtonText, { color: colors.primary }]}>Close</Text>
                    </Pressable>
                </View>
            );
        }

        const _renderContactList = useCallback(
            ({ item, index }: { item: Contact; index: number }) => {
                const mobileNo = item?.phoneNumbers?.[0]?.number?.toString();
                const fullName =
                    item?.displayName ??
                    [item?.givenName, item?.middleName, item?.familyName].filter(Boolean).join(" ");

                const isDisabled = !item?.phoneNumbers?.[0]?.number || !item.phoneNumbers[0].number.trim().startsWith('+');
                return (
                    <View key={index} >
                        {index === 0 && (
                            <View style={{ paddingVertical: 10 }}>
                                <CustomText text={"All Contacts"} color={colors.black} fontWeight={'600'} fontSize={16} />
                            </View>
                        )}
                        <Pressable
                            key={index}
                            onPress={() => {
                                onChangeValues(mobileNo, item);
                                dispatch(setRecentContacts([
                                    item,
                                    ...recentContactsSelector.filter(c => c.recordID !== item.recordID)
                                ]));
                                setIsModalVisible(false);
                                onClose?.();
                            }}
                            disabled={isDisabled}
                        >
                            <ContactCard data={item} />
                        </Pressable>
                    </View>
                );
            },
            [onChangeValues, onClose, recentContactsSelector, dispatch]
        );

        const _renderRecentContactList = useCallback(
            ({ item, index }: { item: Contact; index: number }) => {
                const mobileNo = item?.phoneNumbers?.[0]?.number?.toString();
                return (
                    <Pressable
                        key={index}
                        onPress={() => {
                            onChangeValues(mobileNo, item);
                            dispatch(setRecentContacts([
                                item,
                                ...recentContactsSelector.filter(c => c.recordID !== item.recordID)
                            ]));
                            setIsModalVisible(false);
                            onClose?.();
                        }}
                    >
                        <ContactCard data={item} />
                    </Pressable>
                );
            },
            [onChangeValues, onClose, recentContactsSelector, dispatch]
        );

        const getItemLayout = useCallback(
            (_: any, index: number) => ({
                length: 80,
                offset: 80 * index,
                index,
            }),
            []
        );

        const handleSearchChange = useCallback((values: string) => {
            setSearch(values);
            filterSearch(values);
        }, [filterSearch]);

        const handleRefresh = useCallback(async () => {
            setPage(1);
            await fetchContacts(true, true); // This updates Redux
            setSearch("");
            const updatedContacts = contactListSelector; // Get latest from Redux
            setContactsList(updatedContacts.slice(0, INITIAL_CONTACTS));
            setHasMore(updatedContacts.length > INITIAL_CONTACTS);
            setToastAction({ message: 'Contacts list refreshed', bgColor: '#2ecc71', isVisible: true, type: 'success' });
        }, []);

        useEffect(() => {
            if (toastAction.isVisible) {
                setTimeout(() => {
                    setToastAction({ ...toastAction, isVisible: false });
                }, 3000);
            }
        }, [toastAction.isVisible]);

        const handleClose = useCallback(() => {
            onClose();
            setIsModalVisible(false);
            setSearch("");
            setContactsList([]);
            setPage(1);
        }, [onClose]);

        // console.log('@@@@ haspermission ====>>>>>>', hasPermission)
        return (
            <RNModal
                fullScreen
                animationType={'slide'}
                isVisible={isModalVisible}
                onBackdropPress={handleClose}
                overlayStyle={{ padding: 0, flex: 1 }}
                style={{ flex: 1 }}
                statusBarTranslucent
            >
                <PageBackgroundProvider>
                    <View style={styles.container}>
                        {/* <View style={{ backgroundColor: "rgba(217, 73, 104, 0.3)" }} /> */}
                        <View style={{ flex: 1, backgroundColor: "transparent" }}>
                            <View style={{ flex: 1 }}>
                                <View style={{ flex: 1 }}>
                                    {hasPermission === false || !hasPermission ? (
                                        _renderPermissionDeniedUI()
                                    ) : (
                                        <View style={{ flex: 1 }}>
                                            <View style={[styles.searchBarMainContainer, {}]}>
                                                <TouchableOpacity style={{ marginLeft: 8 }} onPress={handleClose}>
                                                    <Icon name="arrow-back" type="material" size={28} color={colors.primary} />
                                                </TouchableOpacity>
                                                <View style={{ flex: 1 }}>
                                                    <CustomSearchBar
                                                        placeholder="Search contacts"
                                                        onSearchPress={() => { }}
                                                        onChangeText={handleSearchChange}
                                                        containerStyle={styles.searchBarContainer}
                                                        value={search}
                                                    />
                                                </View>
                                            </View>
                                            {!contactsList.length || isLoadingState || contactSearchLoading ? _listEmptyComponent() : (
                                                <SectionList
                                                    sections={[{ data: contactsList }]}
                                                    refreshControl={
                                                        <RefreshControl
                                                            refreshing={isRefresh}
                                                            onRefresh={handleRefresh}
                                                            tintColor={colors.primary}
                                                            colors={[colors.primary]}
                                                        />
                                                    }
                                                    contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, }}
                                                    showsVerticalScrollIndicator={false}
                                                    ListEmptyComponent={_listEmptyComponent}
                                                    keyExtractor={(_, index) => index.toString()}
                                                    renderItem={_renderContactList}
                                                    initialNumToRender={INITIAL_CONTACTS}
                                                    maxToRenderPerBatch={CONTACTS_PER_PAGE}
                                                    windowSize={3}
                                                    getItemLayout={getItemLayout}
                                                    onEndReached={loadMoreContacts}
                                                    onEndReachedThreshold={0.5}
                                                    // ListHeaderComponent={
                                                    //     recentContactsSelector.length > 0 && search.length === 0 && !contactSearchLoading ? (
                                                    //         <View style={styles.flatlistContentStyle}>
                                                    //             <CustomText text="Recent Contacts" color={colors.black} fontWeight="600" fontSize={16} />
                                                    //             <FlatList
                                                    //                 data={contactsList
                                                    //                     .filter((item) => recentContactsSelector.some((c) => c.recordID === item.recordID))
                                                    //                     .slice(0, 3)}
                                                    //                 extraData={[contactsList, recentContactsSelector]}
                                                    //                 scrollEnabled={false}
                                                    //                 initialNumToRender={3}
                                                    //                 keyExtractor={(_, index) => `recent-${index}`}
                                                    //                 renderItem={_renderRecentContactList}
                                                    //                 getItemLayout={getItemLayout}
                                                    //             />
                                                    //         </View>
                                                    //     ) : null
                                                    // }
                                                    ListFooterComponent={
                                                        <>
                                                            {hasMore && !isLoadingState && !contactSearchLoading && !isRefresh && (
                                                                <View style={styles.listFooter}>
                                                                    <ActivityIndicator size={"small"} color={colors.primary} />
                                                                </View>
                                                            )}
                                                        </>
                                                    }
                                                />
                                            )}
                                        </View>
                                    )}
                                </View>
                                <ToastComponent
                                    bgColor={toastAction.bgColor}
                                    icon1={"checkmark-circle-outline"}
                                    icon2={"close"}
                                    message={toastAction.message}
                                    visible={toastAction.isVisible}
                                    onClose={() => setToastAction({ ...toastAction, isVisible: false })}
                                />
                            </View>
                        </View>
                    </View>
                </PageBackgroundProvider>
            </RNModal>
        );
    }
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // flexGrow: 1,
    },
    flatlistContentStyle: {
        // paddingHorizontal: 15,
        marginTop: 5,
        gap: 8,
    },
    listEmptyContainer: {
        flex: 1,
        height: Dimensions.get("window").height * 0.5,
        justifyContent: "center",
        alignItems: "center",
    },
    listEmptyTextContainer: {
        fontSize: 16,
        color: "gray",
        textAlign: "center",
        fontWeight: "500",
        marginVertical: 8,
    },
    permissionDeniedContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 25,
    },
    permissionDeniedTitle: {
        fontSize: 18,
        marginTop: 10,
        marginBottom: 8,
        textAlign: "center",
    },
    permissionDeniedText: {
        fontSize: 13,
        textAlign: "center",
        marginBottom: 15,
        lineHeight: 20,
    },
    settingsButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 6,
        marginTop: 8,
        width: "60%",
        alignItems: "center",
    },
    settingsButtonText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: "600",
    },
    searchBarContainer: {
        paddingHorizontal: 8,
        backgroundColor: "transparent",
    },
    searchBarMainContainer: {
        // flex: 1,
        marginTop: 8,
        marginBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "transparent",
    },
    listFooter: {
        paddingTop: 20,
        alignItems: "center",
        justifyContent: "center",
    },
});

export default ContactsList;