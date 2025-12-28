import React, { memo, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ProgressBar } from "react-native-paper";
import MainCustomButton from "../../components/mainButtonComponents/MainCustomButton";
import { colors } from "../../themes/theme";


interface ForceUpdateFooterProps {
    progress?: number | null;
    isDownloading?: boolean;
    onConfirm?: () => void;
    onCancel?: () => void;
}

const ForceUpdateFooter: React.FC<ForceUpdateFooterProps> = ({
    progress = null,
    isDownloading = false,
    onConfirm = () => { },
    onCancel = () => { },
}) => {



    const BUTTON_ARRAY = useMemo(() => [
        { id: 1, title: "Update Later", onPress: onCancel, isHide: true },
        { id: 2, title: "Update Now", onPress: onConfirm, isHide: false },
    ], [onCancel, onConfirm]);

    return (
        <View style={styles.footerContainer}>
            <View style={styles.buttonRow}>
                {!isDownloading ? (
                    <View style={styles.progressSection}>
                        <Text style={styles.progressText}>
                            Downloading update... {Math.round((progress ?? 0) * 100)}%
                        </Text>
                        <ProgressBar
                            color={colors.primary}
                            progress={progress ?? 0}
                            style={styles.progressBar}
                        />
                    </View>
                ) : (
                    BUTTON_ARRAY.map(({ title, id, isHide }, index) => {
                        if (isHide) return null;
                        return (
                            <View key={index} style={styles.flexItem}>
                                <MainCustomButton
                                    title={title}
                                    onPress={id === 1 ? onCancel : onConfirm}
                                    textColor={id === 1 ? colors.textPrimary : colors.white}
                                    style={id === 1 ? styles.laterButton : styles.updateButton}
                                />
                            </View>
                        );
                    })
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    footerContainer: {
        paddingTop: 10,
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 15,
    },
    laterButton: {
        backgroundColor: colors.white,
        borderRadius: 10,
        paddingVertical: 15,
        borderWidth: 1,
        borderColor: colors.black_light,
    },
    updateButton: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        paddingVertical: 15,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    progressSection: {
        flex: 1,
        marginBottom: 10,
    },
    progressText: {
        textAlign: "center",
        fontSize: 15,
        color: colors.textPrimary,
        marginBottom: 10,
        fontWeight: "600",
    },
    progressBar: {
        height: 10,
        borderRadius: 10,
    },
    flexItem: {
        flex: 1,
    },
});

export default memo(ForceUpdateFooter);
