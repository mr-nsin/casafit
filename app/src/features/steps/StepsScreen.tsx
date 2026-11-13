// Mirrors project/m3-steps.dc.html. Walk modes: normal and brisk are always on (they are
// how counting works, not switches); reverse is opt-in and hidden when a health flag, age
// or balance concern blocks it. No GPS.

import type React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import { stepsToGo, BRISK_GOAL_MINUTES } from '../../engine';
import {
  BottomNav,
  Card,
  Icon,
  StepRing,
  Text,
  TextButton,
  TonalButton,
  TopBar,
  WeekBars,
  curve,
  radius,
  space,
  useTokens,
  type TabKey,
} from '../../ui';
import { useStepsData, type StepsData } from './hooks';
import { formatCount, reverseHidden } from './model';
import { Page, QuietNote } from './Page';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const TAB_TARGET = { workout: 'Workout', nutrition: 'Nutrition', progress: 'Progress' } as const;

/** One calm card per paused state: a title, one sentence, one button. Never red, never shaming. */
export function pausedCopy(p: StepsData['permission']): { title: string; body: string; action?: string } | null {
  switch (p) {
    case 'granted':
    case 'unknown':
      return null;
    case 'needs_primer':
      return { title: 'Count your steps too', body: 'Walks count on rest days. Turn on step counting when you are ready.', action: 'Set up steps' };
    case 'denied_can_ask':
      return { title: 'Step counting is off', body: 'Your workouts and food tracking work without it. You can try again any time.', action: 'Try again' };
    case 'denied_permanent':
      return { title: 'Step counting is paused', body: 'Your phone will not ask again. It takes about 20 seconds in Settings.', action: 'Turn on in Settings' };
    case 'hc_update_required':
      return { title: 'Health Connect needs an update', body: 'Update it from your app store, or use the phone step sensor instead.', action: 'See options' };
    case 'hc_unavailable':
      return { title: 'Steps are not available here', body: 'This phone cannot share steps with CasaFit right now. Everything else still works.' };
  }
}

export function StepsScreen() {
  const nav = useNavigation<Nav>();
  const t = useTokens();
  const d = useStepsData();
  const paused = pausedCopy(d.permission);
  const toGo = stepsToGo(d.steps, d.goal);
  const met = d.steps >= d.goal;
  const hideReverse = reverseHidden(d.reverse);
  const capped = !d.reverse.allowed && d.reverse.reason === 'daily_cap';

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Page
        top={<TopBar title="Daily steps" onLeading={() => nav.goBack()} />}
      >
        {paused ? (
          <Card tone="sc">
            <View style={{ gap: space.s }} testID="steps-paused-card">
              <Text variant="title" color="osc" accessibilityRole="header">
                {paused.title}
              </Text>
              <Text color="osc" tabular>
                {paused.body}
              </Text>
              {paused.action ? <TonalButton label={paused.action} height={48} onPress={() => nav.navigate('StepsPermission')} /> : null}
            </View>
          </Card>
        ) : null}

        {/* The ring is the one hero moment: today's count leads, and what is left sits right under it. */}
        <View style={{ alignItems: 'center', gap: space.l, paddingTop: space.s }}>
          <View style={{ opacity: d.stale ? 0.6 : 1 }}>
            <StepRing
              value={d.steps}
              max={d.goal}
              size={248}
              stroke={18}
              a11yLabel={`${formatCount(d.steps)} of ${formatCount(d.goal)} steps today${d.stale ? ', last count' : ''}`}
              center={
                <View style={{ alignItems: 'center' }}>
                  <Text variant="timer" tabular style={{ fontSize: 52, lineHeight: 58 }}>
                    {formatCount(d.steps)}
                  </Text>
                  <Text color="osv" tabular>{`of ${formatCount(d.goal)}`}</Text>
                </View>
              }
            />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: t.tc, borderRadius: radius.round, ...curve, paddingHorizontal: space.l, minHeight: 36 }}>
            <Icon name={met ? 'check' : 'directions_walk'} size={16} color="otc" />
            <Text variant="title" color="otc" tabular style={{ fontSize: 14, lineHeight: 20 }}>
              {met ? 'Goal reached' : `${formatCount(toGo)} to go`}
            </Text>
          </View>
        </View>

        {/* One peach card for the week: the bars, with brisk minutes as a line underneath. */}
        <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, padding: space.l, gap: space.l }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.m }}>
            <Text variant="title" accessibilityRole="header" style={{ flex: 1 }}>
              This week
            </Text>
            <Text variant="bodySmall" color="osv" tabular>
              {`Goal ${formatCount(d.goal)}`}
            </Text>
          </View>
          <WeekBars values={d.week.values} labels={d.week.labels} goal={d.goal} highlightIndex={6} height={136} a11yLabels={d.week.a11yLabels} />
          <View
            accessible
            accessibilityLabel={`${d.briskMinutes} / ${BRISK_GOAL_MINUTES}, Brisk minutes`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, borderTopWidth: 1, borderTopColor: t.olv, paddingTop: space.l }}
          >
            <Icon name="bolt" size={20} color="osv" />
            <Text variant="bodySmall" color="osv" style={{ flex: 1 }}>
              Brisk minutes
            </Text>
            <Text variant="title" tabular>
              {d.briskMinutes}
              <Text variant="bodySmall" color="osv" tabular>{` / ${BRISK_GOAL_MINUTES}`}</Text>
            </Text>
          </View>
        </View>

        <View style={{ gap: space.m }}>
          <Text variant="title" accessibilityRole="header">
            Walk modes
          </Text>
          <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, paddingHorizontal: space.l, paddingVertical: space.xs }}>
            <WalkRow icon="directions_walk" title="Normal walk" subtitle="Counted all day in the background" trailing={<OnBadge />} />
            <WalkRow icon="bolt" title="Brisk walk" subtitle="About 100 steps a minute or faster" trailing={<OnBadge />} divider />
            {hideReverse ? null : (
              <WalkRow
                icon="undo"
                title="Reverse walk"
                subtitle={capped ? 'Done for today. Back tomorrow' : 'Opt-in. Safety check first, 15 min a day max'}
                trailing={capped ? null : <TextButton label="Try" onPress={() => nav.navigate('Reverse')} />}
                divider
              />
            )}
          </View>
        </View>

        <QuietNote icon="location_off" text="No GPS. Counted by your phone's step sensor or Health Connect." />
      </Page>
      <BottomNav current={null} onSelect={(k: TabKey) => nav.navigate('Main', { screen: TAB_TARGET[k] })} />
    </View>
  );
}

/** "On" on chartreuse, always with its check and its word: the colour never stands alone. */
function OnBadge() {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: t.tc, borderRadius: radius.round, ...curve, paddingHorizontal: space.m, paddingVertical: space.xs }} accessible accessibilityLabel="On">
      <Icon name="check" size={16} color="otc" />
      <Text variant="labelStrong" color="otc">
        On
      </Text>
    </View>
  );
}

/** Not pressable as a whole: the trailing control is the only target, so it stays reachable. */
function WalkRow({ icon, title, subtitle, trailing, divider }: { icon: string; title: string; subtitle: string; trailing?: React.ReactNode; divider?: boolean }) {
  const t = useTokens();
  return (
    <View style={{ minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, borderTopWidth: divider ? 1 : 0, borderTopColor: t.olv }}>
      <Icon name={icon} size={20} color="osv" />
      <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`${title}, ${subtitle}`}>
        <Text>{title}</Text>
        <Text variant="bodySmall" color="osv" tabular>
          {subtitle}
        </Text>
      </View>
      {trailing}
    </View>
  );
}
