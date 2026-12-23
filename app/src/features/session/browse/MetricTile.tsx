// A card for one metric, after the reference video's dashboard: a small icon chip and label on top, a big Fraunces
// number, and one expressive picture (bars, battery, line, dots). The card springs in from below with a stagger.
// A grid of these is "Your day"; one wide tile may also stand alone for a trend.

import React, { useEffect } from 'react';
import { View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { CountUp, Grain, Icon, Text, Touchable, curve, radius, space, useMotion, useTokens } from '../../../ui';

type Tone = 'p' | 's' | 't' | 'pp';

const TONES: Record<Tone, { bg: keyof ReturnType<typeof useTokens>; chipBg: keyof ReturnType<typeof useTokens>; ink: keyof ReturnType<typeof useTokens>; iconInk: keyof ReturnType<typeof useTokens> }> = {
  p: { bg: 'pc', chipBg: 'el', ink: 'opc', iconInk: 'p' },
  s: { bg: 'sc', chipBg: 'el', ink: 'osc', iconInk: 's' },
  t: { bg: 'tc', chipBg: 'el', ink: 'otc', iconInk: 't' },
  pp: { bg: 'pp', chipBg: 'pc', ink: 'op', iconInk: 'opc' },
};

export function MetricTile({
  icon,
  tone = 'p',
  label,
  value,
  count,
  unit,
  hint,
  viz,
  onPress,
  a11y,
  index = 0,
  wide,
  reached,
}: {
  icon: string;
  tone?: Tone;
  label: string;
  value: string;
  /** When set, the number counts up to this instead of showing `value`. */
  count?: number;
  unit?: string;
  hint?: string;
  viz?: React.ReactNode;
  onPress?: () => void;
  a11y: string;
  index?: number;
  wide?: boolean;
  /** Pop once when the goal is reached. */
  reached?: boolean;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const tones = TONES[tone];
  const rise = useSharedValue(reduced ? 1 : 0);
  const pop = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    rise.value = withDelay(120 + index * 90, withSpring(1, { damping: 15, stiffness: 150 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  useEffect(() => {
    if (!reached || reduced) return;
    pop.value = withDelay(1200 + index * 90, withSpring(1.04, { damping: 7, stiffness: 180 }));
    pop.value = withDelay(1500 + index * 90, withSpring(1, { damping: 10, stiffness: 160 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reached, reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: rise.value,
    transform: [{ translateY: (1 - rise.value) * 16 }, { scale: pop.value }],
    flex: wide ? undefined : 1,
    minWidth: 0,
  }));
  const numStyle = { fontSize: wide ? 38 : 34, lineHeight: wide ? 42 : 38, letterSpacing: -0.6 };
  const body = (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t[tones.chipBg], alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={18} color={tones.iconInk} />
        </View>
        <Text variant="labelStrong" color={tones.ink} numberOfLines={1} style={{ flex: 1 }}>
          {label}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs, marginTop: space.s }}>
        {count !== undefined ? (
          <CountUp value={count} duration={1000} variant="display" color={tones.ink} tabular numberOfLines={1} format={(n) => Math.round(n).toLocaleString('en-US')} style={numStyle} />
        ) : (
          <Text variant="display" color={tones.ink} tabular numberOfLines={1} style={numStyle}>
            {value}
          </Text>
        )}
        {unit ? (
          <Text variant="bodySmall" color={tones.ink} style={{ opacity: 0.7 }} numberOfLines={1}>
            {unit}
          </Text>
        ) : null}
      </View>
      {hint ? (
        <Text variant="label" color={tones.ink} style={{ opacity: 0.7 }} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
      {viz ? <View style={{ marginTop: space.s }}>{viz}</View> : null}
    </View>
  );
  return (
    <Reanimated.View style={style}>
      {onPress ? (
        <Touchable
          label={a11y}
          onPress={onPress}
          minSize={wide ? 96 : 132}
          style={{ backgroundColor: t[tones.bg], borderRadius: radius.xxl, ...curve, padding: space.m, minHeight: wide ? 0 : 164, overflow: 'hidden', boxShadow: 'inset 0px 1px 0px 0px rgba(255,255,255,0.55)' }}
        >
          <Grain strength={tone === 'pp' ? 0.35 : 0.5} />
          {body}
        </Touchable>
      ) : (
        <View accessible accessibilityLabel={a11y} style={{ backgroundColor: t[tones.bg], borderRadius: radius.xxl, ...curve, padding: space.m, minHeight: wide ? 0 : 164, overflow: 'hidden', boxShadow: 'inset 0px 1px 0px 0px rgba(255,255,255,0.55)' }}>
          <Grain strength={tone === 'pp' ? 0.35 : 0.5} />
          {body}
        </View>
      )}
    </Reanimated.View>
  );
}
