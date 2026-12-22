// Floating tab bar: a rounded sage-outlined sheet that hovers above the canvas with a gap on both sides. A sage pill
// slides between tabs on press, so the selection reads as one object moving, not five icons flickering on and off.
// The pill rides on the Reanimated UI thread with a spring, so the motion stays smooth under load, and is turned
// off under reduced motion (then it fades in place instead).

import { useEffect, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Reanimated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, Touchable } from '../ui';
import { curve, radius, space } from '../ui/tokens';
import { useMotion } from '../ui/useMotion';
import { useTokens } from '../ui/useTokens';
import { tabLabels } from './routes';
import { TabGlyph } from './TabIcons';

const H_PAD = 6;
const V_PAD = 8;

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTokens();
  const insets = useSafeAreaInsets();
  const { reduced } = useMotion();
  const [width, setWidth] = useState(0);
  const count = state.routes.length;
  const tabW = count > 0 && width > 0 ? (width - H_PAD * 2) / count : 0;
  const pillX = useSharedValue(0);
  const pillOpacity = useSharedValue(0);
  useEffect(() => {
    if (tabW === 0) return;
    const target = H_PAD + state.index * tabW;
    if (reduced) {
      pillX.value = target;
      pillOpacity.value = 1;
      return;
    }
    pillX.value = withSpring(target, { damping: 18, stiffness: 180, mass: 0.6 });
    pillOpacity.value = withTiming(1, { duration: 200 });
  }, [state.index, tabW, reduced, pillX, pillOpacity]);
  const pillStyle = useAnimatedStyle(() => ({
    opacity: pillOpacity.value,
    transform: [{ translateX: pillX.value }],
  }));
  return (
    <View
      style={{
        paddingHorizontal: space.m,
        paddingBottom: Math.max(insets.bottom, space.s),
        paddingTop: space.s,
        backgroundColor: 'transparent',
      }}
    >
      <View
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        accessibilityRole="tablist"
        style={{
          position: 'relative',
          flexDirection: 'row',
          backgroundColor: t.el,
          borderRadius: 999,
          ...curve,
          borderWidth: 1,
          borderColor: t.edge,
          paddingVertical: V_PAD,
          paddingHorizontal: H_PAD,
          boxShadow: '0px 10px 24px 0px rgba(42,42,38,0.08)',
        }}
      >
        {tabW > 0 ? (
          <Reanimated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: V_PAD,
                left: 0,
                width: tabW,
                height: 52,
                backgroundColor: t.pc,
                borderRadius: 999,
              },
              pillStyle,
            ]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const name = route.name as keyof typeof tabLabels;
          const label = tabLabels[name];
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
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
              style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 }}
            >
              <TabGlyph name={name} focused={focused} />
              <Text variant="labelStrong" color={focused ? 'opc' : 'osv'}>
                {label}
              </Text>
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}

// `radius` is re-exported in ui/tokens but unused here; keep the import chain small.
void radius;
