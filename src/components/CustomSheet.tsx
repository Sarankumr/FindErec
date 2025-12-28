import React, { useState, useEffect } from "react";
import {
  View,
  KeyboardAvoidingView,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  Dimensions,
  Platform,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { Icon } from "react-native-elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface MyProps {
  customImgSty?: any;
  modalVisible?: boolean;
  closeOnPressBack?: any;
  keyboardAvoidingViewEnabled?: boolean;
  children?: any;
  closeOnDragDown?: boolean;
  animationType?: "none" | "slide" | "fade";
  customStyles?: ViewStyle;
  dragFromTopOnly?: boolean;
  closeOnPressMask?: boolean;
  panStyle?: ViewStyle;
  dash?: boolean;
  wrapperContainer?: ViewStyle;
  draggableContainer?: ViewStyle;
  onClose?: (status: boolean) => void;
  scrollEnabled?: boolean;
  isBackdropIconClosed?: boolean;
  sheetFooter?: React.ReactNode;
}

export default function CustomBottomSheet({
  children,
  modalVisible = false,
  onClose = () => { },
  wrapperContainer = {},
  draggableContainer = {},
  keyboardAvoidingViewEnabled = true,
  animationType = "slide",
  closeOnPressMask = true,
  closeOnDragDown = true,
  dash = true,
  scrollEnabled = true,
  isBackdropIconClosed = false,
  sheetFooter,
}: MyProps) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets(); // ✅ handle bottom safe area

  useEffect(() => {
    setVisible(modalVisible);
  }, [modalVisible]);

  const closeSheet = () => {
    setVisible(false);
    onClose(false);
  };

  return (
    <Modal
      transparent
      animationType={animationType}
      visible={visible}
      onRequestClose={() => {
        if (closeOnPressMask) closeSheet();
      }}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        enabled={keyboardAvoidingViewEnabled}
        style={[styles.wrapper, wrapperContainer]}
      >
        {/* Background mask */}
        <TouchableOpacity
          style={styles.mask}
          activeOpacity={1}
          disabled={isBackdropIconClosed}
          onPress={() => {
            if (closeOnPressMask) closeSheet();
          }}
        />

        {/* Bottom Sheet */}
        <View style={styles.bottomSheetContainer}>
          {isBackdropIconClosed && (
            <View style={styles.closeButtonWrapperContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  closeSheet?.();
                }}
                style={styles.closeButtonMainContainer}
              >
                <Icon
                  name={"close-circle-outline"}
                  type={"ionicon"}
                  size={40}
                  color={"#fff"}
                />
              </TouchableOpacity>
            </View>
          )}
          <View style={[{ backgroundColor: '#fff' }, styles.bottomSheetContainer ]}>
            <View
              style={[
                styles.draggableContainer,
                draggableContainer,
                { maxHeight: Dimensions.get("window").height * 0.8 },
              ]}
            >
              {/* Drag Handle */}
              {dash && (
                <View style={styles.dragHandleContainer}>
                  <TouchableOpacity
                    onPress={() => {
                      if (closeOnDragDown) closeSheet();
                    }}
                  >
                    <View style={styles.dragHandle} />
                  </TouchableOpacity>
                </View>
              )}

              {/* Scrollable Content */}
              <ScrollView
                style={styles.scrollContainer}
                contentContainerStyle={{
                  paddingBottom: Platform.OS === "ios" ? insets.bottom + (sheetFooter ? 50 : 0) : insets.bottom,
                }}
                showsVerticalScrollIndicator={false}
                scrollEnabled={scrollEnabled}
                nestedScrollEnabled
              >
                {children}
              </ScrollView>

              {/* Footer (fixed to bottom) */}
              {sheetFooter && (
                <View
                  style={[
                    styles.sheetFooterStyle,
                    // { bottom:insets.bottom }
                    { paddingBottom: insets.bottom  }
                  ]}
                >
                  {sheetFooter}
                </View>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  mask: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  bottomSheetContainer: {
    width: "100%",
    // backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: "hidden",
  },
  draggableContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  dragHandleContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  dragHandle: {
    width: 48,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#ccc",
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  closeButtonMainContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonWrapperContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  sheetFooterStyle: {
    position: "absolute",
    bottom: 0,
    right: 0,
    left: 0,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
});
