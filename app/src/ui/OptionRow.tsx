// One answer in a question list. The fill and outline ease to the chosen colours and the tick pops in,
// so a choice feels answered. Instant under reduced motion.

import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Icon, Text, Touchable, type IconName } from './primitives';
import { curve, radius, space } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

export function OptionRow({
  icon,
  label,
  hint,
  selected,
  onPress,
  role = 'radio',
}: {
  icon?: IconName;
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
        {icon ? (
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
