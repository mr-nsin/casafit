import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { HomeScreen } from '@/screens/Home';
import { nutritionTab } from '../features/nutrition';
import { progressRoutes } from '../features/progress';
import { FloatingTabBar } from './FloatingTabBar';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Workout"
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Workout" component={HomeScreen} />
      <Tab.Screen name="Nutrition" component={nutritionTab} />
      <Tab.Screen name="Progress" component={progressRoutes.Progress.component} />
    </Tab.Navigator>
  );
}
