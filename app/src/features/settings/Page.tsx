import React, { useContext } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import { SectionLabel, TopBar, curve, radius, space, useTokens, type TopBarProps } from '../../ui';

export type Nav = NativeStackNavigationProp<RootStackParamList>;
export const useBrowseNav = () => useNavigation<Nav>();

/** Safe area, optional top bar (or custom header), scrolling body and an optional sticky footer. */
export function Page({
  topBar,
  header,
  children,
  footer,
  tabRoot,
  bottom,
}: {
  topBar?: TopBarProps;
  header?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** The tab bar already sits below this screen, so no bottom inset padding is added. */
  tabRoot?: boolean;
  /** Full-bleed strip under everything, such as the bottom navigation. */
  bottom?: React.ReactNode;
}) {
  const t = useTokens();
  const insets = useContext(SafeAreaInsetsContext) ?? { top: 0, bottom: 0, left: 0, right: 0 };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + space.s }}>
      {topBar ? <TopBar {...topBar} /> : null}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ paddingHorizontal: space.l, paddingBottom: space.xxl, gap: space.l, flexGrow: 1 }}>
          {header}
          {children}
        </View>
      </ScrollView>
      {footer ? (
        <View
          style={{
            paddingHorizontal: space.l,
            paddingTop: space.s,
            paddingBottom: Math.max(tabRoot ? 0 : insets.bottom, space.l),
            gap: space.s,
            backgroundColor: t.bg,
          }}
        >
          {footer}
        </View>
      ) : null}
      </KeyboardAvoidingView>
      {bottom ? <View style={{ backgroundColor: t.c2, paddingBottom: insets.bottom }}>{bottom}</View> : null}
    </View>
  );
}

/**
 * A set of related rows in one peach card, with a hairline between rows and an optional
 * sentence-case title above. The hairline only divides; each row still carries its own icon,
 * text and chevron or switch.
 */
export function Group({ title, children }: { title?: string; children: React.ReactNode }) {
  const t = useTokens();
  const rows = React.Children.toArray(children);
  if (rows.length === 0) return null;
  return (
    <View style={{ gap: space.s, paddingTop: title ? space.s : 0 }}>
      {title ? (
        <View style={{ paddingHorizontal: space.xs }}>
          <SectionLabel title={title} />
        </View>
      ) : null}
      <View style={{ backgroundColor: t.el, borderWidth: 1, borderColor: t.olv, borderRadius: radius.xl, ...curve, overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <View key={i}>
            {i > 0 ? <View style={{ height: 1, marginHorizontal: space.l, backgroundColor: t.olv }} /> : null}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

/** Card padding for a row that has none of its own (switch rows, banners) inside a Group. */
export function Inset({ children, vertical }: { children: React.ReactNode; vertical?: boolean }) {
  return <View style={{ paddingHorizontal: space.l, paddingVertical: vertical ? space.m : 0 }}>{children}</View>;
}

/** Back goes to the previous screen, or Home after a stack reset. */
export function useBackOrHome() {
  const nav = useBrowseNav();
  return () => {
    if (nav.canGoBack()) nav.goBack();
    else nav.navigate('Main');
  };
}
