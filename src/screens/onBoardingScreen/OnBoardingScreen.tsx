import React, { useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  FlatList,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import data from '../../data/data';
import HeaderRightLogoComponent from '../../components/HeaderRightLogoComponent';
import GradientBackground from '../../components/GradientBackground';
import Header from '../../components/Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../themes/theme';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { hasOnboardedState } from '../../store/onboardingSlice';
import { scaleFont } from '../../utils/utils';
import { setOnboardingStatus } from '../../store/authSlice';

const { width, height } = Dimensions.get('window');

const COLORS = { primary: '#282534', white: '#fff' };

const Slide = ({ item }: { item: any }) => (
  <View style={styles.slideContainer}>
    <Image source={item?.image} style={styles.image} />
    <View>
      <Text style={[styles.title, { fontSize: scaleFont(item.headingFontSize), color: item.textColor }]}>{item?.heading}</Text>
      <Text style={[styles.subtitle, { fontSize: item.textFontSize, color: item.textColor }]}>{item?.text}</Text>
    </View>
  </View>
);

const OnboardingScreen = ({ navigation }: { navigation: any }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const ref = useRef<FlatList<any>>(null);

  const dispatch = useDispatch<AppDispatch>();

  const updateCurrentSlideIndex = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const contentOffsetX = e.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / width);
    setCurrentSlideIndex(currentIndex);
  };

  const handleFinishOnboarding = async () => {
    dispatch(setOnboardingStatus(true));
    navigation.replace('Auth', { screen: 'Login' });
  };

  const goToNextSlide = () => {
    if (currentSlideIndex < data.length - 1) {
      ref.current?.scrollToOffset({
        offset: (currentSlideIndex + 1) * width,
        animated: true,
      });
    }
  };

  const skip = async () => {
    ref.current?.scrollToOffset({
      offset: (data.length - 1) * width,
      animated: true,
    });
    await AsyncStorage.setItem('hasOnboarded', 'true');
    dispatch(hasOnboardedState(true));
  };

  return (
    <View style={styles.container}>
      <GradientBackground>
        <Header rightComponent={<HeaderRightLogoComponent />} />
        <View style={styles.container}>
          <FlatList
            ref={ref}
            data={data}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={updateCurrentSlideIndex}
            renderItem={({ item }) => <Slide item={item} />}
            keyExtractor={(item) => item.id.toString()}
            extraData={currentSlideIndex}
            removeClippedSubviews={false}
          />
          <View style={styles.bottomContainer}>
            <View style={styles.buttonContainer}>
              {currentSlideIndex === data.length - 1 ? (
                <View>
                  <TouchableOpacity
                    style={styles.btn}
                    onPress={handleFinishOnboarding}>
                    <Text style={styles.btnText}>GET STARTED</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.navigationButtons}>
                  <TouchableOpacity
                    style={[styles.btn, styles.skipBtn]}
                    onPress={handleFinishOnboarding}>
                    <Text style={[styles.btnText, styles.skipText]}>SKIP</Text>
                  </TouchableOpacity>
                  <View style={{ width: 15 }} />
                  <TouchableOpacity style={styles.btn} onPress={goToNextSlide}>
                    <Text style={styles.btnText}>NEXT</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </GradientBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: COLORS.primary,
  },
  bottomContainer: {
    marginHorizontal: 30,
    paddingVertical: 30,
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
  },
  slideContainer: {
    alignItems: 'center',
    width,
  },
  image: {
    height: '40%',
    width: width * 0.9,
    resizeMode: 'contain',
  },
  title: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 13,
    marginTop: 10,
    maxWidth: '80%',
    textAlign: 'center',
    lineHeight: 23,
  },
  footerContainer: {
    height: height * 0.25,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  indicator: {
    height: 3,
    width: 10,
    backgroundColor: 'grey',
    marginHorizontal: 3,
    borderRadius: 2,
  },
  activeIndicator: {
    backgroundColor: COLORS.white,
    width: 20,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  btn: {
    flex: 1,
    height: 50,
    borderRadius: 5,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    fontWeight: 'bold',
    fontSize: 15,
    color: colors.white
  },
  skipBtn: {
    borderColor: colors.primary,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  skipText: {
    color: colors.black
  },
  navigationButtons: {
    flexDirection: 'row',
  },
});

export default OnboardingScreen;
