import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomNav, FilledButton, Icon, OutlinedButton, Text, Touchable, curve, radius, space, useTokens } from '../../../ui';
import { getNutritionDeps } from '../deps';
import { useTopInset } from '../guard';
import { copyYesterday, useNav, useNutritionData } from '../hooks';
import { SLOT_LABEL, slotForHour, slotTotals, type PlanDays } from '../logic';

function suggestion(planDays: unknown, now: Date): string | null {
  const days = planDays as PlanDays | null;
  if (!Array.isArray(days)) return null;
  const dayIdx = (now.getDay() + 6) % 7; // Monday = 0
  const slot = days[dayIdx]?.find((s) => s.slot === slotForHour(now.getHours())) ?? days[dayIdx]?.[0];
  const item = slot?.items[0];
  if (!slot || !item) return null;
  const c = getNutritionDeps().content();
  const f = c.food(item.foodId);
  if (!f) return null;
  return `Today's suggestion: ${c.t(f.nameKey)}, ${slotTotals(c, slot).proteinG} g protein.`;
}

/** Body of m3-foodempty. Also rendered inside the Nutrition tab until the first entry of the day. */
export function FoodEmptyView({
  hasProfile,
  hasYesterday,
  onSameAsYesterday,
  plan,
}: {
  hasProfile: boolean;
  hasYesterday: boolean;
  onSameAsYesterday: () => void | Promise<void>;
  onShowCalories?: boolean;
  plan?: unknown;
}) {
  const nav = useNav();
  const t = useTokens();
  const topInset = useTopInset();
  const now = getNutritionDeps().now();
  const slot = slotForHour(now.getHours());
  const time = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  const day = now.toLocaleDateString('en-IN', { weekday: 'long' });
  const hint = hasProfile ? suggestion(plan, now) : null;
  // The quiet link under the buttons sits on a peach row, so it reads as tappable without a border.
  const linkRow = { minHeight: 56, borderRadius: radius.xl, ...curve, backgroundColor: t.c3, padding: space.l, flexDirection: 'row', alignItems: 'center', gap: space.m } as const;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: space.xl, paddingTop: topInset + space.m, gap: space.l }}>
      <View style={{ gap: space.xs }}>
        <Text variant="bodySmall" color="osv" tabular>{`${day}, ${time}`}</Text>
        <Text variant="headline" accessibilityRole="header">
          Nutrition
        </Text>
      </View>
      {/* No icon in a circle: the state is said in words, left-aligned like the rest of the screen. */}
      <View style={{ gap: space.s, paddingTop: space.xxl, paddingBottom: space.l }}>
        <Text variant="headline" accessibilityRole="header">
          Nothing logged yet today
        </Text>
        <Text color="osv">Add what you eat and we will show your protein as the day goes on.</Text>
      </View>
      <View style={{ gap: space.m }}>
        <FilledButton label={`Log ${SLOT_LABEL[slot].toLowerCase()}`} onPress={() => nav.navigate('FoodSearch', { slot })} />
        <OutlinedButton label="Same as yesterday" disabled={!hasYesterday} onPress={() => void onSameAsYesterday()} />
      </View>
      {hasProfile ? (
        hint ? (
          <Touchable label={hint} onPress={() => nav.navigate('NutriPlan')} spring={false} minSize={56} style={linkRow}>
            <Text variant="bodySmall" tabular style={{ flex: 1 }}>
              {hint}
            </Text>
            <Icon name="chevron_right" size={20} color="osv" />
          </Touchable>
        ) : null
      ) : (
        <Touchable label="Set up your food plan" onPress={() => nav.navigate('NutriProfile')} spring={false} minSize={56} style={linkRow}>
          <Text color="p" style={{ flex: 1 }}>
            Set up your food plan
          </Text>
          <Icon name="chevron_right" size={20} color="p" />
        </Touchable>
      )}
    </ScrollView>
  );
}

/** m3-foodempty as its own route (BottomNav shown because it sits outside the tabs). */
export function FoodEmptyScreen() {
  const nav = useNav();
  const data = useNutritionData();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom }}>
      <FoodEmptyView
        hasProfile={!!data.profile}
        hasYesterday={data.yesterday.length > 0}
        plan={data.plan?.days}
        onSameAsYesterday={async () => {
          await copyYesterday(data.yesterday);
          nav.navigate('Main', { screen: 'Nutrition' });
        }}
      />
      <BottomNav
        current="nutrition"
        onSelect={(k) => nav.navigate('Main', { screen: k === 'workout' ? 'Workout' : k === 'nutrition' ? 'Nutrition' : 'Progress' })}
      />
    </View>
  );
}
