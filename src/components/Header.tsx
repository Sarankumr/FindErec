import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Image,
} from 'react-native';
import { verticalScale } from '../themes/Metrics';
import { fontSize } from '../themes/theme';

interface HeaderProps {
  title?: string;
  leftComponent?: React.ReactNode;
  rightComponent?: React.ReactNode;
  containerStyle?: ViewStyle;
  titleStyle?: TextStyle;
}

const Header: React.FC<HeaderProps> = ({
  title,
  leftComponent,
  rightComponent,
  containerStyle,
  titleStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.leftComponent}>{leftComponent}</View>
      {title && <Text style={[styles.title, titleStyle]}>{title}</Text>}
      <View style={rightComponent ? styles.rightComponent : null}>
        {rightComponent && rightComponent}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: verticalScale(100),
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
    marginTop: 10,
  },
  leftComponent: {
    flex: 1,
    alignItems: 'flex-start',
  },
  title: {
    flex: 2,
    textAlign: 'center',
    fontSize: fontSize.xl,
    fontWeight: 'bold',
  },
  rightComponent: {
    flex: 1,
    alignItems: 'flex-end',
  },
});

export default Header;
