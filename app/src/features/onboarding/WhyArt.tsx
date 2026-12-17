// The four pictures on the "How CasaFit helps you" cards. Each one plays once when its card comes in front
// and rests on its finished frame under reduced motion.

import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { CountUp, Icon, Text, radius, space, useReducedMotion, useTokens } from '../../ui';

export type Art = 'ring' | 'mat' | 'week' | 'lock';

/** 0 to 1 over `ms` each time `active` turns on; already at 1 under reduced motion. */
function useRun(active: boolean, ms: number) {
  const reduced = useReducedMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return undefined;
    }
    if (!active) {
      v.setValue(0);
      return undefined;
    }
    const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [active, reduced, ms, v]);
  return v;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** 2 minutes warm-up, 11 of work, 2 to cool down: three arcs draw one after another while the minutes count up. */
function RingArt({ active }: { active: boolean }) {
  const t = useTokens();
  const p = useRun(active, 2600);
  const size = 210;
  const r = 84;
  const c = 2 * Math.PI * r;
  const parts = [
    { share: 2 / 15, color: t.t, label: 'Warm up' },
    { share: 11 / 15, color: t.p, label: 'Work' },
    { share: 2 / 15, color: t.t, label: 'Cool down' },
  ];
  let start = 0;
  return (
    <View style={{ alignItems: 'center', gap: space.m }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.c4} strokeWidth={16} fill="none" />
          {parts.map((part, i) => {
            const len = c * part.share - 6;
            const from = start;
            start += part.share;
            const lo = i / 3;
            const draw = p.interpolate({ inputRange: [lo, lo + 1 / 3], outputRange: [len, 0], extrapolate: 'clamp' });
            return (
              <AnimatedCircle
                key={part.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={part.color}
                strokeWidth={16}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${len} ${c}`}
                strokeDashoffset={draw as never}
                rotation={-90 + from * 360}
                origin={`${size / 2}, ${size / 2}`}
              />
            );
          })}
        </Svg>
        <View style={{ position: 'absolute', alignItems: 'center' }}>
          {active ? <CountUp value={15} duration={2600} variant="display" tabular format={(n) => String(Math.round(n))} /> : <Text variant="display" tabular>0</Text>}
          <Text variant="bodySmall" color="osv">minutes</Text>
        </View>
      </View>
      <Text variant="bodySmall" color="osv">2 warm up · 11 work · 2 cool down</Text>
    </View>
  );
}

/** Words for gym kit drop away; one mat stays. */
function MatArt({ active }: { active: boolean }) {
  const t = useTokens();
  const p = useRun(active, 2200);
  const gear = ['Weights', 'Bench', 'Machines'];
  return (
    <View style={{ alignItems: 'center', gap: space.l }}>
      <View style={{ flexDirection: 'row', gap: space.s, height: 96, alignItems: 'flex-start' }}>
        {gear.map((g, i) => {
          const lo = 0.1 + i * 0.15;
          const fall = p.interpolate({ inputRange: [lo, lo + 0.4], outputRange: [0, 90], extrapolate: 'clamp' });
          const fade = p.interpolate({ inputRange: [lo, lo + 0.4], outputRange: [1, 0], extrapolate: 'clamp' });
          const tilt = p.interpolate({ inputRange: [lo, lo + 0.4], outputRange: ['0deg', `${i % 2 ? 14 : -14}deg`], extrapolate: 'clamp' });
          return (
            <Animated.View key={g} style={{ opacity: fade, transform: [{ translateY: fall }, { rotate: tilt }], backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.s }}>
              <Text variant="label" color="osv">{g}</Text>
            </Animated.View>
          );
        })}
      </View>
      <Animated.View style={{ alignItems: 'center', gap: space.s, opacity: p.interpolate({ inputRange: [0.5, 0.9], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: p.interpolate({ inputRange: [0.5, 0.9], outputRange: [0.8, 1], extrapolate: 'clamp' }) }] }}>
        <Icon name="self_improvement" size={56} color="p" />
        <View style={{ width: 190, height: 16, borderRadius: radius.round, backgroundColor: t.p }} />
        <Text variant="bodySmall" color="osv" style={{ textAlign: "center" }}>A bit of floor is all you need</Text>
      </Animated.View>
    </View>
  );
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** A busy Wednesday greys out and its session slides to Friday. */
function WeekArt({ active }: { active: boolean }) {
  const t = useTokens();
  const p = useRun(active, 2400);
  const cell = 38;
  const gap = 8;
  const x = (i: number) => i * (cell + gap);
  const busy = p.interpolate({ inputRange: [0.25, 0.4], outputRange: [t.pc, t.sv], extrapolate: 'clamp' });
  const move = p.interpolate({ inputRange: [0.45, 0.85], outputRange: [x(2), x(4)], extrapolate: 'clamp' });
  return (
    <View style={{ alignItems: 'center', gap: space.l }}>
      <View style={{ width: x(6) + cell, height: cell + 70 }}>
        <View style={{ flexDirection: 'row', gap }}>
          {DAYS.map((d, i) => (
            <Animated.View
              key={`${d}${i}`}
              style={{ width: cell, height: cell, borderRadius: cell / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: i === 2 ? (busy as never) : t.el }}
            >
              <Text variant="label" color="osv">{d}</Text>
            </Animated.View>
          ))}
        </View>
        <Animated.View style={{ position: 'absolute', top: cell + 16, left: 0, transform: [{ translateX: move }], width: cell, alignItems: 'center' }}>
          <View style={{ backgroundColor: t.p, borderRadius: radius.round, paddingHorizontal: space.s, paddingVertical: space.xs }}>
            <Icon name="check" size={18} color="op" />
          </View>
        </Animated.View>
        <Animated.View style={{ position: 'absolute', top: cell + 56, left: x(2) - 12, width: cell + 24, alignItems: 'center', opacity: p.interpolate({ inputRange: [0.3, 0.45, 0.5], outputRange: [0, 1, 0], extrapolate: 'clamp' }) }}>
          <Text variant="label" color="osv">Busy day</Text>
        </Animated.View>
      </View>
      <Text variant="bodySmall" color="osv" style={{ textAlign: "center", paddingHorizontal: space.l }}>Busy day? The session moves, your week keeps its shape.</Text>
    </View>
  );
}

/** A lock closes; the two free form checks count in. */
function LockArt({ active }: { active: boolean }) {
  const t = useTokens();
  const reduced = useReducedMotion();
  const p = useRun(active, 1400);
  const pop = p.interpolate({ inputRange: [0, 0.6, 0.8, 1], outputRange: [0.5, 1.12, 0.96, 1], extrapolate: 'clamp' });
  return (
    <View style={{ alignItems: 'center', gap: space.l }}>
      <Animated.View style={{ width: 132, height: 132, borderRadius: 66, backgroundColor: t.p, alignItems: 'center', justifyContent: 'center', transform: [{ scale: reduced ? 1 : pop }] }}>
        <Icon name="lock" size={58} color="op" />
      </Animated.View>
      <View style={{ alignItems: 'center' }}>
        {active ? <CountUp value={2} duration={1200} variant="display" tabular /> : <Text variant="display" tabular>0</Text>}
        <Text variant="bodySmall" color="osv" style={{ textAlign: "center" }}>free form checks, analysed on your phone</Text>
      </View>
    </View>
  );
}

export function WhyArt({ art, active }: { art: Art; active: boolean }) {
  switch (art) {
    case 'ring':
      return <RingArt active={active} />;
    case 'mat':
      return <MatArt active={active} />;
    case 'week':
      return <WeekArt active={active} />;
    default:
      return <LockArt active={active} />;
  }
}
