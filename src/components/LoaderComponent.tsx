import React from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Appearance,
  Dimensions,
} from 'react-native';
import LottieView from 'lottie-react-native';

interface LoaderComponentProps {
  visible: boolean;
  backgroundColor?: string;
  backgroundOpacity?: number;
  enableBackdropColor?: boolean;
}

const LoaderComponent: React.FC<LoaderComponentProps> = ({
  visible,
  backgroundOpacity,
  backgroundColor = '#fff',
  enableBackdropColor = true,
}) => {


  
  const colorScheme = Appearance.getColorScheme();
  const [showOverlay, setShowOverlay] = React.useState<boolean>(false);
  const opacity = React.useRef(new Animated.Value(0)).current;
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    if (visible) {
      setShowOverlay(true);

      // Animate fade in
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();

      // Auto-hide after 30 seconds
      timeoutRef.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }).start(() => {
          setShowOverlay(false);
        });
      }, 10000);
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setShowOverlay(false);
      });

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [visible]);

  if (!showOverlay) return null;

  return (
    <Animated.View
      style={[
        styles.overlay,
        enableBackdropColor
          ? {
              backgroundColor: `rgba(255,255,255,${backgroundOpacity ?? 0.2})`,
            }
          : { backgroundColor: 'transparent' },
        { opacity },
      ]}
      pointerEvents='auto' // prevent touches from passing through
    >
      <View style={styles.loaderContainer}>
        <LottieView
          source={require('../assets/animations/loading/loading.json')}
          style={{ width: 50, height: 50 }}
          autoPlay
          loop
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderContainer: {
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
});

export default LoaderComponent;