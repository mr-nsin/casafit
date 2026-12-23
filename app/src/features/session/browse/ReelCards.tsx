// "Your week in chapters": a short reel of tall photo cards you swipe through, each one a single big number with a line
// under it (sessions, streak, steps). Cards snap into place; dots show where you are. Photos are the app's own.

import React, { useState } from 'react';
import { Image, ScrollView, View, useWindowDimensions } from 'react-native';

import { Grain, Text, curve, radius, space, useTokens } from '../../../ui';

export interface Chapter {
  key: string;
  kicker: string;
  value: string;
  unit: string;
  line: string;
  photo: number;
}

const GAP = space.s;

export function ReelCards({ chapters }: { chapters: Chapter[] }) {
  const t = useTokens();
  const { width } = useWindowDimensions();
  const cardW = Math.round(Math.min(320, (width - space.l * 2) * 0.78));
  const [at, setAt] = useState(0);
  if (chapters.length === 0) return null;
  return (
    <View style={{ gap: space.s }}>
      <Text variant="title" accessibilityRole="header">
        Your week in chapters
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ gap: GAP, paddingRight: space.l }}
        style={{ marginHorizontal: -space.l, paddingLeft: space.l }}
        scrollEventThrottle={32}
        onScroll={(e) => setAt(Math.max(0, Math.min(chapters.length - 1, Math.round(e.nativeEvent.contentOffset.x / (cardW + GAP)))))}
      >
        {chapters.map((c) => (
          <View
            key={c.key}
            accessible
            accessibilityLabel={`${c.kicker}: ${c.value} ${c.unit}. ${c.line}`}
            style={{ width: cardW, height: 220, borderRadius: radius.xxl, ...curve, overflow: 'hidden', backgroundColor: t.pc }}
          >
            <Image source={c.photo} resizeMode="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(48,34,24,0.46)' }} />
            <Grain strength={0.4} />
            <View style={{ flex: 1, padding: space.m, justifyContent: 'space-between' }}>
              <Text variant="labelStrong" color="op">
                {c.kicker}
              </Text>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.xs }}>
                  <Text variant="display" color="op" tabular style={{ fontSize: 52, lineHeight: 56, letterSpacing: -1 }} numberOfLines={1}>
                    {c.value}
                  </Text>
                  <Text variant="bodySmall" color="op" style={{ opacity: 0.85 }}>
                    {c.unit}
                  </Text>
                </View>
                <Text variant="bodySmall" color="op" style={{ opacity: 0.9 }}>
                  {c.line}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.xs }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {chapters.map((c, i) => (
          <View key={c.key} style={{ width: i === at ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === at ? t.p : t.ol }} />
        ))}
      </View>
    </View>
  );
}
