import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, useTokens } from '../../ui';

/** Screen frame: background, safe area, scrolling body, optional pinned footer. */
export function Page({ top, children, footer }: { top?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const t = useTokens();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {top}
      {/* 20 px side margins keep a line of body text to a comfortable length on a 390 px phone. */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: space.s, gap: space.xl, paddingBottom: space.xxxl }}>{children}</ScrollView>
      {footer ? <View style={{ paddingHorizontal: space.xl, paddingTop: space.s, paddingBottom: space.l, gap: space.s, backgroundColor: t.bg }}>{footer}</View> : null}
    </SafeAreaView>
  );
}
