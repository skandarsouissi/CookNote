import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';

export function useScreenFade() {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!active || reduceMotion) return;
      opacity.setValue(0.92);
      animation = Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      });
      animation.start();
    }).catch(() => {
      // Keep the content visible if the platform cannot report this preference.
    });
    return () => {
      active = false;
      animation?.stop();
      opacity.setValue(1);
    };
  }, [opacity]);

  return opacity;
}
