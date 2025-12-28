import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import TransactionDetailsModal from "./transation-details-modal";

type AlertType = 'success' | 'error' | 'warning';

interface TrancationStatusProps {
    type: AlertType;
    message?: string;
    children?: React.ReactNode;
    buttonText?: string;
    onButtonPress?: () => void;
}

const getAlertStyle = (type: AlertType) => {
    switch (type) {
        case 'success':
            return { backgroundColor: '#2e7d32', defaultBtnName: 'Ok' };
        case 'warning':
            return { backgroundColor: '#fecd6c', defaultBtnName: 'Pay Now' };
        case 'error':
        default:
            return { backgroundColor: '#c62828', defaultBtnName: 'Retry' };
    }
};

const getButtonStyle = (type: AlertType) => ({
    backgroundColor: type === 'warning' ? '#fff3e0' : '#fff',
});

const getButtonTextStyle = (type: AlertType) => ({
    color: type === 'warning' ? '#AD113A' : (type === 'success' ? '#2e7d32' : '#c62828'),
});

const TrancationStatus: React.FC<TrancationStatusProps> = ({
    message = '',
    type = 'error',
    buttonText = '',
    children = <></>,
    onButtonPress = () => {},
}) => {


    const { backgroundColor, defaultBtnName } = getAlertStyle(type);
    const [isModalVisible, setModalVisible] = useState(false);

    const onButtonAction = () => {
        onButtonPress?.();
        // setModalVisible(true);
    }

    return (
        <View>
            <View style={[styles.container, { backgroundColor }]}>
                <View style={styles.textContainer}>
                    {children && !message.length ? 
                        children : (
                        <Text style={styles.text}>{message}</Text>
                    )}
                </View>
                <View>

                </View>
                <TouchableOpacity
                    onPress={onButtonAction}
                    style={[styles.button, getButtonStyle(type)]}
                >
                    <Text style={[styles.buttonText, getButtonTextStyle(type)]}>
                        {buttonText || defaultBtnName}
                    </Text>
                </TouchableOpacity>
            </View>
            {/* <TransactionDetailsModal visible={isModalVisible} onClose={() => setModalVisible(false)} /> */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 10,
        padding: 16,
        gap: 10,
        marginVertical: 10,
    },
    textContainer: {
        flex: 1,
        direction: 'ltr',
    },
    text: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    button: {
        flex: 0.3,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    buttonText: {
        fontWeight: 'bold',
        fontSize: 14,
        textAlign: 'center'
    },
});

export default TrancationStatus;
