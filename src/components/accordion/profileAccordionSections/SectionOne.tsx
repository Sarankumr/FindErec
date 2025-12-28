import {StyleSheet, View} from 'react-native';
import React from 'react';
import {colors} from '../../../themes/theme';
import CustomText from '../../CustomText';
import WhiteButton from '../../../components/mainButtonComponents/MainCustomButton';

const SectionOne = () => {
  return (
    <>
      <View>
        <View style={styles.mss1Container}>
          <CustomText text="Account Status" color={colors.white} />
          <CustomText text="Active - Premium" color={'#18AF42'} />
        </View>
        <View style={styles.mss1Container}>
          <CustomText text="Member ID" color={colors.white} />
          <CustomText text="999999" color={colors.white} />
        </View>
        <View style={styles.mss1Container}>
          <CustomText text="Expiry Date" color={colors.white} />
          <CustomText text="01/02/2025" color={colors.white} />
        </View>
        <View style={[styles.customBottomBorder, {left: '0%', bottom: -10}]} />
      </View>
      <View>
        <View style={styles.mss2Container}>
          <View style={styles.mss2s1}>
            <CustomText text="eREC" color={colors.white} />
            <CustomText text="Member cards" color={colors.white} />
          </View>
          <View style={styles.mss2ButtonContainer}>
            <WhiteButton
              onPress={() => null}
              title="Download"
              backgroundColor={colors.white}
              textColor={colors.primary}
            />
          </View>
        </View>
        <View style={styles.mss2Container}>
          <View style={styles.mss2s1}>
            <CustomText text="School" color={colors.white} />
            <CustomText text="Authorization form" color={colors.white} />
          </View>
          <View style={styles.mss2ButtonContainer}>
            <WhiteButton
              onPress={() => null}
              title="Download"
              backgroundColor={colors.white}
              textColor={colors.primary}
            />
          </View>
        </View>
      </View>
    </>
  );
};

export default SectionOne;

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
