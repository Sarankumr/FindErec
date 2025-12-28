import {Image, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import React from 'react';
import {OnboardingData} from '../data/data';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';

type Props = {
  item: OnboardingData;
  index: number;
  x: SharedValue<number>;
};


const RenderItem = ({item, index, x}: Props) => {
  const {width: SCREEN_WIDTH} = useWindowDimensions();

  const lottieAnimationStyle = useAnimatedStyle(() => {
    const translateYAnimation = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        index * 1 * SCREEN_WIDTH,
      ],
      [200, 0, -200],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{translateY: translateYAnimation}],
    };
  });

  const circleAnimation = useAnimatedStyle(() => {
    const scale = interpolate(
      x.value,
      [
        (index - 1) * SCREEN_WIDTH,
        index * SCREEN_WIDTH,
        index * 1 * SCREEN_WIDTH,
      ],
      [1, 4, 4],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{scale: scale}],
    };
  });
  return (
    <View style={[styles.itemContainer, {width: SCREEN_WIDTH}]}>
      <View style={styles.circleContainer}>
        <Animated.View
          style={[
            {
              width: SCREEN_WIDTH,
              height: SCREEN_WIDTH,
              // backgroundColor: item.backgroundColor,
              borderRadius: SCREEN_WIDTH / 2,
            },
            circleAnimation,
          ]}
        />
      </View>
      <Animated.View style={lottieAnimationStyle}>
        {/* <LottieView
          source={item.animation}
          style={{width: SCREEN_WIDTH * 0.9, height: SCREEN_WIDTH * 0.9}}
          autoPlay
          loop
        /> */}
        <Image
          source={item.image}
          style={{width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.6, padding: 20}}
        />
      </Animated.View>
      <View>
        <Text
          style={[
            styles.itemHeading,
            {color: item.textColor, fontSize: item.headingFontSize},
          ]}>
          {item.heading}
        </Text>
        <Text
          style={[
            styles.itemText,
            {
              color: item.textColor,
              fontSize: item.textFontSize,
              fontWeight: item.textFontWeight ? item.textFontWeight : 'normal',
            },
          ]}>
          {item.text}
        </Text>
      </View>
    </View>
  );
};

export default RenderItem;

const styles = StyleSheet.create({
  itemContainer: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 120,
  },
  itemText: {
    textAlign: 'center',
    // fontWeight: 'bold',
    marginVertical: 40,
    marginHorizontal: 20,
  },
  itemHeading: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginHorizontal: 20,
  },
  circleContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
