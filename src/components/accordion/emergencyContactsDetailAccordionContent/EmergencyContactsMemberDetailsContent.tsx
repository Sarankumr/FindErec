import {Dimensions, StyleSheet, ToastAndroid, View} from 'react-native';
import React, {useState} from 'react';
import Carousel from 'react-native-reanimated-carousel';
import CustomText from '../../CustomText';
import {colors} from '../../../themes/theme';
import TextCustomButton from '../../mainButtonComponents/TextCustomButton';
import BottomSheetInput from '../../BottomSheetInput';
import {useBottomSheet} from '../../../contexts/BottomSheetContext';
import DotIndicator from '../../DotIndicator';
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
type Props = {};

const contactNumber = {
  id: 1,
  contactName: 'Michelle Lelch',
  Relationship: 'Sister',
  HomeNo: '770-111-1111',
  CallNo: '678-222-2222',
  WorkNo: '404-222-2222',
  canPickUpChildren: 'Yes',
};

const EmergencyContactsMemberDetailsContent = (props: Props) => {
  const {open} = useBottomSheet();
  const [currentIndex, setCurrentIndex] = useState(0);
  const dotCount = 3;

  const handleSave = (inputValue: string[], callback: () => void) => {
    // console.log('Input Value:', inputValue);
    setTimeout(() => {
      callback();
      ToastAndroid.show('Details updated Successfully', ToastAndroid.SHORT);
    }, 3000);
  };

  return (
    <View style={{paddingVertical: 20}}>
      <View>
        <View style={styles.mss1Container}>
          <View>
            <CustomText text={'Home'} color={colors.black} />
          </View>
          <CustomText text={contactNumber.HomeNo} />
        </View>
        <View style={styles.mss1Container}>
          <View>
            <CustomText text={'Call'} color={colors.black} />
          </View>
          <CustomText text={contactNumber.CallNo} />
        </View>
        <View style={styles.mss1Container}>
          <View>
            <CustomText text={'Work'} color={colors.black} />
          </View>
          <CustomText text={contactNumber.WorkNo} />
        </View>
      </View>
    </View>
  );
};

export default EmergencyContactsMemberDetailsContent;

const styles = StyleSheet.create({
  mss1Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
});
