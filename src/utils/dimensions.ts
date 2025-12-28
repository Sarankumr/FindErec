import { Dimensions, PixelRatio } from 'react-native';

const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 375; // Base width of iPhone X
const guidelineBaseHeight = 812; // Base height of iPhone X

const scale = (size: number) => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export const DIMENSIONS = {
  screenWidth: width,
  screenHeight: height,
  scale,
  verticalScale,
  moderateScale,
};
