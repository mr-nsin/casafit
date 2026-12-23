// The one hero moment on Home: a wide card whose sky follows the time of day (peach dawn, sage noon,
// lavender dusk). A glowing sun or moon breathes, ripples drift out from it, and small motes float or twinkle.
// The text rises in line by line. Colours are token colours only; reduced motion keeps everything still.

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
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Grain, Icon, Text, curve, radius, space, useMotion, useTokens } from '../../../ui';
import type { Tokens } from '../../../ui';

export type Phase = 'dawn' | 'noon' | 'dusk';

export const phaseFor = (hour: number): Phase => (hour < 11 ? 'dawn' : hour < 17 ? 'noon' : 'dusk');

type Sky = { stops: [keyof Tokens, keyof Tokens, keyof Tokens]; orb: keyof Tokens; ink: keyof Tokens; icon: string; stars: boolean };

const SKIES: Record<Phase, Sky> = {
  dawn: { stops: ['sc', 'sc', 'bg'], orb: 's', ink: 'osc', icon: 'bolt', stars: false },
  noon: { stops: ['pc', 'c1', 'sc'], orb: 'p', ink: 'opc', icon: 'bolt', stars: false },
  dusk: { stops: ['tc', 'tc', 'sc'], orb: 't', ink: 'otc', icon: 'bedtime', stars: true },
};

export function heroLine(i: { weekDone: number; weekTotal: number; streakDays: number; doneToday: boolean; restDay?: boolean }): { title: string; body: string } {
  if (i.restDay) return { title: 'Rest day', body: 'Your muscles get stronger while you rest. Something light is optional.' };
  if (i.doneToday) return { title: 'Today is done', body: 'Rest is part of the plan. See you tomorrow.' };
  if (i.weekTotal > 0 && i.weekDone >= i.weekTotal) return { title: 'Week complete', body: 'Every session is in. Walk, stretch or just rest.' };
  if (i.streakDays >= 2) return { title: `${i.streakDays} days in a row`, body: 'Fifteen minutes keeps it going.' };
  if (i.weekDone > 0) return { title: `${i.weekDone} of ${i.weekTotal} done`, body: 'Another short one keeps the week warm.' };
  return { title: 'Fifteen minutes is enough', body: 'No equipment. Start when you are ready.' };
}

const H = 164;
const CORE = 76;
const ORB_RIGHT = 34;
const ORB_TOP = 26;

// Small floating dots, placed by hand so the layout is stable: x and y are fractions of the card.
const MOTES = [
  { x: 0.52, y: 0.2, d: 5, t: 3600 },
  { x: 0.64, y: 0.72, d: 4, t: 4300 },
  { x: 0.74, y: 0.12, d: 6, t: 3900 },
  { x: 0.9, y: 0.62, d: 5, t: 4700 },
  { x: 0.58, y: 0.46, d: 3, t: 3300 },
  { x: 0.84, y: 0.86, d: 4, t: 4100 },
];

export function DayHero({
  hour,
  weekDone,
  weekTotal,
  streakDays,
  doneToday,
  restDay,
}: {
  hour: number;
  weekDone: number;
  weekTotal: number;
  streakDays: number;
  doneToday: boolean;
  restDay?: boolean;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const sky = SKIES[phaseFor(hour)];
  const line = heroLine({ weekDone, weekTotal, streakDays, doneToday, restDay });
  const [size, setSize] = React.useState({ w: 0, h: H });
  const { w, h } = size;

  const enter = useSharedValue(reduced ? 1 : 0);
  const kicker = useSharedValue(reduced ? 1 : 0);
  const title = useSharedValue(reduced ? 1 : 0);
  const body = useSharedValue(reduced ? 1 : 0);
  const orbIn = useSharedValue(reduced ? 1 : 0);
  const breathe = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    enter.value = withSpring(1, { damping: 16, stiffness: 130 });
    orbIn.value = withDelay(120, withSpring(1, { damping: 10, stiffness: 90, mass: 0.9 }));
    kicker.value = withDelay(180, withSpring(1, { damping: 18, stiffness: 150 }));
    title.value = withDelay(280, withSpring(1, { damping: 18, stiffness: 150 }));
    body.value = withDelay(400, withSpring(1, { damping: 18, stiffness: 150 }));
    breathe.value = withRepeat(
      withSequence(withTiming(1, { duration: 3800, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 3800, easing: Easing.inOut(Easing.sin) })),
      -1,
      false,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const cardStyle = useAnimatedStyle(() => ({ opacity: enter.value, transform: [{ translateY: (1 - enter.value) * 16 }, { scale: 0.97 + enter.value * 0.03 }] }));
  const useRise = (v: typeof enter) => useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: (1 - v.value) * 12 }] }));
  const kickerStyle = useRise(kicker);
  const titleStyle = useRise(title);
  const bodyStyle = useRise(body);
  const orbWrap = useAnimatedStyle(() => ({ opacity: orbIn.value, transform: [{ scale: 0.4 + orbIn.value * 0.6 }, { translateY: breathe.value * 5 }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.8 + breathe.value * 0.2, transform: [{ scale: 1 + breathe.value * 0.12 }] }));

  const orbColor = t[sky.orb];
  const coreSize = CORE;
  const glowSize = 240;

  return (
    <Reanimated.View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`${line.title}. ${line.body}`}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={[{ minHeight: H, borderRadius: radius.xxl, ...curve, overflow: 'hidden', boxShadow: 'inset 0px 1px 0px 0px rgba(255,255,255,0.55)' }, cardStyle]}
    >
      {w > 0 ? (
        <Svg width={w} height={h} style={{ position: 'absolute' }}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={t[sky.stops[0]]} />
              <Stop offset="0.55" stopColor={t[sky.stops[1]]} />
              <Stop offset="1" stopColor={t[sky.stops[2]]} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill="url(#sky)" />
        </Svg>
      ) : null}
      <Grain strength={0.45} />

      {/* Soft glow behind the orb. */}
      <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', right: ORB_RIGHT + CORE / 2 - glowSize / 2, top: ORB_TOP + CORE / 2 - glowSize / 2, width: glowSize, height: glowSize }, glowStyle]}>
        <Svg width={glowSize} height={glowSize}>
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={orbColor} stopOpacity={0.5} />
              <Stop offset="0.45" stopColor={orbColor} stopOpacity={0.2} />
              <Stop offset="1" stopColor={orbColor} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={glowSize / 2} cy={glowSize / 2} r={glowSize / 2} fill="url(#glow)" />
        </Svg>
      </Reanimated.View>

      {/* Ripples drifting out from the orb. */}
      {[0, 1, 2].map((i) => (
        <Ripple key={i} index={i} color={orbColor} reduced={reduced} />
      ))}

      {/* Motes. */}
      {w > 0
        ? MOTES.map((m, i) => <Mote key={i} left={m.x * w} top={m.y * h} size={m.d} period={m.t} twinkle={sky.stars} color={sky.stars ? t.op : orbColor} reduced={reduced} delay={i * 260} />)
        : null}

      {/* The sun or moon itself: a lit disc with a bright centre. */}
      <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', right: ORB_RIGHT, top: ORB_TOP, width: coreSize, height: coreSize }, orbWrap]}>
        <Svg width={coreSize} height={coreSize}>
          <Defs>
            <RadialGradient id="core" cx="38%" cy="34%" r="70%">
              <Stop offset="0" stopColor={t.el} stopOpacity={0.95} />
              <Stop offset="0.5" stopColor={orbColor} stopOpacity={0.9} />
              <Stop offset="1" stopColor={orbColor} stopOpacity={1} />
            </RadialGradient>
          </Defs>
          <Circle cx={coreSize / 2} cy={coreSize / 2} r={coreSize / 2} fill="url(#core)" />
        </Svg>
      </Reanimated.View>

      <View style={{ padding: space.m, justifyContent: 'flex-end', gap: space.xs, flex: 1, paddingTop: space.xl }}>
        <Reanimated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.xs }, kickerStyle]}>
          <Icon name={restDay ? 'spa' : sky.icon} size={16} color={sky.ink} />
          <Text variant="label" color={sky.ink} style={{ opacity: 0.8 }}>
            Today
          </Text>
        </Reanimated.View>
        <Reanimated.View style={titleStyle}>
          <Text variant="title" color={sky.ink} accessibilityRole="header" numberOfLines={2} style={{ maxWidth: '62%' }}>
            {line.title}
          </Text>
        </Reanimated.View>
        <Reanimated.View style={bodyStyle}>
          <Text variant="bodySmall" color={sky.ink} style={{ opacity: 0.82, maxWidth: '62%' }} numberOfLines={3}>
            {line.body}
          </Text>
        </Reanimated.View>
      </View>
    </Reanimated.View>
  );
}

function Ripple({ index, color, reduced }: { index: number; color: string; reduced: boolean }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    p.value = withDelay(index * 1500, withRepeat(withTiming(1, { duration: 4500, easing: Easing.out(Easing.quad) }), -1, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const style = useAnimatedStyle(() => ({ opacity: reduced ? 0 : 0.38 * (1 - p.value), transform: [{ scale: 0.75 + p.value * 1.7 }] }));
  return (
    <Reanimated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', right: ORB_RIGHT, top: ORB_TOP, width: CORE, height: CORE, borderRadius: CORE / 2, borderWidth: 1.5, borderColor: color },
        style,
      ]}
    />
  );
}

function Mote({ left, top, size, period, twinkle, color, reduced, delay }: { left: number; top: number; size: number; period: number; twinkle: boolean; color: string; reduced: boolean; delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    p.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: period, easing: Easing.inOut(Easing.sin) })), -1, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: twinkle ? 0.25 + p.value * 0.7 : 0.25 + p.value * 0.3,
    transform: twinkle ? [{ scale: 0.7 + p.value * 0.5 }] : [{ translateY: -p.value * 14 }],
  }));
  return <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', left, top, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />;
}
