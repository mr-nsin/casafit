// "Today at a glance" on Home: sessions, steps and food as three rings. Each ring fills once and its number counts
// up. The steps icon takes a few steps when it comes in and pops when the goal is reached. The rest-day moon
// breathes slowly (an illustration, so it may loop). Everything is still under reduced motion.

import React, { useEffect, useState } from 'react';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';

import { useShowCalories } from '../../../state/preferences';
import { CountUp, DotArc, Icon, Text, Touchable, curve, fixed, radius, space, useMotion, useReducedMotion, useTokens } from '../../../ui';
import { formatCount } from './model';

type Tone = 'p' | 't';

/** One gauge card, after the "Today water" widget: icon bubble and title on top, a dot arc that sweeps in with the number counting up inside it. */
function GaugeCard({
  icon,
  title,
  sub,
  tone,
  value,
  total,
  big,
  caption,
  a11y,
  onPress,
  size,
  delay,
  walk,
}: {
  icon: string;
  title: string;
  sub: string;
  tone: Tone;
  value: number;
  total: number;
  big: number;
  caption: string;
  a11y: string;
  onPress: () => void;
  size: number;
  delay: number;
  walk?: boolean;
}) {
  const t = useTokens();
  const { reduced } = useMotion();
  const [step] = useState(() => new Animated.Value(0));
  const [rise] = useState(() => new Animated.Value(reduced ? 1 : 0));
  const [pop] = useState(() => new Animated.Value(1));
  const reached = total > 0 && value >= total;
  useEffect(() => {
    if (reduced) return;
    Animated.timing(rise, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    if (walk) Animated.timing(step, { toValue: 1, duration: 1500, delay: delay + 500, easing: Easing.linear, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  useEffect(() => {
    if (!reached || reduced) return;
    Animated.sequence([
      Animated.spring(pop, { toValue: 1.06, friction: 4, tension: 180, useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reached, reduced]);
  const rock = step.interpolate({ inputRange: [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1], outputRange: ['0deg', '-14deg', '0deg', '14deg', '0deg', '-14deg', '0deg'] });
  const lift = step.interpolate({ inputRange: [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1], outputRange: [0, -2, 0, -2, 0, -2, 0] });
  const bubble = tone === 't' ? t.tc : t.pc;
  return (
    <Animated.View style={{ flex: size < 150 ? 1 : undefined, opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }, { scale: pop }] }}>
      <Touchable
        label={a11y}
        onPress={onPress}
        minSize={120}
        style={{ backgroundColor: t.el, borderRadius: radius.xxl, ...curve, borderWidth: 1, borderColor: t.edge, padding: space.m, gap: space.s, minWidth: 0 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: bubble, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ transform: [{ translateY: lift }, { rotate: rock }] }}>
              <Icon name={icon} size={18} color={tone} />
            </Animated.View>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="bodySmall" style={{ fontWeight: '700' }} numberOfLines={1}>{title}</Text>
            <Text variant="label" color="osv" numberOfLines={1}>{sub}</Text>
          </View>
        </View>
        <View style={{ alignItems: 'center' }}>
          <DotArc
            value={value}
            max={total}
            size={size}
            rings={size >= 150 ? 5 : 4}
            tone={tone}
            delay={delay + 150}
            a11yLabel=""
            center={<CountUp value={big} variant={size >= 150 ? 'display' : 'headline'} tabular duration={1100} format={(n) => formatCount(Math.round(n))} />}
          />
        </View>
        <Text variant="bodySmall" color="osv" style={{ textAlign: 'center' }}>{caption}</Text>
      </Touchable>
    </Animated.View>
  );
}

export function GlanceTiles({
  weekDone,
  weekTotal,
  steps,
  brisk,
  stepGoal,
  kcal,
  kcalTarget,
  proteinG,
  onSessions,
  onSteps,
  onFood,
}: {
  weekDone: number;
  weekTotal: number;
  steps: number;
  brisk: number;
  stepGoal: number;
  kcal: number | null;
  kcalTarget: number | null;
  proteinG: number | null;
  onSessions: () => void;
  onSteps: () => void;
  onFood: () => void;
}) {
  const { width } = useWindowDimensions();
  const hide = !useShowCalories();
  const small = Math.max(120, Math.min(170, Math.floor((width - space.l * 2 - space.s) / 2 - space.m * 2)));
  const big = Math.min(260, width - space.l * 2 - space.m * 2);
  const food = hide
    ? { value: proteinG ?? 0, total: 100, big: Math.round(proteinG ?? 0), caption: 'g protein today', a11y: `${Math.round(proteinG ?? 0)} grams of protein today`, sub: 'Protein' }
    : { value: kcal ?? 0, total: kcalTarget ?? 2000, big: Math.round(kcal ?? 0), caption: (kcal ?? 0) === 0 ? 'Log a meal' : kcalTarget ? `of ${formatCount(kcalTarget)} kcal` : 'kcal eaten', a11y: `${Math.round(kcal ?? 0)} calories eaten`, sub: kcalTarget ? `Goal ${formatCount(kcalTarget)}` : 'Today' };
  return (
    <View style={{ gap: space.s }}>
      <GaugeCard
        icon="directions_walk"
        title="Steps"
        sub={`Goal ${formatCount(stepGoal)}`}
        tone="t"
        walk
        size={big}
        delay={0}
        value={steps}
        total={stepGoal}
        big={steps}
        caption={steps > 0 ? `of ${formatCount(stepGoal)} steps` : `Goal ${formatCount(stepGoal)} steps`}
        a11y={`${formatCount(steps)} of ${formatCount(stepGoal)} steps${brisk > 0 ? `, ${brisk} brisk minutes` : ''}`}
        onPress={onSteps}
      />
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <GaugeCard
          icon="check_circle"
          title="Sessions"
          sub="This week"
          tone="p"
          size={small}
          delay={140}
          value={weekDone}
          total={weekTotal}
          big={weekDone}
          caption={weekDone > 0 ? `of ${weekTotal} sessions` : `${weekTotal} planned this week`}
          a11y={`${weekDone} of ${weekTotal} sessions this week`}
          onPress={onSessions}
        />
        <GaugeCard icon="restaurant" title={hide ? 'Protein' : 'Food'} sub={food.sub} tone="p" size={small} delay={280} value={food.value} total={food.total} big={food.big} caption={food.caption} a11y={food.a11y} onPress={onFood} />
      </View>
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
