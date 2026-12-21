// A chunky battery-style bar, after the heart-rate card in the reference video: a rounded track, a fill that charges
// from the left with its value inside, and a small cap at the right end for the second number (a low, or what is
// left). The fill charges once with a spring; still under reduced motion.

import React, { useEffect } from 'react';
import { View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { Text } from './primitives';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

export function BatteryBar({
  frac,
  label,
  capLabel,
  height = 48,
  minFrac = 0,
  tone = 'p',
  delay = 300,
  a11yLabel,
}: {
  /** 0..1, how far the fill reaches. */
  frac: number;
  /** Inside the fill. */
  label: string;
  /** In the cap at the right end. */
  capLabel?: string;
  height?: number;
  /** The fill never charges less than this, so a low reading still holds its label. */
  minFrac?: number;
  tone?: 'p' | 's' | 't';
  delay?: number;
  a11yLabel?: string;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const f = Math.min(1, Math.max(minFrac, frac));
  const w = useSharedValue(reduced ? f : 0);
  useEffect(() => {
    w.value = reduced ? f : withDelay(delay, withSpring(f, { damping: 15, stiffness: 120 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, reduced]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(0, w.value) * 100}%` as `${number}%` }));
  const ink = tone === 'p' ? 'op' : tone === 's' ? 'os' : 'ot';
  return (
    <View accessible={!!a11yLabel} accessibilityLabel={a11yLabel} style={{ flexDirection: 'row', alignItems: 'stretch', height, gap: 3 }}>
      <View style={{ flex: 1, borderRadius: height / 2.4, backgroundColor: t.c4, overflow: 'hidden', justifyContent: 'center' }}>
        <Reanimated.View style={[{ height: '100%', borderRadius: height / 2.4, backgroundColor: t[tone], justifyContent: 'center', paddingHorizontal: 14, minWidth: label ? 56 : 0 }, fill]}>
          <View pointerEvents="none" style={{ display: label ? 'flex' : 'none', position: 'absolute', left: 10, right: 10, top: 5, height: Math.max(4, height * 0.16), borderRadius: 99, backgroundColor: t.op, opacity: 0.18 }} />
          <Text variant="title" color={ink} tabular numberOfLines={1} style={{ paddingTop: 2 }}>
            {label}
          </Text>
        </Reanimated.View>
      </View>
      {capLabel ? (
        <View style={{ minWidth: 48, paddingHorizontal: 10, borderRadius: height / 3, backgroundColor: t.c4, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="title" color="osv" tabular numberOfLines={1}>
            {capLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
