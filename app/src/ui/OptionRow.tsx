// One answer in a question list. The fill and outline ease to the chosen colours and the tick pops in,
// so a choice feels answered. Instant under reduced motion.

import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import Svg, { Path } from 'react-native-svg';

import { BRAND_PATHS, type BrandKey } from './brandMarks';
import { Icon, Text, Touchable, type IconName } from './primitives';
import { curve, fixed, radius, space } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

export function OptionRow({
  icon,
  brand,
  label,
  hint,
  selected,
  onPress,
  role = 'radio',
}: {
  icon?: IconName;
  /** A company mark in its own colour, on the white disc. Wins over `icon`. */
  brand?: BrandKey;
  label: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
}) {
  const t = useTokens();
  const { reduced, timing } = useMotion();
  const [on] = useState(() => new Animated.Value(selected ? 1 : 0));
  const [pop] = useState(() => new Animated.Value(selected ? 1 : 0));
  useEffect(() => {
    timing(on, { toValue: selected ? 1 : 0, duration: 220 }).start();
    if (reduced) pop.setValue(selected ? 1 : 0);
    else Animated.spring(pop, { toValue: selected ? 1 : 0, friction: 5, tension: 160, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, reduced]);
  const fill = on.interpolate({ inputRange: [0, 1], outputRange: [t.c3, t.pc] });
  const edge = on.interpolate({ inputRange: [0, 1], outputRange: [t.edge, t.p] });
  return (
    <Touchable
      role={role}
      label={label}
      accessibilityHint={hint}
      selected={role === 'radio' ? selected : undefined}
      checked={role === 'checkbox' ? selected : undefined}
      onPress={onPress}
      style={{ minHeight: 64, borderRadius: radius.xl, ...curve, justifyContent: 'center' }}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: radius.xl, ...curve, backgroundColor: fill, borderWidth: 2, borderColor: edge }]}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.l, paddingVertical: space.m }}>
        {brand ? (
          <View style={{ width: 44, height: 44, borderRadius: radius.round, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={24} height={24} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
              <Path d={BRAND_PATHS[brand]} fill={fixed.brand[brand]} />
            </Svg>
          </View>
        ) : icon ? (
          <View style={{ width: 44, height: 44, borderRadius: radius.round, backgroundColor: selected ? t.p : t.el, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={22} color={selected ? 'op' : 'p'} />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text variant="title" color={selected ? 'opc' : 'on'}>{label}</Text>
          {hint ? <Text variant="bodySmall" color={selected ? 'opc' : 'osv'}>{hint}</Text> : null}
        </View>
        <Animated.View style={{ opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
          <Icon name="check_circle" size={24} color="p" />
        </Animated.View>
      </View>
    </Touchable>
  );
}

/** A square answer tile: the mark on top, the name under it. Three fit across a phone, so a list of brands needs no scrolling. */
export function OptionTile({
  brand,
  label,
  selected,
  onPress,
}: {
  brand: BrandKey;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTokens();
  const { reduced, timing } = useMotion();
  const [on] = useState(() => new Animated.Value(selected ? 1 : 0));
  const [pop] = useState(() => new Animated.Value(selected ? 1 : 0));
  useEffect(() => {
    timing(on, { toValue: selected ? 1 : 0, duration: 220 }).start();
    if (reduced) pop.setValue(selected ? 1 : 0);
    else Animated.spring(pop, { toValue: selected ? 1 : 0, friction: 5, tension: 160, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, reduced]);
  const fill = on.interpolate({ inputRange: [0, 1], outputRange: [t.c3, t.pc] });
  const edge = on.interpolate({ inputRange: [0, 1], outputRange: [t.edge, t.p] });
  return (
    <Touchable role="radio" label={label} selected={selected} onPress={onPress} style={{ flex: 1, minHeight: 104, borderRadius: radius.xl, ...curve }}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: radius.xl, ...curve, backgroundColor: fill, borderWidth: 2, borderColor: edge }]}
      />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.s, padding: space.s }}>
        <View style={{ width: 52, height: 52, borderRadius: radius.round, backgroundColor: t.el, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={28} height={28} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
            <Path d={BRAND_PATHS[brand]} fill={fixed.brand[brand]} />
          </Svg>
        </View>
        <Text variant="label" color={selected ? 'opc' : 'on'} style={{ textAlign: 'center' }}>{label}</Text>
      </View>
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', top: 6, right: 6, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}
      >
        <Icon name="check_circle" size={20} color="p" />
      </Animated.View>
    </Touchable>
  );
}
