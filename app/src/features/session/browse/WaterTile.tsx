// Water as eight small glasses. Tap the next one to fill it, tap the last filled one to take it back. The count is kept
// per day on the phone (preferences store) and nothing is judged: no goal alarm, no red.

import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { getRepositories } from '../../../state/storage';
import { Icon, Touchable, useTokens } from '../../../ui';
import { MetricTile } from './MetricTile';

const GLASSES = 8;
const keyFor = (today: string): string => `water.${today}`;

export function useWater(today: string | null): [number, (n: number) => void] {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!today) return undefined;
    let live = true;
    void Promise.resolve()
      .then(() => getRepositories().prefs.get(keyFor(today)))
      .then((v) => {
        if (live && v) setN(Math.max(0, Math.min(GLASSES, Number(v) || 0)));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [today]);
  const set = useCallback(
    (next: number) => {
      const v = Math.max(0, Math.min(GLASSES, next));
      setN(v);
      if (!today) return;
      try {
        void getRepositories().prefs.set(keyFor(today), String(v));
      } catch {
        /* kept in memory for this run */
      }
    },
    [today],
  );
  return [n, set];
}

export function WaterTile({ today, index }: { today: string | null; index: number }) {
  const t = useTokens();
  const [n, setN] = useWater(today);
  return (
    <MetricTile
      index={index}
      icon="water_drop"
      tone="p"
      label="Water"
      value={String(n)}
      unit={`of ${GLASSES} glasses`}
      hint={n >= GLASSES ? 'All eight. Lovely.' : undefined}
      a11y={`${n} of ${GLASSES} glasses of water today`}
      wide
      reached={n >= GLASSES}
      viz={
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {Array.from({ length: GLASSES }, (_, i) => {
            const filled = i < n;
            return (
              <Touchable
                key={i}
                label={filled ? (i === n - 1 ? 'Remove a glass' : `Glass ${i + 1}, filled`) : i === n ? 'Add a glass' : `Glass ${i + 1}`}
                onPress={() => setN(i === n - 1 ? n - 1 : i === n ? n + 1 : i + 1)}
                minSize={44}
                style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' }}
              >
                <View style={{ width: 26, height: 32, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? t.pc : t.el }}>
                  <Icon name="water_drop" size={15} color={filled ? 'p' : 'osv'} />
                </View>
              </Touchable>
            );
          })}
        </View>
      }
    />
  );
}
