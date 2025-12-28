import {Image, ImageSize, StyleSheet} from 'react-native';
import React from 'react';
import { horizontalScale, verticalScale } from '../themes/Metrics';

interface HeaderRightLogoComponentProps {
  imageStyle?: ImageSize;
}


const HeaderRightLogoComponent = ({
  imageStyle,
}: HeaderRightLogoComponentProps) => {
  return (
    <Image
      source={require('../assets/images/logo.png')}
      style={[styles.logoStyle, imageStyle]}
      resizeMode="contain"
    />
  );
};

export default HeaderRightLogoComponent;

const styles = StyleSheet.create({
  logoStyle: {
    width: horizontalScale(60),
    height: verticalScale(60),
  },
});
