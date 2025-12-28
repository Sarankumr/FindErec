import React, { useState, useEffect, useRef, forwardRef, useCallback } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  Keyboard,
  Text,
  TouchableWithoutFeedback,
} from 'react-native';
import { TextInput } from 'react-native-paper';
import Feather from 'react-native-vector-icons/Feather';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, fontSize } from '../themes/theme';
import ContactsList from '../screens/contact/contact-list';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Contact } from 'react-native-contacts/type';
import { TextStyle } from 'react-native';
import { useClickOutside } from 'react-native-click-outside';

interface FloatingLabelInputProps extends React.ComponentProps<typeof TextInput> {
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
}

const FloatingLabelInput = forwardRef<any, FloatingLabelInputProps>(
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
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isContactModal, setIsContactModal] = useState(false);

    const contactList = useSelector<RootState>((state) => state.auth.contactList) as Contact[];

    const combinedRef = useRef(null);
    const outSideClickRef = useClickOutside<View>(() => setIsFocused(false));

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
      // if (isContact) {
      //   const cleaned = val.replace(/\D/g, '');
      //   const localNumber = cleaned.slice(-10);
      //   const matchedContact = contactList.find((item) =>
      //     item.phoneNumbers?.some((phone) =>
      //       phone.number.replace(/\D/g, '').slice(-10) === localNumber
      //     )
      //   );
      //   onChangeText(localNumber, matchedContact ?? {});
      // } else {
      //   onChangeText(val, {});
      // }
      onChangeText(val, {});
    };

    const renderRightIcons = useCallback(() => {
      if (!isPassword && !icon) return null;
      return (
        <TextInput.Icon
          icon={() => (
            <View style={styles.iconWrapper}>
              {isPassword && (
                <Feather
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
              )}
              {icon && (
                <Icon
                  name={icon}
                  size={23}
                  style={styles.otherIconeStyle}
                  color={iconColor ?? colors.black_light2c}
                  onPress={handleOnPress}
                />
              )}
            </View>
          )}
        />
      );
    }, [isPassword, isPasswordVisible, icon, iconColor, isDisable, handleOnPress]);


    return (
      <View style={styles.container} ref={outSideClickRef}>
        <TextInput
          ref={ref || combinedRef}
          label={<>
            {label ? (
              <Text style={[styles.label, {
                color: isFocused || value ? colors.black : colors.black_light2,
                backgroundColor: (isFocused || value) ? '#fff' : 'transparent'
              }]}>
                {label}
                {showAsterisk && <Text style={{ color: 'red' }}> *</Text>}
              </Text>
            ) : null}
          </>}
          placeholder={isFocused ? placeholderText : ''}
          value={value}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            handleLocalBlur(e);
          }}
          onChangeText={filterNumber}
          maxLength={isContact ? 12 : undefined}
          editable={!isDisable}
          secureTextEntry={isPassword && !isPasswordVisible}
          error={!!error}
          mode="outlined"
          style={styles.input}
          contentStyle={styles.contentStyle}
          autoCapitalize={props.autoCapitalize ?? 'sentences'}
          theme={{
            colors: {
              background: backgroundColor ?? colors.white,
              primary: colors.primary,
              error: colors.error,
              placeholder: 'gray',
              text: colors.black,
              outline: colors.black_light3,
            },
            roundness: 10,
          }}
          right={renderRightIcons()}
          {...props}
        />

        {error && <Text style={styles.error}>{error}</Text>}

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
    marginVertical: 10,
  },
  // @ts-ignore
  input: {
    fontSize: fontSize.lgPlus,
    borderRadius: 10,
    borderColor: colors.primary,
    paddingHorizontal: 5,
  },
  contentStyle: {
    height: 55,
    textAlignVertical: 'center',
    fontSize: fontSize.lg,
    paddingHorizontal: 10,
    // borderColor: colors.primary,
  },
  error: {
    color: colors.error,
    fontSize: fontSize.base,
    marginTop: 5,
    marginLeft: 5,
  },
  label: {
    fontSize: fontSize.lg,
    color: 'gray',
    backgroundColor: 'white',
  },
  iconWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconSpacing: {
    marginRight: 10,
    marginLeft: 10,
    marginTop: 5,
  },
  otherIconeStyle: {
    marginTop: 5,
  }
});

export default FloatingLabelInput;
