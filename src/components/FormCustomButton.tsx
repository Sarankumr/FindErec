import {
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from 'react-native';
import React from 'react';

interface CustomButtonProps extends TouchableOpacityProps {
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  title: string;
}

const FormCustomButton: React.FC<CustomButtonProps> = ({
  style,
  textStyle,
  title,
  ...props
}) => {
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity style={style} {...props}>
        <Text style={textStyle}>{title}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default FormCustomButton;

const styles = StyleSheet.create({
  buttonContainer: {
    marginTop: 10,
    margin: 8,
  },
});
