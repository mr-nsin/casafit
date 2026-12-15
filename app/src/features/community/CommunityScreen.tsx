import React from 'react';
import { ScrollView, Share, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlanData } from '../session/browse/hooks';
import { Card, CountUp, FilledButton, Icon, Rise, TonalButton, Text, radius, space, useTokens } from '../../ui';
import { INVITE_MESSAGE, TIPS, shareWeekMessage, weekSummary } from './model';

/**
 * The Community tab, v1.0. No accounts and no feed yet: share your week or invite a friend through the
 * phone's share sheet, and read a few tips. A friends feed needs a server and its own plan.
 */
export function CommunityScreen() {
  const t = useTokens();
  const data = usePlanData();
  const week = weekSummary(data);
  const send = (message: string) => {
    void Share.share({ message }).catch(() => undefined);
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space.l, paddingBottom: 140, gap: space.xl }}>
        <Text variant="headline" accessibilityRole="header" style={{ paddingTop: space.s }}>
          Community
        </Text>

        <Rise index={0}>
          <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.m }}>
            <Text variant="label" color="opc">
              Your week
            </Text>
            <View style={{ flexDirection: 'row', gap: space.xl }}>
              <View>
                <CountUp value={week.sessions} variant="headline" color="opc" tabular />
                <Text variant="bodySmall" color="opc">
                  {week.sessions === 1 ? 'workout' : 'workouts'}
                </Text>
              </View>
              <View>
                <CountUp value={week.minutes} variant="headline" color="opc" tabular />
                <Text variant="bodySmall" color="opc">
                  {week.minutes === 1 ? 'minute' : 'minutes'}
                </Text>
              </View>
            </View>
            {week.sessions > 0 ? (
              <FilledButton label="Share my week" leadingIcon="share" onPress={() => send(shareWeekMessage(week))} />
            ) : (
              <Text color="opc">Finish a session and your week is ready to share.</Text>
            )}
            <Text variant="bodySmall" color="opc">
              Shares counts only. You choose who sees it.
            </Text>
          </Card>
        </Rise>

        <Rise index={1}>
          <Card tone="el" style={{ gap: space.m }}>
            <Text variant="title" accessibilityRole="header">
              Train with a friend
            </Text>
            <Text color="osv">Two people show up more often than one. Send an invite.</Text>
            <TonalButton label="Invite a friend" leadingIcon="person_add" onPress={() => send(INVITE_MESSAGE)} />
          </Card>
        </Rise>

        <Rise index={2}>
          <View style={{ gap: space.s }}>
            <Text variant="title" accessibilityRole="header">
              Tips from the team
            </Text>
            {TIPS.map((tip) => (
              <View
                key={tip.id}
                accessible
                accessibilityLabel={`${tip.title}. ${tip.body}`}
                style={{ flexDirection: 'row', gap: space.m, padding: space.l, borderRadius: radius.xl, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv }}
              >
                <Icon name={tip.icon} size={24} color="p" />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="labelStrong">{tip.title}</Text>
                  <Text variant="bodySmall" color="osv">
                    {tip.body}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Rise>

        <Text variant="bodySmall" color="osv">
          A friends feed and groups are planned for a later version.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
