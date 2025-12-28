import {ColorValue, Text, TextStyle, View} from 'react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { TextProps } from 'react-native';
import { colors, fontSize } from '../themes/theme';

type Props = TextProps & {
  text: string;
  fontSize?: number;
  color?: ColorValue;
  fontWeight?: TextStyle['fontWeight'];
  style?: TextStyle;
  showAsterisk?: boolean; 
  children?: React.ReactNode;
};

const CustomText = (props: Props) => {
  const {text, fontSize, color, fontWeight, style, children, showAsterisk, ...rest} = props;
  return (
    
       <Text style={[styles.text, { fontSize, color: color ? color : colors.black, fontWeight }, style]} {...rest}>
        {text}
        {children}
        {showAsterisk && <Text style={{ color: 'red' }}> *</Text>}
      </Text>
    
  );
};

export default CustomText;

const styles = StyleSheet.create({
  text: {
    fontSize: fontSize.base, // Default font size
    color: 'black',
    flexShrink:1,
     includeFontPadding: false,  // Default color
  },
});
