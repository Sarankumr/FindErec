import React from "react";
import { StyleSheet, TouchableOpacity, View, Text, GestureResponderEvent, ActivityIndicator, StyleProp, TextStyle } from "react-native";
import { colors } from "../../../themes/theme";

export interface GroupDetailsProps {
    label: string;
    value: string;
    status?: 'active' | 'expired' | 'warning';
    valueStyle?: StyleProp<TextStyle>
}

interface ButtonArrayProps {
    label: string;
    buttonText: string;
    disable?: boolean;
    loading?: boolean;
    onHide?: boolean;
    onPress?: (event: GestureResponderEvent) => void;
}

interface DashboardGroupDetailsProps {
    groupDetails: GroupDetailsProps[];
    buttonArray: ButtonArrayProps[];
}

const ActionRow: React.FC<ButtonArrayProps> = ({ label, buttonText, disable, onPress, loading }) => (
    <View style={styles.actionRow}>
        <Text style={styles.groupLabel}>{label}</Text>
        <TouchableOpacity
            onPress={onPress}
            style={[styles.button, disable && styles.disableButton]}
        >
            {loading ? (
                <ActivityIndicator size={14} color={colors.primary} />
            ) : (
                <Text style={[styles.buttonText, disable && styles.disableText]}>{buttonText}</Text>
            )}
        </TouchableOpacity>
    </View>
);

const DashboardGroupDetails: React.FC<DashboardGroupDetailsProps> = ({
    groupDetails = [],
    buttonArray = [],
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.detailView}>
                {groupDetails.map((item, index) => (
                    <View style={styles.groupDetailsRow} key={index}>
                        <View style={{ flex: 0.5 }}>
                            <Text style={styles.groupLabel}>{item.label}</Text>
                        </View>
                        <View style={{ flex: 0.5, alignItems: 'flex-end' }}>
                            <Text style={[
                                styles.groupValue, item.valueStyle,
                                item.status === 'active' && styles.activeStatus,
                                item.status === 'warning' && styles.warningStatus,
                                item.status === 'expired' && styles.expiredStatus,
                            ]}>
                                {item.value}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>

            <View style={styles.containerValue}>
                <View style={styles.divider} />
                {buttonArray.map((item, index) => {
                    if(item.onHide) return null 
                    return (
                        <ActionRow
                            key={index}
                            label={item.label}
                            buttonText={item.buttonText}
                            disable={item.disable}
                            onPress={item.onPress}
                            loading={item.loading}
                        />
                    )
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        // paddingHorizontal: 15,
    },
    detailView: {
        marginBottom: 20,
    },
    groupDetailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },
    groupLabel: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    groupValue: {
        color: '#fff',
        fontSize: 14,
        textTransform: 'capitalize'
    },
    activeStatus: {
        color: 'green',
    },
    expiredStatus: {
        color: 'red',
    },
    warningStatus: {
        color: '#ffcd6c',
    },
    divider: {
        height: 1,
        backgroundColor: '#555',
        marginBottom: 20,
    },
    containerValue: {
        paddingBottom: 10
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
    button: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 5,
        minWidth: 81,
        height: 32,
        justifyContent: 'center',
    },
    buttonText: {
        color: '#800000',
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    disableButton: {
        minWidth: 59,
    },
    disableText: {
        color: '#800000',
    },
});

export default DashboardGroupDetails;
