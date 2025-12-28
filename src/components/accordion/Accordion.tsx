import {Pressable, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {Category} from '../../data/accordionData';
import Animated, {
  useAnimatedRef,
  useSharedValue,
  useAnimatedStyle,
  runOnUI,
  measure,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import Chevron from './Chevron';
import AccordionNested from './AccordionNested';
import {colors} from '../../themes/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CustomText from '../CustomText';
import WhiteButton from '../mainButtonComponents/MainCustomButton';
import TextCustomButton from '../mainButtonComponents/TextCustomButton';
import {
  AddMemberSectionOneContent,
  AddMemberSectionTwoContent,
  AddMemberSectionThreeContent,
} from './addMemberDetailsAccordionSections';
import {
  AddCoMemberSectionOneContent,
  AddCoMemberSectionThreeContent,
  AddCoMemberSectionTwoContent,
  AddCoMemberSectionFourContent,
} from './addCoMemberDetailsAccordionSections';

import {
  AddChildMemberSectionOneContent,
  AddChildMemberSectionTwoContent,
} from './addChildMemberDetailsAccordionSections';
import {AddEmergencyContactsSectionOneContent} from './addEmergencyContactsDetailsAccordionSections';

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
const SectionTwo = () => {
  return (
    <>
      <View style={styles.mss1Container}>
        <View>
          <CustomText text="Member" color={colors.black} fontWeight={'bold'} />
          <CustomText text="Bhagavath priyan" color={colors.black} />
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
            text="Co-Member"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Sreeja priyan" color={colors.black} />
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
            text="Child Members"
            color={colors.black}
            fontWeight={'bold'}
          />
          <CustomText text="Abhiruth priyan" color={colors.black} />
          <CustomText text="Unknown priyan" color={colors.black} />
        </View>
        <TextCustomButton
          title="View"
          onPress={() => null}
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
const SectionThree = () => {
  return (
    <>
      <View style={styles.mss1Container}>
        <CustomText text="Member" color={colors.black} fontWeight={'bold'} />
        <TextCustomButton
          title="View"
          onPress={() => null}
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
          onPress={() => null}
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

const renderContent = (index: number) => {
  switch (index) {
    case 0:
      return <SectionOne />;
    case 1:
      return <SectionTwo />;
    case 2:
      return <SectionThree />;
    case 3:
      return <SectionFour />;
    default:
      return;
  }
};

type Props = {
  value: Category;
  type: string;
  index: number;
  iconName: string;
  backgroundColor: string;
  textColor: string;
  screenName:
    | 'profile'
    | 'addMemberDetails'
    | 'addCoMemberDetails'
    | 'addChildMemberDetails'
    | 'addEmergencyContactsDetails';
};

const Accordion = ({
  value,
  type,
  index,
  iconName,
  backgroundColor,
  textColor,
  screenName,
}: Props) => {
  const listRef = useAnimatedRef();
  const heightValue = useSharedValue(0);
  const open = useSharedValue(false);
  const progress = useDerivedValue(() =>
    open.value ? withTiming(1) : withTiming(0),
  );

  const heightAnimationStyle = useAnimatedStyle(() => ({
    height: heightValue?.value,
  }));

  const measureHeight = () => {
    if (listRef.current) {
      runOnUI(() => {
        'worklet';
        heightValue.value = withTiming(measure(listRef)!.height);
      })();
    }
  };

  const renderContentAddMemderDetails = (index: number) => {
    switch (index) {
      case 0:
        return <AddMemberSectionOneContent />;
      case 1:
        return <AddMemberSectionTwoContent />;
      case 2:
        return <AddMemberSectionThreeContent />;
      default:
        return;
    }
  };

  const renderContentAddCoMemderDetails = (index: number) => {
    switch (index) {
      case 0:
        return <AddCoMemberSectionOneContent />;
      case 1:
        return <AddCoMemberSectionTwoContent />;
      case 2:
        return <AddCoMemberSectionThreeContent />;
      case 3:
        return <AddCoMemberSectionFourContent />;
      default:
        return;
    }
  };

  const renderContentAddChildMemderDetails = (index: number) => {
    switch (index) {
      case 0:
        return <AddChildMemberSectionOneContent />;
      case 1:
        return <AddChildMemberSectionTwoContent />;
      default:
        return;
    }
  };

  const renderContentAddEmergencyContactsDetails = (index: number) => {
    switch (index) {
      case 0:
        return <AddEmergencyContactsSectionOneContent />;
      default:
        return;
    }
  };

  // React.useEffect(() => {
  //   updateHeight();
  // }, [value.content]);

  return (
    <View style={[styles.container, {backgroundColor: backgroundColor}]}>
      <Pressable
        onPress={() => {
          if (heightValue.value === 0) {
            measureHeight();
          } else {
            heightValue.value = withTiming(0);
          }
          open.value = !open.value;
        }}
        style={styles.titleContainer}>
        <Icon name={iconName} size={24} color={colors.primary} />
        <Text style={[styles.textTitle, {color: textColor}]}>
          {value.title}
        </Text>
        <View style={{flex: 1, alignItems: 'flex-end'}}>
          <Chevron progress={progress} color={textColor} />
        </View>
        <View style={styles.customBottomBorder} />
      </Pressable>
      <Animated.View style={heightAnimationStyle}>
        <Animated.View
          style={styles.contentContainer}
          ref={listRef}
          onLayout={measureHeight}>
          {type === 'regular' &&
            value.content.map((v, i) => {
              return (
                <View
                  key={i}
                  style={[styles.content, {backgroundColor: backgroundColor}]}>
                  {screenName === 'profile' && renderContent(index)}
                  {screenName === 'addMemberDetails' &&
                    renderContentAddMemderDetails(index)}
                  {screenName === 'addCoMemberDetails' &&
                    renderContentAddCoMemderDetails(index)}
                  {screenName === 'addChildMemberDetails' &&
                    renderContentAddChildMemderDetails(index)}
                  {screenName === 'addEmergencyContactsDetails' &&
                    renderContentAddEmergencyContactsDetails(index)}
                </View>
              );
            })}
          {type === 'nested' && (
            <>
              <View style={styles.content}>
                <Text style={styles.textContent}>{value.content}</Text>
              </View>
              {value.contentNested.map((val, ind) => {
                return (
                  <AccordionNested
                    value={val}
                    key={ind}
                    parentHeighValue={heightValue}
                  />
                );
              })}
            </>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
};

export default Accordion;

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
