// Floating pill tab bar: icons only, the selected tab opens into a terracotta pill with its label.
// It sits on the canvas with a margin all round instead of touching the screen edges.

import { View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Text, Touchable } from '../ui';
import { curve, elevation, radius, space } from '../ui/tokens';
import { useTokens } from '../ui/useTokens';
import { tabIcons, tabLabels } from './routes';

const BAR_HEIGHT = 64;

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTokens();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: t.bg,
        paddingHorizontal: space.xl,
        paddingTop: space.s,
        paddingBottom: Math.max(insets.bottom, space.m),
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          height: BAR_HEIGHT,
          borderRadius: radius.round,
          ...curve,
          backgroundColor: t.el,
          borderWidth: 1,
          borderColor: t.edge,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: space.s,
          ...elevation.bar,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const name = route.name as keyof typeof tabIcons;
          const label = tabLabels[name];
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
                height: 48,
                flex: focused ? 2 : 1,
                borderRadius: radius.round,
                ...curve,
                backgroundColor: focused ? t.pc : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: space.s,
              }}
            >
              <Icon name={tabIcons[name].replace(/-/g, '_')} color={focused ? 'p' : 'osv'} size={22} />
              {focused ? (
                <Text variant="labelStrong" color="opc">
                  {label}
                </Text>
              ) : null}
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}
