// Floating tab bar: a rounded sheet that hovers above the canvas with a gap on both sides. The selected tab becomes
// a sage pill that holds its icon and its label side by side; the other tabs stay as icons alone. When you tap
// another tab, the pill slides to it on the UI thread, its width morphs to fit the new label, and the new label
// fades in once the pill arrives. Under reduced motion everything snaps without the spring.

import { useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Reanimated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, Easing as ReEasing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, Touchable } from '../ui';
import { curve, space } from '../ui/tokens';
import { useMotion } from '../ui/useMotion';
import { useTokens } from '../ui/useTokens';
import { tabLabels } from './routes';
import { TabGlyph } from './TabIcons';

const H_PAD = 6;
const V_PAD = 6;
const PILL_H = 52;
// The width a tab reserves. An inactive tab holds just the icon; an active tab adds a bit for its label. These two
// numbers are what the pill animates between, and the one layout the bar uses, so the layout never shifts.
const ICON_W = 56;
const LABEL_W = 86;

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTokens();
  const insets = useSafeAreaInsets();
  const { reduced } = useMotion();
  const [barW, setBarW] = useState(0);
  const count = state.routes.length;

  /** Where each tab sits on the bar, and how wide it is. Recomputed from barW, so no layout feedback loop. */
  const slots = useMemo(() => {
    if (barW === 0 || count === 0) return [];
    const inner = barW - H_PAD * 2;
    const activeW = Math.min(LABEL_W + 44, Math.max(ICON_W + 40, inner * 0.38));
    const inactiveW = (inner - activeW) / (count - 1);
    const out: Array<{ x: number; w: number }> = [];
    let x = H_PAD;
    for (let i = 0; i < count; i += 1) {
      const w = i === state.index ? activeW : inactiveW;
      out.push({ x, w });
      x += w;
    }
    return out;
  }, [barW, count, state.index]);

  const slot = slots[state.index];
  const pillX = useSharedValue(slot ? slot.x : H_PAD);
  const pillW = useSharedValue(slot ? slot.w : ICON_W);
  const pillOpacity = useSharedValue(0);
  const labelOpacity = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!slot) return;
    if (reduced) {
      pillX.value = slot.x;
      pillW.value = slot.w;
      pillOpacity.value = 1;
      labelOpacity.value = 1;
      return;
    }
    pillOpacity.value = withTiming(1, { duration: 160 });
    pillX.value = withSpring(slot.x, { damping: 18, stiffness: 190, mass: 0.6 });
    pillW.value = withSpring(slot.w, { damping: 20, stiffness: 180, mass: 0.6 });
    labelOpacity.value = 0;
    labelOpacity.value = withTiming(1, { duration: 220, easing: ReEasing.out(ReEasing.cubic) });
  }, [slot?.x, slot?.w, reduced, state.index]);

  const pillStyle = useAnimatedStyle(() => ({
    opacity: pillOpacity.value,
    width: pillW.value,
    transform: [{ translateX: pillX.value }],
  }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: labelOpacity.value }));

  return (
    <View
      style={{
        paddingHorizontal: space.m,
        paddingBottom: Math.max(insets.bottom, space.s),
        paddingTop: space.s,
      }}
    >
      <View
        onLayout={(e: LayoutChangeEvent) => setBarW(e.nativeEvent.layout.width)}
        accessibilityRole="tablist"
        style={{
          position: 'relative',
          height: PILL_H + V_PAD * 2,
          flexDirection: 'row',
          backgroundColor: t.el,
          borderRadius: 999,
          ...curve,
          borderWidth: 1,
          borderColor: t.edge,
          paddingVertical: V_PAD,
          boxShadow: '0px 12px 28px 0px rgba(42,42,38,0.10)',
        }}
      >
        {slot ? (
          <Reanimated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: V_PAD,
                left: 0,
                height: PILL_H,
                backgroundColor: t.p,
                borderRadius: 999,
                boxShadow: '0px 4px 10px 0px rgba(74,107,85,0.28)',
              },
              pillStyle,
            ]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const name = route.name as keyof typeof tabLabels;
          const label = tabLabels[name];
          const s = slots[index];
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          return (
            <Touchable
              key={route.key}
              role="tab"
              label={label}
              selected={focused}
              onPress={onPress}
              haptic="select"
              style={{
                width: s ? s.w : undefined,
                height: PILL_H,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: space.xs,
                paddingHorizontal: space.s,
              }}
            >
              <TabGlyph name={name} focused={focused} size={24} />
              {focused ? (
                <Reanimated.View style={labelStyle}>
                  <Text variant="labelStrong" color="op" numberOfLines={1}>
                    {label}
                  </Text>
                </Reanimated.View>
              ) : null}
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}
