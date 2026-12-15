import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import {
  BottomSheet,
  Card,
  EmptyState,
  Fab,
  FilledButton,
  Icon,
  InfoNote,
  IconButton,
  SearchField,
  Text,
  TextButton,
  TipCard,
  TonalButton,
  ToggleRow,
  TopBar,
  curve,
  elevation,
  radius,
  space,
  useTokens,
} from '../../../ui';
import { usePreferences } from '../../../state/preferences';
import type { FoodUnitName } from '../../../content/types';
import { getNutritionDeps, todayKey } from '../deps';
import { Kcal, joinParts, useShowCalories, useTopInset } from '../guard';
import { copyYesterday, logFood, useNav, useNutritionData } from '../hooks';
import { SLOTS, SLOT_LABEL, slotForHour, entryLine, entryNutrients, proteinCopy, STATUS_WORD, totals } from '../logic';
import { proteinStatus } from '../../../engine';
import { SavedMealRow, TargetBar, splitEntry } from '../components';
import { FoodEmptyView } from './FoodEmptyScreen';

/** Nutrition tab root (m3-nutrition). Shows the empty state (m3-foodempty) until something is logged. */
export function NutritionScreen() {
  const nav = useNav();
  const t = useTokens();
  const topInset = useTopInset();
  const show = useShowCalories();
  const setShow = usePreferences((s) => s.setShowCalories);
  const data = useNutritionData();
  const [savedOpen, setSavedOpen] = useState(false);
  const content = getNutritionDeps().content();

  // First open: ask the four profile questions (PRD). Only after the load so we know there is none.
  useEffect(() => {
    if (data.loaded && !data.profile) nav.navigate('NutriProfile');
  }, [data.loaded, data.profile, nav]);

  if (!data.loaded && data.error) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: topInset, padding: space.l }}>
        <EmptyState icon="info" title="We could not load your food log" body="Your entries are safe on this phone. Try again in a moment.">
          <FilledButton label="Try again" leadingIcon="refresh" onPress={() => void data.reload()} />
        </EmptyState>
      </View>
    );
  }
  if (!data.loaded) return <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: topInset }} />;

  if (data.today.length === 0) {
    return (
      <FoodEmptyView
        hasProfile={!!data.profile}
        hasYesterday={data.yesterday.length > 0}
        onSameAsYesterday={async () => {
          await copyYesterday(data.yesterday);
          await data.reload();
        }}
        plan={data.plan?.days}
      />
    );
  }

  const tot = totals(content, data.today);
  const targetP = data.profile?.targetProteinG ?? 0;
  const targetK = data.profile?.targetKcal ?? 0;
  const day = getNutritionDeps().now().toLocaleDateString('en-IN', { weekday: 'long' });
  const status = proteinStatus(tot.proteinG, targetP);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: topInset }}>
      <TopBar
        leading="none"
        title={day}
        trailing={[{ icon: 'tune', label: data.profile ? 'Food plan' : 'Set up food plan', onPress: () => nav.navigate(data.profile ? 'NutriPlan' : 'NutriProfile') }]}
      />
      <ScrollView contentContainerStyle={{ padding: space.l, gap: space.l, paddingBottom: 120 }}>
        <Text variant="headline" accessibilityRole="header">
          Nutrition
        </Text>

        {/* Today in one apricot card, and the only raised layer. Protein leads, so the card reads the same with calories hidden. */}
        <View style={{ backgroundColor: t.pc, borderRadius: radius.xxl, ...curve, ...elevation.card, padding: space.xl, gap: space.m }}>
          <View style={{ gap: space.xs }}>
            {targetP > 0 ? (
              <Text variant="title" color="opc">
                Protein
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.s, flexWrap: 'wrap' }}>
              <Text variant="timer" color="opc" tabular style={{ fontSize: 64, lineHeight: 68 }}>
                {tot.proteinG}
              </Text>
              <Text variant="title" color="opc" tabular>
                {targetP > 0 ? `of ${targetP} g` : 'g protein so far'}
              </Text>
            </View>
          </View>
          {targetP > 0 ? <TargetBar value={tot.proteinG} target={targetP} label={`Protein: ${tot.proteinG} of ${targetP} g`} /> : null}
          {targetP > 0 ? (
            <Text color="opc" tabular>
              {proteinCopy(tot.proteinG, targetP)}
            </Text>
          ) : null}
          <View style={{ borderTopWidth: 1, borderTopColor: t.edge, paddingTop: space.m, gap: space.s }}>
            {show ? (
              targetK > 0 ? (
                <>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.m }}>
                    <Text variant="bodySmall" color="opc">
                      Calories
                    </Text>
                    <Text variant="bodySmall" color="opc" tabular>
                      {tot.kcal} of {targetK} kcal
                    </Text>
                  </View>
                  <TargetBar value={tot.kcal} target={targetK} height={6} label={`Calories: ${tot.kcal} of ${targetK} kcal`} />
                </>
              ) : (
                <Kcal value={tot.kcal} color="opc" />
              )
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                <Icon name="visibility_off" size={20} color="opc" />
                <Text variant="bodySmall" color="opc" tabular style={{ flex: 1 }}>
                  {joinParts([STATUS_WORD[status], `${tot.portions} portions logged`])}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ gap: space.s }}>
          <ToggleRow title="Show calories" subtitle="Turn off to track protein and portions only" value={show} onChange={(v) => void setShow(v)} />
          {show ? null : <InfoNote icon="visibility_off" text="Calories are hidden on Home, meals, your food plan and search. Turn on Show calories above to see them again." />}
        </View>

        <View style={{ gap: space.m }}>
          <SearchField value="" onChange={() => {}} placeholder="Search foods" onFocus={() => nav.navigate('FoodSearch')} />
          <View style={{ flexDirection: 'row', gap: space.s, flexWrap: 'wrap' }}>
            <TonalButton
              label="Same as yesterday"
              height={48}
              disabled={data.yesterday.length === 0}
              onPress={async () => {
                await copyYesterday(data.yesterday);
                await data.reload();
              }}
            />
            <TonalButton label="Saved meals" height={48} onPress={() => setSavedOpen(true)} />
          </View>
        </View>

        {SLOTS.map((slot) => {
          const rows = data.today.filter((e) => e.meal === slot || (slot === 'snack' && e.meal === 'other'));
          const slotTot = totals(content, rows);
          return (
            <Card key={slot} tone="c3" style={{ gap: space.xs }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.m }}>
                <Text variant="title" style={{ flex: 1 }} accessibilityRole="header">
                  {SLOT_LABEL[slot]}
                </Text>
                {rows.length > 0 ? (
                  <Text variant="bodySmall" color="osv" tabular>
                    {joinParts([`${slotTot.proteinG} g protein`, show ? `${slotTot.kcal} kcal` : null])}
                  </Text>
                ) : null}
              </View>
              {rows.map((e) => {
                const line = entryLine(content, e);
                const { name, qty } = splitEntry(line);
                return (
                  <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, borderTopWidth: 1, borderTopColor: t.olv, paddingTop: space.xs }}>
                    <View style={{ flex: 1, gap: 2, paddingVertical: space.xs }}>
                      <Text>{name}</Text>
                      {qty ? (
                        <Text variant="bodySmall" color="osv" tabular>
                          {qty}
                        </Text>
                      ) : null}
                    </View>
                    <IconButton
                      icon="delete"
                      label={`Remove ${line}`}
                      onPress={async () => {
                        await getNutritionDeps().repos().food.remove(e.id);
                        await data.reload();
                      }}
                    />
                  </View>
                );
              })}
              <View style={rows.length > 0 ? { borderTopWidth: 1, borderTopColor: t.olv } : null}>
                <TextButton label={`Add ${SLOT_LABEL[slot].toLowerCase()}`} leadingIcon="add" onPress={() => nav.navigate('FoodSearch', { slot })} />
              </View>
            </Card>
          );
        })}

        <TipCard text="Dal, curd and paneer are easy ways to add protein to a meal." />
      </ScrollView>
      <View style={{ position: 'absolute', right: space.l, bottom: space.xl }}>
        <Fab label="Log a meal" icon="add" onPress={() => nav.navigate('FoodSearch')} />
      </View>

      <BottomSheet visible={savedOpen} title="Saved meals" onDismiss={() => setSavedOpen(false)}>
        {data.saved.length === 0 ? (
          <Text color="osv">You have no saved meals yet.</Text>
        ) : (
          data.saved.map((m) => {
            const kcal = m.items.reduce((a, i) => a + (entryNutrients(content, { ...i, snapshot: null })?.kcal ?? 0), 0);
            return (
              <SavedMealRow
                key={m.id}
                title={m.name}
                subtitle={show ? `${Math.round(kcal)} kcal` : `${m.items.length} items`}
                onPress={async () => {
                  for (const i of m.items) await logFood(i.foodId, i.unit as FoodUnitName, i.portions, slotForHour(getNutritionDeps().now().getHours()), todayKey());
                  setSavedOpen(false);
                  await data.reload();
                }}
              />
            );
          })
        )}
      </BottomSheet>
    </View>
  );
}
