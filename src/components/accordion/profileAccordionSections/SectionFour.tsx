import {StyleSheet, View} from 'react-native';
import React from 'react';
import {colors} from '../../../themes/theme';
import CustomText from '../../CustomText';
import TextCustomButton from '../../mainButtonComponents/TextCustomButton';

const SectionFour = () => {
  return (
    <>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text="Group Authorization"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Yes" color={colors.black} />
        </View>

        <TextCustomButton
          title="View"
          onPress={() => null}
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Group" color={colors.black} fontWeight={'bold'} />
          <CustomText text="eRec Family And Friends" color={colors.black} />
          <CustomText text="Turks And Caicos Girls Trip" color={colors.black} />
          <CustomText
            text="Abraham Baldwin Agricultural College"
            color={colors.black}
          />
          <CustomText text="Masterminds Of Atlanta" color={colors.black} />
          <CustomText text="Lakewin Christian Center" color={colors.black} />
        </View>

        <TextCustomButton
          title="View"
          onPress={() => null}
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text="School Authorization"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Yes" color={colors.black} />
        </View>

        <TextCustomButton
          title="View"
          onPress={() => null}
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Schools" color={colors.black} fontWeight={'bold'} />
          <CustomText
            text="A New Beginning Learning Center,"
            color={colors.black}
          />
          <CustomText text="Babb Middle School," color={colors.black} />
          <CustomText
            text="Our lady of Mercy catholic High School."
            color={colors.black}
          />
        </View>

        <TextCustomButton
          title="View"
          onPress={() => null}
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
    </>
  );
};

export default SectionFour;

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
