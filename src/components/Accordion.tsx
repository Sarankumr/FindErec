import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../themes/theme';
import { Divider } from 'react-native-elements';

// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

interface Props {
  title: string;
  icon: string;
  backgroundColor?: string;
  isExpanded: boolean;
  onToggle: () => void;
  dividerStyle?: ViewStyle;
  isDividerVisible?: boolean;
  children?: React.ReactNode;
}

const Accordion: React.FC<Props> = ({ title, icon, backgroundColor, isExpanded, onToggle, children, dividerStyle, isDividerVisible }) => {

  const handlePress = () => {
    // LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle?.();
  };

  return (
    <View style={[styles.card, { backgroundColor: backgroundColor ? backgroundColor : colors.white }]}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <View style={styles.row}>
          <Icon name={icon} color="#AD113A" size={24} />
          <Text style={[styles.title, { color: backgroundColor ? colors.white : '#000' }]}>{title}</Text>
          <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={28} color={backgroundColor ? colors.white : '#000'} />
        </View>
      </TouchableOpacity>
      {isDividerVisible && isExpanded && <Divider style={[dividerStyle ?? styles.dividerStyle]} />}
      {/* ts-ignore */}
      {isExpanded && <View style={styles.content(backgroundColor)}>{children}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  title: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: 'bold',

  },
  // @ts-ignore
  content: (backgroundColor: string) => ({
    backgroundColor: backgroundColor ?? colors.white,
    marginTop: 12,
    // paddingTop: 10,
    // borderTopWidth: 1,
    borderColor: backgroundColor ? colors.black_light2a : colors.black_light2a,
  } as ViewStyle),
  dividerStyle: {
    height: 1,
    marginTop: 5,
    backgroundColor: colors.black_light2b,
  },
});

export default Accordion;
