// components/CustomCheckbox.tsx
import React, { use, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Text } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../themes/theme';

interface CustomCheckboxProps {
  checked: boolean;
  onToggle: (checked: boolean) => void;
  disabled?: boolean;
  size?: number;
  activeColor?: string;
  inactiveColor?: string;
  containerStyle?: ViewStyle;
  details?: string;
  isChecked?: boolean;
  alignItems?: ViewStyle['alignItems']
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  checked,
  onToggle,
  disabled = false,
  size = 24,
  activeColor = colors.primary,
  inactiveColor = colors.black_light2,
  containerStyle,
  details,
  alignItems = 'flex-start'
}) => {

  const [toggleState, setToggleState] = React.useState(checked);

  useEffect(() => {
    setToggleState(checked);
  }, [checked]);

  const handlePress = () => {
    setToggleState(prevState => !prevState);
    onToggle(!toggleState);
  };

  return (
    <TouchableOpacity
      style={[styles.container, containerStyle, { alignItems, opacity: disabled ? 0.5 : 1 }]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <MaterialIcons
        size={size}
        name={toggleState ? 'check-box' : 'check-box-outline-blank'}
        color={toggleState ? activeColor : inactiveColor}
      />
      <Text style={styles.detailsText}>{details}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 1,
    flex: 1,
    alignItems: 'center'
  },
  detailsText: {
    marginHorizontal: 7,
    fontSize: 14,
    fontWeight: '400',
    color: colors.black,
  },
});

export default CustomCheckbox;
