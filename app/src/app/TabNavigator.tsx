import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { HomeScreen } from '@/screens/Home';
import { nutritionTab } from '../features/nutrition';
import { progressRoutes } from '../features/progress';
import { Icon } from '../ui/primitives';
import { elevation, fonts } from '../ui/tokens';
import { useTokens } from '../ui/useTokens';
import { tabIcons, tabLabels } from './routes';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  const t = useTokens();
  return (
    <Tab.Navigator
      initialRouteName="Workout"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabel: tabLabels[route.name],
        tabBarActiveTintColor: t.p,
        tabBarInactiveTintColor: t.osv,
        tabBarLabelStyle: { fontFamily: fonts.ui600, fontSize: 12 },
        tabBarStyle: { backgroundColor: t.el, borderTopColor: t.olv, borderTopWidth: 1, ...elevation.bar },
        // Lucide has no filled icons: the selected tab is a terracotta icon, label and short bar. No peach pill.
        tabBarIcon: ({ focused }) => (
          <View style={{ width: 56, height: 30, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={tabIcons[route.name].replace(/-/g, '_')} color={focused ? 'p' : 'osv'} size={22} />
            {focused ? <View style={{ position: 'absolute', bottom: 0, width: 20, height: 3, borderRadius: 2, backgroundColor: t.p }} /> : null}
          </View>
        ),
      })}
    >
      <Tab.Screen name="Workout" component={HomeScreen} />
      <Tab.Screen name="Nutrition" component={nutritionTab} />
      <Tab.Screen name="Progress" component={progressRoutes.Progress.component} />
    </Tab.Navigator>
  );
}
