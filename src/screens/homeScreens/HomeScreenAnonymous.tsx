import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import CustomText from '../../components/CustomText';
import CustomTextInput from '../../components/CustomTextInput';
import FormCustomButton from '../../components/FormCustomButton';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/RootStack';
import {colors} from '../../themes/theme';
import Header from '../../components/Header';


const {width, height} = Dimensions.get('window');

const HomeScreenAnonymous = () => {
  const [memberId, setMemberId] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View>
      <Header
        title=""
        rightComponent={
          <TouchableOpacity
            onPress={() => navigation.navigate('Auth', {screen: 'Login'})}>
            <CustomText text="Sign In" color={'#FFFFFF'} fontSize={14} />
          </TouchableOpacity>
        }
      />

      <View style={styles.container}>
        <View style={styles.findMemberContainer}>
          <CustomText
            text="Enter eREC ID to find members:"
            fontSize={16}
            color={'#000000'}
          />
          <CustomTextInput
            onChangeText={setMemberId}
            value={memberId}
            style={styles.textInputStyle}
            placeholder="eREC Member ID"
          />
          <CustomTextInput
            onChangeText={setSecretCode}
            value={secretCode}
            style={styles.textInputStyle}
            placeholder="Secret Code (Optional)"
          />
          <View style={styles.buttonContainer}>
            <FormCustomButton
              style={styles.button}
              textStyle={styles.buttonText}
              title="Find"
              onPress={() => Alert.alert('Button pressed!')}
            />
          </View>
        </View>
        <View style={styles.customerCareContainer}>
          <View style={styles.customerCareTextContainer}>
            <CustomText
              text={'Live 24 X 7 Call Center'}
              fontSize={18}
              color={'#FFFFFF'}
            />
          </View>
          <View style={styles.customerCareNumberContainer}>
            <CustomText
              text={'888-514-eREC (3732)'}
              fontSize={22}
              color={'#000000'}
            />
          </View>
        </View>
        <View style={styles.section2Button}>
          <Image
            source={require('../../assets/icons/how-much.png')}
            style={{width: 70, height: 70}}
          />
          <View style={{flex: 1, alignItems: 'center'}}>
            <CustomText text={'How Much'} color={'#FFFFFF'} fontSize={22} />
          </View>
        </View>
        <View style={styles.section2Button}>
          <Image
            source={require('../../assets/icons/join-now.png')}
            style={{width: 70, height: 70}}
          />
          <View style={{flex: 1, alignItems: 'center'}}>
            <CustomText text={'Join Now'} color={'#FFFFFF'} fontSize={22} />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  buttonContainer: {
    alignSelf: 'flex-end',
  },
  findMemberContainer: {
    padding: 20,
    width: width * 0.9,
    height: height * 0.28,
    // backgroundColor: '#000000',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignSelf: 'center',
  },
  textInputStyle: {
    height: 40,
    backgroundColor: '#FFFFFF',
  },
  button: {
    width: 80,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#990033',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  section2Button: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    height: 60,
    backgroundColor: '#990033',
    borderRadius: 35,
  },
  customerCareContainer: {
    height: 100,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#990033',
  },
  customerCareTextContainer: {
    height: 50,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerCareNumberContainer: {
    height: 49,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    paddingHorizontal: 10,
    height: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
});

export default HomeScreenAnonymous;
