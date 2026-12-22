// The one hero moment on Home: a wide card whose sky follows the time of day (peach dawn, sage noon,
// lavender dusk). A soft sun or moon orb breathes and drifts, and a short line says how the week is going.
// Gradients come from SVG with token colours only; reduced motion keeps the orb still.

import React, { useEffect } from 'react';
import { View } from 'react-native';
import Reanimated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Icon, Text, curve, radius, space, useMotion, useTokens } from '../../../ui';
import type { Tokens } from '../../../ui';

export type Phase = 'dawn' | 'noon' | 'dusk';

export const phaseFor = (hour: number): Phase => (hour < 11 ? 'dawn' : hour < 17 ? 'noon' : 'dusk');

type Sky = { from: keyof Tokens; to: keyof Tokens; orb: keyof Tokens; ink: keyof Tokens; icon: string };

const SKIES: Record<Phase, Sky> = {
  dawn: { from: 'sc', to: 'bg', orb: 's', ink: 'osc', icon: 'bolt' },
  noon: { from: 'pc', to: 'c1', orb: 'p', ink: 'opc', icon: 'bolt' },
  dusk: { from: 'tc', to: 'sc', orb: 't', ink: 'otc', icon: 'bedtime' },
};

export function heroLine(i: { weekDone: number; weekTotal: number; streakDays: number; doneToday: boolean }): { title: string; body: string } {
  if (i.doneToday) return { title: 'Today is done', body: 'Rest is part of the plan. See you tomorrow.' };
  if (i.weekTotal > 0 && i.weekDone >= i.weekTotal) return { title: 'Week complete', body: 'Every session is in. Walk, stretch or just rest.' };
  if (i.streakDays >= 2) return { title: `${i.streakDays} days in a row`, body: 'Fifteen minutes keeps it going.' };
  if (i.weekDone > 0) return { title: `${i.weekDone} of ${i.weekTotal} done`, body: 'Another short one keeps the week warm.' };
  return { title: 'Fifteen minutes is enough', body: 'No equipment. Start whenever you are ready.' };
}

export function DayHero({
  hour,
  weekDone,
  weekTotal,
  streakDays,
  doneToday,
}: {
  hour: number;
  weekDone: number;
  weekTotal: number;
  streakDays: number;
  doneToday: boolean;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const sky = SKIES[phaseFor(hour)];
  const line = heroLine({ weekDone, weekTotal, streakDays, doneToday });
  const [{ w, h }, setSize] = React.useState({ w: 0, h: 148 });

  const enter = useSharedValue(reduced ? 1 : 0);
  const breathe = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    enter.value = withDelay(80, withSpring(1, { damping: 16, stiffness: 140 }));
    breathe.value = withRepeat(withSequence(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 4200, easing: Easing.inOut(Easing.sin) })), -1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const cardStyle = useAnimatedStyle(() => ({ opacity: enter.value, transform: [{ translateY: (1 - enter.value) * 14 }] }));
  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: breathe.value * -10 }, { translateY: breathe.value * 6 }, { scale: 1 + breathe.value * 0.06 }],
    opacity: 0.4 + breathe.value * 0.15,
  }));
  const orb2Style = useAnimatedStyle(() => ({ transform: [{ scale: 1.1 - breathe.value * 0.1 }], opacity: 0.14 + breathe.value * 0.08 }));

  return (
    <Reanimated.View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`${line.title}. ${line.body}`}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={[
        {
          minHeight: 148,
          borderRadius: radius.xxl,
          ...curve,
          overflow: 'hidden',
          boxShadow: 'inset 0px 1px 0px 0px rgba(255,255,255,0.55)',
        },
        cardStyle,
      ]}
    >
      {w > 0 ? (
        <Svg width={w} height={h} style={{ position: 'absolute' }}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={t[sky.from]} />
              <Stop offset="1" stopColor={t[sky.to]} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill="url(#sky)" />
        </Svg>
      ) : null}
      <Reanimated.View
        pointerEvents="none"
        style={[{ position: 'absolute', right: -34, top: -40, width: 170, height: 170, borderRadius: 85, backgroundColor: t[sky.orb] }, orb2Style]}
      />
      <Reanimated.View
        pointerEvents="none"
        style={[{ position: 'absolute', right: 6, top: 8, width: 84, height: 84, borderRadius: 42, backgroundColor: t[sky.orb] }, orbStyle]}
      />
      <View style={{ flex: 1, padding: space.m, justifyContent: 'flex-end', gap: space.xs, paddingTop: space.l }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          <Icon name={sky.icon} size={16} color={sky.ink} />
          <Text variant="label" color={sky.ink} style={{ opacity: 0.8 }}>
            Today
          </Text>
        </View>
        <Text variant="title" color={sky.ink} accessibilityRole="header" numberOfLines={2} style={{ maxWidth: '72%' }}>
          {line.title}
        </Text>
        <Text variant="bodySmall" color={sky.ink} style={{ opacity: 0.8, maxWidth: '72%' }} numberOfLines={2}>
          {line.body}
        </Text>
      </View>
    </Reanimated.View>
  );
}
