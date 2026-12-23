// A one-line coach under the hero. It is plain rules over what the phone already knows (time of day, steps, water, whether
// today is done), not a model: no network, nothing sent anywhere. It says one kind thing and never nags.

import React from 'react';
import { View } from 'react-native';

import { Icon, Text, curve, radius, space, useTokens } from '../../../ui';

export interface CoachInput {
  hour: number;
  steps: number;
  stepGoal: number;
  water: number;
  doneToday: boolean;
  restDay: boolean;
}

export function coachTip(i: CoachInput): string | null {
  if (i.stepGoal > 0 && i.steps >= i.stepGoal) return 'Step goal done. A stretch before bed would round it off.';
  if (i.hour < 11 && i.water === 0) return 'Start with a glass of water, then move.';
  if (i.doneToday && i.hour >= 17) return 'Session done. Eat something with protein within the hour or two.';
  if (!i.doneToday && !i.restDay && i.hour >= 17) return 'Still time for fifteen minutes. Even half counts.';
  if (i.hour >= 11 && i.hour < 17 && i.stepGoal > 0 && i.steps < i.stepGoal * 0.4) return 'A ten-minute walk would put your steps back on track.';
  if (i.hour >= 11 && i.water <= 2) return 'Water is running low today. One glass now?';
  return null;
}

export function CoachBar(props: CoachInput) {
  const t = useTokens();
  const tip = coachTip(props);
  if (!tip) return null;
  return (
    <View
      accessible
      accessibilityLabel={`Coach: ${tip}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: t.el, borderWidth: 1, borderColor: t.edge, borderRadius: radius.pill, ...curve, paddingVertical: space.s, paddingHorizontal: space.m }}
    >
      <Icon name="auto_awesome" size={18} color="p" />
      <Text variant="bodySmall" style={{ flex: 1 }}>
        {tip}
      </Text>
    </View>
  );
}
