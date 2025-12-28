import {StyleSheet, Text, View} from 'react-native';
import React, {useEffect, useState} from 'react'
import AccordionButton from './accordion/AccordionButton';
import Collapsible from 'react-native-collapsible';
import GlobalAccordionButton from './accordion/GlobalAccordionButton';
import { LayoutAnimation } from 'react-native';

type Props = {
  title: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  backgroundColor?: string;
  textColor?: string;
  iconeSize?: number;
  collapsedStatus?: boolean;
  horizontalLine?: boolean;
  onChange?: (collapsed: boolean) => void;
};

const GlobalAccordionComponent:React.FC<Props> = ({
  title,
  icon,
  children,
  backgroundColor = '#ffffff', // Default color
  textColor = '#000',
  collapsedStatus,
  iconeSize = 26,
  horizontalLine = false,
  onChange = () => {},
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(true);

  useEffect(() => {
    setCollapsed(collapsedStatus ?? true);
  }, [collapsedStatus]);

  const onPressHandler = () => {
    setCollapsed(!collapsed);
    onChange(!collapsed);
  };

  return (
    <View style={styles.accordionContainer}>
        <GlobalAccordionButton
          title={title}
          icon={icon}
          iconeSize={iconeSize}
          backgroundColor={backgroundColor}
          textColor={textColor}
          onPress={onPressHandler}
          collapsed={collapsed}
        />
        <Collapsible
          collapsed={collapsed}
          style={[
            styles.collapseContainer,
            {backgroundColor: backgroundColor},
          ]}>
           {horizontalLine && <View style={styles.horizontalLine} />}
            <View style={{ paddingBottom: 10 }}>
              {children}
            </View>
        </Collapsible>
    </View>
  );
};


export default GlobalAccordionComponent;

const styles = StyleSheet.create({
  accordionContainer:{
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  collapseContainer: {
    // flex: 1,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    paddingHorizontal: 20,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#ddd',
},
});
