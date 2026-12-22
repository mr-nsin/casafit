import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from './buttons';
import { Icon, Text, Touchable, type IconName } from './primitives';
import { curve, space } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

export type TopBarProps = {
  title?: string;
  subtitle?: string;
  /** 'back' | 'close' | 'none' */
  leading?: 'back' | 'close' | 'none';
  onLeading?: () => void;
  /** Step label such as "1 of 2". */
  stepLabel?: string;
  trailing?: { icon: IconName; label: string; onPress: () => void }[];
  trailingText?: { label: string; onPress: () => void };
  right?: React.ReactNode;
  centerTitle?: boolean;
};

export function TopBar({
  title,
  subtitle,
  leading = 'back',
  onLeading,
  stepLabel,
  trailing,
  trailingText,
  right,
  centerTitle,
}: TopBarProps) {
  const t = useTokens();
  return (
    <View style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s, backgroundColor: t.bg }}>
      {leading !== 'none' ? (
        <IconButton
          icon={leading === 'back' ? 'arrow_back' : 'close'}
          label={leading === 'back' ? 'Back' : 'Close'}
          onPress={onLeading}
        />
      ) : (
        <View style={{ width: space.l }} />
      )}
      <View style={{ flex: 1, paddingHorizontal: space.s, alignItems: centerTitle ? 'center' : 'flex-start' }}>
        {title ? (
          <Text variant="title" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="bodySmall" color="osv" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {stepLabel ? (
        <Text variant="label" color="osv" style={{ marginRight: space.m }}>
          {stepLabel}
        </Text>
      ) : null}
      {trailing?.map((a) => (
        <IconButton key={a.label} icon={a.icon} label={a.label} onPress={a.onPress} />
      ))}
      {trailingText ? (
        <Touchable label={trailingText.label} onPress={trailingText.onPress} minSize={48} style={{ justifyContent: 'center', paddingHorizontal: space.m }}>
          <Text variant="title" color="p" style={{ fontSize: 14 }}>
            {trailingText.label}
          </Text>
        </Touchable>
      ) : null}
      {right}
    </View>
  );
}

export type TabKey = 'home' | 'exercises' | 'nutrition' | 'community' | 'profile';
const TABS: { key: TabKey; label: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'exercises', label: 'Exercises', icon: 'accessibility_new' },
  { key: 'nutrition', label: 'Nutrition', icon: 'restaurant' },
  { key: 'community', label: 'Community', icon: 'groups' },
  { key: 'profile', label: 'Profile', icon: 'person' },
];

/** Five-tab bottom navigation for screens that sit outside the tabs. `current` may be null. */
export function BottomNav({ current, onSelect }: { current: TabKey | null; onSelect?: (k: TabKey) => void }) {
  const t = useTokens();
  const insets = useSafeAreaInsets();
  const { reduced } = useMotion();
  const [barW, setBarW] = useState(0);
  const count = TABS.length;
  const activeIndex = current ? TABS.findIndex((tab) => tab.key === current) : -1;
  const H_PAD = 6;
  const V_PAD = 6;
  const PILL_H = 52;
  const ICON_W = 56;
  const LABEL_W = 86;
  const slots = useMemo(() => {
    if (barW === 0 || activeIndex < 0) return [];
    const inner = barW - H_PAD * 2;
    const activeW = Math.min(LABEL_W + 44, Math.max(ICON_W + 40, inner * 0.38));
    const inactiveW = (inner - activeW) / (count - 1);
    const out: { x: number; w: number }[] = [];
    let x = H_PAD;
    for (let i = 0; i < count; i += 1) {
      const w = i === activeIndex ? activeW : inactiveW;
      out.push({ x, w });
      x += w;
    }
    return out;
  }, [barW, activeIndex, count]);
  const slot = slots[activeIndex];
  const pillX = useSharedValue(slot ? slot.x : H_PAD);
  const pillW = useSharedValue(slot ? slot.w : ICON_W);
  const pillO = useSharedValue(0);
  useEffect(() => {
    if (!slot) {
      pillO.value = withTiming(0, { duration: 160 });
      return;
    }
    if (reduced) {
      pillX.value = slot.x; pillW.value = slot.w; pillO.value = 1; return;
    }
    pillO.value = withTiming(1, { duration: 160 });
    pillX.value = withSpring(slot.x, { damping: 18, stiffness: 190, mass: 0.6 });
    pillW.value = withSpring(slot.w, { damping: 20, stiffness: 180, mass: 0.6 });
  }, [slot, reduced, pillO, pillW, pillX]);
  const pillStyle = useAnimatedStyle(() => ({ opacity: pillO.value, width: pillW.value, transform: [{ translateX: pillX.value }] }));
  return (
    <View style={{ paddingHorizontal: space.m, paddingBottom: Math.max(insets.bottom, space.s), paddingTop: space.s }}>
      <View
        onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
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
              { position: 'absolute', top: V_PAD, left: 0, height: PILL_H, backgroundColor: t.p, borderRadius: 999, boxShadow: '0px 4px 10px 0px rgba(74,107,85,0.28)' },
              pillStyle,
            ]}
          />
        ) : null}
        {TABS.map((tab, index) => {
          const sel = index === activeIndex;
          const s = slots[index];
          return (
            <Touchable
              key={tab.key}
              role="tab"
              label={tab.label}
              selected={sel}
              minSize={48}
              onPress={() => onSelect?.(tab.key)}
              style={{
                width: s ? s.w : undefined,
                flex: s ? undefined : 1,
                height: PILL_H,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: space.xs,
                paddingHorizontal: space.s,
              }}
            >
              <Icon name={tab.icon} color={sel ? 'op' : 'osv'} />
              {sel ? (
                <Text variant="labelStrong" color="op" numberOfLines={1}>
                  {tab.label}
                </Text>
              ) : null}
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}
