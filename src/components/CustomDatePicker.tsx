import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import DatePicker from 'react-native-date-picker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment';
import { colors, fontSize } from '../themes/theme';

interface CustomDatePickerProps {
  date: Date | null;
  onDateChange: (date: Date | undefined) => void;
  disabled?: boolean;
  label?: string;
  error?: string;
  showAsterisk?: boolean;
  isLoggedIn?: boolean; // Optional, based on FloatingLabelInput
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  date,
  onDateChange,
  disabled,
  label = 'Date of Birth',
  error,
  showAsterisk,
  isLoggedIn = true,
}) => {
  const [openDate, setOpenDate] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    return moment(date).format('MM-DD-YYYY');
  };

  const getBackgroundColor = () => {
    if (!isLoggedIn) return colors.white;
    if (disabled) return '#D9D9D9';
    return colors.white;
  };

  return (
    <View style={styles.container}>
      {/* Floating Label */}
      <Text
        style={[
          styles.label,
          (isFocused || date) && styles.labelFocused,
          error && styles.errorLabel,
        ]}
      >
        {label}
        {showAsterisk && <Text style={styles.asterisk}> *</Text>}
      </Text>
      <TouchableOpacity
        style={[
          styles.input,
          { backgroundColor: getBackgroundColor() },
          error && styles.errorInput,
          disabled && styles.disabled,
        ]}
        onPress={() => !disabled && setOpenDate(true)}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        <Text style={[styles.text, !date && styles.placeholder]}>
          {date ? formatDate(date) : 'MM-DD-YYYY'}
        </Text>
        <MaterialCommunityIcons
          name="calendar-blank-outline"
          size={20}
          color="#808080"
          style={styles.icon}
          onPress={() => !disabled && setOpenDate(true)}
        />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}
      <DatePicker
        maximumDate={new Date()}
        minimumDate={
          new Date(
            new Date().getFullYear() - 18,
            new Date().getMonth(),
            new Date().getDate()
          )
        }
        modal
        open={openDate}
        date={date ? new Date(date) : new Date()}
        mode="date"
        onConfirm={(selectedDate: Date) => {
          setOpenDate(false);
          const parsed = moment(selectedDate);
          if (parsed.isValid() && !parsed.isAfter(moment(), 'day')) {
            onDateChange(selectedDate);
          } else {
            onDateChange(undefined);
            // Optionally set an error via Formik
          }
        }}
        onCancel={() => {
          setOpenDate(false);
          // Don't clear date on cancel to match FloatingLabelInput behavior
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 10,
  },
  label: {
    position: 'absolute',
    left: 12,
    top: 16,
    fontSize: fontSize.lg,
    color: colors.grey,
    backgroundColor: 'transparent',
  },
  labelFocused: {
    top: -10,
    fontSize: fontSize.xs,
    color: colors.primary,
    backgroundColor: colors.white,
    paddingHorizontal: 4,
  },
  errorLabel: {
    color: 'red',
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.grey,
    borderRadius: 5,
    padding: 12,
    paddingRight: 40, // Space for icon
  },
  errorInput: {
    borderColor: 'red',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    flex: 1,
    fontSize: fontSize.lg,
    color: colors.black,
  },
  placeholder: {
    color: colors.grey,
  },
  icon: {
    position: 'absolute',
    right: 12,
  },
  errorText: {
    color: 'red',
    fontSize: fontSize.xs,
    marginTop: 5,
  },
  asterisk: {
    color: 'red',
  },
});

export default CustomDatePicker;