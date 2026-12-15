import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { HomeScreen } from '@/screens/Home';
import { CommunityScreen } from '../features/community';
import { nutritionTab } from '../features/nutrition';
import { ExercisesTab } from '../features/session/browse/LibraryScreens';
import { ProfileTab } from '../features/settings/ProfileScreen';
import { FloatingTabBar } from './FloatingTabBar';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

/** Home, Exercises, Nutrition, Community, Profile. Progress is a section of Home, not a tab. */
export function TabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade', transitionSpec: { animation: 'timing', config: { duration: 180 } } }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Exercises" component={ExercisesTab} />
      <Tab.Screen name="Nutrition" component={nutritionTab} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileTab} />
    </Tab.Navigator>
  );
}
