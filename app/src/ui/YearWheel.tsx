// An inline snap wheel for picking a year. Scroll or tap to choose; nothing is chosen until the person does.

import { useEffect, useRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Text, Touchable } from './primitives';
import { curve, radius, space } from './tokens';
import { useTokens } from './useTokens';

const ITEM = 52;
const ROWS = 5;

export function YearWheel({
  label,
  years,
  value,
  startAt,
  onChange,
}: {
  label: string;
  /** Newest first. */
  years: number[];
  value: number | null;
  /** Where the wheel rests while nothing is chosen. */
  startAt: number;
  onChange: (year: number) => void;
}) {
  const t = useTokens();
  const ref = useRef<{ scrollTo: (o: { y: number; animated: boolean }) => void } | null>(null);
  const indexOf = (y: number) => Math.max(0, years.indexOf(y));
  const at = (y: number) => ref.current?.scrollTo({ y: indexOf(y) * ITEM, animated: false });
  useEffect(() => {
    const id = setTimeout(() => at(value ?? startAt), 0);
    return () => clearTimeout(id);
    // Only on first layout; later changes come from the wheel itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.min(years.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
    const y = years[i]!;
    if (y !== value) onChange(y);
  };
  const step = (d: 1 | -1) => {
    const i = Math.min(years.length - 1, Math.max(0, indexOf(value ?? startAt) + d));
    ref.current?.scrollTo({ y: i * ITEM, animated: true });
    onChange(years[i]!);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${label}, ${value ?? 'not set'}`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? -1 : 1)}
      style={{ height: ITEM * ROWS, borderRadius: radius.xl, ...curve, backgroundColor: t.c3, overflow: 'hidden' }}
    >
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: space.m, right: space.m, top: ITEM * 2, height: ITEM, borderRadius: radius.l, backgroundColor: value ? t.pc : t.c4 }}
      />
      <ScrollView
        ref={ref as never}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        onMomentumScrollEnd={settle}
        onScrollEndDrag={settle}
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
      >
        {years.map((y) => (
          <Touchable
            key={y}
            label={String(y)}
            minSize={ITEM}
            onPress={() => {
              ref.current?.scrollTo({ y: indexOf(y) * ITEM, animated: true });
              onChange(y);
            }}
            style={{ height: ITEM, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text variant={y === value ? 'headline' : 'title'} color={y === value ? 'on' : 'osv'} tabular style={y === value ? { fontSize: 26 } : undefined}>
              {y}
            </Text>
          </Touchable>
        ))}
      </ScrollView>
    </View>
  );
}
