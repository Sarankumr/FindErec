import {StyleSheet, View} from 'react-native';
import React from 'react';
import {colors} from '../../../themes/theme';
import CustomText from '../../CustomText';
import TextCustomButton from '../../mainButtonComponents/TextCustomButton';
import {StackNavigationProp} from '@react-navigation/stack';
import {MainStackParamList} from '../../../navigation/MainStack';
import {useNavigation} from '@react-navigation/native';

type Props = StackNavigationProp<MainStackParamList, 'ProfileStack'>;

const SectionThree = () => {
  const navigation = useNavigation<Props>();
  return (
    <>
      <View style={styles.mss1Container}>
        <CustomText text="Member" color={colors.black} fontWeight={'bold'} />
        <TextCustomButton
          title="View"
          onPress={() =>
            navigation.navigate('ProfileStack', {
              screen: 'EmergencyMemberContactsDetail',
            })
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Michelle Lelch" color={colors.black} />
        <CustomText text="Sister" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Mark Jones" color={colors.black} />
        <CustomText text="Brother" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="David Johnson" color={colors.black} />
        <CustomText text="Manager/Supervisor" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Dr. Michelle Williams" color={colors.black} />
        <CustomText text="Doctor-Private" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Teresa White" color={colors.black} />
        <CustomText text="Sister" color={colors.black_light} />
      </View>
      <View style={styles.customBottomBorder} />
      <View style={styles.mss1Container}>
        <CustomText text="Co-Member" color={colors.black} fontWeight={'bold'} />
        <TextCustomButton
          title="View"
          onPress={() =>
            navigation.navigate('ProfileStack', {
              screen: 'EmergencyMemberContactsDetail',
            })
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Stella Eric" color={colors.black} />
        <CustomText text="Mother" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Teresa White" color={colors.black} />
        <CustomText text="Sister-in-Law" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Ray Owens" color={colors.black} />
        <CustomText text="Attorney" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Dr. Lisa Witherspoon" color={colors.black} />
        <CustomText text="Doctor-Pediatrician" color={colors.black_light} />
      </View>
      <View style={styles.mss1Container}>
        <CustomText text="Pastor John White" color={colors.black} />
        <CustomText text="Other" color={colors.black_light} />
      </View>
    </>
  );
};

export default SectionThree;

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
