// src/components/app-footer/app-footer.tsx
// @ts-nocheck (remove this after fixing types)
import React from 'react';
import { StyleSheet, TouchableOpacity, Text, View, ViewStyle, TextStyle, SafeAreaView } from 'react-native';
import { Icon } from 'react-native-elements';
import { useAppFooter } from './use-app-footer';
import { colors, fontSize } from '../../themes/theme';

type ButtonType = 'solid' | 'outline';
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
}

interface AppFooterProps {
  actions?: ButtonAction[];
  onPress?: () => void;
}

const AppFooter: React.FC<AppFooterProps> = ({ actions, onPress }) => {

  const { isFooterVisible, actions: hookActions, executeAction } = useAppFooter({ actions, onPress });
  
  if (!isFooterVisible) {
    // console.log('AppFooter: Not rendering (hidden)');
    return null;
  }

  const visibleActions = hookActions.filter((action) => !action.hidden);

  return (
    <View style={styles.container(visibleActions)}>
      <View style={styles.doubleBtnContainer(visibleActions)}>
        {visibleActions.slice(0, 2).map((action, index) => (
          <View key={index * 10} style={styles.btnWrapper}>
            <TouchableOpacity
              disabled={action.disabled}
              activeOpacity={0.5}
              style={styles.buttonContainer(action)}
              onPress={() => executeAction(action.onPress)}
            >
              {action.icon && (
                <Icon
                  size={23}
                  name={action.icon}
                  style={{ marginRight: 10 }}
                  color={action.iconColor ?? colors.white}
                />
              )}
              <Text style={[styles.buttonText, { color: action.textColor ?? colors.black }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
      {visibleActions[2] && (
        <TouchableOpacity
          activeOpacity={0.5}
          disabled={visibleActions[2].disabled}
          onPress={() => executeAction(visibleActions[2].onPress)}
          style={[styles.buttonContainer(visibleActions[2]), styles.singleButton]}
        >
          {visibleActions[2].icon && (
            <Icon
              size={24}
              style={{ marginRight: 10 }}
              name={visibleActions[2].icon}
              color={visibleActions[2].iconColor ?? colors.white}
            />
          )}
          <Text style={[styles.buttonText, { color: visibleActions[2].textColor }]}>
            {visibleActions[2].label}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: (btnAction: ButtonAction[]): ViewStyle => ({
    padding: 10,
    backgroundColor: 'transparent',
    position: 'absolute',
    bottom: btnAction.length > 2 ? 10 : 0,
    width: '100%',
  }),
  doubleBtnContainer: (btnAction: ButtonAction[]): ViewStyle => ({
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: btnAction.length > 2 ? 10 : 0,
  }),
  btnWrapper: {
    flex: 1,
    marginHorizontal: 5,
  },
  buttonContainer: (btnAction: ButtonAction): ViewStyle => ({
    height: 55,
    padding: 15,
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: btnAction.disabled ? 0.9 : 1,
    backgroundColor: btnAction?.disabled ? colors.black_light2a : btnAction?.backgroundColor ?? colors.white,
    borderColor: btnAction.type === 'outline' ? colors.black_light2 : btnAction?.disabled ? colors.black_light2a : btnAction?.backgroundColor ?? colors.black,
  }),
  singleButton: {},
  buttonText: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
  },
});

export default AppFooter;