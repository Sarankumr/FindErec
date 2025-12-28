import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { colors } from '../../themes/theme';
import { Category } from '../../data/addMemberDetailsaccordionData';
import Chevron from './Chevron';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { moderateScale } from '../../themes/Metrics';

type Props = {
  title: string;
  icon: string;
  backgroundColor: string;
  textColor: string;
  onPress: () => void;
  collapsed: boolean;
  iconeSize?: number
  children: React.ReactNode;
};

const GlobalAccordionButton: React.FC<Props> = ({ title, children, icon, backgroundColor, textColor, onPress, collapsed, iconeSize = 26 }) => {
  const [open, setOpen] = useState(false);

  const borderRadius = useSharedValue(0);

  const progress = useDerivedValue(() =>
    open ? withTiming(1) : withTiming(0),
  );

  useEffect(() => {
    borderRadius.value = withSpring(collapsed ? 14 : 0, {
      damping: 2,
      stiffness: 100,
      mass: 1,
      overshootClamping: true,
    });
  }, [collapsed, borderRadius]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      borderBottomRightRadius: borderRadius.value,
      borderBottomLeftRadius: borderRadius.value,
    };
  }, []);

  // const radiusStyle = collapsed
  //   ? {
  //       borderBottomRightRadius: 20,
  //       borderBottomLeftRadius: 20,
  //     }
  //   : {};
  const baseStyle = {
    backgroundColor: backgroundColor, // Example background color
  };
  return (
    <>
      <Animated.View style={[styles.container, baseStyle, animatedStyle]}>
        <Pressable
          onPress={() => {
            setOpen(!open);
            onPress?.();
          }}
          style={styles.titleContainer}>
          <Icon name={icon} size={iconeSize} color={colors.primary} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.textTitle, { color: textColor }]}>
              {title}
            </Text>
          </View>
          <View style={{ flexGrow: 0, alignItems: 'flex-end', marginLeft: 10 }}>
            <Chevron progress={progress} color={textColor} />
          </View>
          <View style={styles.customBottomBorder} />
        </Pressable>
      </Animated.View>
      {open && (
        <View style={{ backgroundColor, padding: moderateScale(15) }}>
          {children}
        </View>
      )}
    </>
  );
};

export default GlobalAccordionButton;

const styles = StyleSheet.create({
  container: {
    // marginHorizontal: 10,
    marginTop: 10,
    borderTopStartRadius: 14,
    borderTopEndRadius: 14,
    overflow: 'hidden',
  },
  textTitle: {
    fontSize: 16,
    color: 'black',
    marginLeft: 10,
    fontWeight: 'bold',
  },
  titleContainer: {
    padding: moderateScale(20),
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
  },
  contentContainer: {
    position: 'absolute',
    width: '100%',
    top: 0,
  },
  content: {
    padding: 20,
  },
  textContent: {
    fontSize: 14,
    color: 'black',
  },
  customBottomBorder: {
    position: 'absolute',
    bottom: 0,
    left: '6%', // Starting point from the left
    width: '100%', // Length of the border
    height: 2,
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
  mss1Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  mss2Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    height: 80,
    backgroundColor: colors.black_light2,
    borderRadius: 10,
  },
  mss2ButtonContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mss2s1: {
    padding: 20,
    justifyContent: 'center',
  },
});
