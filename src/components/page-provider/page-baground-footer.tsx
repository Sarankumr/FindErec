import React, { useCallback, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, Text, View, TextStyle, StyleProp, ViewStyle } from 'react-native';
import { Icon } from 'react-native-elements';
import { colors, fontSize } from '../../themes/theme';
import { useNavigation } from '@react-navigation/native';

type ButtonType = 'solid' | 'outline' | 'finish';

interface ButtonAction {
  id: number;
  label: string;
  onPress: () => void;
  hidden?: boolean;
  disabled?: boolean;
  type: ButtonType;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
  iconColor?: string;
  justDisabled?: boolean; // visual disable only, still clickable
}

interface AppFooterProps {
  actions?: ButtonAction[];
  style?: StyleProp<ViewStyle>;
}

const PageBagroundAppFooter: React.FC<AppFooterProps> = ({ actions = [], style }) => {
  const navigation = useNavigation();

  // Filter visible actions
  const visibleActions = useMemo(() => {
    return Array.isArray(actions) ? actions.filter(a => !a.hidden) : [];
  }, [actions, navigation, navigation.navigate]);

  // Early return if no visible buttons
  if (visibleActions.length === 0) return null;

  const hasThreeButtons = visibleActions.length > 2;

  const handlePress = (onPress?: () => void, disabled?: boolean, justDisabled?: boolean) => {
    if (disabled || justDisabled) return;
    onPress?.();
  };

  const renderButton = useCallback((item: ButtonAction, isSingle = false) => {
    const isDisabled = item.disabled || false;
    const isJustDisabled = item.justDisabled || false;
    const isClickable = !isDisabled && !isJustDisabled;
    return (
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.7}
        disabled={!isClickable}
        // onPress={() => handlePress(item.onPress, isDisabled, isJustDisabled)}
        onPress={() => { item.onPress?.(); }}
        style={[styles.button, getButtonStyle(item), isDisabled && styles.disabled, isJustDisabled && styles.justDisabled, isSingle && styles.singleButton]}
      >
        {item.icon && (<Icon name={item.icon} size={23} color={getIconColor(item, isDisabled)} style={styles.icon} />)}
        <View pointerEvents="none">
          <Text style={[styles.buttonText, getTextStyle(item, isDisabled)]}>{item.label}</Text>
        </View>
      </TouchableOpacity>
    );
  }, [navigation, visibleActions, handlePress, actions]);

  const getButtonStyle = (item: ButtonAction) => {
    const base = {
      backgroundColor:
        item.type === 'solid'
          ? item.backgroundColor ?? colors.primary
          : item.type === 'finish'
            ? colors.green
            : colors.white,
      borderColor:
        item.type === 'outline'
          ? colors.black
          : item.backgroundColor ?? (item.type === 'finish' ? colors.green : colors.primary),
    };
    return base;
  };

  const getTextStyle = (item: ButtonAction, isDisabled: boolean): TextStyle => ({
    ...styles.buttonText,
    color:
      isDisabled
        ? colors.black_light2a
        : item.textColor ??
        (item.type === 'outline' ? colors.black : item.type === 'finish' ? colors.white : colors.white),
  });

  const getIconColor = (item: ButtonAction, isDisabled: boolean): string => {
    if (isDisabled) return colors.black_light2a;
    return item.iconColor ?? (item.type === 'outline' ? colors.black : colors.white);
  };

  return (
    <View style={[style ?? styles.container]}>
      {/* First 1 or 2 buttons */}
      <View style={[styles.row, hasThreeButtons && styles.rowWithMargin]}>
        {visibleActions.slice(0, 2).map((item) => (
          <View key={item.id} style={styles.buttonWrapper}>
            {renderButton(item)}
          </View>
        ))}
      </View>
      {/* Third button (full width) */}
      {hasThreeButtons && (
        <View style={styles.singleButtonContainer}>
          {renderButton(visibleActions[2], true)}
        </View>
      )}
    </View>
  );
};

// === STYLES ===
const styles = StyleSheet.create({
  container: {
    // flex: 1,
    padding: 10,
    backgroundColor: 'transparent',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowWithMargin: {
    marginBottom: 10,
  },
  buttonWrapper: {
    flex: 1,
  },
  button: {
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 15,
  },
  singleButton: {
    marginHorizontal: 0,
  },
  singleButtonContainer: {
    marginTop: 0,
  },
  icon: {
    marginRight: 10,
  },
  buttonText: {
    fontSize: fontSize.base,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  disabled: {
    backgroundColor: colors.black_light3,
    borderColor: colors.black_light2a,
  },
  justDisabled: {
    opacity: 0.5,
  },
});

export default PageBagroundAppFooter;