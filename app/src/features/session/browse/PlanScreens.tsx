// WeekPlan, Why and Plan (plan detail). All read the local plan; none writes.

import React, { useState } from 'react';
import { View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';

import type { RootStackParamList } from '../../../app/types';
import type { PlanDayRow } from '../../../db/repositories';
import {
  Badge,
  Card,
  EmptyState,
  ExerciseVisual,
  FilledButton,
  Icon,
  IconButton,
  InfoNote,
  SessionSegmentBar,
  StatTile,
  Text,
  TextButton,
  TonalButton,
  Touchable,
  WeekStrip,
  curve,
  elevation,
  radius,
  space,
  useTokens,
} from '../../../ui';
import { addDays } from '../../../engine';
import { getSessionDeps } from '../deps';
import { startSession } from '../start';
import { usePlanData, useSkipped, useWeekRows } from './hooks';
import {
  DOT,
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
  answerRows,
  completedDates,
  dayIcon,
  dayKindFor,
  dayTitle,
  daySub,
  parsePlanDayKey,
  parseSession,
  phaseMinutes,
  planDayKey,
  reasonSentence,
  styleLabel,
  weekSummary,
  weekdayIndex,
  workSteps,
} from './model';
import { Page, useBackOrHome, useBrowseNav, type Nav } from './Page';
import { loadContent } from '../../../content';
import { MoveRow, ReadyMadePlanView, typicalMoveId } from './LibraryScreens';

function useStartDay(nav: Nav) {
  return (row: PlanDayRow | undefined) => {
    const session = parseSession(row);
    if (!row) return;
    if (!session) {
      nav.navigate('Plan', { planDayId: planDayKey(row.planWeek, row.dayIndex) });
      return;
    }
    nav.navigate(startSession(session, { planWeek: row.planWeek, planDay: row.dayIndex }));
  };
}

function NoPlan({ back }: { back: () => void }) {
  const nav = useBrowseNav();
  return (
    <Page topBar={{ leading: 'back', onLeading: back }}>
      <EmptyState icon="event" title="No plan yet" body="Answer a few questions and we build your week on this phone.">
        <FilledButton label="Build my plan" onPress={() => nav.navigate('Goals')} />
      </EmptyState>
    </Page>
  );
}

// ---- WeekPlan ----

export function WeekPlanScreen() {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const t = useTokens();
  const data = usePlanData();
  const startDay = useStartDay(nav);
  // 0 is the week the plan is on; -1 is the week before, +1 the week after. Only weeks with saved rows can be stepped to.
  const [shift, setShift] = useState(0);
  const week = data.plan ? data.plan.weekNumber + shift : null;
  const other = useWeekRows(week, data.rows);
  if (data.loading) return <Page topBar={{ leading: 'back', onLeading: back }}><View /></Page>;
  if (!data.plan || !data.clock) return <NoPlan back={back} />;

  const { clock, plan } = data;
  const rows = shift === 0 ? data.rows : (other.rows ?? []);
  const hasPrev = other.rows ? other.hasPrev : false;
  const hasNext = other.rows ? other.hasNext : false;
  const past = shift < 0;
  const dates = clock.dates.map((d) => addDays(d, shift * 7));
  const summary = weekSummary(rows);
  const stepGoal = data.profile?.stepGoal ?? 7000;
  const todayRow = rows.find((r) => r.dayIndex === clock.dayIndex);
  const weekLabel = `Week ${plan.weekNumber + shift}`;
  const done = completedDates(data.logs, data.tz);

  return (
    <Page
      topBar={{ title: 'My plan', leading: 'back', onLeading: back, trailingText: { label: 'Why this plan', onPress: () => nav.navigate('Why') } }}
      footer={
        shift === 0 ? (
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <TonalButton label="Change mix" onPress={() => nav.navigate('Mix')} style={{ flex: 1 }} />
            <FilledButton label="Start today" leadingIcon="play_arrow" onPress={() => startDay(todayRow)} style={{ flex: 1 }} disabled={!parseSession(todayRow)} />
          </View>
        ) : undefined
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <IconButton icon="chevron_left" label="Previous week" onPress={() => setShift((n) => n - 1)} disabled={!hasPrev} />
        <Text variant="title" tabular style={{ flex: 1, textAlign: 'center' }}>
          {weekLabel}
        </Text>
        <IconButton icon="chevron_right" label="Next week" onPress={() => setShift((n) => n + 1)} disabled={!hasNext} />
      </View>
      {shift !== 0 ? (
        <View style={{ alignItems: 'center' }}>
          <TextButton label="This week" onPress={() => setShift(0)} />
        </View>
      ) : null}
      {/* The week at a glance. The cards below say the same in words, so screen readers skip the strip. */}
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <WeekStrip
          days={dates.map((date, i) => {
            const row = rows.find((r) => r.dayIndex === i);
            const isToday = shift === 0 && i === clock.dayIndex;
            const isDone = done.has(date);
            return {
              day: WEEKDAY_SHORT[weekdayIndex(date)]!,
              kind: dayKindFor(row, { today: isToday, done: isDone }),
              icon: isDone && !isToday ? 'check' : dayIcon(row),
              height: 72,
            };
          })}
        />
      </View>
      <Text color="osv" tabular>
        {summary.workouts} workouts {DOT} {summary.minutes} minutes{summary.mix ? ` ${DOT} ${summary.mix}` : ''}
      </Text>
      {past ? <Text variant="bodySmall" color="osv">This week is behind you, so it is for reading only.</Text> : null}
      <View style={{ gap: space.s }}>
        {dates.map((date, i) => {
          const row = rows.find((r) => r.dayIndex === i);
          const isToday = shift === 0 && i === clock.dayIndex;
          const rest = !row || row.kind === 'rest';
          const day = WEEKDAY_SHORT[weekdayIndex(date)]!;
          const full = WEEKDAY_LONG[weekdayIndex(date)]!;
          const title = dayTitle(row);
          const sub = daySub(row, isToday, stepGoal);
          // Workout days show the move that takes most of the session. Rest, walk and stretch days have no picture.
          const figure = row && row.kind === 'workout' ? typicalMoveId(workSteps(parseSession(row))) : undefined;
          const quiet = !figure && !isToday;
          const open = () => (rest ? nav.navigate('HomeRest') : nav.navigate('Plan', { planDayId: planDayKey(row!.planWeek, row!.dayIndex) }));
          return (
            <View
              key={date}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                minHeight: quiet ? 64 : 80,
                borderRadius: radius.xl,
                ...curve,
                // Today is apricot and the one raised card; workout days are white with a hairline; days off sit on the canvas.
                backgroundColor: isToday ? t.pc : quiet ? t.bg : t.el,
                borderWidth: 1,
                borderColor: isToday ? 'transparent' : t.olv,
                padding: space.s,
                gap: space.m,
                ...(isToday ? elevation.card : {}),
              }}
            >
              {figure ? (
                <ExerciseVisual exerciseId={figure} size="tile" />
              ) : (
                <View style={{ width: quiet ? 48 : 64, height: quiet ? 48 : 64, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={dayIcon(row)} color={isToday ? 'opc' : 'osv'} />
                </View>
              )}
              <Touchable label={`${full}: ${title}, ${sub}`} onPress={open} minSize={64} style={{ flex: 1, justifyContent: 'center' }}>
                <Text variant="labelStrong" color={isToday ? 'opc' : 'osv'}>
                  {day}
                </Text>
                <Text variant="title" color={isToday ? 'opc' : 'on'}>
                  {title}
                </Text>
                <Text variant="bodySmall" color={isToday ? 'opc' : 'osv'}>
                  {sub}
                </Text>
              </Touchable>
              {rest || isToday || past ? (
                <View style={{ width: 48, alignItems: 'center' }}>
                  <Icon name="chevron_right" color={isToday ? 'opc' : 'osv'} />
                </View>
              ) : (
                <IconButton icon="swap_horiz" label={`Swap ${full}`} onPress={() => nav.navigate('Editor', { planDayId: planDayKey(row!.planWeek, row!.dayIndex) })} />
              )}
            </View>
          );
        })}
      </View>
      {shift === 0 && !hasNext ? (
        <Text variant="bodySmall" color="osv">
          Weeks 2 and 3 are built when you get there, from how week {plan.weekNumber} felt.
        </Text>
      ) : null}
    </Page>
  );
}

// ---- Why ----

/** A section heading on the Why page: Fraunces, one step under the page's opening line. */
function WhyHeading({ title }: { title: string }) {
  return (
    <Text variant="headline" accessibilityRole="header" style={{ fontSize: 20, lineHeight: 26, marginTop: space.s }}>
      {title}
    </Text>
  );
}

export function WhyScreen() {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const t = useTokens();
  const data = usePlanData();
  const skipped = useSkipped(data.plan, data.profile);
  if (data.loading) return <Page topBar={{ title: 'Why this plan', leading: 'back', onLeading: back }}><View /></Page>;
  if (!data.plan) return <NoPlan back={back} />;
  const rows = answerRows(data.plan);

  return (
    <Page
      topBar={{ title: 'Why this plan', leading: 'back', onLeading: back }}
      footer={<FilledButton label="Got it" onPress={() => nav.navigate('WeekPlan')} />}
    >
      <Text variant="headline">Rules on your phone built this week from your answers. Nothing is guessed.</Text>
      <WhyHeading title="What we used" />
      {/* One calm card: the four answers, each with its own Change link. */}
      <Card tone="c3" style={{ paddingVertical: space.xs }}>
        {rows.map((r, i) => (
          <View key={r.key} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 64, gap: space.m, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: t.olv }}>
            <Icon name={r.icon} color="p" />
            <View style={{ flex: 1, paddingVertical: space.s }} accessible accessibilityLabel={`${r.label}: ${r.value}`}>
              <Text variant="label" color="osv">
                {r.label}
              </Text>
              <Text>{r.value}</Text>
            </View>
            <TextButton label="Change" onPress={() => nav.navigate(r.to)} accessibilityHint={`Change ${r.label.toLowerCase()}`} style={{ paddingHorizontal: space.s }} />
          </View>
        ))}
      </Card>
      {skipped.length ? (
        <>
          <WhyHeading title="What we left out, and why" />
          <View style={{ gap: space.s }}>
            {skipped.map((s) => {
              const subtitle = `${reasonSentence(s.reason)} We left it out.`;
              return (
                <Touchable
                  key={s.exerciseId}
                  label={`${s.name}, ${subtitle}`}
                  onPress={() => nav.navigate('Lunge', { excludedExerciseId: s.exerciseId })}
                  minSize={72}
                  spring={false}
                  style={{ minHeight: 72, borderRadius: radius.xl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv, flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.s }}
                >
                  <ExerciseVisual exerciseId={s.exerciseId} size="row" />
                  <View style={{ flex: 1 }}>
                    <Text>{s.name}</Text>
                    <Text variant="bodySmall" color="osv">
                      {subtitle}
                    </Text>
                  </View>
                  <View style={{ width: 40, alignItems: 'center' }}>
                    <Icon name="chevron_right" color="osv" />
                  </View>
                </Touchable>
              );
            })}
          </View>
        </>
      ) : null}
      <WhyHeading title="How it changes" />
      <InfoNote
        icon="autorenew"
        text="After each session you tell us how it felt. Too easy adds reps or a harder move next week. Too hard does the opposite."
      />
    </Page>
  );
}

// ---- Plan (plan detail) ----

type PlanRoute = RouteProp<RootStackParamList, 'Plan'>;

export function PlanScreen() {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const route = useRoute<PlanRoute>();
  const data = usePlanData();
  const startDay = useStartDay(nav);
  const skipped = useSkipped(data.plan, data.profile);
  const params = route.params;
  // A day from another week (stepped to in WeekPlan) is read from its own saved rows.
  const dayKey = parsePlanDayKey(params?.planDayId);
  const otherWeek = useWeekRows(dayKey && data.plan && dayKey.week !== data.plan.weekNumber ? dayKey.week : null, data.rows);

  if (params?.readyMadeId) return <ReadyMadePlanView id={params.readyMadeId} data={data} back={back} />;

  if (data.loading) return <Page topBar={{ leading: 'back', onLeading: back }}><View /></Page>;
  if (!data.plan || !data.clock) return <NoPlan back={back} />;

  const key = dayKey;
  const weekShift = key ? key.week - data.plan.weekNumber : 0;
  const pool = weekShift === 0 ? data.rows : (otherWeek.rows ?? []);
  const row = key
    ? pool.find((r) => r.planWeek === key.week && r.dayIndex === key.dayIndex)
    : data.rows.find((r) => r.dayIndex === data.clock!.dayIndex);
  if (!row && weekShift !== 0 && !otherWeek.rows) return <Page topBar={{ leading: 'back', onLeading: back }}><View /></Page>;
  if (!row) {
    return (
      <Page topBar={{ leading: 'back', onLeading: back }}>
        <EmptyState icon="event" title="We could not find that day" body="Open it again from your week." />
      </Page>
    );
  }

  const session = parseSession(row);
  const isToday = weekShift === 0 && row.dayIndex === data.clock.dayIndex;
  const readOnly = weekShift < 0;
  const moves = workSteps(session);
  const mins = phaseMinutes(session);
  const baseDate = data.clock.dates[row.dayIndex];
  const date = baseDate ? addDays(baseDate, weekShift * 7) : undefined;
  const label = isToday ? "Today's plan" : `${date ? WEEKDAY_LONG[weekdayIndex(date)] : 'Planned'}'s plan`;
  const content = getSessionDeps().content;
  const skip = skipped[0];
  const full = loadContent();

  return (
    <Page
      topBar={{ leading: 'back', onLeading: back }}
      footer={
        session && !readOnly ? (
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <TonalButton label="Edit" onPress={() => nav.navigate('Editor', { planDayId: planDayKey(row.planWeek, row.dayIndex), from: 'plan' })} style={{ flex: 1 }} />
            <FilledButton label="Start session" leadingIcon="play_arrow" onPress={() => startDay(row)} style={{ flex: 2 }} />
          </View>
        ) : undefined
      }
    >
      <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.l, ...elevation.card }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.l }}>
          {/* The same picture as the Home card: the session's first work move. */}
          {moves[0] ? <ExerciseVisual exerciseId={moves[0].exerciseId} size="card" /> : null}
          <View style={{ flex: 1, gap: space.xs }}>
            <Text variant="label" color="opc">
              {label}
            </Text>
            <Text variant="display" color="opc" accessibilityRole="header">
              {dayTitle(row)}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: space.s, flexWrap: 'wrap' }}>
          {session ? <Badge label={`${mins.total} min`} tone="el" /> : null}
          <Badge label="No equipment" tone="el" />
          <Badge label={styleLabel(row.style ?? session?.style)} tone="el" />
        </View>
      </Card>

      {session ? (
        <>
          <SessionSegmentBar warm={mins.warm} work={mins.work} cool={mins.cool} height={36} />
          <Text variant="title" tabular accessibilityRole="header" style={{ marginTop: space.s }}>
            {moves.length} {moves.length === 1 ? 'move' : 'moves'}
          </Text>
          <View style={{ gap: space.s }}>
            {moves.map((m) => {
              const cue = content.exercise(m.exerciseId)?.cue;
              return (
                <MoveRow
                  key={m.id}
                  exerciseId={m.exerciseId}
                  title={m.name}
                  subtitle={cue ?? undefined}
                  steps={full.exercise(m.exerciseId)?.stepKeys.map((k) => full.t(k))}
                  muscles={full.exercise(m.exerciseId)?.muscles}
                  trailing={`${m.sets} × ${m.workS}s`}
                  onPress={() => nav.navigate('Exercise', { exerciseId: m.exerciseId })}
                />
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
            {skip ? (
              <>
                <Text variant="bodySmall" color="osv">
                  {skip.name} {skip.name.endsWith('s') ? 'are' : 'is'} skipped for you.
                </Text>
                <TextButton label="See why" onPress={() => nav.navigate('Lunge', { excludedExerciseId: skip.exerciseId })} />
              </>
            ) : null}
            <TextButton label="Why this plan" onPress={() => nav.navigate('Why')} />
            <TextButton label="Warm-up and cool-down" onPress={() => nav.navigate('Parts')} />
          </View>
        </>
      ) : (
        <>
          <StatTile value={row.kind === 'walk' ? 'Easy walk' : row.kind === 'stretch' ? 'Gentle stretch' : 'Rest day'} label={daySub(row, isToday, data.profile?.stepGoal ?? 7000)} />
          <Text color="osv">{row.kind === 'rest' ? 'Your muscles get stronger while you rest. Keep it easy.' : 'This one is optional. Do as much as feels good.'}</Text>
          {row.kind === 'walk' ? <FilledButton label="See steps" leadingIcon="directions_walk" onPress={() => nav.navigate('Steps')} /> : null}
          <TextButton label="Why this plan" onPress={() => nav.navigate('Why')} />
        </>
      )}
    </Page>
  );
}
