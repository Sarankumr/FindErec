import React, { useEffect, useState, useRef } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform, TextInput, View, StyleSheet, Keyboard } from 'react-native';

interface Props {
  children: React.ReactNode;
  keyboardShouldPersistTaps?: 'never' | 'always' | 'handled' | undefined;
}

const KeyboardAvoidingScrollView: React.FC<Props> = ({ children, keyboardShouldPersistTaps = 'always' }) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardOffset(event.endCoordinates.height);
    });

    const keyboardHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardOffset(0);
    });

    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[styles.scrollContainer, { paddingBottom: keyboardOffset }]}
        // keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    // paddingBottom: 56,
  },
});

export default KeyboardAvoidingScrollView;
