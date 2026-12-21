// "Health today" on Home: calorie burn, sleep and heart rate. Calories are an estimate from today's workouts and
// steps. Sleep and heart rate are read from Health Connect on this phone, only after the person agrees; nothing
// is stored or sent. Without that, one calm card explains it and offers to connect. No fake numbers in release.

import React, { useCallback, useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Defs, LinearGradient, Polyline, Rect, Stop } from 'react-native-svg';

import { useTodayExtras } from './hooks';
import { useConsent } from '../../../state/consent';
import {
  createSampleVitals,
  getVitals,
  type HeartDay,
  type SleepNight,
  type VitalsPermissionState,
  type VitalsReading,
} from '../../../services/vitals';
import { CountUp, Icon, Text, TextButton, Touchable, curve, radius, space, useMotion, useTokens } from '../../../ui';

const KCAL_PER_STEP = 0.04;
const KCAL_PER_WORKOUT_MIN = 6;
const KCAL_GOAL = 350;

/** A rough burn for today. Labelled as an estimate everywhere it is shown. */
export const estimateBurn = (steps: number, workoutMin: number): number =>
  Math.round(steps * KCAL_PER_STEP + workoutMin * KCAL_PER_WORKOUT_MIN);

export const hoursAndMinutes = (min: number): string => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;

type VitalsState = { perm: VitalsPermissionState; reading: VitalsReading | null; sample: boolean };

export function useVitals(): VitalsState & { connect: () => Promise<void>; trySample: () => void; busy: boolean } {
  const [state, setState] = useState<VitalsState>({ perm: 'unknown', reading: null, sample: false });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (sample: boolean) => {
    const svc = sample ? createSampleVitals() : getVitals();
    const perm = await svc.getPermissionState();
    const allowed = sample || useConsent.getState().has('vitals');
    const reading = perm === 'granted' && allowed ? await svc.readToday(Date.now()) : null;
    setState({ perm: perm === 'granted' && !allowed ? 'needs_consent' : perm, reading, sample });
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load(state.sample).catch(() => undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [load]),
  );
  return {
    ...state,
    busy,
    trySample: () => void load(true).catch(() => undefined),
    connect: async () => {
      setBusy(true);
      try {
        // Order matters (DPDP): the consent record is written first, then the OS prompt appears.
        if (!useConsent.getState().has('vitals')) await useConsent.getState().record('vitals', true, 'permission_primer');
        const perm = await getVitals().requestPermission();
        if (perm === 'granted') await load(false);
        else setState((s) => ({ ...s, perm }));
      } finally {
        setBusy(false);
      }
    },
  };
}

// ---- pieces -------------------------------------------------------------------------------

function CardHead({ icon, title, sub, tone }: { icon: string; title: string; sub?: string; tone: 'pc' | 'tc' | 'sc' }) {
  const t = useTokens();
  const ink = tone === 'pc' ? 'p' : tone === 'tc' ? 't' : 's';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t[tone], alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="title">{title}</Text>
        {sub ? (
          <Text variant="bodySmall" color="osv">
            {sub}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** A bar that grows from its base, one after the other. */
function RiseBar({ index, height, max, color }: { index: number; height: number; max: number; color: string }) {
  const { timing } = useMotion();
  const [grow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    timing(grow, { toValue: 1, duration: 480, delay: 120 + index * 28, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const h = Math.max(6, Math.round(height * max));
  return (
    <View style={{ flex: 1, height: max, justifyContent: 'flex-end', alignItems: 'center' }}>
      <Animated.View style={{ width: 6, height: h, borderRadius: 3, backgroundColor: color, transformOrigin: 'bottom', transform: [{ scaleY: grow }] }} />
    </View>
  );
}

function CalorieCard({ kcal }: { kcal: number }) {
  const t = useTokens();
  const { timing } = useMotion();
  const pct = Math.min(1, kcal / KCAL_GOAL);
  const [fill] = useState(() => new Animated.Value(0));
  const [w, setW] = useState(0);
  useEffect(() => {
    timing(fill, { toValue: pct, duration: 800, useNativeDriver: false }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pct]);
  const knob = fill.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, w - 28)] });
  return (
    <View accessible accessibilityLabel={`Calorie burn, about ${kcal} of ${KCAL_GOAL} calories, an estimate`} style={{ ...cardStyle(t), padding: space.l, gap: space.m }}>
      <CardHead icon="whatshot" title="Calorie burn" sub="Estimated from workouts and steps" tone="tc" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <Text variant="label" color="osv">
            Burned
          </Text>
          <CountUp value={kcal} variant="headline" tabular />
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="label" color="osv">
            Goal
          </Text>
          <Text variant="headline" color="osv" tabular>
            {KCAL_GOAL}
          </Text>
        </View>
      </View>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 28, justifyContent: 'center' }}>
        <View style={{ height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: t.c3 }}>
          {w > 0 ? (
            <Animated.View style={{ width: fill.interpolate({ inputRange: [0, 1], outputRange: [0, w] }), height: 10, overflow: 'hidden' }}>
              <Svg width={w} height={10}>
                <Defs>
                  <LinearGradient id="burn" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={t.p} />
                    <Stop offset="1" stopColor={t.s} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={w} height={10} fill="url(#burn)" />
              </Svg>
            </Animated.View>
          ) : null}
        </View>
        <Animated.View style={{ position: 'absolute', left: 0, transform: [{ translateX: knob }], width: 28, height: 28, borderRadius: 14, backgroundColor: t.s, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="whatshot" size={16} color="op" />
        </Animated.View>
      </View>
    </View>
  );
}

function SleepCard({ sleep }: { sleep: SleepNight | null }) {
  const t = useTokens();
  return (
    <View accessible accessibilityLabel={sleep ? `Sleep, ${hoursAndMinutes(sleep.asleepMin)}` : 'Sleep, nothing recorded last night'} style={{ ...cardStyle(t), flex: 1, padding: space.m, gap: space.s }}>
      <CardHead icon="bedtime" title="Sleep" tone="pc" />
      {sleep ? (
        <>
          <Text variant="headline" tabular>
            {hoursAndMinutes(sleep.asleepMin)}
          </Text>
          <View style={{ flexDirection: 'row', height: 56 }}>
            {sleep.bars.map((b, i) => (
              <RiseBar key={i} index={i} height={0.25 + 0.75 * b} max={56} color={b > 0.8 ? t.p : b > 0.4 ? t.s : t.ol} />
            ))}
          </View>
        </>
      ) : (
        <Text variant="bodySmall" color="osv">
          Nothing recorded last night.
        </Text>
      )}
    </View>
  );
}

function HeartCard({ heart }: { heart: HeartDay | null }) {
  const t = useTokens();
  const [w, setW] = useState(0);
  const pts = heart?.points ?? [];
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const line = w > 0 && pts.length > 1 ? pts.map((p, i) => `${(i / (pts.length - 1)) * w},${44 - ((p - lo) / Math.max(1, hi - lo)) * 38 - 3}`).join(' ') : '';
  return (
    <View accessible accessibilityLabel={heart ? `Heart rate, ${heart.latestBpm} beats per minute, today ${heart.minBpm} to ${heart.maxBpm}` : 'Heart rate, nothing recorded today'} style={{ ...cardStyle(t), flex: 1, padding: space.m, gap: space.s }}>
      <CardHead icon="monitor_heart" title="Heart rate" tone="sc" />
      {heart ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.xs }}>
            <CountUp value={heart.latestBpm} variant="headline" tabular />
            <Text variant="bodySmall" color="osv" style={{ paddingBottom: 3 }}>
              bpm
            </Text>
          </View>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 44 }}>
            {line ? (
              <Svg width={w} height={44}>
                <Polyline points={line} fill="none" stroke={t.s} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            ) : null}
          </View>
          <Text variant="label" color="osv" tabular>
            Today {heart.minBpm} to {heart.maxBpm}
          </Text>
        </>
      ) : (
        <Text variant="bodySmall" color="osv">
          Nothing recorded today.
        </Text>
      )}
    </View>
  );
}

function ConnectCard({ perm, busy, onConnect, onSample, onSettings }: { perm: VitalsPermissionState; busy: boolean; onConnect: () => void; onSample: () => void; onSettings: () => void }) {
  const t = useTokens();
  const blocked = perm === 'denied_permanent';
  const none = perm === 'unavailable';
  const sub = none
    ? 'Health Connect is not on this phone'
    : blocked
      ? 'Access is off. Open settings to turn it on'
      : 'Last night’s sleep and today’s heart rate. Stays on this phone';
  return (
    <View style={{ gap: space.xs }}>
      <Touchable
        label={blocked ? 'Open Health Connect settings' : 'Connect sleep and heart rate'}
        onPress={blocked ? onSettings : onConnect}
        disabled={none || busy}
        style={{ ...cardStyle(t), padding: space.m, flexDirection: 'row', alignItems: 'center', gap: space.m }}
      >
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.sc, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="monitor_heart" size={22} color="osc" />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="title">Sleep and heart rate</Text>
          <Text variant="bodySmall" color="osv">{sub}</Text>
        </View>
        {none ? null : <Icon name="chevron_right" size={22} color="osv" />}
      </Touchable>
      {__DEV__ ? <TextButton label="Try sample data (debug build)" onPress={onSample} /> : null}
    </View>
  );
}

const cardStyle = (t: ReturnType<typeof useTokens>) =>
  ({ borderRadius: radius.xxl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv }) as const;

export function HealthSection({ today, workoutMin }: { today: string; workoutMin: number }) {
  const steps = useTodayExtras(today).steps?.steps ?? 0;
  const v = useVitals();
  if (v.perm === 'unknown') return null;
  const connected = v.perm === 'granted' && v.reading;
  return (
    <View style={{ gap: space.s }}>
      <Text variant="title" accessibilityRole="header">
        Health today{v.sample ? ' (sample data)' : ''}
      </Text>
      {estimateBurn(steps, workoutMin) > 0 ? <CalorieCard kcal={estimateBurn(steps, workoutMin)} /> : null}
      {connected ? (
        <View style={{ flexDirection: 'row', gap: space.s }}>
          <SleepCard sleep={v.reading!.sleep} />
          <HeartCard heart={v.reading!.heart} />
        </View>
      ) : (
        <ConnectCard perm={v.perm} busy={v.busy} onConnect={() => void v.connect()} onSample={v.trySample} onSettings={() => void getVitals().openSystemSettings()} />
      )}
    </View>
  );
}
