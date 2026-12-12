// Flat tab bar: a white sheet with rounded top corners, every tab an icon and one word.
// The selected tab turns sage and gains a small bar above its icon; the others stay grey.

import { View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Text, Touchable } from '../ui';
import { curve, radius, space } from '../ui/tokens';
import { useTokens } from '../ui/useTokens';
import { tabIcons, tabLabels } from './routes';

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTokens();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: t.el,
        borderTopLeftRadius: radius.xxl,
        borderTopRightRadius: radius.xxl,
        ...curve,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: t.edge,
        paddingTop: space.s,
        paddingHorizontal: space.s,
        paddingBottom: Math.max(insets.bottom, space.m),
        boxShadow: '0px -6px 20px 0px rgba(42,42,38,0.06)',
      }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const name = route.name as keyof typeof tabIcons;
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
            style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 }}
          >
            <View
              style={{
                width: 24,
                height: 3,
                borderRadius: 2,
                backgroundColor: focused ? t.p : 'transparent',
              }}
            />
            <Icon name={tabIcons[name].replace(/-/g, '_')} color={focused ? 'p' : 'osv'} size={24} />
            <Text variant="labelStrong" color={focused ? 'p' : 'osv'}>
              {label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}
