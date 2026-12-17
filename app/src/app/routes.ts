// Which lane builds which route. Drives PlaceholderScreen and the registration
// test. Every key of RootStackParamList and TabParamList must appear exactly once.

import type { TabKey } from '../ui/nav';
import type { RootRouteName, TabRouteName } from './types';

export type Lane =
  | 'shell'
  | 'onboarding'
  | 'session'
  | 'formcheck-pro'
  | 'nutrition'
  | 'steps-progress'
  | 'community'
  | 'settings';

export const rootRouteLanes: Record<Exclude<RootRouteName, 'Main'>, Lane> = {
  Splash: 'onboarding',
  Welcome: 'onboarding',
  Age: 'onboarding',
  Verify: 'onboarding',
  Offline: 'onboarding',
  WelcomeBack: 'onboarding',
  HowItHelps: 'onboarding',
  Impact: 'onboarding',
  Heard: 'onboarding',
  Goals: 'onboarding',
  Level: 'onboarding',
  About: 'onboarding',
  Mix: 'onboarding',
  Health: 'onboarding',
  Building: 'onboarding',
  WeekOne: 'onboarding',

  HomeRest: 'session',
  WeekPlan: 'session',
  Why: 'session',
  Library: 'session',
  BodyPart: 'session',
  Plan: 'session',
  Player: 'session',
  Rest: 'session',
  Paused: 'session',
  EndSession: 'session',
  Editor: 'session',
  Picker: 'session',
  Parts: 'session',
  Lunge: 'session',
  Complete: 'session',
  Yoga: 'session',
  Dance: 'session',
  Desk: 'session',
  Exercise: 'session',
  SessionSettings: 'session',
  Feel: 'session',
  CheckIn: 'session',

  CameraPermission: 'formcheck-pro',
  FormCheck: 'formcheck-pro',
  LiveCheck: 'formcheck-pro',
  FormResult: 'formcheck-pro',
  CameraDenied: 'formcheck-pro',
  NoCredits: 'formcheck-pro',
  Paywall: 'formcheck-pro',
  ManagePro: 'formcheck-pro',
  ProWelcome: 'formcheck-pro',

  NutriProfile: 'nutrition',
  NutriPlan: 'nutrition',
  FoodSearch: 'nutrition',
  Meal: 'nutrition',
  FoodEmpty: 'nutrition',

  Steps: 'steps-progress',
  StepsPermission: 'steps-progress',
  Reverse: 'steps-progress',
  ReverseTimer: 'steps-progress',
  Progress: 'steps-progress',
  ProgressEmpty: 'steps-progress',
  Recap: 'steps-progress',
  Learn: 'steps-progress',
  Myth: 'steps-progress',
  Concepts: 'steps-progress',

  Settings: 'settings',
  Notify: 'settings',
  Language: 'settings',
  Privacy: 'settings',
  Profile: 'settings',
  EditProfile: 'settings',
  Help: 'settings',
  DeleteAccount: 'settings',
};

export const tabRouteLanes: Record<TabRouteName, Lane> = {
  Home: 'session',
  Exercises: 'session',
  Nutrition: 'nutrition',
  Community: 'community',
  ProfileTab: 'settings',
};

export const tabLabels: Record<TabRouteName, string> = {
  Home: 'Home',
  Exercises: 'Exercises',
  Nutrition: 'Nutrition',
  Community: 'Community',
  ProfileTab: 'Profile',
};

/** Icon names for the tabs, hyphenated; TabNavigator converts them for the kit's Icon. */
export const tabIcons: Record<TabRouteName, string> = {
  Home: 'home',
  Exercises: 'accessibility-new',
  Nutrition: 'restaurant',
  Community: 'groups',
  ProfileTab: 'person',
};

/** The kit's BottomNav keys (screens outside the tabs draw their own bar) and the tab each one opens. */
export const tabRouteFor: Record<TabKey, TabRouteName> = {
  home: 'Home',
  exercises: 'Exercises',
  nutrition: 'Nutrition',
  community: 'Community',
  profile: 'ProfileTab',
};

/**
 * Routes that have a real screen registered in RootNavigator (stack routes only; the Progress
 * and Nutrition tab roots are registered in TabNavigator). Everything else renders PlaceholderScreen.
 */
export const implementedRootRoutes = [
  // onboarding
  'Splash', 'Welcome', 'Age', 'Verify', 'Offline', 'WelcomeBack', 'HowItHelps', 'Impact', 'Heard', 'Goals', 'Level', 'About', 'Mix',
  'Health', 'Building', 'WeekOne',
  // session
  'HomeRest', 'WeekPlan', 'Why', 'Library', 'BodyPart', 'Plan', 'Editor', 'Picker', 'Parts', 'Lunge', 'Exercise', 'CheckIn',
  'Player', 'Yoga', 'Dance', 'Rest', 'Paused', 'Complete', 'Desk', 'EndSession', 'Feel',
  'SessionSettings',
  // form check and Pro
  'CameraPermission', 'FormCheck', 'LiveCheck', 'FormResult', 'CameraDenied', 'NoCredits', 'Paywall', 'ManagePro', 'ProWelcome',
  // nutrition
  'NutriProfile', 'NutriPlan', 'FoodSearch', 'Meal', 'FoodEmpty',
  // steps, learn, progress
  'Steps', 'StepsPermission', 'Reverse', 'ReverseTimer', 'Learn', 'Myth', 'Concepts',
  'Progress', 'ProgressEmpty', 'Recap',
  // settings
  'Settings', 'Notify', 'Language', 'Privacy', 'Profile', 'EditProfile', 'Help', 'DeleteAccount',
] as const satisfies readonly Exclude<RootRouteName, 'Main'>[];
