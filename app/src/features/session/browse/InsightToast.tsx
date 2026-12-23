// A quiet one-line nudge that drops in once a day, after the "Great Progress!" toast in the reference video. It picks
// what it has to say from what it knows (goal reached > 7-day trend up > beat yesterday > streak) and says nothing
// when there is nothing good to say. Dismissed with a tap on the X; re-appears tomorrow if there is a new reason.

import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Icon, Text, Touchable, curve, radius, space, useMotion, useTokens } from '../../../ui';
import { getRepositories } from '../../../state/storage';
import { formatCount } from './model';

const KEY = 'insight.dismissed';

// Remembered across restarts in the preferences repository; the in-memory copy keeps the first paint synchronous.
let cached: string | null = null;
let loaded = false;

function read(): string | null {
  return cached;
}
function write(v: string): void {
  cached = v;
  try {
    void getRepositories().prefs.set(KEY, v);
  } catch {
    /* storage not ready: the in-memory copy still holds for this run */
  }
}
async function load(): Promise<string | null> {
  if (loaded) return cached;
  try {
    const raw = await getRepositories().prefs.get(KEY);
    if (raw) cached = raw;
  } catch {
    /* ignore */
  }
  loaded = true;
  return cached;
}

export interface InsightInput {
  today: string;
  steps: number;
  stepsYesterday: number;
  stepGoal: number;
  weekDone: number;
  weekTotal: number;
  streakDays: number;
}

/** Pick the one line to show, or null when nothing is worth saying. */
export function pickInsight(i: InsightInput): { icon: string; title: string; body: string; tone: 'p' | 's' | 't' } | null {
  if (i.stepGoal > 0 && i.steps >= i.stepGoal) return { icon: 'emoji_events', title: 'Goal reached', body: `${formatCount(i.steps)} steps today. Nice.`, tone: 's' };
  if (i.streakDays >= 3) return { icon: 'local_fire_department', title: `${i.streakDays}-day streak`, body: 'Showing up adds up.', tone: 's' };
  if (i.stepsYesterday > 0 && i.steps > i.stepsYesterday + 500) return { icon: 'trending_up', title: 'Ahead of yesterday', body: `${formatCount(i.steps - i.stepsYesterday)} more steps so far.`, tone: 'p' };
  if (i.weekTotal > 0 && i.weekDone === i.weekTotal) return { icon: 'auto_awesome', title: 'Week done', body: 'All sessions in. Rest well.', tone: 't' };
  return null;
}

export function InsightToast(props: InsightInput) {
  const t = useTokens();
  const { reduced } = useMotion();
  const insight = pickInsight(props);
  const [dismissed, setDismissed] = useState<string | null>(() => read());
  useEffect(() => {
    let live = true;
    void load().then((v) => {
      if (live && v) setDismissed(v);
    });
    return () => {
      live = false;
    };
  }, []);
  const show = insight && dismissed !== props.today;
  const drop = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!show) return;
    drop.value = reduced ? 1 : withSpring(1, { damping: 14, stiffness: 160, mass: 0.7 });
  }, [show, reduced, drop]);
  const style = useAnimatedStyle(() => ({ opacity: drop.value, transform: [{ translateY: (1 - drop.value) * -18 }] }));
  if (!show || !insight) return null;
  const bg = insight.tone === 'p' ? t.pc : insight.tone === 's' ? t.sc : t.tc;
  const ink = insight.tone;
  return (
    <Reanimated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.m,
          backgroundColor: bg,
          borderRadius: radius.xxl,
          ...curve,
          padding: space.m,
        },
        style,
      ]}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={insight.icon} size={22} color={ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="labelStrong" color={ink === 'p' ? 'opc' : ink === 's' ? 'osc' : 'otc'}>
          {insight.title}
        </Text>
        <Text variant="bodySmall" color={ink === 'p' ? 'opc' : ink === 's' ? 'osc' : 'otc'}>
          {insight.body}
        </Text>
      </View>
      <Touchable
        label="Dismiss"
        onPress={() => {
          write(props.today);
          setDismissed(props.today);
        }}
        minSize={36}
        style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="close" size={18} color={ink} />
      </Touchable>
    </Reanimated.View>
  );
}
