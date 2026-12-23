// "Health today" on Home: calorie burn, sleep and heart rate. Calories are an estimate from today's workouts and
// steps. Sleep and heart rate are read from Health Connect on this phone, only after the person agrees; nothing
// is stored or sent. Without that, one calm card explains it and offers to connect. No fake numbers in release.

import React, { useCallback, useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useTodayExtras } from './hooks';
import { useConsent } from '../../../state/consent';
import {
  createSampleVitals,
  getVitals,
  type VitalsPermissionState,
  type VitalsReading,
} from '../../../services/vitals';
import { MetricTile } from './MetricTile';
import { BatteryBar, TextButton, space, useMotion, useTokens } from '../../../ui';

const KCAL_PER_STEP = 0.04;
const KCAL_PER_WORKOUT_MIN = 6;
const KCAL_GOAL = 350;

/** A rough burn for today. Labelled as an estimate everywhere it is shown. */
export const estimateBurn = (steps: number, workoutMin: number): number =>
  Math.round(steps * KCAL_PER_STEP + workoutMin * KCAL_PER_WORKOUT_MIN);

export const hoursAndMinutes = (min: number): string => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;

type VitalsState = { perm: VitalsPermissionState; reading: VitalsReading | null; sample: boolean };

export function useVitals(): VitalsState & { connect: () => Promise<void>; trySample: () => void; resetSample: () => void; busy: boolean } {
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
    resetSample: () => void load(false).catch(() => undefined),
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
      <Animated.View style={{ width: '100%', height: h, borderRadius: 8, backgroundColor: color, transformOrigin: 'bottom', transform: [{ scaleY: grow }] }} />
    </View>
  );
}


/** Averages a long series into n groups so the bars read as a few strong shapes, not noise. */
function groupBars(bars: number[], n: number): number[] {
  if (bars.length <= n) return bars;
  return Array.from({ length: n }, (_, i) => {
    const from = Math.floor((i * bars.length) / n);
    const to = Math.max(from + 1, Math.floor(((i + 1) * bars.length) / n));
    const part = bars.slice(from, to);
    return part.reduce((a, v) => a + v, 0) / part.length;
  });
}





/** Sleep and heart rate as rows of the Today list (or one slim row to connect). Same row as sessions and food. */
export function HealthRows({ today, workoutMin }: { today: string; workoutMin: number }) {
  const t = useTokens();
  const steps = useTodayExtras(today).steps?.steps ?? 0;
  const v = useVitals();
  if (v.perm === 'unknown') return null;
  const connected = v.perm === 'granted' && v.reading;
  const burn = estimateBurn(steps, workoutMin);
  const sleep = connected ? v.reading!.sleep : null;
  const heart = connected ? v.reading!.heart : null;
  if (!connected) {
    return (
      <>
        <MetricTile
          index={3}
          icon="monitor_heart"
          tone="t"
          label="Sleep · Heart"
          value="Connect"
          hint={v.perm === 'unavailable' ? 'Health Connect not on this phone' : 'Stays on this phone'}
          a11y="Connect sleep and heart rate"
          wide
          onPress={v.perm === 'unavailable' ? undefined : v.perm === 'denied_permanent' ? () => void getVitals().openSystemSettings() : () => void v.connect()}
        />
        {__DEV__ ? <TextButton label="Try sample data (debug build)" onPress={v.trySample} /> : null}
      </>
    );
  }
  return (
    <>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <MetricTile
          index={3}
          icon="bedtime"
          tone="p"
          label={v.sample ? 'Sleep (sample)' : 'Sleep'}
          value={sleep ? hoursAndMinutes(sleep.asleepMin) : '—'}
          hint={sleep ? 'Last night' : 'Nothing recorded'}
          a11y={sleep ? `Sleep, ${hoursAndMinutes(sleep.asleepMin)}` : 'Sleep, nothing recorded last night'}
          viz={
            sleep ? (
              <View style={{ flexDirection: 'row', gap: 4, height: 36, alignItems: 'flex-end' }}>
                {groupBars(sleep.bars, 9).map((b, i) => (
                  <RiseBar key={i} index={i} height={0.3 + 0.7 * b} max={36} color={b > 0.6 ? t.p : t.pc} />
                ))}
              </View>
            ) : undefined
          }
        />
        <MetricTile
          index={4}
          icon="monitor_heart"
          tone="s"
          label="Heart rate"
          value={heart ? String(heart.latestBpm) : '—'}
          unit={heart ? 'bpm' : undefined}
          hint={heart ? `Low ${heart.minBpm} · Peak ${heart.maxBpm}` : undefined}
          a11y={heart ? `Heart rate, ${heart.latestBpm} beats per minute, today ${heart.minBpm} to ${heart.maxBpm}` : 'Heart rate, nothing recorded today'}
          viz={
            heart ? (
              <BatteryBar
                frac={heart.maxBpm > heart.minBpm ? (heart.latestBpm - heart.minBpm) / (heart.maxBpm - heart.minBpm) : 0.5}
                minFrac={0.22}
                label=""
                tone="s"
                height={28}
              />
            ) : undefined
          }
        />
      </View>
      {burn > 0 ? (
        <MetricTile
          index={5}
          icon="whatshot"
          tone="pp"
          label="Calories burned"
          value={String(burn)}
          unit="kcal"
          hint="Estimate · workouts + steps"
          a11y={`Calorie burn, about ${burn} calories, an estimate`}
          wide
          viz={<BatteryBar frac={burn / KCAL_GOAL} label="" tone="s" height={28} />}
        />
      ) : null}
      {__DEV__ ? <TextButton label="Reset sample" onPress={v.resetSample} /> : null}
    </>
  );
}

function formatBurn(n: number): string {
  return String(n);
}
