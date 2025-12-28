import {StyleSheet, View} from 'react-native';
import React, {useState} from 'react';
import {Category} from '../data/addMemberDetailsaccordionData';
import AccordionButton from './accordion/AccordionButton';
import Collapsible from 'react-native-collapsible';
import {
  AddMemberSectionOneContent,
  AddMemberSectionThreeContent,
  AddMemberSectionTwoContent,
} from './accordion/addMemberDetailsAccordionSections';
import {
  AddCoMemberSectionFourContent,
  AddCoMemberSectionOneContent,
  AddCoMemberSectionThreeContent,
  AddCoMemberSectionTwoContent,
} from './accordion/addCoMemberDetailsAccordionSections';
import {
  AddChildMemberSectionOneContent,
  AddChildMemberSectionTwoContent,
} from './accordion/addChildMemberDetailsAccordionSections';
import {AddEmergencyContactsSectionOneContent} from './accordion/addEmergencyContactsDetailsAccordionSections';
import SectionOne from './accordion/profileAccordionSections/SectionOne';
import SectionTwo from './accordion/profileAccordionSections/SectionTwo';
import SectionThree from './accordion/profileAccordionSections/SectionThree';
import SectionFour from './accordion/profileAccordionSections/SectionFour';
import MemberDetailsContent from './accordion/profileDetailsAccordionContent.tsx/memberDetails/MemberDetailsContent';
import EmergencyContactsContent from './accordion/profileDetailsAccordionContent.tsx/memberDetails/EmergencyContactsContent';
import CoMemberEmergencyContactsContent from './accordion/profileDetailsAccordionContent.tsx/coMemberDetails/CoMemberEmergencyContactsContent';
import CoMemberDetailsContent from './accordion/profileDetailsAccordionContent.tsx/coMemberDetails/CoMemberDetailsContent';
import ChildMemberDetailsContent from './accordion/profileDetailsAccordionContent.tsx/childMemberDetails/ChildMemberDetailsContent';
import ChildMemberEmergencyContactsContent from './accordion/profileDetailsAccordionContent.tsx/childMemberDetails/ChildMemberEmergencyContactsContent';
import EmergencyContactsMemberDetailsContent from './accordion/emergencyContactsDetailAccordionContent/EmergencyContactsMemberDetailsContent';
import SearchMemberDetailsContent from './accordion/searchDetailsAccordionContent/SearchMemberDetailsContent';
import SearchEmergencyContactsContent from './accordion/searchDetailsAccordionContent/SearchEmergencyContactsContent';

type Props = {
  value: Category;
  index: number;
  screenName?:
    | 'profile'
    | 'memberDetails'
    | 'coMemberDetails'
    | 'childMemberDetails'
    | 'EmergencyContactsMemberDetails'
    | 'addMemberDetails'
    | 'addCoMemberDetails'
    | 'addChildMemberDetails'
    | 'addEmergencyContactsDetails'
    | 'searchMemberDetails';
  backgroundColor?: string;
};

const AccordionComponent = (props: Props) => {
  const {value, index, screenName, backgroundColor} = props;
  const [collapsed, setCollapsed] = useState<boolean>(true);

  const onPressHandler = () => {
    setCollapsed(!collapsed);
  };

  const renderProfileScreenContent = (index: number) => {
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

  const renderMemberDetailsScreenContent = (index: number) => {
    switch (index) {
      case 0:
        return <MemberDetailsContent />;
      case 1:
        return <EmergencyContactsContent />;
      default:
        return;
    }
  };

  const renderCoMemberDetailsScreenContent = (index: number) => {
    switch (index) {
      case 0:
        return <CoMemberDetailsContent />;
      case 1:
        return <CoMemberEmergencyContactsContent />;
      default:
        return;
    }
  };

  const renderChildMemberDetailsScreenContent = (index: number) => {
    switch (index) {
      case 0:
        return <ChildMemberDetailsContent />;
      case 1:
        return <ChildMemberEmergencyContactsContent />;
      default:
        return;
    }
  };

  const renderEmergencyContactsMemberDetailsScreenContent = (index: number) => {
    switch (index) {
      case 0:
        return <EmergencyContactsMemberDetailsContent />;
      case 1:
        return <EmergencyContactsMemberDetailsContent />;
      default:
        return;
    }
  };

  const renderAddMemberDetailsSections = (index: number) => {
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

  const renderAddCoMemberDetailsSections = (index: number) => {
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

  const renderAddChildMemberDetailsSections = (index: number) => {
    switch (index) {
      case 0:
        return <AddChildMemberSectionOneContent />;
      case 1:
        return <AddChildMemberSectionTwoContent />;
      default:
        return;
    }
  };

  const renderAddEmergencyContactsDetailsSections = (index: number) => {
    switch (index) {
      case 0:
        return <AddEmergencyContactsSectionOneContent />;
      default:
        return;
    }
  };

  const renderSearchMemberDetailsScreenContent = (index: number) => {
    switch (index) {
      case 0:
        return <SearchMemberDetailsContent />;
      case 1:
        return <SearchEmergencyContactsContent />;
      default:
        return;
    }
  };
  return (
    <View>
      <>
        <AccordionButton
          value={value}
          onPress={onPressHandler}
          collapsed={collapsed}
        />
        <Collapsible
          collapsed={collapsed}
          style={[
            styles.collapseContainer,
            {backgroundColor: backgroundColor},
          ]}>
          {screenName === 'profile' && renderProfileScreenContent(index)}
          {screenName === 'memberDetails' &&
            renderMemberDetailsScreenContent(index)}
          {screenName === 'coMemberDetails' &&
            renderCoMemberDetailsScreenContent(index)}
          {screenName === 'childMemberDetails' &&
            renderChildMemberDetailsScreenContent(index)}
          {screenName === 'EmergencyContactsMemberDetails' &&
            renderEmergencyContactsMemberDetailsScreenContent(index)}
          {screenName === 'addMemberDetails' &&
            renderAddMemberDetailsSections(index)}
          {screenName === 'addCoMemberDetails' &&
            renderAddCoMemberDetailsSections(index)}
          {screenName === 'addChildMemberDetails' &&
            renderAddChildMemberDetailsSections(index)}
          {screenName === 'addEmergencyContactsDetails' &&
            renderAddEmergencyContactsDetailsSections(index)}
          {screenName === 'searchMemberDetails' &&
            renderSearchMemberDetailsScreenContent(index)}
        </Collapsible>
      </>
    </View>
  );
};

export default AccordionComponent;

const styles = StyleSheet.create({
  collapseContainer: {
    // flex: 1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    padding: 20,
  },
});
