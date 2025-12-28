import React from "react";
import { View, Image, TouchableOpacity, StyleSheet, Text, ViewStyle, TextStyle, Platform } from "react-native";
import CustomBottomSheet from "../../../components/CustomSheet";
import { colors, fontSize } from "../../../themes/theme";
import { useDispatch } from "react-redux";
import { isBiometricAvailable, simpleBiometricAuth } from "../../../biometrics/biometrics-utils";
import { setIsBiometricPermission, setIsBiomatricStatus } from "../../../store/authSlice";
import { useToast } from "../../../contexts/ToastContext";
import Ionicon from 'react-native-vector-icons/Ionicons';


export interface BiometricPermissionModalProps {
    isVisible: boolean;
    onClosed: () => void
}
type ButtonType = 'solid' | 'outline';

const BiometricPermissionBottomSheet = ({
    isVisible = false,
    onClosed = () => { }
}: BiometricPermissionModalProps) => {

    const dispatch = useDispatch();
    const { showToast } = useToast();


    const ButtonArray = [
        { id: 1, title: 'Skip for now', key: 'skip', type: 'outline' },
        { id: 2, title: 'Enable', key: 'enable', type: 'solid' },
    ]


    const handleBiometricAction = async () => {
        try {
           
            const { available } = await isBiometricAvailable();

            if (!available) {
                onClosed?.();
                dispatch(setIsBiometricPermission(false));
                setTimeout(() => {
                    showToast({
                        message: "Biometric authentication is not available on this device",
                        type: 'error'
                    });
                }, 500);
                return;
            }

            // Perform authentication
            const success = await simpleBiometricAuth();
            if (success) {
                // Update state and show success
                onClosed?.();
                dispatch(setIsBiometricPermission(false));
                dispatch(setIsBiomatricStatus(true));
                // console.log('123Biometric authentication successful', success);
            }
        } catch (error) {
            console.error('Biometric error:', error);
            onClosed?.();
            dispatch(setIsBiometricPermission(false));
            showToast({
                message: "Biometric authentication error. Please try again.",
                type: 'error'
            });
        } finally {
        }
    };


    const onHandleButtonAction = (item: any) => {
        if (item.id === 1) {
            onClosed?.();
            dispatch(setIsBiometricPermission(false));
        } else {
            handleBiometricAction();
        }
    }


    return (
        <CustomBottomSheet
            dash={false}
            modalVisible={isVisible}
            onClose={() => {
                onClosed?.();
                dispatch(setIsBiometricPermission(false));
            }}
            closeOnPressMask={false}
        >
            <View style={styles.container}>
                <Text style={styles.enableTextStyle}>Enable Your Face ID</Text>
                <Text style={styles.youCanFaceIdTextStyle}>You can now use Face ID to log in to this app.</Text>
                <View>
                    {Platform.OS === 'ios' ? (
                        <Image source={require('../../../assets/images/Frame.png')} style={styles.imageStyle} />
                    ) : (
                        <Ionicon size={70} name="finger-print" color={colors.primary} style={{ alignSelf: 'center' }} />
                    )}
                </View>
                <Text style={styles.touchFingerTextStyle}>Touch the fingerprint sensor</Text>
                <View style={styles.btnConatainerStyle}>
                    {ButtonArray.map((item, index) => {
                        return (
                            <View key={`fingerprint-${index * 1000}`} style={{ flex: 1, justifyContent: 'flex-end' }}>
                                <TouchableOpacity
                                    onPress={() => { onHandleButtonAction(item) }}
                                    //@ts-ignore
                                    style={styles.btnContStyle(item.type)}
                                >
                                    {/* @ts-ignore */}
                                    <Text style={styles.btnTextStyle(item.type)}>{item.title}</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    })}
                </View>
            </View>
        </CustomBottomSheet>
    )
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingVertical: 30,
    },
    enableTextStyle: {
        fontSize: fontSize["3xl"],
        fontWeight: '500',
        textAlign: 'center',
        color: colors.black,
        marginBottom: 10
    },
    youCanFaceIdTextStyle: {
        fontSize: fontSize.xl,
        fontWeight: '300',
        textAlign: 'center',
        color: colors.black,
        marginBottom: 20
    },
    imageStyle: {
        height: 70,
        width: 70,
        resizeMode: 'contain',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 10
    },
    touchFingerTextStyle: {
        fontSize: fontSize.base,
        fontWeight: '300',
        textAlign: 'center',
        color: colors.black,
        marginBottom: 20,
        marginTop: 5
    },
    btnConatainerStyle: {
        flexDirection: 'row',
        gap: 20,
        // flex: 1,
        marginTop: 35,
    },
    // @ts-ignore
    btnContStyle: (type: ButtonType) => {
        const isSolid = type === 'solid';
        return {
            // flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: isSolid ? colors.primary : '#fff',
            borderRadius: 10,
            borderWidth: 1,
            height: 50,
            borderColor: isSolid ? colors.primary : colors.black,
        } as ViewStyle; // Changed from ViewProps to ViewStyle
    },
    // @ts-ignore
    btnTextStyle: (type: ButtonType) => {
        const btnType = type === 'solid'
        return {
            fontSize: fontSize.lg,
            fontWeight: '500',
            color: btnType ? colors.white : colors.black,
        } as TextStyle
    },
    draggableContainer: {
        flex: 0.4,
        width: "100%",
        backgroundColor: "#fff",
        borderTopRightRadius: 15,
        borderTopLeftRadius: 15,
    },
})

export default BiometricPermissionBottomSheet;