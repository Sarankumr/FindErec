import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
  Modal as RNModal,
  ModalProps as RnModalProps,
  View,
  TouchableOpacity,
} from 'react-native';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import { Icon } from 'react-native-elements';
import { colors, fontSize } from '../../../themes/theme';

export interface ActionButton {
  label?: string;
  onPress?: (data: ActionButton) => void;
  type?: 'default' | 'primary' | 'destructive';
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
}

export type ModalVariant = 'compact' | 'default';
type ModalType = 'info' | 'alert' | 'default';
export type IconType =
  | 'material'
  | 'material-community'
  | 'simple-line-icon'
  | 'zocial'
  | 'font-awesome'
  | 'octicon'
  | 'ionicon'
  | 'foundation'
  | 'evilicon'
  | 'entypo'
  | 'antdesign'
  | 'font-awesome-5'
  | 'feather';

export interface ModalProps extends RnModalProps {
  body: React.ReactNode;
  title: React.ReactNode;
  variant?: ModalVariant;
  icone?: {
    size: number;
    name: string;
    type: IconType;
  };
  onClose: () => void;
  actions?: ActionButton[];
  modalType?: ModalType;
}

export const Modal: React.FC<ModalProps> = ({
  title,
  body,
  variant = 'compact',
  actions = [],
  icone = {
    size: 40,
    name: 'user-x',
    type: 'feather',
  },
  modalType = 'alert',
  onClose = () => {},
  ...rest
}) => {
  const availableActions = actions.filter(
    (action): action is ActionButton =>
      action != null &&
      typeof action === 'object' &&
      !!action.label &&
      !!action.onPress
  );

  return (
    <RNModal transparent animationType="fade" {...rest} statusBarTranslucent> 
      <View style={styles.backdrop}>
        <View style={styles.cont}>
          {/* Close button */}
          <View style={{ alignItems: 'flex-end', right: 7, padding: 10, top: 5 }}>
            {modalType === 'alert' && (
              <TouchableOpacity
                onPress={() => {
                  // console.log('Close icon pressed');
                  onClose();
                }}
              >
                <Icon type="antdesign" name="closecircle" size={23} color={colors.black} />
              </TouchableOpacity>
            )}
          </View>

          {/* Icon + Title */}
          <View style={{ alignItems: 'center' }}>
            <Icon name={icone.name} type={icone.type} size={icone.size} color={colors.primary} />

            {typeof title === 'string' || typeof title === 'number' ? (
              <Text style={styles.title}>{title}</Text>
            ) : (
              title
            )}
          </View>

          {/* Body */}
          {typeof body === 'string' || typeof body === 'number' ? (
            <Text style={styles.body}>{body}</Text>
          ) : (
            body
          )}

          {/* Actions */}
          <View style={styles.actionContainer(availableActions.length)}>
            {availableActions.map((item, index) => {
              const { label, style, onPress, type = 'primary' } = item;
              return (
                <MainCustomButton
                  key={index}
                  title={label ?? ''}
                  onPress={() => {
                    // console.log(`Action button pressed: ${label}`);
                    onPress && onPress(item);
                  }}
                  loading={item.loading}
                  loaderColor={type === 'default' ? colors.primary : colors.white}
                  textStyle={{ fontSize: fontSize.base }}
                  disabled={type === 'destructive'}
                  //@ts-ignore
                  style={[styles.actionStyle(type), style]}
                  textColor={type === 'default' ? colors.black : colors.white}
                />
              );
            })}
          </View>
        </View>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.black,
    alignSelf: 'center',
    textAlign: 'center',
    marginVertical: 10,
  },
  body: {
    fontSize: fontSize.base,
    marginHorizontal: 30,
    marginBottom: 20,
    fontWeight: '400',
    color: colors.black,
    alignSelf: 'center',
    textAlign: 'center',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  cont: {
    width: '90%',
    borderRadius: 15,
    justifyContent: 'center',
    paddingBottom: 15,
    backgroundColor: 'white',
  },
  //@ts-ignore
  actionContainer: (count: number) =>
    count > 2
      ? {
          flexDirection: 'column',
          paddingHorizontal: '5%',
          justifyContent: 'space-between',
          gap: 20,
        }
      : {
          flexDirection: 'row',
          paddingHorizontal: '5%',
          justifyContent: 'center',
        },
  //@ts-ignore
  actionStyle: (type: ActionButton['type'] = 'primary') =>
    ({
      flex: 1,
      paddingVertical: 13,
      marginHorizontal: 10,
      borderRadius: 10,
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      borderColor: colors.primary,
      ...(type === 'default'
        ? {
            backgroundColor: colors.white,
            borderWidth: 1,
          }
        : type === 'destructive'
        ? {
            opacity: 0.5,
            backgroundColor: colors.white,
          }
        : {
            backgroundColor: colors.primary,
          }),
    } as StyleProp<ViewStyle>),
  loaderStyle: {
    width: 20,
    height: 20,
  },
});
