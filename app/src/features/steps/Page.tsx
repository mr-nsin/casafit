import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, Text, curve, radius, space, useTokens } from '../../ui';

/** Screen frame: background, safe area, scrolling body, optional pinned footer. */
export function Page({ top, children, footer }: { top?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const t = useTokens();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {top}
      <ScrollView contentContainerStyle={{ padding: space.l, gap: space.xl, paddingBottom: space.xxl }}>{children}</ScrollView>
      {footer ? <View style={{ padding: space.l, gap: space.s }}>{footer}</View> : null}
    </SafeAreaView>
  );
}

/** A large tabular figure over its name. Spoken as "value, label". */
export function Figure({ value, label }: { value: string | number; label: string }) {
  return (
    <View accessible accessibilityLabel={`${value}, ${label}`} style={{ flex: 1, gap: 2 }}>
      <Text variant="title" tabular style={{ fontSize: 28, lineHeight: 34 }}>
        {value}
      </Text>
      <Text variant="bodySmall" color="osv" tabular>
        {label}
      </Text>
    </View>
  );
}

/** Two figures side by side on one peach card, split by a hairline. */
export function FigurePair({ left, right }: { left: { value: string | number; label: string }; right: { value: string | number; label: string } }) {
  const t = useTokens();
  return (
    <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, padding: space.l, flexDirection: 'row', gap: space.l }}>
      <Figure {...left} />
      <View style={{ width: 1, backgroundColor: t.olv }} />
      <Figure {...right} />
    </View>
  );
}

/** A quiet line of small print with an icon, straight on the page (no card). */
export function QuietNote({ icon = 'info', text }: { icon?: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'flex-start', paddingHorizontal: space.xs }}>
      <Icon name={icon} size={20} color="osv" />
      <Text variant="bodySmall" color="osv" tabular style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}
