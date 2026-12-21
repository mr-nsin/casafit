// "Today at a glance" on Home: sessions, steps and food as three rings. Each ring fills once and its number counts
// up. The steps icon takes a few steps when it comes in and pops when the goal is reached. The rest-day moon
// breathes slowly (an illustration, so it may loop). Everything is still under reduced motion.

import React, { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Reanimated, { Easing as ReEasing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useShowCalories } from '../../../state/preferences';
import { BatteryBar, CountUp, Icon, Text, Touchable, curve, fixed, radius, space, useMotion, useReducedMotion, useTokens } from '../../../ui';
import { formatCount } from './model';

const SPRING = { damping: 13, stiffness: 150, mass: 0.8 } as const;

/** One chunky bar that springs up from the bottom, staggered by its position. Reanimated runs it on the UI thread. */
function GrowBar({ frac, max, index, color, now, faint }: { frac: number; max: number; index: number; color: string; now?: boolean; faint?: boolean }) {
  const { reduced } = useMotion();
  const h = useSharedValue(reduced ? frac : 0);
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduced) {
      h.value = frac;
      return;
    }
    h.value = withDelay(120 + index * 70, withSpring(frac, SPRING));
    if (now && frac > 0) pulse.value = withDelay(120 + index * 70 + 500, withSequence(withSpring(1.12, { damping: 6, stiffness: 220 }), withSpring(1, SPRING)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frac, reduced]);
  const style = useAnimatedStyle(() => ({ height: Math.max(6, h.value * max), transform: [{ scaleX: pulse.value }] }));
  return (
    <View style={{ flex: 1, height: max, justifyContent: 'flex-end' }}>
      <Reanimated.View style={[{ borderRadius: 10, backgroundColor: color, opacity: faint ? 0.28 : 1 }, style]} />
    </View>
  );
}

/** A band that fills left to right once. */
function GrowBand({ frac, color, track }: { frac: number; color: string; track: string }) {
  const { reduced } = useMotion();
  const w = useSharedValue(reduced ? frac : 0);
  useEffect(() => {
    w.value = reduced ? frac : withDelay(450, withTiming(frac, { duration: 900, easing: ReEasing.out(ReEasing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frac, reduced]);
  const style = useAnimatedStyle(() => ({ width: `${Math.round(w.value * 100)}%` as `${number}%` }));
  return (
    <View style={{ height: 22, borderRadius: 11, backgroundColor: track, overflow: 'hidden' }}>
      <Reanimated.View style={[{ height: 22, borderRadius: 11, backgroundColor: color }, style]} />
    </View>
  );
}

export interface WeekPill {
  label: string;
  done: boolean;
  today: boolean;
  planned: boolean;
}

/**
 * Today at a glance. A deep sage hero for steps (the last seven days as chunky bars, today in peach, the number
 * counting up), then two soft cards: sessions as seven week pills, food as one band. Bars spring up one after the
 * other on the UI thread; the steps icon takes three steps; the hero pops once when the goal is reached.
 */
export function GlanceTiles({
  weekDone,
  weekTotal,
  weekPills,
  steps,
  stepsWeek,
  brisk,
  stepGoal,
  kcal,
  kcalTarget,
  proteinG,
  proteinTargetG,
  onSessions,
  onSteps,
  onFood,
}: {
  weekDone: number;
  weekTotal: number;
  weekPills: WeekPill[];
  steps: number;
  /** Steps for the last seven days, oldest first, today last. */
  stepsWeek: number[];
  brisk: number;
  stepGoal: number;
  kcal: number | null;
  kcalTarget: number | null;
  proteinG: number | null;
  proteinTargetG: number | null;
  onSessions: () => void;
  onSteps: () => void;
  onFood: () => void;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const hide = !useShowCalories();
  const rise = useSharedValue(reduced ? 1 : 0);
  const pop = useSharedValue(1);
  const walk = useSharedValue(0);
  const reached = stepGoal > 0 && steps >= stepGoal;
  useEffect(() => {
    if (reduced) return;
    rise.value = withSpring(1, { damping: 16, stiffness: 110 });
    walk.value = withDelay(700, withTiming(1, { duration: 1500, easing: ReEasing.linear }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  useEffect(() => {
    if (reached && !reduced) pop.value = withDelay(1100, withSequence(withSpring(1.04, { damping: 6, stiffness: 200 }), withSpring(1, SPRING)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reached, reduced]);
  const heroStyle = useAnimatedStyle(() => ({ opacity: rise.value, transform: [{ translateY: (1 - rise.value) * 18 }, { scale: pop.value }] }));
  const stepIcon = useAnimatedStyle(() => ({ transform: [{ rotate: `${Math.sin(walk.value * Math.PI * 6) * 14}deg` }, { translateY: -Math.abs(Math.sin(walk.value * Math.PI * 3)) * 2 }] }));

  const days = stepsWeek.length ? stepsWeek : [0, 0, 0, 0, 0, 0, steps];
  const top = Math.max(stepGoal, ...days, 1);
  const pct = stepGoal > 0 ? Math.min(100, Math.round((steps / stepGoal) * 100)) : 0;
  const foodValue = hide ? Math.round(proteinG ?? 0) : Math.round(kcal ?? 0);
  const foodTarget = hide ? proteinTargetG ?? 100 : kcalTarget ?? 2000;
  const foodEmpty = foodValue === 0;

  return (
    <View style={{ gap: space.s }}>
      <Reanimated.View style={heroStyle}>
        <Touchable
          label={`${formatCount(steps)} of ${formatCount(stepGoal)} steps${brisk > 0 ? `, ${brisk} brisk minutes` : ''}`}
          onPress={onSteps}
          minSize={160}
          style={{ backgroundColor: t.pp, borderRadius: radius.xxl, ...curve, padding: space.l, gap: space.s }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.pc, alignItems: 'center', justifyContent: 'center' }}>
                <Reanimated.View style={stepIcon}>
                  <Icon name="directions_walk" size={18} color="opc" />
                </Reanimated.View>
              </View>
              <Text variant="bodySmall" color="op" style={{ fontWeight: '700' }}>Steps today</Text>
            </View>
            <View style={{ backgroundColor: t.sc, borderRadius: 99, paddingHorizontal: space.s, paddingVertical: space.xs }}>
              <Text variant="label" color="osc" style={{ fontWeight: '700' }}>{steps > 0 ? `${pct}% of goal` : `Goal ${formatCount(stepGoal)}`}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs }}>
            <CountUp value={steps} variant="display" color="op" tabular duration={1100} format={(n) => formatCount(Math.round(n))} />
            <Text variant="bodySmall" color="op" style={{ opacity: 0.75 }}>of {formatCount(stepGoal)}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 9, marginTop: space.xs }}>
            {days.map((v, i) => (
              <GrowBar key={i} index={i} frac={Math.min(1, v / top)} max={84} color={i === days.length - 1 ? t.sc : t.op} now={i === days.length - 1} faint={v === 0} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            {days.map((_, i) => (
              <Text key={i} variant="label" color="op" style={{ flex: 1, textAlign: 'center', opacity: i === days.length - 1 ? 1 : 0.6 }}>
                {i === days.length - 1 ? 'Today' : ''}
              </Text>
            ))}
          </View>
        </Touchable>
      </Reanimated.View>

      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Touchable
          label={`${weekDone} of ${weekTotal} sessions this week`}
          onPress={onSessions}
          minSize={150}
          style={{ flex: 1, minWidth: 0, backgroundColor: t.pc, borderRadius: radius.xxl, ...curve, padding: space.m, gap: space.s }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="check_circle" size={16} color="p" />
            </View>
            <Text variant="bodySmall" color="opc" style={{ fontWeight: '700' }}>Sessions</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs }}>
            <CountUp value={weekDone} variant="headline" color="opc" tabular duration={900} />
            <Text variant="bodySmall" color="opc" style={{ opacity: 0.75 }}>of {weekTotal}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {weekPills.map((d, i) => (
              <PillCol key={i} index={i} d={d} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {weekPills.map((d, i) => (
              <Text key={i} variant="label" color="opc" style={{ flex: 1, textAlign: 'center', opacity: d.today ? 1 : 0.6 }}>{d.label}</Text>
            ))}
          </View>
        </Touchable>

        <Touchable
          label={hide ? `${foodValue} grams of protein today` : `${foodValue} calories eaten`}
          onPress={onFood}
          minSize={150}
          style={{ flex: 1, minWidth: 0, backgroundColor: t.sc, borderRadius: radius.xxl, ...curve, padding: space.m, gap: space.s }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="restaurant" size={16} color="s" />
            </View>
            <Text variant="bodySmall" color="osc" style={{ fontWeight: '700' }}>{hide ? 'Protein' : 'Food'}</Text>
          </View>
          {foodEmpty ? (
            <Text variant="title" color="osc" style={{ minHeight: 40, textAlignVertical: 'center' }}>Log a meal</Text>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs }}>
              <CountUp value={foodValue} variant="headline" color="osc" tabular duration={1000} format={(n) => formatCount(Math.round(n))} />
              <Text variant="bodySmall" color="osc" style={{ opacity: 0.75 }}>{hide ? 'g' : 'kcal'}</Text>
            </View>
          )}
          <BatteryBar frac={foodTarget > 0 ? foodValue / foodTarget : 0} label={foodEmpty ? '' : formatCount(foodValue)} capLabel={foodTarget > foodValue ? `${formatCount(foodTarget - foodValue)} left` : 'Goal'} tone="s" height={40} delay={450} />
          <Text variant="label" color="osc" style={{ opacity: 0.75 }}>
            {hide ? `of ${formatCount(foodTarget)} g goal` : proteinG ? `${Math.round(proteinG)} g protein` : kcalTarget ? `of ${formatCount(kcalTarget)} kcal` : 'Today'}
          </Text>
        </Touchable>
      </View>
    </View>
  );
}

/** One week pill: short when planned, tall and filled when done, tall outline for today. */
function PillCol({ d, index }: { d: WeekPill; index: number }) {
  const t = useTokens();
  const { reduced } = useMotion();
  const tall = d.done || d.today;
  const h = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    h.value = reduced ? 1 : withDelay(200 + index * 60, withSpring(1, SPRING));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const style = useAnimatedStyle(() => ({ height: 12 + h.value * ((tall ? 46 : 16) - 12) }));
  return (
    <View style={{ flex: 1, height: 46, justifyContent: 'flex-end' }}>
      <Reanimated.View
        style={[
          { borderRadius: 99, backgroundColor: d.done ? t.p : d.today ? 'transparent' : t.p, borderWidth: d.today && !d.done ? 2 : 0, borderColor: t.p, opacity: d.done || d.today ? 1 : d.planned ? 0.3 : 0.14 },
          style,
        ]}
      />
    </View>
  );
}

/** Rest-day illustration: a moon in a soft halo that breathes, and three stars that fade in one by one. */
export function RestMoon() {
  const t = useTokens();
  const reduced = useReducedMotion();
  const [breath] = useState(() => new Animated.Value(0));
  const [stars] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return undefined;
    Animated.timing(stars, { toValue: 1, duration: 1800, delay: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, breath, stars]);
  const halo = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.22] });
  const haloOp = breath.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.2] });
  const star = (lo: number, hi: number) => stars.interpolate({ inputRange: [lo, hi], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View accessible accessibilityLabel="Rest day" style={{ width: 76, height: 76, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: fixed.photo.fg, opacity: haloOp, transform: [{ scale: halo }] }} />
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: fixed.photo.fg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="bedtime" size={28} color="p" />
      </View>
      <Animated.View style={{ position: 'absolute', top: 2, right: 4, opacity: star(0, 0.4) }}>
        <Icon name="auto_awesome" size={12} color="p" />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', top: 14, right: -4, opacity: star(0.3, 0.7) }}>
        <Icon name="auto_awesome" size={9} color="p" />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', top: -2, left: 10, opacity: star(0.6, 1) }}>
        <Icon name="auto_awesome" size={9} color="p" />
      </Animated.View>
    </View>
  );
}
