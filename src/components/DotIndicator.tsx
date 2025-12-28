// DotIndicator.js
import React from 'react';
import {View, StyleSheet} from 'react-native';
import { colors } from '../themes/theme';

const DotIndicator = ({
  currentIndex,
  dotCount,
  dotColor = 'blue',
  activeDotColor = 'red',
  dotSize = 8,
  dotSpacing = 8,
}) => {
  return (
    <View style={styles.container}>
      {Array.from({length: dotCount}).map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor:
                currentIndex === index ? activeDotColor : dotColor,
              width: dotSize,
              height: dotSize,
              marginHorizontal: dotSpacing / 2,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    borderRadius: 50,
    borderWidth: 1,
    borderColor: colors.black_light2, // This makes the dot circular
  },
});

export default DotIndicator;
