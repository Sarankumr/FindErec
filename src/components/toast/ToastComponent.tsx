// ToastComponent.tsx
import React from 'react';
import {
  Text,
  StyleSheet,
  Animated,
  Easing,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {colors, fontSize} from '../../themes/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native-paper';

interface ToastComponentProps {
  icon1?: string;
  icon2?: string;
  message: string;
  visible: boolean;
  bgColor: string;
  onClose: () => void;
  autoHide?: boolean;
  timeOut?: number;
}

const ToastComponent: React.FC<ToastComponentProps> = ({
  icon1,
  icon2,
  message,
  visible,
  bgColor,
  onClose,
  autoHide = true,    
  timeOut = 3000
}) => {

  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();


  React.useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();

      if(autoHide) {
        const timer = setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start(() => onClose());
        }, timeOut);
        return () => clearTimeout(timer);
      }
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fadeAnim, onClose]);

 if (!message && !visible) return null;
  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          backgroundColor: bgColor,
          opacity: fadeAnim,
          marginBottom: insets.bottom + 10,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        } as StyleProp<ViewStyle>,
      ]}>
      <View style={styles.messageContainer}>
        {icon1 && icon1 !== 'spinner' && <Icon name={icon1} size={20} color={colors.white} style={styles.icon} />}
        {icon1 && icon1 === 'spinner' && <ActivityIndicator size={20} color={colors.white}  style={styles.activityLoaderStyle} />}
        <Text style={styles.toastText}>{message}</Text>
      </View>

      {icon2 && (
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Icon name={'close-circle-sharp'} size={20} color={colors.white} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    bottom: 10,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 8,
    justifyContent: 'space-between',
    zIndex: 9999999,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toastText: {
    color: 'white',
    marginLeft: 6,
    flexShrink: 1,
    flexWrap: 'wrap',
    fontSize: 13,
    fontWeight: '600',
  },
  icon: {
    marginHorizontal: 5,
  },
  closeButton: {
    paddingLeft: 8,
    paddingVertical: 2,
  },
  activityLoaderStyle: {
    marginHorizontal: 5,
  },
});

export default ToastComponent;
