// An earned nudge, not an ad: it only appears once someone has shown up (a 3-day streak or 3 sessions this week),
// and what it offers is something they get for free first, a form check. Pro is the second line. Dismissed for the day,
// remembered across restarts, never shown to Pro accounts or to anyone with no checks left to give away.

import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { getRepositories } from '../../../state/storage';
import { useAuth } from '../../../state/auth';
import { Grain, Icon, Text, Touchable, curve, radius, space, useTokens } from '../../../ui';

const KEY = 'nudge.pro.dismissed';

export const nudgeEarned = (i: { streakDays: number; weekDone: number }): boolean => i.streakDays >= 3 || i.weekDone >= 3;

export function ProNudge({ today, streakDays, weekDone, onOpen }: { today: string; streakDays: number; weekDone: number; onOpen: () => void }) {
  const t = useTokens();
  const left = useAuth((s) => s.freeChecksRemaining);
  const pro = useAuth((s) => s.pro.active);
  const [dismissed, setDismissed] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.resolve()
      .then(() => getRepositories().prefs.get(KEY))
      .then((v) => {
        if (live && v) setDismissed(v);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  if (pro || left <= 0 || !nudgeEarned({ streakDays, weekDone }) || dismissed === today) return null;
  const why = streakDays >= 3 ? `${streakDays} days in a row` : `${weekDone} sessions this week`;
  return (
    <View style={{ backgroundColor: t.tc, borderRadius: radius.xxl, ...curve, overflow: 'hidden', marginBottom: space.s, flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.m }}>
      <Grain strength={0.4} />
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="photo_camera" size={22} color="otc" />
      </View>
      <Touchable label={`You earned a form check, ${why}. ${left} free left.`} onPress={onOpen} minSize={48} style={{ flex: 1 }}>
        <Text variant="labelStrong" color="otc">
          You earned a form check
        </Text>
        <Text variant="bodySmall" color="otc" style={{ opacity: 0.8 }} tabular>
          {why}. {left} free, on us.
        </Text>
      </Touchable>
      <Touchable
        label="Dismiss"
        onPress={() => {
          setDismissed(today);
          try {
            void getRepositories().prefs.set(KEY, today);
          } catch {
            /* the day's dismissal still holds in memory */
          }
        }}
        minSize={44}
        style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="close" size={18} color="otc" />
      </Touchable>
    </View>
  );
}
