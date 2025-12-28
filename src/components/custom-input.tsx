import React, { useState, useEffect, useRef, forwardRef, useCallback } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  Keyboard,
  Text,
  TouchableWithoutFeedback,
} from 'react-native';
import { Input } from 'react-native-elements';
import Feather from 'react-native-vector-icons/Feather';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, fontSize } from '../themes/theme';
import ContactsList from '../screens/contact/contact-list';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Contact } from 'react-native-contacts/type';
import { useClickOutside } from 'react-native-click-outside';

interface FloatingLabelInputProps {
  label: string;
  placeholderText?: string;
  value: string;
  error?: string | undefined | null;
  onChangeText: (text: string, contactInfo: Contact) => void;
  isPassword?: boolean;
  showAsterisk?: boolean;
  icon?: string;
  iconColor?: string;
  backgroundColor?: string;
  floatBackGroundColor?: string;
  onPressIcon?: () => void;
  isDisable?: boolean;
  isContact?: boolean;
  onPasswordVisible?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onBlur?: (e: any) => void;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad' | 'number-pad';
  maxLength?: number;
  editable?:  boolean;
}

const CustomInput = forwardRef<any, FloatingLabelInputProps>(
  (
    {
      label,
      placeholderText,
      error,
      value,
      onChangeText,
      showAsterisk,
      icon,
      iconColor,
      isPassword = false,
      backgroundColor,
      onPressIcon,
      isDisable = false,
      isContact = false,
      onBlur,
      onPasswordVisible = false,
      autoCapitalize,
      keyboardType,
      maxLength,
      editable  = false,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isContactModal, setIsContactModal] = useState(false);

    const outSideClickRef = useClickOutside<View>(() =>  setIsFocused(false));
    
    const contactList = useSelector<RootState>((state) => state.auth.contactList) as Contact[];

    const combinedRef = useRef(null);

    const handleLocalBlur = (e: any) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const handleOnPress = () => {
      if (isDisable) return;
      if (isContact) {
        setIsContactModal(true);
      } else {
        Keyboard.dismiss();
        onPressIcon?.();
      }
    };

    useEffect(() => {
      if (isPasswordVisible && onPasswordVisible) {
        setIsPasswordVisible(false);
      }
    }, [onPasswordVisible]);

    const filterNumber = (val: string) => {
      onChangeText(val, {} as Contact);
    };

    const renderRightIcons = useCallback(() => {
      const icons = [];

      if (isPassword) {
        icons.push(
          <Feather
            key="password-icon"
            size={20}
            style={styles.iconSpacing}
            color={colors.black_light2c}
            name={isPasswordVisible ? 'eye' : 'eye-off'}
            onPress={() => {
              if (!isDisable) {
                setIsPasswordVisible(prev => !prev);
              }
            }}
          />
        );
      }

      if (icon) {
        icons.push(
          <Icon
            key="custom-icon"
            name={icon}
            size={23}
            style={styles.otherIconeStyle}
            color={iconColor ?? colors.black_light2c}
            onPress={handleOnPress}
          />
        );
      }

      if (icons.length === 0) return undefined;

      return (
        <View style={styles.iconWrapper}>
          {icons}
        </View>
      );
    }, [isPassword, isPasswordVisible, icon, iconColor, isDisable, handleOnPress]);

    return (
      <View ref={outSideClickRef}>
        <View style={styles.container}>
          <Input
            ref={ref || combinedRef}
            placeholder={isFocused ? placeholderText : `${label}${showAsterisk ? <Text style={{ color: 'red' }}> *</Text> : ''}`}
            placeholderTextColor={colors.black_light2}
            value={value}
            onFocus={() => setIsFocused(true)}
            onBlur={handleLocalBlur}
            onChangeText={filterNumber}
            maxLength={isContact ? 12 : maxLength}
            editable={!isDisable}
            disabled={isDisable}
            secureTextEntry={isPassword && !isPasswordVisible}
            autoCapitalize={autoCapitalize ?? 'sentences'}
            keyboardType={keyboardType}
            errorMessage={error || undefined}
            rightIcon={renderRightIcons()}
            containerStyle={styles.inputContainer}
            inputContainerStyle={[
              styles.inputContainerStyle, {
                backgroundColor: backgroundColor ?? colors.white,
                borderColor: error ? colors.error : isFocused ? colors.primary : colors.black_light3,
              }
            ]}
            inputStyle={styles.inputStyle}
            labelStyle={[styles.labelStyle, {
                color: isFocused || value ? colors.black : colors.black_light2,
              }
            ]}
            errorStyle={styles.errorStyle}
            {...props}
          />
          {((value.length > 0 || isFocused) && label) && (
            <View style={styles.labelContinerSty}>
              <Text>
                {label}
                {showAsterisk && <Text style={{ color: 'red' }}> *</Text>}
              </Text>
            </View>
          )}
        </View>
        {isContactModal && (
          <ContactsList
            isVisible={isContactModal}
            onClose={() => setIsContactModal(false)}
            onChangeValues={(val: string | undefined, contactData) => {
              const cleaned = (val || '').replace(/\D/g, '');
              onChangeText(cleaned, contactData);
            }}
          />
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    // marginVertical: 10,
  },
  inputContainer: {
    paddingHorizontal: 0,
  },
  inputContainerStyle: {
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 2,
    borderRadius: 10,
    borderBottomWidth: 2,
    borderColor: colors.black_light3,
  },
  inputStyle: {
    fontSize: fontSize.lg,
    color: colors.black,
    // paddingHorizontal: 5,
  },
  labelStyle: {
    fontSize: fontSize.lg,
    fontWeight: 'normal',
    marginBottom: 8,
  },
  errorStyle: {
    color: colors.error,
    fontSize: fontSize.base,
    marginTop: 5,
    marginLeft: 5,
  },
  iconWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconSpacing: {
    // marginRight: 10,
  },
  otherIconeStyle: {
    marginLeft: 5,
  },
  labelContinerSty: {
    position: 'absolute',
    backgroundColor: colors.white,
    paddingHorizontal: 5,
    top: -8,
    marginLeft: 10
  }
});

export default CustomInput;
