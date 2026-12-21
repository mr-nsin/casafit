// A half-circle gauge made of dots, after the "Today water" widget in the reference video: rows of dots on a
// 180 degree band. The dots light up from left to right as the value sweeps in, the one at the leading edge is the
// brightest and the trail settles to a softer tone. Once, on mount and when the value changes. With no progress yet
// a single soft shimmer runs across so the gauge reads as ready. Still under reduced motion.

import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { ColorKey } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Dot {
  x: number;
  y: number;
  /** Position along the arc, 0 at the left end, 1 at the right end. */
  a: number;
}

export function DotArc({
  value,
  max,
  size = 200,
  rings = 4,
  tone = 'p',
  duration = 1100,
  delay = 0,
  center,
  a11yLabel,
}: {
  value: number;
  max: number;
  size?: number;
  rings?: number;
  tone?: ColorKey;
  duration?: number;
  delay?: number;
  center?: React.ReactNode;
  /** Spoken description. Pass '' when a parent already describes the gauge. */
  a11yLabel: string;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const frac = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  const dotR = Math.max(1.6, size * 0.0135);
  const gap = dotR * 3.1;
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - dotR - 1;
  const dots = useMemo(() => {
    const out: Dot[] = [];
    for (let k = 0; k < rings; k += 1) {
      const r = outer - k * gap;
      const n = Math.max(6, Math.floor((Math.PI * r) / (dotR * 3.1)));
      for (let j = 0; j < n; j += 1) {
        const a = (j + 0.5) / n;
        const th = Math.PI + a * Math.PI;
        out.push({ x: cx + r * Math.cos(th), y: cy + r * Math.sin(th), a });
      }
    }
    return out;
  }, [rings, outer, gap, dotR, cx, cy]);
  const [sweep] = useState(() => new Animated.Value(reduced ? frac : 0));
  const [shimmer] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) {
      sweep.setValue(frac);
      return undefined;
    }
    const a = Animated.timing(sweep, { toValue: frac, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [frac, reduced, duration, delay, sweep]);
  useEffect(() => {
    if (reduced || frac > 0) return undefined;
    const a = Animated.timing(shimmer, { toValue: 1.5, duration: 1500, delay: delay + 250, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [reduced, frac, delay, shimmer]);
  const w = size;
  const h = size / 2 + dotR + 2;
  const lit = t[tone];
  return (
    <View
      accessible={a11yLabel !== ''}
      accessibilityRole={a11yLabel ? 'progressbar' : undefined}
      accessibilityLabel={a11yLabel || undefined}
      accessibilityValue={a11yLabel ? { min: 0, max, now: Math.min(max, Math.max(0, value)) } : undefined}
      style={{ width: w, height: h }}
    >
      <Svg width={w} height={h} style={{ position: 'absolute' }}>
        {dots.map((d, i) => (
          <Circle key={`t${i}`} cx={d.x} cy={d.y} r={dotR} fill={t.c4} />
        ))}
        {dots.map((d, i) => (
          <AnimatedCircle
            key={`l${i}`}
            cx={d.x}
            cy={d.y}
            r={dotR}
            fill={lit}
            fillOpacity={sweep.interpolate({
              inputRange: [Math.max(0, d.a - 0.001), d.a, Math.min(1.6, d.a + 0.35)],
              outputRange: [0, 1, 0.5],
              extrapolate: 'clamp',
            }) as never}
          />
        ))}
        {frac === 0
          ? dots.map((d, i) => (
              <AnimatedCircle
                key={`s${i}`}
                cx={d.x}
                cy={d.y}
                r={dotR}
                fill={lit}
                fillOpacity={shimmer.interpolate({
                  inputRange: [Math.max(0, d.a - 0.25), d.a, Math.min(1.5, d.a + 0.25)],
                  outputRange: [0, 0.45, 0],
                  extrapolate: 'clamp',
                }) as never}
              />
            ))
          : null}
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
        {center}
      </View>
    </View>
  );
}
