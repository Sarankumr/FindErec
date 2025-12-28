// BottomSheetInput.tsx
import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import {useBottomSheet} from '../contexts/BottomSheetContext';
import MainCustomButton from './mainButtonComponents/MainCustomButton';
import {colors, fontSize} from '../themes/theme';
import CustomTextInput from './CustomTextInput';
import CustomText from './CustomText';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LottieView from 'lottie-react-native';
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

interface TextInputData {
  label: string;
  value: string;
}

interface BottomSheetInputProps {
  inputs: TextInputData[];
  detailSave: (values: string[], callback: () => void) => void;
}

const BottomSheetInput: React.FC<BottomSheetInputProps> = ({
  inputs,
  detailSave,
}) => {
  const [inputValues, setInputValues] = useState<string[]>(
    inputs.map(input => input.value),
  );
  const {close} = useBottomSheet();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInputValues(inputs.map(input => input.value));
  }, [inputs]);

  const handleChangeText = (text: string, index: number) => {
    const updatedValues = [...inputValues];
    updatedValues[index] = text;
    setInputValues(updatedValues);
  };

  const handleSave = () => {
    setLoading(true);
    detailSave(inputValues, () => {
      setLoading(false);
      close(); // Close the BottomSheet after saving
    });
  };

  const handleClose = () => {
    setLoading(false);
    close();
  };

  if (loading) {
    return (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          height: screenHeight * 0.4,
        }}>
        <LottieView
          source={require('../assets/animations/loading/loading.json')}
          style={{width: 50, height: 50, marginBottom: 20}}
          autoPlay
          loop
        />
        <CustomText
          text="Please wait"
          fontSize={fontSize.xl}
          fontWeight={'bold'}
          color={colors.black}
        />
        <CustomText
          text="We are saving your details"
          fontSize={fontSize.lg}
          color={colors.black}
        />
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Icon name={'account-edit'} size={24} color={colors.primary} />
        <CustomText
          text="Edit details"
          fontWeight={'bold'}
          fontSize={fontSize['3xl']}
          color={colors.black}
        />
        <View>
          {inputs.map((input, index) => (
            <View key={index}>
              <CustomText
                text={input.label}
                fontSize={fontSize.lg}
                color={colors.black}
              />
              <CustomTextInput
                onChangeText={text => handleChangeText(text, index)}
                value={inputValues[index]}
                multiline={true}
              />
            </View>
          ))}
        </View>
        <View style={styles.bottomButtonsContainer}>
          <MainCustomButton
            style={styles.cancelButtonStyle}
            title="Cancel"
            backgroundColor={colors.white}
            onPress={handleClose}
            textColor={colors.black}
          />
          <MainCustomButton
            style={{width: screenWidth * 0.4}}
            title="Save"
            backgroundColor={colors.primary}
            onPress={handleSave}
          />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default BottomSheetInput;

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
    bottom: 10,
  },
  cancelButtonStyle: {
    width: screenWidth * 0.4,
    borderWidth: 1,
    borderColor: colors.black_light2,
    elevation: 0,
  },
  inputContainer: {
    marginBottom: 16,
  },
});
