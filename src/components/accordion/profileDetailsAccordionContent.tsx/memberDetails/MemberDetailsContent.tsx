import {Dimensions, StyleSheet, View} from 'react-native';
import React, {useState} from 'react';
import CustomText from '../../../CustomText';
import TextCustomButton from '../../../mainButtonComponents/TextCustomButton';
import {colors} from '../../../../themes/theme';
import {useBottomSheet} from '../../../../contexts/BottomSheetContext';
import BottomSheetInput from '../../../BottomSheetInput';
import {useToast} from '../../../../contexts/ToastContext';

const {height: screenHeight} = Dimensions.get('window');
const MemberDetailsContent = () => {
  const {open} = useBottomSheet();
  const {showToast} = useToast();

  const handleSave = (inputValues: string[], callback: () => void) => {
    // console.log('Input Value:', inputValues);
    setTimeout(() => {
      callback();
      showToast({
        message: 'Details updated Successfully',
        icon1: 'checkmark-circle-outline',
        icon2: 'close-outline',
      });
    }, 3000);
  };

  const [viewHeight, setViewHeight] = useState(0);

  const onLayout = (event: any) => {
    const {height} = event.nativeEvent.layout;
    setViewHeight(height);
  };

  return (
    <>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Member" color={colors.black} fontWeight={'bold'} />
          <CustomText text="Bhagavath priyan" color={colors.black} />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[{label: 'Edit Member', value: 'Bhagavath priyan'}]}
                detailSave={handleSave}
              />,
              300,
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
              300,
            )
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
      <View style={styles.mss1Container}>
        <View style={{flex: 1}} onLayout={onLayout}>
          <CustomText
            text="Special Alert Message"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText
            text="I live and work in two different states and have small children that travel with me. If I am involved in an emergency within the state of VA, please notify my sister, Theresa White in VA before notifying other contacts."
            color={colors.black}
          />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[
                  {
                    label: 'Edit Alert Message',
                    value:
                      'e statI live and work in two different states and have small children that travel with me. If I am involved in an emergency within the state of VA, please notify my sister, Theresa White in VA before notifying other contacts.I live and work in two different states and have small children that travel with me. If I am involved in an emergency within the state of VA, please notify my sister, Theresa White in VA before notifying other contacts.',
                  },
                ]}
                detailSave={handleSave}
              />,
              viewHeight * 4,
            )
          }
          backgroundColor="transparent"
          textColor={colors.primary}
        />
      </View>
    </>
  );
};

export default MemberDetailsContent;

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
