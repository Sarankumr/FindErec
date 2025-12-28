import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Pressable,
} from 'react-native';
import { colors, fontSize } from '../../themes/theme';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ActivityIndicator } from 'react-native-paper';
import { useToast } from '../../contexts/ToastContext';

interface CustomButtonProps {
  title: string;
  onPress: (opts?: { onLoading: (loading: boolean) => void }) => Promise<void> | void;
  backgroundColor?: string;
  textColor?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  icon?: string;
  iconColor?: string;
  loading?: boolean;
  defaultLoading?: boolean;
  loaderColor?: boolean;
}

const MainCustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress = () => {},
  backgroundColor = '#6200EE',
  textColor = '#FFFFFF',
  style,
  textStyle,
  disabled = false,
  icon,
  iconColor,
  loading = false,
  loaderColor = '#FFFFFF',
  defaultLoading = false, // correct spelling
}) => {
  const { showToast } = useToast();
  const [onBtnLoading, setOnBtnLoading] = useState(false);

  // Handles loading spinner if defaultLoading is true
  const onActionButton = async () => {
    try {
      setOnBtnLoading(true);
      // await onPress({ onLoading: setOnBtnLoading });
      await new Promise<void>(resolve =>
        setTimeout(async () => {
          await onPress?.({ onLoading: setOnBtnLoading });
          resolve();
        }, 200)
      );
    } catch (error) {
      showToast({ message: 'Something went wrong, Please try again later!', type: 'error' });
    } finally {
      setTimeout(() => { setOnBtnLoading(false); }, 200);
    }
  };

  // Combine external loading and internal button loading states
  const isButtonLoading = loading || onBtnLoading;

  return (
    <Pressable
      onPress={ defaultLoading ? onActionButton : () => onPress?.({ onLoading: () => false }) }
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: disabled ? colors.black_light3 : backgroundColor,
          flexDirection: 'row',
          borderWidth: disabled ? 1 : 0,
          opacity: pressed ? 0.7 : 1,
          borderColor: colors.black_light2a,
        },
        style,
      ]}
      android_ripple={{ color: '#ccc', borderless: false }}
      disabled={disabled || isButtonLoading} 
    >
      {isButtonLoading ? ( <ActivityIndicator color={loaderColor ?? colors.white} size={20} /> ) : (
        <>
          {icon && <Icon name={icon} size={24} color={iconColor ?? colors.white} style={{ marginRight: 8 }} />}
          <Text style={[styles.buttonText, { color: disabled ? colors.black_light2a : textColor }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  buttonText: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
  },
});

export default MainCustomButton;
