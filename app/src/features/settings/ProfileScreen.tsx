// Profile (m3-profile): account hub. Stats come from the session log on this phone.

import { Animated, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import type { PlanRow } from '../../db/repositories';
import { describeSignIn } from '../../services/auth';
import { useAuth } from '../../state/auth';
import { Avatar, Chip, ListRow, Text, curve, radius, space, useEntrance, useTokens } from '../../ui';
import { Group, Page } from './Page';
import { useProfileData, useProfileStats } from './hooks';
import { initials, languageFor } from './model';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const STYLE_LABEL = { normal: 'Normal', yoga: 'Yoga', dance: 'Dance' } as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function goalSummary(plan: PlanRow | null): string {
  if (!plan) return 'Build your plan';
  const goal =
    plan.goal === 'body_part' && plan.bodyParts.length
      ? plan.bodyParts.map(cap).join(' and ')
      : plan.goal === 'gentler'
        ? 'A gentler start'
        : 'Stay fit';
  const styles = plan.styles.map((s) => STYLE_LABEL[s]).join(' + ');
  return `${goal} · ${plan.daysPerWeek} days${styles ? ` · ${styles}` : ''}`;
}

/** A tabular figure over its name. Spoken as "value, label". */
function Figure({ value, label }: { value: number; label: string }) {
  return (
    <View accessible accessibilityLabel={`${value}, ${label}`} style={{ flex: 1, gap: 2 }}>
      <Text variant="title" tabular style={{ fontSize: 28, lineHeight: 34 }}>
        {value}
      </Text>
      <Text variant="bodySmall" color="osv">
        {label}
      </Text>
    </View>
  );
}

/** `tabRoot`: the screen is the Profile tab, so it has no back arrow. */
export function ProfileScreen({ tabRoot }: { tabRoot?: boolean } = {}) {
  const t = useTokens();
  const nav = useNavigation<Nav>();
  const { profile, plan } = useProfileData();
  const stats = useProfileStats();
  const { freeChecksRemaining, pro, account } = useAuth();
  const pop = useEntrance();
  const name = profile?.name?.trim();

  return (
    <Page
      topBar={{
        title: 'Profile',
        leading: tabRoot ? 'none' : 'back',
        onLeading: () => (nav.canGoBack() ? nav.goBack() : nav.navigate('Main')),
        trailing: [{ icon: 'settings', label: 'Settings', onPress: () => nav.navigate('Settings') }],
      }}
    >
      {/* The peach avatar and the name are the one headline on this screen. */}
      <Animated.View style={{ alignItems: 'center', gap: space.s, paddingBottom: space.s, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <Avatar initials={initials(name)} size={88} onEdit={() => nav.navigate('EditProfile')} />
        <Text variant="headline" accessibilityRole="header" style={{ textAlign: 'center', paddingTop: space.xs }}>
          {name || 'Your profile'}
        </Text>
        {account ? (
          <Text variant="bodySmall" color="osv" style={{ textAlign: 'center' }}>
            {describeSignIn(account.provider, account.emailMasked)}
          </Text>
        ) : null}
        <Chip
          role="button"
          icon="photo_camera"
          tone="tc"
          label={pro.active ? 'Pro · Unlimited form checks' : `Free · ${freeChecksRemaining} form checks left`}
          onPress={() => nav.navigate(pro.active ? 'ManagePro' : 'Paywall')}
        />
      </Animated.View>

      {/* One quiet card for the three totals, split by hairlines, instead of three coloured tiles. */}
      <View style={{ flexDirection: 'row', gap: space.l, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv, borderRadius: radius.xl, ...curve, padding: space.l }}>
        <Figure value={stats?.streak ?? 0} label="Day streak" />
        <View style={{ width: 1, backgroundColor: t.olv }} />
        <Figure value={stats?.sessions ?? 0} label="Sessions" />
        <View style={{ width: 1, backgroundColor: t.olv }} />
        <Figure value={stats?.minutes ?? 0} label="Minutes" />
      </View>

      <Group>
        <ListRow icon="bar_chart" title="Your progress" subtitle="Sessions, minutes and your weekly recap" onPress={() => nav.navigate('Progress')} />
        <ListRow icon="gps_fixed" title="My goal" subtitle={goalSummary(plan)} onPress={() => nav.navigate(plan ? 'Why' : 'Goals')} />
        <ListRow icon="monitor_weight" title="Weekly check-in" subtitle="Only you see this" trailing="Due Sunday" onPress={() => nav.navigate('CheckIn')} />
      </Group>

      <Group>
        <ListRow icon="edit" title="Edit profile" onPress={() => nav.navigate('EditProfile')} />
        <ListRow icon="event_note" title="My plan" onPress={() => nav.navigate('WeekPlan')} />
        <ListRow icon="restaurant_menu" title="Food plan" onPress={() => nav.navigate('NutriPlan')} />
        <ListRow icon="translate" title="Language and voice" trailing={languageFor(profile?.locale).english} onPress={() => nav.navigate('Language')} />
        <ListRow icon="shield" title="Privacy and data" onPress={() => nav.navigate('Privacy')} />
        <ListRow icon="help" title="Help and support" onPress={() => nav.navigate('Help')} />
      </Group>
    </Page>
  );
}

/** The Profile tab. */
export const ProfileTab = () => <ProfileScreen tabRoot />;
