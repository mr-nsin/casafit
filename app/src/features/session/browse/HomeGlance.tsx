// "Today at a glance" on Home: sessions, steps and food as three rings. Each ring fills once and its number counts
// up. The steps icon takes a few steps when it comes in and pops when the goal is reached. The rest-day moon
// breathes slowly (an illustration, so it may loop). Everything is still under reduced motion.

import React, { useEffect } from 'react';
import { View } from 'react-native';
import Reanimated, { Easing as ReEasing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useShowCalories } from '../../../state/preferences';
import { BatteryBar, CountUp, Grain, Icon, Sparkline, Text, Touchable, curve, radius, space, useMotion, useTokens } from '../../../ui';
import { InsightToast } from './InsightToast';
import { CoachBar } from './CoachBar';
import { MacroDots } from './MacroDots';
import { MetricTile } from './MetricTile';
import { WaterTile, useWater } from './WaterTile';
import { ReelCards } from './ReelCards';
import { WeekPhotos } from './WeekPhotos';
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
    <View style={{ flex: 1, height: max, justifyContent: 'flex-end', alignItems: 'center' }}>
      <Reanimated.View style={[{ width: 14, borderRadius: 7, backgroundColor: color, opacity: faint ? 0.28 : 0.9 }, style]} />
    </View>
  );
}

/** One weekday letter for the day `offset` days from `today` (a yyyy-mm-dd string); blank when there is no date. */
function weekdayLetter(today: string | null, offset: number): string {
  if (!today) return '';
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return 'SMTWTFS'.charAt(d.getUTCDay());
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
  const [water] = useWater(today);

  return (
    <View style={{ gap: space.s }}>
      <Reanimated.View style={heroStyle}>
        <Touchable
          label={`${formatCount(steps)} of ${formatCount(stepGoal)} steps${brisk > 0 ? `, ${brisk} brisk minutes` : ''}`}
          onPress={onSteps}
          minSize={160}
          style={{ backgroundColor: t.pp, borderRadius: radius.xxl, ...curve, overflow: 'hidden', padding: space.m, paddingTop: space.m, gap: space.s }}
        >
          <Grain strength={0.3} />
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
          <View style={{ flexDirection: 'row', marginTop: space.xs }}>
            {days.map((v, i) => (
              <GrowBar key={i} index={i} frac={Math.min(1, v / top)} max={64} color={i === days.length - 1 ? t.sc : t.op} now={i === days.length - 1} faint={v === 0} />
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            {days.map((_, i) => (
              <Text key={i} variant="label" color="op" style={{ flex: 1, textAlign: 'center', opacity: i === days.length - 1 ? 1 : 0.6, fontWeight: i === days.length - 1 ? '700' : '400' }}>
                {weekdayLetter(today, i - (days.length - 1))}
              </Text>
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
      <CoachBar hour={new Date().getHours()} steps={steps} stepGoal={stepGoal} water={water} doneToday={weekPills.some((p) => p.today && p.done)} restDay={weekPills.some((p) => p.today && !p.planned && !p.done)} />
      <Text variant="title" accessibilityRole="header" style={{ marginTop: space.s }}>
        Your day
      </Text>
      <MetricTile
        index={1}
        icon="restaurant"
        tone="s"
        label={hide ? 'Protein' : 'Food'}
        value={foodEmpty ? '—' : formatCount(foodValue)}
        count={foodEmpty ? undefined : foodValue}
        unit={foodEmpty ? 'Log a meal' : hide ? 'g' : 'kcal'}
        hint={foodEmpty ? undefined : foodTarget > foodValue ? `${formatCount(foodTarget - foodValue)} ${hide ? 'g ' : ''}left` : 'Goal reached'}
        wide
        a11y={hide ? `${foodValue} grams of protein today` : `${foodValue} calories eaten`}
        onPress={onFood}
        reached={foodTarget > 0 && foodValue >= foodTarget}
        viz={
          <>
            <BatteryBar frac={foodTarget > 0 ? foodValue / foodTarget : 0} label="" tone="s" height={28} delay={520} />
            <MacroDots proteinG={proteinG ?? 0} targetG={proteinTargetG ?? 0} tone="osc" />
          </>
        }
      />
      <WaterTile today={today} index={2} />
      <MetricTile
        index={3}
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
      <MetricTile
        index={4}
        icon="check_circle"
        tone="p"
        label="Your week"
        value={String(weekDone)}
        unit={`of ${weekTotal} sessions`}
        a11y={`${weekDone} of ${weekTotal} sessions this week`}
        wide
        viz={<WeekPhotos pills={weekPills} />}
      />
      <ReelCards
        chapters={[
          { key: 'move', kicker: 'Move', value: String(weekDone), unit: `of ${weekTotal} sessions`, line: weekDone >= weekTotal && weekTotal > 0 ? 'Every session in. Rest well.' : 'Each one counts, however short.', photo: require('../../../../assets/photos/squat.jpg') },
          { key: 'streak', kicker: 'Streak', value: String(streakDays), unit: streakDays === 1 ? 'day' : 'days', line: streakDays > 0 ? 'Showing up adds up.' : 'Start one today. Fifteen minutes is enough.', photo: require('../../../../assets/photos/yoga.jpg') },
          { key: 'walk', kicker: 'Walk', value: formatCount(stepsWeek.reduce((a, v) => a + v, 0)), unit: 'steps this week', line: 'Walking counts on rest days too.', photo: require('../../../../assets/photos/stretch.jpg') },
        ]}
      />
      {extra}
    </View>
  );
}

/** A full-width line chart for the wide tile. Measures its own width so the line fills the card. */
function TrendLine({ values }: { values: number[] }) {
  const [w, setW] = React.useState(0);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <View style={{ height: 60 }}>{w > 0 ? <Sparkline values={values} width={w} height={60} tone="p" delay={520} /> : null}</View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <Text key={i} variant="label" color="op" style={{ opacity: i === values.length - 1 ? 1 : 0.55 }}>
            {d}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** Seven small dots for the week, one per day. Today is a bigger ring (outlined when not done, filled when done). */
