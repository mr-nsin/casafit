// A photo that fills the whole screen, status bar and bottom edge included, with a soft veil at the top for
// the clock and a deeper fade under the text. The picture drifts in slowly (off under reduced motion).

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { NavigationContext } from '@react-navigation/native';
import { Animated, Easing, StatusBar, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { fixed, space } from './tokens';
import { useReducedMotion } from './useMotion';

export function FullBleed({
  photo,
  top,
  children,
  footer,
  zoom = true,
}: {
  photo: ImageSourcePropType;
  /** Pinned under the status bar (logo, back button). */
  top?: ReactNode;
  /** Text over the lower scrim. */
  children?: ReactNode;
  /** Buttons at the bottom edge, above the home indicator. */
  footer?: ReactNode;
  zoom?: boolean;
}) {
  const insets = useContext(SafeAreaInsetsContext) ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    if (reduced || !zoom) return undefined;
    const a = Animated.timing(scale, { toValue: 1.06, duration: 9000, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduced, zoom, scale]);
  return (
    <View style={{ flex: 1, backgroundColor: fixed.photo.scrimInk }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <LightStatusBar />
      {box ? (
        <Animated.Image
          source={photo}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          style={{ position: 'absolute', top: 0, left: 0, width: box.w, height: box.h, transform: [{ scale }] }}
        />
      ) : null}
      <PhotoScrims w={box?.w ?? 0} h={box?.h ?? 0} />
      <View style={{ flex: 1, paddingTop: insets.top + space.s, paddingBottom: Math.max(insets.bottom, space.l), paddingHorizontal: space.l }}>
        {top}
        <View style={{ flex: 1, justifyContent: 'flex-end', gap: space.s, paddingBottom: space.l }}>{children}</View>
        {footer ? <View style={{ gap: space.s }}>{footer}</View> : null}
      </View>
    </View>
  );
}

/** The soft top veil and the deep bottom fade, drawn over a full-screen photo. */
export function PhotoScrims({ w, h }: { w: number; h: number }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width={w} height={h} pointerEvents="none">
      <Defs>
        <LinearGradient id="fbTop" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={fixed.photo.scrimInk} stopOpacity={0.55} />
          <Stop offset="1" stopColor={fixed.photo.scrimInk} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="fbBottom" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={fixed.photo.scrimInk} stopOpacity={0} />
          <Stop offset="1" stopColor={fixed.photo.scrimInk} stopOpacity={0.9} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="22%" fill="url(#fbTop)" />
      <Rect x="0" y="40%" width="100%" height="60%" fill="url(#fbBottom)" />
    </Svg>
  );
}

// Test doubles of @react-navigation/native may not export the context.
const NoNavigation = createContext<{ isFocused: () => boolean; addListener: (e: 'focus' | 'blur', f: () => void) => () => void } | null>(null);

/** Light status-bar icons while this screen is in front. A covered screen stays mounted in the stack, so it must let go on blur. */
export function LightStatusBar() {
  const nav = useContext(NavigationContext ?? NoNavigation);
  const [focused, setFocused] = useState(() => (nav ? nav.isFocused() : true));
  useEffect(() => {
    if (!nav) return undefined;
    setFocused(nav.isFocused());
    const a = nav.addListener('focus', () => setFocused(true));
    const b = nav.addListener('blur', () => setFocused(false));
    return () => {
      a();
      b();
    };
  }, [nav]);
  return focused ? <StatusBar barStyle="light-content" /> : null;
}
