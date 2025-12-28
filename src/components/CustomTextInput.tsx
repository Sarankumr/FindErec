import {
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import {colors, fontSize} from '../themes/theme';
import Icon from 'react-native-vector-icons/Ionicons';

interface CustomTextInputProps extends TextInputProps {
  style?: object;
  viewEye?: boolean;
  rightIcon?: string;
  isDisabled?: boolean;
  buttonSubmit?: () => void;
  inputRef?: React.RefObject<TextInput>;
  
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  inputRef,
   placeholderTextColor = colors.black_light3,
  isDisabled = false,
  style,
  ...props
}) => {
  const {viewEye = false, rightIcon, buttonSubmit} = props;
  const [passwordVisible, setPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  return (
    <View style={[styles.container, style]}>
      <TextInput
      ref={inputRef}
        editable={!isDisabled}
        style={[styles.defaultStyle]}
        placeholderTextColor={placeholderTextColor} 
        {...props}
        secureTextEntry={viewEye ? !passwordVisible : false}
      />
      {viewEye ? (
        <TouchableOpacity
          // style={styles.passwordToggle}
          onPress={togglePasswordVisibility}>
          <Icon
            name={passwordVisible ? 'eye-off' : 'eye'}
            size={22}
            color={colors.black_light2}
          />
        </TouchableOpacity>
      ) : null}
      {rightIcon ? (
        <TouchableOpacity
          // style={styles.passwordToggle}
          onPress={buttonSubmit}>
          <Icon name={rightIcon} size={22} color={colors.black_light2} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default CustomTextInput;

const styles = StyleSheet.create({
  defaultStyle: {
    flex: 1,
    height: 50,
    fontSize: fontSize.md,
    color: colors.black,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.black_light3,
    backgroundColor: colors.white,
    borderRadius: 4,
    paddingHorizontal: 10,
    marginTop: 10,
  },
});
