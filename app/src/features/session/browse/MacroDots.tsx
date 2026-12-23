// Protein as ten dots that fill toward today's target, under the Food tile's bar. Grams are in the label, so the dots are
// only a picture. Never shows when there is no target or nothing logged.

import React from 'react';
import { View } from 'react-native';

import { Text, space, useTokens } from '../../../ui';

export const dotsLit = (value: number, target: number, n = 10): number => (target > 0 ? Math.max(0, Math.min(n, Math.round((value / target) * n))) : 0);

export function MacroDots({ proteinG, targetG, tone }: { proteinG: number; targetG: number; tone: 'osc' | 'op' }) {
  const t = useTokens();
  if (targetG <= 0 || proteinG <= 0) return null;
  const lit = dotsLit(proteinG, targetG);
  return (
    <View accessible accessibilityLabel={`Protein ${Math.round(proteinG)} of ${Math.round(targetG)} grams`} style={{ gap: space.xs, marginTop: space.s }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i < lit ? t.s : t.el, opacity: i < lit ? 1 : 0.7 }} />
        ))}
      </View>
      <Text variant="label" color={tone} tabular style={{ opacity: 0.75 }}>
        Protein {Math.round(proteinG)} of {Math.round(targetG)} g
      </Text>
    </View>
  );
}
