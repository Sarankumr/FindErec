import React from 'react';
import { requireNativeComponent } from 'react-native';
import { View, StyleSheet } from 'react-native';

const FindeRecWidget = requireNativeComponent('FindeRecWidget');

const WidgetCard:React.FC = () =>  {
  return (
    <View style={styles.container}>
        {/* @ts-ignore */}
        <FindeRecWidget style={{ width: '100%', height: 300 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});


export default WidgetCard;