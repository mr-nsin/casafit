import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, Text, space, useTokens } from '../../ui';

/** The Community tab. A first version is a quiet "coming soon"; C10 fills it with sharing and tips. */
export function CommunityScreen() {
  const t = useTokens();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: space.l, gap: space.xl, flexGrow: 1 }}>
        <View style={{ paddingTop: space.s }}>
          <Text variant="headline" accessibilityRole="header">
            Community
          </Text>
        </View>
        <EmptyState icon="groups" title="Community is on its way" body="Share your workouts with friends and pick up tips here soon." />
      </ScrollView>
    </SafeAreaView>
  );
}
