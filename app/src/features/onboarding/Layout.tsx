import React, { useContext } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import { Icon, Text, TopBar, curve, radius, space, useTokens, type TopBarProps } from '../../ui';

export type Nav = NativeStackNavigationProp<RootStackParamList>;
export const useOnboardingNav = () => useNavigation<Nav>();

/** Safe-area padding, optional top bar, scrolling body and a footer the keyboard pushes up. */
export function Layout({
  topBar,
  children,
  footer,
  scroll = true,
  background,
}: {
  topBar?: TopBarProps;
  children: React.ReactNode;
  footer?: React.ReactNode;
  scroll?: boolean;
  background?: React.ReactNode;
}) {
  const t = useTokens();
  const insets = useContext(SafeAreaInsetsContext) ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const body = (
    <View style={{ paddingHorizontal: space.l, paddingBottom: space.l, gap: space.l, flexGrow: 1 }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + space.s }}>
      {background}
      {topBar ? <TopBar {...topBar} /> : null}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {scroll ? (
          <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
            {body}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{body}</View>
        )}
        {footer ? (
          <View style={{ paddingHorizontal: space.l, paddingTop: space.s, paddingBottom: Math.max(insets.bottom, space.xxl), gap: space.s }}>
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

/** The one Fraunces headline of a screen, an optional lead line, and room under them. */
export function Intro({ title, lead, header = false, center = false }: { title: string; lead?: React.ReactNode; header?: boolean; center?: boolean }) {
  const align = center ? ({ textAlign: 'center' } as const) : null;
  return (
    <View style={{ gap: space.s, paddingBottom: space.m }}>
      <Text variant="headline" accessibilityRole={header ? 'header' : undefined} style={align}>
        {title}
      </Text>
      {lead ? (
        <Text color="osv" style={align}>
          {lead}
        </Text>
      ) : null}
    </View>
  );
}

/** One question and its controls, kept close together; the screen's gap separates groups. */
export function Group({ children }: { children: React.ReactNode }) {
  return <View style={{ gap: space.m, paddingTop: space.s }}>{children}</View>;
}

export type CheckRow = { label: string; state: 'done' | 'active' | 'pending' };
const CHECK_ICON = { done: 'check_circle', active: 'pending', pending: 'radio_button_unchecked' } as const;
const CHECK_SPOKEN = { done: 'done', active: 'in progress', pending: 'waiting' } as const;

/** A checklist in one peach card. Each row is spoken as "label, done / in progress / waiting". */
export function Checklist({ rows }: { rows: CheckRow[] }) {
  const t = useTokens();
  return (
    <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, padding: space.l, gap: space.m }}>
      {rows.map((r) => (
        <View
          key={r.label}
          accessible
          accessibilityLabel={`${r.label}, ${CHECK_SPOKEN[r.state]}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 32 }}
        >
          <Icon name={CHECK_ICON[r.state]} size={20} color={r.state === 'done' ? 'p' : 'osv'} />
          <Text color={r.state === 'pending' ? 'osv' : 'on'} style={{ flex: 1 }}>
            {r.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Back goes to the previous screen, or to `fallback` when there is none (after a stack reset). */
export function useBack(fallback?: keyof RootStackParamList) {
  const nav = useOnboardingNav();
  return () => {
    if (nav.canGoBack()) nav.goBack();
    else if (fallback) nav.replace(...([fallback] as never));
  };
}

export const backProps = (nav: Nav, onBack: () => void): Pick<TopBarProps, 'leading' | 'onLeading'> => ({
  leading: nav.canGoBack() ? 'back' : 'none',
  onLeading: onBack,
});
