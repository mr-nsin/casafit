import React from 'react';
import { View } from 'react-native';

import type { FoodItem, FoodUnitName } from '../../content/types';
import { Card, Icon, SegmentedControl, Text, Touchable, curve, radius, space, useTokens } from '../../ui';
import { Kcal, joinParts, useShowCalories } from './guard';
import { MAX_PIECES, defaultUnitOf, fractionLabel, pieceWord, portionSteps, portionText } from './logic';
import { getNutritionDeps } from './deps';

export const UNIT_HELP: Record<FoodUnitName, string> = {
  katori: '1 katori is about a small steel bowl (150 ml)',
  chamach: '1 chamach is about one serving spoon (15 ml)',
  piece: 'Count each one you eat',
  g: 'Weigh it, or estimate in grams',
};
const UNIT_TITLE: Record<FoodUnitName, string> = { katori: 'Katori', chamach: 'Chamach', piece: 'Piece', g: 'Grams' };

/** "Dal tadka, 1 1/2 katori" split into the food name and the quantity, so each can be set in its own style. */
export function splitEntry(line: string): { name: string; qty: string } {
  const i = line.lastIndexOf(', ');
  return i < 0 ? { name: line, qty: '' } : { name: line.slice(0, i), qty: line.slice(i + 2) };
}

/**
 * Target bar for a tinted card. The kit bar's track disappears on apricot, so this one uses the
 * elevated surface as its track. It stops at full: going past a target is never drawn as "over".
 */
export function TargetBar({ value, target, label, height = 12 }: { value: number; target: number; label: string; height?: number }) {
  const t = useTokens();
  const pct = target > 0 ? Math.min(100, Math.max(0, (value / target) * 100)) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={{ height, borderRadius: radius.round, backgroundColor: t.el, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct}%`, height, borderRadius: radius.round, backgroundColor: t.p }} />
    </View>
  );
}

/** Minus and plus around a large count, on one peach card. Each press gives a selection tick. */
export function CountStepper({
  value,
  min = 0,
  max = 99,
  onChange,
  label,
  caption,
}: {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
  label: string;
  /** The word under the count, for example "pieces". */
  caption?: string;
}) {
  const t = useTokens();
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const btn = (icon: 'add' | 'remove', name: string, next: number, off: boolean) => (
    <Touchable
      label={`${name} ${label}`}
      onPress={() => onChange(clamp(next))}
      disabled={off}
      minSize={52}
      haptic="select"
      style={{
        width: 52,
        height: 52,
        borderRadius: radius.round,
        ...curve,
        backgroundColor: t.el,
        borderWidth: 1,
        borderColor: t.edge,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} color="on" />
    </Touchable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, backgroundColor: t.c3, borderRadius: radius.xl, ...curve, padding: space.l }}>
      {btn('remove', 'Decrease', value - 1, value <= min)}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Text
          variant="title"
          tabular
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min, max, now: value, text: String(value) }}
          accessibilityLiveRegion="polite"
          style={{ fontSize: 32, lineHeight: 38, minWidth: 56, textAlign: 'center' }}
        >
          {value}
        </Text>
        {caption ? (
          <Text variant="bodySmall" color="osv">
            {caption}
          </Text>
        ) : null}
      </View>
      {btn('add', 'Increase', value + 1, value >= max)}
    </View>
  );
}

/** Katori, chamach, piece and gram portion picker. Steps come from the catalogue row. */
export function PortionPicker({
  food,
  unit,
  portions,
  onUnit,
  onPortions,
}: {
  food: FoodItem;
  unit: FoodUnitName;
  portions: number;
  onUnit: (u: FoodUnitName) => void;
  onPortions: (n: number) => void;
}) {
  const t = useTokens();
  const content = getNutritionDeps().content();
  const { steps } = portionSteps(food, unit);
  const unitTitle = (u: FoodUnitName) => {
    if (u !== 'piece') return UNIT_TITLE[u];
    const w = pieceWord(content, food, 2);
    return w.charAt(0).toUpperCase() + w.slice(1);
  };
  const stepLabel = (s: number) => (unit === 'piece' ? portionText(content, food, unit, s) : `${fractionLabel(s)} ${UNIT_TITLE[unit].toLowerCase()}`);
  return (
    <View style={{ gap: space.m }}>
      <Text variant="title" accessibilityRole="header">
        How much?
      </Text>
      {food.units.length > 1 ? (
        <SegmentedControl
          label="Portion unit"
          value={unit}
          onChange={onUnit}
          options={food.units.map((u) => ({ value: u.unit, label: unitTitle(u.unit) }))}
        />
      ) : null}
      {/* The chosen portion is terracotta with cream figures; the others rest on peach. */}
      <View accessibilityRole="radiogroup" accessibilityLabel="Portion size" style={{ flexDirection: 'row', gap: space.s }}>
        {steps.map((s) => {
          const sel = s === portions;
          return (
            <Touchable
              key={s}
              role="radio"
              label={stepLabel(s)}
              selected={sel}
              onPress={() => onPortions(s)}
              minSize={52}
              haptic="select"
              style={{
                flex: 1,
                height: 52,
                borderRadius: radius.round,
                ...curve,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: sel ? t.p : t.c3,
              }}
            >
              <Text variant="title" color={sel ? 'op' : 'on'} tabular>
                {fractionLabel(s)}
              </Text>
            </Touchable>
          );
        })}
      </View>
      {unit === 'piece' ? (
        <CountStepper
          label={`${pieceWord(content, food, 2)} you eat`}
          value={portions}
          min={1}
          max={MAX_PIECES}
          onChange={onPortions}
          caption={pieceWord(content, food, portions)}
        />
      ) : null}
      <Text variant="bodySmall" color="osv" tabular>
        {UNIT_HELP[unit]}
      </Text>
    </View>
  );
}

/**
 * One catalogue result. The name and its default portion sit on the left, protein and (if shown)
 * kcal are right-aligned figures. The whole row opens the food. With calories hidden the right
 * column simply holds one line.
 */
export function FoodRow({ food, onPress, last = false }: { food: FoodItem; onPress: () => void; /** No hairline under the last row of a list. */ last?: boolean }) {
  const t = useTokens();
  const content = getNutritionDeps().content();
  const u = food.units.find((x) => x.unit === defaultUnitOf(food))!;
  const n = content.nutrients(food, u.unit, u.default);
  const show = useShowCalories();
  const name = content.t(food.nameKey);
  const portion = portionText(content, food, u.unit, u.default);
  const protein = `${Math.round(n.proteinG)} g protein`;
  const kcal = show ? `${Math.round(n.kcal)} kcal` : null;
  const summary = joinParts([portion, protein, kcal]);
  return (
    <Touchable
      label={`${name}, ${summary}`}
      onPress={onPress}
      minSize={64}
      spring={false}
      style={{
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.m,
        paddingVertical: space.m,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: t.olv,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={2}>{name}</Text>
        <Text variant="bodySmall" color="osv" tabular>
          {portion}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text variant="title" tabular style={{ fontSize: 14, lineHeight: 20 }}>
          {protein}
        </Text>
        {kcal ? (
          <Text variant="label" color="osv" tabular>
            {kcal}
          </Text>
        ) : null}
      </View>
      <Icon name="chevron_right" size={20} color="osv" />
    </Touchable>
  );
}

/** A saved meal in the sheet: name, then its size in tabular figures. */
export function SavedMealRow({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  return (
    <Touchable
      label={`${title}, ${subtitle}`}
      onPress={onPress}
      minSize={64}
      spring={false}
      style={{ minHeight: 64, borderRadius: radius.l, ...curve, flexDirection: 'row', alignItems: 'center', gap: space.l, paddingHorizontal: space.l }}
    >
      <View style={{ flex: 1 }}>
        <Text>{title}</Text>
        <Text variant="bodySmall" color="osv" tabular>
          {subtitle}
        </Text>
      </View>
      <Icon name="chevron_right" color="osv" />
    </Touchable>
  );
}

export { Card, Kcal };
