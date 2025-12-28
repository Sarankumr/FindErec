import {StyleSheet, View} from 'react-native';
import React from 'react';
import {colors} from '../../../themes/theme';
import CustomText from '../../CustomText';
import TextCustomButton from '../../mainButtonComponents/TextCustomButton';
import {CompositeScreenProps, useNavigation} from '@react-navigation/native';
import {
  StackNavigationProp,
} from '@react-navigation/stack';
import {ProfileStackParamList} from '../../../navigation/ProfileStack';
import {MainStackParamList} from '../../../navigation/MainStack';
import {HomeStackParamList} from '../../../navigation/HomeStack';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';

type Props = StackNavigationProp<MainStackParamList, 'ProfileStack'>;

const SectionTwo = () => {
  const navigation = useNavigation<Props>();
  return (
    <>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Member" color={colors.black} fontWeight={'bold'} />
          <CustomText text="Bhagavath priyan" color={colors.black} />
        </View>
        <TextCustomButton
          title="View"
          onPress={() =>
            navigation.navigate('ProfileStack', {screen: 'MemberDetailView'})
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text="Co-Member"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Sreeja priyan" color={colors.black} />
        </View>
        <TextCustomButton
          title="View"
          onPress={() =>
            navigation.navigate('ProfileStack', {screen: 'CoMemberDetailView'})
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text="Child Members"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Abhiruth priyan" color={colors.black} />
          <CustomText text="Unknown priyan" color={colors.black} />
        </View>
        <TextCustomButton
          title="View"
          onPress={() =>
            navigation.navigate('ProfileStack', {
              screen: 'ChildMemberDetailView',
            })
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View>
        <CustomText
          text="School address"
          fontWeight={'bold'}
          color={colors.black}
        />
        <CustomText
          color={colors.black}
          text="A New Beginning Learning Center,
Babb Middle School, Our lady of Mercy catholic High School."
        />
      </View>
    </>
  );
};

export default SectionTwo;

const styles = StyleSheet.create({
  container: {
    // marginHorizontal: 10,
    marginVertical: 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  textTitle: {
    fontSize: 16,
    color: 'black',
    marginLeft: 10,
  },
  titleContainer: {
    padding: 20,
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
  },
  contentContainer: {
    position: 'absolute',
    width: '100%',
    top: 0,
  },
  content: {
    padding: 20,
  },
  textContent: {
    fontSize: 14,
    color: 'black',
  },
  customBottomBorder: {
    position: 'absolute',
    bottom: 0,
    left: '6%', // Starting point from the left
    width: '100%', // Length of the border
    height: 2,
    backgroundColor: '#E8E8E8',
    opacity: 0.2,
  },
  mss1Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  mss2Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    height: 80,
    backgroundColor: colors.black_light2,
    borderRadius: 10,
  },
  mss2ButtonContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mss2s1: {
    padding: 20,
    justifyContent: 'center',
  },
});
