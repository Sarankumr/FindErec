import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import RadioGroup, { RadioButtonProps } from 'react-native-radio-buttons-group';
import CustomText from './CustomText';
import { colors, fontSize } from '../themes/theme';

interface OptionItem {
  id: string;
  label: string;
  value: string;
}

interface RadioSelectorProps {
  label?: string;
  value: string;
  onChange: (id: string) => void;
  options: OptionItem[]; // you will pass [{id, label, value}]
  error?: string;
  touched?: boolean;
  showAsterisk?: boolean;
  labelColor?: string;
  labelFontSize?: number;
  containerStyle?: ViewStyle;
  disabled?: boolean;
}

const RadioSelector: React.FC<RadioSelectorProps> = ({
  label,
  value,
  onChange,
  options,
  error,
  touched,
  showAsterisk = false,
  labelColor = colors.black,
  labelFontSize = fontSize.lg,
  containerStyle,
  disabled = false
}) => {



  const radioButtons: RadioButtonProps[] = useMemo(() => {
    return options.map(opt => ({
      ...opt,
      color: value === opt.id ? colors.primary : colors.black_light2a,
      labelStyle: {
        fontSize: fontSize.lg,
        color: value === opt.id ? colors.primary : colors.black,
        fontWeight: value === opt.id ? 'bold' : 'normal',
      },
    }));
  }, [options, value]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <CustomText
          text={label}
          color={labelColor}
          fontSize={labelFontSize}
          showAsterisk={showAsterisk}
        />
      )}
      <View pointerEvents={disabled ? 'none' : 'auto'} style={{ opacity: disabled ? 0.5 : 1 }}>
        <RadioGroup
          layout="row"
          radioButtons={radioButtons}
          containerStyle={styles.radioGroup}
          onPress={onChange}
          selectedId={value}
        />
      </View>
      {touched && error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  radioGroup: {
    marginTop: 10,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.base,
    marginTop: 5,
    marginLeft: 5,
  },
});

export default RadioSelector;
