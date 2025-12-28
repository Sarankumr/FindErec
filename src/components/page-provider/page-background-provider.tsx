import React, { ReactNode, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    TouchableOpacity,
    View,
    ViewStyle,
    StyleProp,
    Animated,
    StatusBar,
    Platform,
    Dimensions,
    TextStyle,
    StyleSheet as RNStyleSheet,
    Easing,
    Text,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Icon } from 'react-native-elements';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import { colors, fontSize } from '../../themes/theme';
import HeaderMenuLogo from '../HeaderMenuLogo';
import PageBackgroundAppFooter from './page-baground-footer';
import LoaderComponent from '../LoaderComponent';
import { TableText } from '../table/custom-table';
import { useToast } from '../../contexts/ToastContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HideBackIconeProps {
    disabled?: boolean;
    isVisible?: boolean;
    iconeColor?: string;
    iconeSize?: number;
    onPress?: () => void;
}

export type ButtonType = 'solid' | 'outline';

export interface ButtonAction {
    id: number;
    label: string;
    onPress: () => void;
    hidden?: boolean;
    disabled?: boolean;
    type: ButtonType;
    backgroundColor?: string;
    textColor?: string;
    icon?: string;
    iconColor?: string;
}

interface HeaderIcon {
    key: string;
    icon: React.ReactNode;
    onPress?: () => void;
    visible?: boolean;
}

interface GradientBackgroundProps {
    style?: StyleProp<ViewStyle>;
    children: ReactNode;
    gradientColors?: string[];
    showHeader?: boolean;
    title?: string;
    showDelete?: boolean;
    onDelete?: () => void;
    isFooter?: boolean;
    footerActions?: ButtonAction[];
    onEditAction?: () => void;
    onMenuOnPress?: () => void;
    isLoading?: boolean;
    isEditIcone?: boolean;
    headerIcons?: HeaderIcon[];
    otherIcons?: (() => React.ReactNode) | React.ReactNode;
    isPreRegister?: boolean;
    hideBackIcone?: HideBackIconeProps;
    subtitle?: {
        isVisible: boolean;
        text: string;
        textStyle?: StyleProp<TextStyle>;
    };
    onShowToast?: (showToast: (options: { message: string; type: 'success' | 'error' | 'info' }) => void) => void;
}

const { height } = Dimensions.get('window');

const PageBackgroundProvider: React.FC<GradientBackgroundProps> = ({
    style,
    gradientColors = ['rgba(217, 73, 104, 0.3)', 'rgba(217, 73, 104, 0.06)'],
    children,
    showHeader = false,
    title = '',
    showDelete = false,
    onDelete,
    isFooter = false,
    footerActions = [],
    onEditAction,
    onMenuOnPress,
    isLoading = false,
    isEditIcone = false,
    headerIcons = [],
    otherIcons,
    hideBackIcone = {
        disabled: false,
        iconeSize: 25,
        isVisible: true,
        iconeColor: colors.primary,
    },
    isPreRegister = false,
    subtitle = { isVisible: false, text: '', textStyle: {} },
    onShowToast,
}) => {


    const { showToast } = useToast();
    const navigation = useNavigation();
    const footerAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;


    useEffect(() => {
        // Animate fade and scale in ---
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 200, delay: 600, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, friction: 5, delay: 600, useNativeDriver: true }),
        ]).start();

        return () => {
            // Animate fade out on unmount ---
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 0, duration: 150, delay: 600, useNativeDriver: true }),
                Animated.timing(scaleAnim, { toValue: 0.8, duration: 150, delay: 600, useNativeDriver: true }),
            ]).start();
        };
    }, []);

    useEffect(() => {
        Animated.timing(footerAnim, {
            toValue: isFooter ? 1 : 0,
            duration: 600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [isFooter]);


    const translateY = footerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [100, 0],
    });

    const opacity = footerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
    });

    const combinedHeaderIcons: HeaderIcon[] = [
        ...headerIcons,
        ...(showDelete
            ? [{ key: 'delete', icon: <AntDesign name="delete" size={22} color={colors.primary} />, onPress: onDelete }]
            : []),
        ...(isEditIcone
            ? [{ key: 'edit', icon: <Feather name="edit" size={22} color={colors.primary} />, onPress: onEditAction }]
            : []),
    ];

    const openDrawerSafely = useCallback(() => {
        if (onMenuOnPress) onMenuOnPress();
        else navigation.dispatch(DrawerActions.openDrawer());
    }, [onMenuOnPress, navigation]);

    const onHandleToast = useCallback(
        (options: { message: string; type: 'success' | 'error' | 'info' }) => {
            showToast(options);
        },
        [showToast]
    );

    useEffect(() => {
        if (onShowToast) onShowToast(onHandleToast);
    }, [onShowToast, onHandleToast]);

    const footerActionArray = useMemo(() => footerActions, [footerActions]);

    const insets = useSafeAreaInsets();
    const flattenedSubtitleStyle = RNStyleSheet.flatten(subtitle?.textStyle);

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
            {isLoading && <LoaderComponent visible />}
            <LinearGradient
                colors={gradientColors}
                style={[styles.gradient, style]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 0.5 }}
            >
                <SafeAreaView
                    style={{
                        flex: 1,
                        paddingBottom: insets.bottom,
                        paddingTop: Platform.OS === 'android' ? insets.top : 0,
                    }}
                >
                    <View style={{ flex: 1 }}>
                        {isPreRegister && (
                            <HeaderMenuLogo onMenuPress={openDrawerSafely} containerStyle={styles.preRegisterMenuContainer} />
                        )}

                        {showHeader && (
                            <View style={styles.headerContainer}>
                                <View style={[styles.titleContainerStyle, { opacity: hideBackIcone?.disabled ? 0.5 : 1 }]}>
                                    {hideBackIcone?.isVisible && (
                                        <TouchableOpacity
                                            style={styles.backButton}
                                            onPress={() =>
                                                hideBackIcone?.onPress ? hideBackIcone.onPress() : navigation.goBack()
                                            }
                                            disabled={hideBackIcone?.disabled}
                                        >
                                            <Icon
                                                name="arrow-back"
                                                type="ionicon"
                                                size={hideBackIcone?.iconeSize ?? 25}
                                                color={hideBackIcone?.iconeColor ?? colors.primary}
                                            />
                                        </TouchableOpacity>
                                    )}
                                    {title && (
                                        <View>
                                            <Text style={styles.titleTextStyle}>{title}</Text>
                                            {subtitle.isVisible && (
                                                <Text
                                                    style={[styles.subtitleTextStyle, flattenedSubtitleStyle]}
                                                    size={fontSize.sm}
                                                >
                                                    {subtitle.text}
                                                </Text>
                                            )}
                                        </View>
                                    )}
                                </View>

                                <View style={styles.buttonContainerStyle}>
                                    {typeof otherIcons === 'function'
                                        ? otherIcons()
                                        : otherIcons || (
                                            <View style={{ flexDirection: 'row', gap: 20 }}>
                                                {combinedHeaderIcons
                                                    .filter(icon => icon.visible !== false)
                                                    .map(({ key, icon, onPress }) => {
                                                        return (
                                                            <Animated.View
                                                                style={[styles.iconButton, {
                                                                    opacity: fadeAnim,
                                                                    transform: [{ scale: scaleAnim }],
                                                                },
                                                                ]}
                                                            >
                                                                <TouchableOpacity key={key} onPress={onPress}>
                                                                    {icon}
                                                                </TouchableOpacity>
                                                            </Animated.View>
                                                        )
                                                    }
                                                    )}
                                            </View>
                                        )}
                                </View>
                            </View>
                        )}

                        <View style={styles.childrenContainerStyle}>{children}</View>

                        {isFooter && (
                            <Animated.View style={[styles.footerContainerStyle, { opacity, transform: [{ translateY }] }]}>
                                <PageBackgroundAppFooter actions={footerActionArray} />
                            </Animated.View>
                        )}
                    </View>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexGrow: 1,
        backgroundColor: '#fefefe',
    },
    gradient: {
        flex: 1,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        paddingHorizontal: 12,
        justifyContent: 'space-between',
    },
    backButton: {
        padding: 5,
    },
    iconButton: {
        padding: 5,
    },
    titleContainerStyle: {
        flexDirection: 'row',
        gap: 1,
        alignItems: 'center',
    },
    titleTextStyle: {
        fontWeight: 'bold',
        color: colors.black,
        fontSize: fontSize.lgPlus
    },
    childrenContainerStyle: {
        flex: 1,
        flexGrow: 1
    },
    buttonContainerStyle: {
        flexDirection: 'row',
        gap: 20,
        marginRight: 5
    },
    footerContainerStyle: {
        // width: '100%',
    },
    preRegisterMenuContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 0,
        height: height * 0.06,
    },
    subtitleTextStyle: {
        color: colors.black,
        fontSize: fontSize.sm
    },
    scrollContainer: {
        flexGrow: 1
    }
});

export default memo(PageBackgroundProvider);
