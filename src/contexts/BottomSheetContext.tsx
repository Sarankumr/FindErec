// BottomSheetContext.tsx
import React, {
  createContext,
  useContext,
  useRef,
  useCallback,
  useState,
  ReactNode,
  RefObject,
} from 'react';
import BottomSheet, {BottomSheetBackdrop} from '@gorhom/bottom-sheet';
import {Dimensions, LayoutChangeEvent, View} from 'react-native';

// Define the type for the context value
interface BottomSheetContextType {
  open: (newContent: ReactNode, height: number) => void;
  close: () => void;
}
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
// Create a context with a default value of undefined
const BottomSheetContext = createContext<BottomSheetContextType | undefined>(
  undefined,
);

interface BottomSheetProviderProps {
  children: ReactNode;
}

export const BottomSheetProvider: React.FC<BottomSheetProviderProps> = ({
  children,
}) => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [content, setContent] = useState<ReactNode>(null);
  const [snapPoints, setSnapPoints] = useState([1]);

  const open = useCallback((newContent: ReactNode, height: number) => {
    setContent(newContent);
    setSnapPoints([1, height]);
    if (bottomSheetRef.current) {
      bottomSheetRef.current.expand();
    }
  }, []);

  const close = useCallback(() => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.close();
    }
  }, []);

  // const onLayout = useCallback((event: LayoutChangeEvent) => {
  //   const {height} = event.nativeEvent.layout;
  //   setSnapPoints([1, Math.min(height, screenHeight * 0.8)]); // Adjust based on height
  // }, []);

  return (
    <BottomSheetContext.Provider value={{open, close}}>
      {children}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1} // Start closed
        snapPoints={snapPoints}
        backdropComponent={BottomSheetBackdrop}
        enablePanDownToClose={true}>
        <View style={{minHeight: 50}}>{content}</View>
      </BottomSheet>
    </BottomSheetContext.Provider>
  );
};

export const useBottomSheet = (): BottomSheetContextType => {
  const context = useContext(BottomSheetContext);
  if (context === undefined) {
    throw new Error('useBottomSheet must be used within a BottomSheetProvider');
  }
  return context;
};
