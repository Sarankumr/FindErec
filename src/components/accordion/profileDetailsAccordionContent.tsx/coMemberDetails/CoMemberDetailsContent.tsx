import {StyleSheet, View, ToastAndroid} from 'react-native';
import React from 'react';
import CustomText from '../../../CustomText';
import TextCustomButton from '../../../mainButtonComponents/TextCustomButton';
import {colors} from '../../../../themes/theme';
import {useBottomSheet} from '../../../../contexts/BottomSheetContext';
import BottomSheetInput from '../../../BottomSheetInput';

const CoMemberDetailsContent = () => {
  const {open} = useBottomSheet();

  const handleSave = (inputValues: string[], callback: () => void) => {
    // console.log('Input Value:', inputValues);
    setTimeout(() => {
      callback();
      ToastAndroid.show('Details updated Successfully', ToastAndroid.SHORT);
    }, 3000);
  };

  return (
    <>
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
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[{label: 'Edit Co-Member', value: 'Sreeja priyan'}]}
                detailSave={handleSave}
              />,
            )
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Place" color={colors.black} fontWeight={'bold'} />
          <CustomText text="Atlanta, GA" color={colors.black} />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[{label: 'Edit Place', value: 'Atlanta, GA'}]}
                detailSave={handleSave}
              />,
            )
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View style={{flex: 1}}>
          <CustomText
            text="Relationship"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Wife" color={colors.black} />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[
                  {
                    label: 'Edit Relationship',
                    value: 'Wife',
                  },
                ]}
                detailSave={handleSave}
              />,
            )
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
    </>
  );
};

export default CoMemberDetailsContent;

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
  sheetContent: {
    padding: 20,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
  },
});
