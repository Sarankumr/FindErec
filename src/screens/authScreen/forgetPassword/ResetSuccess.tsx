import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/RootStack';
import { useNavigation } from '@react-navigation/native';
import CustomText from '../../../components/CustomText';
import { colors } from '../../../themes/theme';
import Header from '../../../components/Header';
import GradientBackground from '../../../components/GradientBackground';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import HeaderRightLogoComponent from '../../../components/HeaderRightLogoComponent';
import LottieView from 'lottie-react-native';

const ResetSuccess = () => {

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    navigation.navigate('Login');
  };

  return (
    <GradientBackground>
      <View style={{ flex: 1 }}>
        <Header rightComponent={<HeaderRightLogoComponent />} />
        <View style={styles.container}>
          <View style={styles.centeredTextContainer}>
            <Image source={require('../../../assets/icons/Check-circle.png')} style={{ width: 50, height: 50, marginBottom: 10 }} />
            <CustomText
              text="Password Reset Successfully"
              color={colors.black}
              fontSize={20}
              fontWeight={'bold'}
            />
            <CustomText
              text="Please login to your account with  your new password"
              color={colors.black}
              fontSize={18}
              style={{ textAlign: 'center', marginTop: 20 }}
            />
          </View>

          <View style={styles.bottomButtonContainer}>
            <MainCustomButton
              title="Login"
              backgroundColor={colors.primary}
              onPress={handleSubmit}
              style={styles.CustomButtonStyle}
            />
          </View>
        </View>
      </View>
      {loading && (
        <View style={styles.overlay}>
          <View style={styles.loaderContainer}>
            <LottieView
              source={require('../../../assets/animations/loading/loading.json')}
              style={{ width: 50, height: 50 }}
              autoPlay
              loop
            />
          </View>
        </View>
      )}
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  loginFormContainer: {
    marginTop: 20,
  },
  CustomButtonStyle: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 16,
    borderRadius: 10,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  centeredTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomButtonContainer: {
    width: '100%',
    marginBottom: 40,
  },
});

export default ResetSuccess;
