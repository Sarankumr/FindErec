import {Dimensions, StyleSheet, Text, ToastAndroid, View} from 'react-native';
import React, {useState} from 'react';
import Carousel from 'react-native-reanimated-carousel';
import CustomText from '../../../CustomText';
import {colors} from '../../../../themes/theme';
import TextCustomButton from '../../../mainButtonComponents/TextCustomButton';
import BottomSheetInput from '../../../BottomSheetInput';
import {useBottomSheet} from '../../../../contexts/BottomSheetContext';
import DotIndicator from '../../../DotIndicator';
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
type Props = {};

const data = [
  {
    id: 1,
    contactName: 'Bhagavath priyan',
    Relationship: 'Parent',
    HomeNo: '770-111-1111',
    CallNo: '678-222-2222',
    WorkNo: '404-222-2222',
    canPickUpChildren: 'Yes',
  },
  {
    id: 2,
    contactName: 'Michelle Lelch',
    Relationship: 'Sister',
    HomeNo: '770-111-1111',
    CallNo: '678-222-2222',
    WorkNo: '404-222-2222',
    canPickUpChildren: 'Yes',
  },
  {
    id: 3,
    contactName: 'Michelle Lelch',
    Relationship: 'Sister',
    HomeNo: '770-111-1111',
    CallNo: '678-222-2222',
    WorkNo: '404-222-2222',
    canPickUpChildren: 'Yes',
  },
];

const ChildMemberEmergencyContactsContent = (props: Props) => {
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

  const renderItem = ({item}) => (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.black_light3,
        borderRadius: 10,
        padding: 10,
        marginRight: 20,
      }}>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text={item.contactName}
            color={colors.black}
            fontWeight={'bold'}
            fontSize={16}
          />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[{label: 'Edit Contact Name', value: item.contactName}]}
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
          <CustomText text={'Relationship'} color={colors.black} />
        </View>
        <CustomText text={item.Relationship} />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText
            text={'Contact Numbers'}
            color={colors.black}
            fontWeight={'bold'}
            fontSize={16}
          />
        </View>
        <TextCustomButton
          title="Edit"
          onPress={() =>
            open(
              <BottomSheetInput
                inputs={[
                  {label: 'Edit Home Number', value: item.HomeNo},
                  {label: 'Edit Call Number', value: item.CallNo},
                  {label: 'Edit Work Number', value: item.WorkNo},
                ]}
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
          <CustomText text={'Home'} color={colors.black} />
        </View>
        <CustomText text={item.HomeNo} />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text={'Call'} color={colors.black} />
        </View>
        <CustomText text={item.CallNo} />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text={'Work'} color={colors.black} />
        </View>
        <CustomText text={item.WorkNo} />
      </View>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text={'Can pick up Children?'} color={colors.black} />
        </View>
        <CustomText text={item.canPickUpChildren} />
      </View>
    </View>
  );
  return (
    <View style={{paddingVertical: 20}}>
      <Carousel
        loop
        width={screenWidth * 0.9}
        height={screenHeight * 0.35}
        autoPlay={false}
        data={data}
        scrollAnimationDuration={1000}
        onSnapToItem={index => setCurrentIndex(index)}
        renderItem={renderItem}
      />
      <View style={{alignItems: 'center'}}>
        <DotIndicator
          currentIndex={currentIndex}
          dotCount={dotCount}
          dotColor="transparent"
          activeDotColor={colors.primary}
          dotSize={10}
          dotSpacing={15}
        />
      </View>
    </View>
  );
};

export default ChildMemberEmergencyContactsContent;

const styles = StyleSheet.create({
  mss1Container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
});
