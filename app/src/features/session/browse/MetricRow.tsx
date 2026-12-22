// One row of "Your day": icon bubble, label, the value, and a small picture of it on the right. Rows sit straight on the
// canvas, separated by hairlines, so the list reads as one place and not a pile of cards. Every metric (sessions,
// food, sleep, heart) uses this same row so they all look alike.

import React from 'react';
import { View } from 'react-native';

import { Icon, Text, Touchable, space, useTokens } from '../../../ui';

type Tone = 'p' | 's' | 't';

export function MetricRow({
  icon,
  tone,
  label,
  value,
  unit,
  hint,
  viz,
  onPress,
  a11y,
}: {
  icon: string;
  tone: Tone;
  label: string;
  value: React.ReactNode;
  unit?: string;
  /** A short quiet line under the value. */
  hint?: string;
  /** The small picture on the right, about 110 px wide. */
  viz?: React.ReactNode;
  onPress?: () => void;
  a11y: string;
}) {
  const t = useTokens();
  const bubble = tone === 'p' ? t.pc : tone === 's' ? t.sc : t.tc;
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m, borderTopWidth: 1, borderTopColor: t.olv }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: bubble, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={22} color={tone} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="label" color="osv">
          {label}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs }}>
          {typeof value === 'string' ? (
            <Text variant="headline" tabular numberOfLines={1}>
              {value}
            </Text>
          ) : (
            value
          )}
          {unit ? (
            <Text variant="bodySmall" color="osv" numberOfLines={1} style={{ flexShrink: 1 }}>
              {unit}
            </Text>
          ) : null}
        </View>
        {hint ? (
          <Text variant="label" color="osv" numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </View>
      {viz ? <View style={{ width: 112 }}>{viz}</View> : null}
    </View>
  );
  return onPress ? (
    <Touchable label={a11y} onPress={onPress} minSize={72}>
      {body}
    </Touchable>
  ) : (
    <View accessible accessibilityLabel={a11y}>
      {body}
    </View>
  );
}
