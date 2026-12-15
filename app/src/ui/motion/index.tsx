// Motion kit (UI v2, C3). Small, soft, one orchestrated moment per screen:
//  - CountUp:    a number that eases up to its value.
//  - Expandable: content that opens and closes with a height and fade ease.
//  - Skeleton:   a calm placeholder block while data loads.
//  - Reveal:     fade-in for a block that appears after its data arrives (no rise, unlike Rise).
// All of it collapses to the final state under reduced motion. Rings, bars and the progress bar get their
// own animated versions in progress.tsx, built on the same `useMotion` hook.

import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { radius } from '../tokens';
import { Text, type AppTextProps } from '../primitives';
import { useMotion } from '../useMotion';
import { useTokens } from '../useTokens';

/** Number that eases from its previous value to `value`. Shows the final number at once when reduced. */
export function CountUp({
  value,
  duration = 700,
  format = (n: number) => String(Math.round(n)),
  ...textProps
}: { value: number; duration?: number; format?: (n: number) => string } & Omit<AppTextProps, 'children'>) {
  const { reduced, timing } = useMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const anim = useRef(new Animated.Value(reduced ? value : 0)).current;
  useEffect(() => {
    if (reduced) {
      setShown(value);
      anim.setValue(value);
      return undefined;
    }
    const id = anim.addListener(({ value: v }) => setShown(v));
    timing(anim, { toValue: value, duration }).start();
    return () => anim.removeListener(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced]);
  return <Text {...textProps}>{format(shown)}</Text>;
}

/** Opens and closes its children. The parent owns the `open` state and the button that toggles it. */
export function Expandable({ open, children, style }: { open: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { reduced, timing } = useMotion();
  const [height, setHeight] = useState(0);
  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    timing(progress, { toValue: open ? 1 : 0, duration: 260 }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reduced]);
  const measured = height > 0;
  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      style={[
        style,
        { overflow: 'hidden', opacity: progress },
        measured ? { height: progress.interpolate({ inputRange: [0, 1], outputRange: [0, height] }) } : open ? null : { height: 0 },
      ]}
    >
      {/* Measured off-flow so the height is known before the first open. */}
      <View
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={{ position: 'absolute', left: 0, right: 0, top: 0 }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

/** A calm pulsing placeholder. Static (no pulse) when reduced. */
export function Skeleton({ width = '100%', height = 16, round = radius.s, style }: { width?: number | `${number}%`; height?: number; round?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTokens();
  const { reduced, loop } = useMotion();
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => loop(pulse, 1600), [loop, pulse]);
  const opacity = reduced ? 0.7 : pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: round, backgroundColor: t.sv, opacity }, style]}
    />
  );
}

/** Fades its children in once. For blocks that appear after their data loads. */
export function Reveal({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const { timing } = useMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    timing(v, { toValue: 1, duration: 360, delay, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Animated.View style={[style, { opacity: v }]}>{children}</Animated.View>;
}

export type { TextStyle };
