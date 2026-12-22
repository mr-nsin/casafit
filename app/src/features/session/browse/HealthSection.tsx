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
import { MetricRow } from './MetricRow';
import { BatteryBar, TextButton, useMotion, useTokens } from '../../../ui';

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
  return (
    <>
      {connected ? (
        <>
          <MetricRow
            icon="bedtime"
            tone="p"
            label={`Sleep last night${v.sample ? ' (sample)' : ''}`}
            value={sleep ? hoursAndMinutes(sleep.asleepMin) : 'No data'}
            a11y={sleep ? `Sleep, ${hoursAndMinutes(sleep.asleepMin)}` : 'Sleep, nothing recorded last night'}
            viz={
              sleep ? (
                <View style={{ flexDirection: 'row', gap: 3, height: 32, alignItems: 'flex-end' }}>
                  {groupBars(sleep.bars, 9).map((b, i) => (
                    <RiseBar key={i} index={i} height={0.3 + 0.7 * b} max={32} color={b > 0.6 ? t.p : t.pc} />
                  ))}
                </View>
              ) : undefined
            }
          />
          <MetricRow
            icon="monitor_heart"
            tone="s"
            label="Heart rate"
            value={heart ? String(heart.latestBpm) : 'No data'}
            unit={heart ? 'bpm' : undefined}
            hint={heart ? `Low ${heart.minBpm} · Peak ${heart.maxBpm}` : undefined}
            a11y={heart ? `Heart rate, ${heart.latestBpm} beats per minute, today ${heart.minBpm} to ${heart.maxBpm}` : 'Heart rate, nothing recorded today'}
            viz={
              heart ? (
                <BatteryBar
                  frac={heart.maxBpm > heart.minBpm ? (heart.latestBpm - heart.minBpm) / (heart.maxBpm - heart.minBpm) : 0.5}
                  minFrac={0.2}
                  label=""
                  tone="s"
                  height={30}
                />
              ) : undefined
            }
          />
        </>
      ) : (
        <MetricRow
          icon="monitor_heart"
          tone="t"
          label="Sleep and heart rate"
          value="Connect"
          hint={v.perm === 'unavailable' ? 'Health Connect is not on this phone' : 'Stays on this phone'}
          a11y="Connect sleep and heart rate"
          onPress={v.perm === 'unavailable' ? undefined : v.perm === 'denied_permanent' ? () => void getVitals().openSystemSettings() : () => void v.connect()}
        />
      )}
      {burn > 0 ? (
        <MetricRow
          icon="whatshot"
          tone="s"
          label="Calories burned (estimate)"
          value={formatBurn(burn)}
          unit="kcal"
          a11y={`Calorie burn, about ${burn} calories, an estimate`}
          viz={<BatteryBar frac={burn / KCAL_GOAL} label="" tone="s" height={30} />}
        />
      ) : null}
      {__DEV__ && !connected ? <TextButton label="Try sample data (debug build)" onPress={v.trySample} /> : null}
    </>
  );
}

function formatBurn(n: number): string {
  return String(n);
}
