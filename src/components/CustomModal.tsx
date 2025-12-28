import React from 'react';
import { Modal, StyleSheet, TouchableWithoutFeedback, View, Dimensions } from 'react-native';

type CustomModalProps = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  height?: string;
};

const CustomModal: React.FC<CustomModalProps> = ({
  visible,
  onClose,
  height,
  children,
}) => {
  const screenHeight = Dimensions.get('window').height;
  const modalHeight = height ? height : 'auto';

  return (
    <Modal
      transparent
      visible={visible}
      presentationStyle="overFullScreen"
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose} // Handles back button press on Android
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.modalContainer,
            {
              height: modalHeight === 'auto' ? 'auto' : modalHeight,
              maxHeight: height ? screenHeight * (parseFloat(height) / 100) : '80%',
            },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
};

export default CustomModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent backdrop
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 10,
    elevation: 5, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});