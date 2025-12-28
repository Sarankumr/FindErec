import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
  Share,
} from 'react-native';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import GradientBackground from '../../../components/GradientBackground';
import Header from '../../../components/Header';
import {useNavigation} from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import {ProfileStackParamList} from '../../../navigation/ProfileStack';
import Icon from 'react-native-vector-icons/Ionicons';
import {colors} from '../../../themes/theme';
import CustomText from '../../../components/CustomText';
import AccordionComponent from '../../../components/AccordionComponent';
import memberDetails from '../../../data/memberDetails';
import MainCustomButton from '../../../components/mainButtonComponents/MainCustomButton';
import BottomSheetComponent, {
  BottomSheetComponentRef,
} from '../../../components/BottomSheetComponent';
import CustomTextInput from '../../../components/CustomTextInput';
import FormCustomButton from '../../../components/FormCustomButton';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
type Props = {};

const MemberDetailViewScreen = (props: Props) => {
  const navigation =
    useNavigation<StackNavigationProp<ProfileStackParamList>>();

  const [userName, setUserName] = useState('');

  const onShare = async () => {
    try {
      const result = await Share.share({
        message: 'Check out this awesome content!',
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          // console.log('Shared with activity type: ' + result.activityType);
        } else {
          // Shared
          // console.log('Shared successfully!');
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        // console.log('Share dismissed');
      }
    } catch (error) {
      // console.error('Error sharing content:', error.message);
    }
  };
  return (
    <GradientBackground>
      <View style={{flex: 1}}>
        <Header
          leftComponent={
            <View style={styles.leftComponentContainer}>
              <View style={styles.profile_pic_container}>
                <TouchableOpacity
                  style={{padding: 5}}
                  onPress={() => navigation.goBack()}>
                  <Icon name="arrow-back" size={22} color={colors.black} />
                </TouchableOpacity>
              </View>
              <View>
                <View>
                  <CustomText
                    fontSize={18}
                    color={colors.black}
                    text="Bhagavath Priyan"
                  />
                </View>
                <View>
                  <CustomText color={colors.black_light} text="ID: 999999" />
                </View>
              </View>
            </View>
          }
        />
        <View style={{flex: 1}}>
          <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled">
            {memberDetails.map((value, index) => {
              return (
                <AccordionComponent
                  key={index}
                  value={value}
                  index={index}
                  screenName="memberDetails"
                  backgroundColor={value.backgroundColor}
                />
              );
            })}
          </ScrollView>
          <View style={styles.bottomButtonsContainer}>
            <MainCustomButton
              style={{
                width: screenWidth * 0.4,
                borderWidth: 1,
                borderColor: colors.black_light2,
                elevation: 0,
              }}
              title="Go Back"
              backgroundColor={colors.white}
              onPress={() => navigation.goBack()}
              textColor={colors.black}
            />
            <MainCustomButton
              style={{width: screenWidth * 0.4}}
              title="Share"
              backgroundColor={colors.primary}
              onPress={onShare}
            />
          </View>
        </View>
      </View>
    </GradientBackground>
  );
};

export default MemberDetailViewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  } as ViewStyle,
  leftComponentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profile_pic_container: {
    marginRight: 10,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
  },
  textInputStyle: {
    height: 40,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#990033',
  },
  buttonContainer: {
    alignSelf: 'flex-end',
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
});
