import React, {forwardRef, useImperativeHandle, useRef} from 'react';
import {ViewStyle, StyleSheet} from 'react-native';
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';

interface BottomSheetComponentProps {
  children: React.ReactNode;
  snapPoints: (string | number)[];
  containerStyle?: ViewStyle;
}

export interface BottomSheetComponentRef {
  expand: () => void;
  collapse: () => void;
  close: () => void;
}

const BottomSheetComponent = forwardRef<
  BottomSheetComponentRef,
  BottomSheetComponentProps
>(({children, snapPoints, containerStyle}, ref) => {
  const bottomSheetRef = useRef<BottomSheet>(null);

  useImperativeHandle(ref, () => ({
    expand: () => bottomSheetRef.current?.expand(),
    collapse: () => bottomSheetRef.current?.collapse(),
    close: () => bottomSheetRef.current?.close(),
  }));

  return (
    <BottomSheet
      enablePanDownToClose
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          pressBehavior="close" // Allow tap to dismiss
        />
      )}>
      <BottomSheetView style={[styles.contentContainer, containerStyle]}>
        {children}
      </BottomSheetView>
    </BottomSheet>
  );
});

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BottomSheetComponent;
