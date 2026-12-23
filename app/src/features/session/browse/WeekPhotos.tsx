// "Your week" as seven photo chips: a finished day shows its workout photo in colour with a tick, today is framed,
// planned days wait under a veil, rest days show a leaf. Chips pop in left to right. Photos are the app's own.

import React, { useEffect } from 'react';
import { Image, View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { Icon, Text, curve, radius, space, useMotion, useTokens } from '../../../ui';
import type { WeekPill } from './HomeGlance';

const PHOTOS = [
  require('../../../../assets/photos/squat.jpg'),
  require('../../../../assets/photos/pushup.jpg'),
  require('../../../../assets/photos/jacks.jpg'),
  require('../../../../assets/photos/bridge.jpg'),
  require('../../../../assets/photos/yoga.jpg'),
  require('../../../../assets/photos/stretch.jpg'),
  require('../../../../assets/photos/dance.jpg'),
];

export function WeekPhotos({ pills }: { pills: WeekPill[] }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {pills.map((p, i) => (
        <Chip key={i} pill={p} index={i} />
      ))}
    </View>
  );
}

function Chip({ pill, index }: { pill: WeekPill; index: number }) {
  const t = useTokens();
  const { reduced } = useMotion();
  const pop = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!reduced) pop.value = withDelay(500 + index * 70, withSpring(1, { damping: 12, stiffness: 170 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const style = useAnimatedStyle(() => ({ opacity: pop.value, transform: [{ scale: 0.7 + pop.value * 0.3 }] }));
  const status = pill.done ? 'done' : pill.today ? 'today' : pill.planned ? 'planned' : 'rest';
  const a11y = `${pill.label}, ${status === 'done' ? 'done' : status === 'today' ? 'today' : status === 'planned' ? 'planned' : 'rest day'}`;
  return (
    <Reanimated.View accessible accessibilityLabel={a11y} style={[{ flex: 1, alignItems: 'center', gap: space.xs }, style]}>
      <View
        style={{
          width: '100%',
          aspectRatio: 0.72,
          borderRadius: radius.l,
          ...curve,
          overflow: 'hidden',
          backgroundColor: t.c3,
          borderWidth: status === 'today' ? 2 : 0,
          borderColor: t.p,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {status !== 'rest' ? (
          <Image
            source={PHOTOS[index % PHOTOS.length]}
            accessibilityIgnoresInvertColors
            resizeMode="cover"
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          />
        ) : (
          <Icon name="spa" size={18} color="osv" />
        )}
        {status === 'planned' || status === 'today' ? <View style={{ position: 'absolute', inset: 0, backgroundColor: t.bg, opacity: status === 'planned' ? 0.62 : 0.12 }} /> : null}
        {status === 'done' ? (
          <View style={{ position: 'absolute', bottom: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: t.p, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={14} color="op" />
          </View>
        ) : null}
      </View>
      <Text variant="label" color={status === 'today' ? 'p' : 'osv'} style={status === 'today' ? { fontWeight: '700' } : undefined}>
        {pill.label}
      </Text>
    </Reanimated.View>
  );
}
