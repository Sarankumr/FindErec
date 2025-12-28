// GradientBackground.js
import React, {ReactNode} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {colors} from '../themes/theme';

interface CustomGradientProps {
  style?: any;
  children: ReactNode;
  gradientColors?: string[];
  // gradientStart: any | undefined | {x: 0; y: 0};
  // gradientEnd: any | undefined | {x: 0; y: 0.5};
}

const GradientBackground = ({
  style,
  gradientColors,
  children,
}: // gradientStart,
// gradientEnd,
CustomGradientProps) => {
  return (
    <View style={styles.container}>
       <LinearGradient
        colors={
          gradientColors
            ? gradientColors
            : ['rgba(217, 73, 104, 0.3)', 'rgba(217, 73, 104, 0.06)'] // First color with 30% opacity, second with 0 opacity
        }
        style={[styles.gradient, style ? style : null]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.5 }}
      >
        {children}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fefefe'
  },
  gradient: {
    flex: 1,
    flexGrow: 1
  },
});

export default GradientBackground;
