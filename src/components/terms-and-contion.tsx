import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Text, TouchableOpacity, View, Modal, StyleSheet } from 'react-native';
import { colors } from '../themes/theme';
import CustomText from './CustomText';

interface TermsAndConditionsProps {
    isVisible: boolean;
    onClose: () => void;
    onChangeValues: (values: boolean) => void;
}

const TermsAndConditions: React.FC<TermsAndConditionsProps> = ({
    isVisible,
    onClose,
    onChangeValues
}) => {

    const [tcStatus, setTcStatus] = React.useState(false);
    const [modalVisible, setModalVisible] = React.useState(false);

    React.useEffect(() => {
        if (isVisible) {
            setModalVisible(true);
        }
    }, [isVisible]);

    return (
        <View style={{ flex: 1 }}>
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={onClose}
            >
                <View style={styles.container}>
                    <View style={styles.modalContentiner}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <CustomText
                                text={
                                    modalType === 'pp' ? 'Privacy Policy' : 'Terms and Conditions'
                                }
                                color={colors.primary}
                            />
                            <TouchableOpacity onPress={() => closeModal()}>
                                <Ionicon name="close-circle" size={22} color={colors.black} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
            <TouchableOpacity
                onPress={() => {
                    setTcStatus(!tcStatus);
                    onChangeValues?.(tcStatus);
                }}
                style={styles.checkbox}
            >
                <View style={styles.checkboxContainer}>
                    <MaterialIcons
                        name={
                            tcStatus
                                ? 'check-box'
                                : 'check-box-outline-blank'
                        }
                        size={24}
                        color={
                            tcStatus
                                ? colors.primary
                                : colors.black_light2
                        }
                    />
                </View>
                <Text style={styles.text}>I AGREE to eREC's
                    <Text
                        style={styles.primaryText}
                        onPress={() => setModalVisible(!modalVisible)}
                    >Terms</Text><Text style={styles.text}> and </Text>
                    <Text style={styles.primaryText}>
                        Conditions, {'\n'}Disclaimer
                    </Text>
                    <Text style={styles.text}> and </Text>
                    <Text style={styles.primaryText}>Privacy Policy</Text>
                </Text>
            </TouchableOpacity>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modal: {
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 10,
        elevation: 5,
        width: '80%',
    },
    text: {
        fontSize: 15,
        color: colors.black,
        textDecorationLine: 'none'
    },
    checkbox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    primaryText: {
        fontSize: 16,
        color: colors.primary,
        textDecorationLine: 'underline',
    },
    checkboxContainer: {
        alignSelf: 'flex-start'
    },
    modalContentiner: {

    }
});

export default TermsAndConditions;