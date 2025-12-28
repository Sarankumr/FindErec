import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Image,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import {verticalScale} from '../themes/Metrics';
import {SearchBarProps} from 'react-native-screens';
import Icon from 'react-native-vector-icons/Ionicons';
import { Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native'; 
import { DrawerActions } from '@react-navigation/native';
import { fontSize } from '../themes/theme';
import { statusBarHeight } from '../utils/utils';
interface SearchBarProps {
  placeholder?: string;
  onSearchPress?: (text: string) => void;
  onMenuPress?: () => void;
  containerStyle?: ViewStyle
}
const { width, height } = Dimensions.get('window');
const HeaderMenuLogo: React.FC<SearchBarProps> = ({
  placeholder = 'Enter eREC ID to Find Members',
  onSearchPress,
  onMenuPress,
  containerStyle
}) => {
  const [searchText, setSearchText] = useState('');

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Hamburger Menu */}

      {/* Search Input */}
    
      <TouchableOpacity style={styles.menuButton} onPress={onMenuPress}>
        <Icon name="menu" size={30} color="#8B0000" />
      </TouchableOpacity>
      <Image
        source={require('../assets/images/Logo_2x.png')}
        style={{width: width * 0.5, height: width * 0.2, resizeMode: 'contain'}}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: Platform.OS === 'ios' ? statusBarHeight + 40 : statusBarHeight,
  },
  menuButton: {
    // padding: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    flex: 1,
    paddingHorizontal: 10,
    elevation: 2, // Shadow on Android
    shadowColor: '#000', // Shadow on iOS
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: fontSize.base,
    color: '#333',
  },
  iconContainer: {
    padding: 8,
  },
});

export default HeaderMenuLogo;
