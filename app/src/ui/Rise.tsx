// Staggered entrance: content fades and rises into place, one block after the next.
// Instant under reduced motion (useEntrance handles that).

import type { ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useEntrance } from './useMotion';

const STEP_MS = 60;
const MAX_STEPS = 8;
const RISE_PX = 16;

export function Rise({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const enter = useEntrance({ duration: 420, delay: Math.min(index, MAX_STEPS) * STEP_MS, useNativeDriver: true });
  const translateY = enter.interpolate({ inputRange: [0, 1], outputRange: [RISE_PX, 0] });
  return <Animated.View style={[style, { opacity: enter, transform: [{ translateY }] }]}>{children}</Animated.View>;
}
