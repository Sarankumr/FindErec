import React from 'react';
import {ColorValue} from 'react-native';
import Animated, {SharedValue, useAnimatedStyle} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';

type Props = {
  progress: Readonly<SharedValue<0 | 1>>;
  color?: ColorValue;
};

const Chevron = ({progress, color}: Props) => {
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${progress.value * -180}deg`}],
  }));
  return (
    <Animated.View style={iconStyle}>
      <Icon name={'chevron-down'} size={22} color={color} />
    </Animated.View>
  );
};

export default Chevron;
