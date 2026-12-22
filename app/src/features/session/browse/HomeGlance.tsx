// "Today at a glance" on Home: sessions, steps and food as three rings. Each ring fills once and its number counts
// up. The steps icon takes a few steps when it comes in and pops when the goal is reached. The rest-day moon
// breathes slowly (an illustration, so it may loop). Everything is still under reduced motion.

import React, { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Reanimated, { Easing as ReEasing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useShowCalories } from '../../../state/preferences';
import { BatteryBar, CountUp, Icon, Sparkline, Text, Touchable, curve, fixed, radius, space, useMotion, useReducedMotion, useTokens } from '../../../ui';
import { InsightToast, pickInsight } from './InsightToast';
import { MetricTile } from './MetricTile';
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
      <Reanimated.View style={[{ borderRadius: 12, backgroundColor: color, opacity: faint ? 0.28 : 1 }, style]} />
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
  today,
  streakDays,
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
  extra,
}: {
  today: string | null;
  streakDays: number;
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
  /** More rows for the same list, such as sleep and heart rate. */
  extra?: React.ReactNode;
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
          style={{ backgroundColor: t.pp, borderRadius: radius.xxl, ...curve, padding: space.m, paddingTop: space.m, gap: space.s }}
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
              <GrowBar key={i} index={i} frac={Math.min(1, v / top)} max={110} color={i === days.length - 1 ? t.sc : t.op} now={i === days.length - 1} faint={v === 0} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            {days.map((_, i) => (
              i === days.length - 1 ? (
                <Text key={i} variant="labelStrong" color="op" style={{ flex: 1, textAlign: 'center' }}>
                  Today
                </Text>
              ) : (
                <View key={i} style={{ flex: 1 }} />
              )
            ))}
          </View>
        </Touchable>
      </Reanimated.View>

      {today ? (
        <InsightToast
          today={today}
          steps={steps}
          stepsYesterday={stepsWeek[stepsWeek.length - 2] ?? 0}
          stepGoal={stepGoal}
          weekDone={weekDone}
          weekTotal={weekTotal}
          streakDays={streakDays}
        />
      ) : null}
      <Text variant="title" accessibilityRole="header" style={{ marginTop: space.s }}>
        Your day
      </Text>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <MetricTile
          index={0}
          icon="check_circle"
          tone="p"
          label="Sessions"
          value={String(weekDone)}
          count={weekDone}
          unit={`of ${weekTotal}`}
          hint="This week"
          a11y={`${weekDone} of ${weekTotal} sessions this week`}
          onPress={onSessions}
          reached={weekTotal > 0 && weekDone >= weekTotal}
          viz={<WeekDots pills={weekPills} />}
        />
        <MetricTile
          index={1}
          icon="restaurant"
          tone="s"
          label={hide ? 'Protein' : 'Food'}
          value={foodEmpty ? '—' : formatCount(foodValue)}
          count={foodEmpty ? undefined : foodValue}
          unit={foodEmpty ? 'Log a meal' : hide ? 'g' : 'kcal'}
          hint={foodEmpty ? undefined : foodTarget > foodValue ? `${formatCount(foodTarget - foodValue)} ${hide ? 'g ' : ''}left` : 'Goal reached'}
          a11y={hide ? `${foodValue} grams of protein today` : `${foodValue} calories eaten`}
          onPress={onFood}
          reached={foodTarget > 0 && foodValue >= foodTarget}
          viz={<BatteryBar frac={foodTarget > 0 ? foodValue / foodTarget : 0} label="" tone="s" height={28} delay={520} />}
        />
      </View>
      <MetricTile
        index={2}
        icon="trending_up"
        tone="pp"
        label="7-day steps"
        value={stepsWeek.length ? formatCount(Math.round(stepsWeek.reduce((a, v) => a + v, 0) / stepsWeek.length)) : '0'}
        unit="avg / day"
        hint={stepsWeek.length >= 2 && stepsWeek[stepsWeek.length - 1]! > stepsWeek[0]! ? 'Trending up' : 'Your average pace'}
        a11y={`${formatCount(Math.round(stepsWeek.reduce((a, v) => a + v, 0) / Math.max(1, stepsWeek.length)))} average daily steps this week`}
        wide
        viz={<TrendLine values={stepsWeek.length ? stepsWeek : [0, 0, 0, 0, 0, 0, 0]} />}
      />
      {extra}
    </View>
  );
}

/** A full-width line chart for the wide tile. Measures its own width so the line fills the card. */
function TrendLine({ values }: { values: number[] }) {
  const t = useTokens();
  const [w, setW] = React.useState(0);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 60 }}>
      {w > 0 ? <Sparkline values={values} width={w} height={60} tone="p" delay={520} /> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <Text key={i} variant="label" color="op" style={{ opacity: i === values.length - 1 ? 1 : 0.55 }}>
            {d}
          </Text>
        ))}
      </View>
      {/* use t to keep the hook if theme changes shift colours later */}
      <View style={{ display: 'none' }}>{t ? null : null}</View>
    </View>
  );
}

/** Seven small dots for the week, one per day. Today is a bigger ring (outlined when not done, filled when done). */
function WeekDots({ pills }: { pills: WeekPill[] }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
      {pills.map((d, i) => {
        const big = d.today;
        const size = big ? 14 : 8;
        const bg = d.done ? t.p : d.today ? t.el : d.planned ? t.pc : t.c4;
        const border = d.today && !d.done ? t.p : 'transparent';
        return <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: d.today && !d.done ? 2 : 0, borderColor: border }} />;
      })}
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
  const style = useAnimatedStyle(() => ({ height: 8 + h.value * ((tall ? 30 : 12) - 8) }));
  return (
    <View style={{ flex: 1, height: 30, justifyContent: 'flex-end' }}>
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
