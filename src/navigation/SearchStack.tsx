import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import SearchDetailView from '../screens/searchScreens/SearchDetailView';
import SearchScreen from '../screens/searchScreens/SearchScreen';
export type SearchStackParamList = {
  SearchScreen: undefined;
  SearchDetailView: { memberData: any };
};

const Stack = createStackNavigator<SearchStackParamList>();

const SearchStack = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}} initialRouteName="SearchScreen">
    <Stack.Screen name="SearchScreen" component={SearchScreen} />
    <Stack.Screen name="SearchDetailView" component={SearchDetailView} />
  </Stack.Navigator>
  );
};

export default SearchStack;
