import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Image,
  TouchableOpacity,
  TextInput,
  Pressable,
} from 'react-native';
import { verticalScale } from '../themes/Metrics';
import { SearchBarProps } from 'react-native-screens';
import Icon from 'react-native-vector-icons/Ionicons';
import { fontSize } from '../themes/theme';

interface SearchBarProps {
  placeholder?: string;
  onSearchPress?: (text: string) => void;
  onMenuPress?: () => void;
  icone?:{
    name: string
    color: string
    size: number
  }
  containerStyle?: ViewStyle;
  searchValues?: string;
  inputContainer?: ViewStyle;
  onInputPress?: () => void;
  isSearching?: boolean;
  onChangeText?: (text: string) => void;
  hideIcon?: boolean;
}

const HeaderMenuSearch: React.FC<SearchBarProps> = ({
  placeholder = 'Search Contacts',
  onSearchPress,
  onMenuPress,
  icone = {
    name: 'menu',
    size: 24,
    color: "#8B0000" 
  },
  inputContainer = { },
  containerStyle = { },
  searchValues = '',
  isSearching = true,
  hideIcon = false,
  onChangeText = () => { },
  onInputPress = () => { }
}) => {
  const [searchText, setSearchText] = useState('');

  React.useEffect(() => {
    if(searchValues)setSearchText(searchValues);
    else setSearchText('');
  }, [])


  return (
    <View style={[containerStyle ?? styles.container]}>
      {/* Hamburger Menu */}
     {!hideIcon && <TouchableOpacity style={styles.menuButton} onPress={onMenuPress}>
        <Icon name={icone.name} size={icone.size} color={icone.color} />
      </TouchableOpacity>}

      {/* Search Input */}
      <Pressable style={{ flex: 1 }} onPress={() => { onInputPress?.() }}>
        <View style={[inputContainer ?? styles.inputContainer]} pointerEvents={!isSearching ? 'none': 'auto'}>
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor="#aaa"
            value={searchText}
            onChangeText={(values) => {
              setSearchText(values)
              onChangeText?.(values)
            }}
          />
          <TouchableOpacity
            style={styles.iconContainer}
            onPress={() => onSearchPress?.(searchText)}
          >
            <Icon name="search" size={20} color="#aaa" />
          </TouchableOpacity>
        </View>
      </Pressable>
      {/* Optional Text */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 50,
  },
  menuButton: {
    padding: 8,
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
    shadowOffset: { width: 0, height: 2 },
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

export default HeaderMenuSearch;
