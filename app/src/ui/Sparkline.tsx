// A short, round-stroke line chart with dots, after the "Weight" card in the reference video. The line draws in
// once; the last dot pops. Still under reduced motion.

import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import Reanimated, { useAnimatedProps, useSharedValue, withDelay, withSpring, withTiming, Easing as ReEasing } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import type { ColorKey } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

const APath = Reanimated.createAnimatedComponent(Path);
const ACircle = Reanimated.createAnimatedComponent(Circle);

function pathOf(values: number[], w: number, h: number, pad: number): { d: string; pts: Array<{ x: number; y: number }>; len: number } {
  const n = values.length;
  if (n === 0) return { d: '', pts: [], len: 0 };
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = Math.max(1, hi - lo);
  const pts = values.map((v, i) => ({ x: pad + (i / Math.max(1, n - 1)) * (w - pad * 2), y: pad + (1 - (v - lo) / range) * (h - pad * 2) }));
  const d = pts.reduce((acc, p, i) => (i === 0 ? `M${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `${acc} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`), '');
  // Approximate path length for the draw-on animation.
  let len = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const dx = pts[i]!.x - pts[i - 1]!.x;
    const dy = pts[i]!.y - pts[i - 1]!.y;
    len += Math.sqrt(dx * dx + dy * dy);
  }
  return { d, pts, len };
}

export function Sparkline({ values, width, height = 42, tone = 'p', delay = 300 }: { values: number[]; width: number; height?: number; tone?: ColorKey; delay?: number }) {
  const t = useTokens();
  const { reduced } = useMotion();
  const { d, pts, len } = useMemo(() => pathOf(values, width, height, 4), [values, width, height]);
  const draw = useSharedValue(reduced ? 1 : 0);
  const pop = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      draw.value = 1;
      pop.value = 1;
      return;
    }
    draw.value = withDelay(delay, withTiming(1, { duration: 900, easing: ReEasing.out(ReEasing.cubic) }));
    pop.value = withDelay(delay + 900, withSpring(1, { damping: 6, stiffness: 180 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, reduced]);
  const stroke = t[tone] ?? t.p;
  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: (1 - draw.value) * len }));
  const dotProps = useAnimatedProps(() => ({ r: 3 + pop.value * 2 }));
  if (!d) return <View style={{ width, height }} />;
  const last = pts[pts.length - 1]!;
  return (
    <Svg width={width} height={height}>
      <APath d={d} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={len} animatedProps={lineProps} />
      {pts.slice(0, -1).map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={2.4} fill={stroke} opacity={0.75} />
      ))}
      <ACircle cx={last.x} cy={last.y} fill={stroke} animatedProps={dotProps} />
    </Svg>
  );
}
