// Workout tab: Home (training day, resume, comeback) and HomeRest (rest day).
// One decision for today, then optional paths. Everything is read locally.

import React, { useCallback, useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { PlanDayRow } from '../../../db/repositories';
import { useAuth } from '../../../state/auth';
import { usePreferences, useShowCalories } from '../../../state/preferences';
import {
  Card,
  ConfirmDialog,
  EmptyState,
  ExerciseVisual,
  FilledButton,
  FormCheckChip,
  Icon,
  IconButton,
  ListRow,
  PhotoCard,
  ProgressBar,
  ProgressRing,
  SessionSegmentBar,
  StatusBanner,
  Text,
  TextButton,
  Touchable,
  WeekStrip,
  curve,
  elevation,
  photoFor,
  radius,
  space,
  useEntrance,
  useTokens,
} from '../../../ui';
import { addDays, localDateKey } from '../../../engine';
import { startSession, loadResumableSession } from '../start';
import { isFinished, useSessionStore } from '../store';
import { mythOfTheWeek } from '../../learn/model';
import { usePlanData, useTodayExtras, type PlanData } from './hooks';
import {
  BODY_PART_TILES,
  DOT,
  READY_MADE,
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
  completedDates,
  dayIcon,
  dayKindFor,
  dayTitle,
  formatCount,
  isComeback,
  isKneeFriendly,
  localDate,
  parseSession,
  phaseMinutes,
  planDayKey,
  sessionMeta,
  weekdayIndex,
  workSteps,
} from './model';
import { Page, useBackOrHome, useBrowseNav, type Nav } from './Page';
import { openReadyMade } from './actions';
import { comebackRebuildPending, rebuildComebackWeek } from './comeback';
import { contentFlags, isSafePlan } from './library';
import { typicalMoveId, useScreenFocused } from './LibraryScreens';
import { loadContent } from '../../../content';
import { getSessionDeps } from '../deps';

const firstName = (name: string | null | undefined): string => (name ?? '').trim().split(/\s+/)[0] ?? '';

interface Resume {
  title: string;
  minutesDone: number;
  budgetMin: number;
  /** Nothing left to play, but never saved to the week. Offer to save it instead of resuming. */
  finished: boolean;
}

/** A saved session inside its 24 hour window, or null. Re-read each time Home gets focus. */
function useResume(): [Resume | null, () => void] {
  const [resume, setResume] = useState<Resume | null>(null);
  const [tick, setTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void (async () => {
        const st = useSessionStore.getState();
        // A session that is already live in memory is shown as it is; never overwrite it from disk.
        const inMemory = st.plan && !st.trial && !st.logged && (st.status === 'paused' || st.status === 'complete');
        const r = inMemory ? { title: st.plan!.title, minutesDone: Math.floor(st.activeMs / 60000), finished: isFinished(st) } : await loadResumableSession();
        if (!live) return;
        const plan = useSessionStore.getState().plan;
        setResume(r ? { ...r, budgetMin: Math.max(1, Math.round((plan?.budgetS ?? 900) / 60)) } : null);
      })().catch(() => undefined);
      return () => {
        live = false;
      };
    }, [tick]),
  );
  return [resume, () => setTick((n) => n + 1)];
}

function useFormChecks() {
  const left = useAuth((s) => s.freeChecksRemaining);
  const pro = useAuth((s) => s.pro.active);
  return { left, pro };
}

function Header({ today, week, title, onPaywall, onProfile, back }: { today: string; week: number; title: string; onPaywall: () => void; onProfile: () => void; back?: () => void }) {
  const { left, pro } = useFormChecks();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, paddingTop: space.s }}>
      {back ? <IconButton icon="arrow_back" label="Back" onPress={back} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodySmall" color="osv">
          {WEEKDAY_LONG[weekdayIndex(today)]} {DOT} Week {week}
        </Text>
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {!pro ? <FormCheckChip remaining={left} onPress={onPaywall} /> : null}
      <IconButton icon="person" label="Profile" onPress={onProfile} />
    </View>
  );
}

function strip(opts: {
  data: PlanData;
  nav: Nav;
  done: Set<string>;
}) {
  const { data, nav, done } = opts;
  const clock = data.clock!;
  return (
    <WeekStrip
      days={clock.dates.map((date, i) => {
        const row = data.rows.find((r) => r.dayIndex === i);
        const isToday = i === clock.dayIndex;
        const isDone = done.has(date);
        const kind = dayKindFor(row, { today: isToday, done: isDone });
        const day = WEEKDAY_SHORT[weekdayIndex(date)]!;
        const full = WEEKDAY_LONG[weekdayIndex(date)]!;
        const what = isDone ? 'done' : dayTitle(row);
        return {
          day,
          kind,
          height: 68,
          icon: isDone && !isToday ? 'check' : undefined,
          caption: isDone && !isToday ? undefined : String(Number(date.slice(8, 10))),
          a11yLabel: `${full}${isToday ? ', today' : ''}: ${what}`,
          onPress: () => {
            if (row && isToday && row.kind !== 'rest') nav.navigate('Plan', { planDayId: planDayKey(row.planWeek, row.dayIndex) });
            else if (!row || row.kind === 'rest') nav.navigate('HomeRest');
            else nav.navigate('WeekPlan');
          },
        };
      })}
    />
  );
}

// ---- Training day ----

function TodayCard({ row, doneToday, resumeShown, onStart }: { row: PlanDayRow; doneToday: boolean; resumeShown: boolean; onStart: () => void }) {
  const nav = useBrowseNav();
  const enter = useEntrance({ duration: 400 });
  const focused = useScreenFocused();
  const t = useTokens();
  const session = parseSession(row);
  // The picture is the session's first work move.
  const firstMove = workSteps(session)[0]?.exerciseId;
  const todayPhoto = photoFor(firstMove);
  const moves = [...new Set(workSteps(session).map((s) => s.exerciseId))].slice(0, 4);
  const mins = phaseMinutes(session);
  const hasSession = !!session;
  const label = doneToday ? 'Done today' : resumeShown ? 'Today, or start fresh' : 'Today';
  const buttonLabel = doneToday ? 'Go again' : resumeShown ? 'Start fresh' : row.kind === 'walk' ? 'See steps' : 'Start';
  const press = () => {
    if (hasSession) onStart();
    else if (row.kind === 'walk') nav.navigate('Steps');
    else nav.navigate('Plan', { planDayId: planDayKey(row.planWeek, row.dayIndex) });
  };
  return (
    <Animated.View
      style={{ opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}
    >
      <Card tone="pc" style={{ gap: space.l, ...elevation.card }} radiusSize={radius.xxl}>
        {hasSession && todayPhoto ? (
          <PhotoCard photo={todayPhoto} style={{ height: 176, padding: space.m, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.xs }}>
              <Icon name={doneToday ? 'check_circle' : 'today'} size={16} color="p" />
              <Text variant="labelStrong" color="on">{label}</Text>
            </View>
          </PhotoCard>
        ) : hasSession ? (
          <View style={{ height: 232, borderRadius: radius.xl, ...curve, backgroundColor: t.c1, overflow: 'hidden', padding: space.l, justifyContent: 'space-between' }}>
            <View style={{ position: 'absolute', right: -24, bottom: -8 }}>
              <ExerciseVisual exerciseId={firstMove} px={210} playing={focused} tone="c1" style={{ borderWidth: 0, backgroundColor: 'transparent' }} />
            </View>
            <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.xs }}>
              <Icon name={doneToday ? 'check_circle' : 'today'} size={16} color="p" />
              <Text variant="labelStrong" color="on">{label}</Text>
            </View>
            <View style={{ width: '58%', gap: space.xs }}>
              <Text variant="headline" color="on" accessibilityRole="header" accessibilityLabel={`Today's session: ${dayTitle(row)}`}>
                {dayTitle(row)}
              </Text>
              <Text variant="bodySmall" color="osv">{sessionMeta(session, row.style)}</Text>
            </View>
          </View>
        ) : (
          <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <Icon name={doneToday ? 'check_circle' : 'today'} size={20} color="opc" />
            <Text variant="label" color="opc">{label}</Text>
          </View>
        )}
        {!hasSession || todayPhoto ? (
          <>
            <Text variant="headline" color="opc" accessibilityRole="header" accessibilityLabel={`Today's session: ${dayTitle(row)}`}>
              {dayTitle(row)}
            </Text>
            <Text color="opc">{hasSession ? sessionMeta(session, row.style) : row.kind === 'walk' ? 'Easy pace, no equipment' : 'Optional, no equipment'}</Text>
          </>
        ) : null}
        {hasSession ? (
          <>
            <View style={{ flexDirection: 'row', gap: space.s }} accessibilityLabel="Moves in this session">
              {moves.map((id) => (
                <ExerciseVisual key={id} exerciseId={id} px={64} tone="el" style={{ borderRadius: radius.l }} />
              ))}
            </View>
            <SessionSegmentBar warm={mins.warm} work={mins.work} cool={mins.cool} height={36} onTonal />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <TextButton label="Warm-up" onPress={() => nav.navigate('Parts', { part: 'warmup' })} />
              <Text variant="bodySmall" color="opc" tabular>
                {mins.total} min total
              </Text>
              <TextButton label="Cool-down" onPress={() => nav.navigate('Parts', { part: 'cooldown' })} />
            </View>
          </>
        ) : null}
        <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
          <FilledButton label={buttonLabel} leadingIcon={row.kind === 'walk' ? 'directions_walk' : 'play_arrow'} onPress={press} style={{ flex: 1, minHeight: 56 }} />
          {hasSession ? (
            <>
              <IconButton icon="swap_horiz" label="Swap today's session" tone="tonal" size={56} onPress={() => nav.navigate('Editor')} />
              <IconButton icon="tune" label="Edit today's session" tone="tonal" size={56} onPress={() => nav.navigate('Editor')} />
            </>
          ) : null}
        </View>
      </Card>
    </Animated.View>
  );
}

function ResumeCard({ resume, onResume, onDiscard }: { resume: Resume; onResume: () => void; onDiscard: () => void }) {
  const pct = Math.min(100, Math.round((resume.minutesDone / resume.budgetMin) * 100));
  return (
    <Card tone="sc" style={{ gap: space.m }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Icon name="pause_circle" size={20} color="osc" />
        <Text variant="label" color="osc">
          Paused session {DOT} kept for 24 hours
        </Text>
      </View>
      <Text variant="title" color="osc" accessibilityRole="header">
        Resume your session
      </Text>
      <Text color="osc" tabular>
        {resume.title} {DOT} {resume.minutesDone} of {resume.budgetMin} min done
      </Text>
      <ProgressBar value={pct} label="Session progress" />
      <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
        <FilledButton label="Resume" leadingIcon="play_arrow" onPress={onResume} style={{ flex: 1 }} />
        <TextButton label="Discard" onPress={onDiscard} />
      </View>
    </Card>
  );
}

function SaveCard({ resume, onSave, onDiscard, busy }: { resume: Resume; onSave: () => void; onDiscard: () => void; busy: boolean }) {
  return (
    <Card tone="sc" style={{ gap: space.m }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Icon name="check_circle" size={20} color="osc" />
        <Text variant="label" color="osc">
          Finished session
        </Text>
      </View>
      <Text variant="title" color="osc" accessibilityRole="header">
        Save your session
      </Text>
      <Text color="osc" tabular>
        {resume.title} {DOT} {resume.minutesDone} min done
      </Text>
      <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
        <FilledButton label="Save session" leadingIcon="check" onPress={onSave} disabled={busy} style={{ flex: 1 }} />
        <TextButton label="Discard" onPress={onDiscard} disabled={busy} />
      </View>
      <Text variant="bodySmall" color="osc">
        You finished this one, so it can count toward your week. Discarding is fine too.
      </Text>
    </Card>
  );
}

function MythCard() {
  const nav = useBrowseNav();
  const t = useTokens();
  const today = localDate(getSessionDeps().clock.wall());
  let content: ReturnType<typeof loadContent> | null = null;
  try {
    content = loadContent();
  } catch {
    content = null;
  }
  const myth = content ? mythOfTheWeek(content.myths ?? [], today) : null;
  if (!content || !myth) return null;
  const title = content.t(myth.titleKey);
  return (
    <Touchable
      label={`Myth of the week: ${title}`}
      onPress={() => nav.navigate('Myth', { mythId: myth.id })}
      minSize={64}
      style={{ minHeight: 72, borderRadius: radius.xl, ...curve, backgroundColor: t.c3, padding: space.l, flexDirection: 'row', alignItems: 'center', gap: space.m }}
    >
      <Icon name="lightbulb" color="p" />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label" color="osv">
          Myth of the week
        </Text>
        <Text variant="bodySmall" numberOfLines={2}>
          {title}
        </Text>
      </View>
      <Icon name="chevron_right" color="osv" />
    </Touchable>
  );
}

const TILE_TINTS = [
  { bg: 'pc', fg: 'opc' },
  { bg: 'tc', fg: 'otc' },
  { bg: 'sc', fg: 'osc' },
] as const;

/** Ready-made plan card: tinted, title and meta on the left, the move picture on the right. */
function Tile({ planId, exerciseId, title, meta, onPress, width, tint = 0 }: { planId?: string; exerciseId: string | undefined; title: string; meta: string; onPress: () => void; width?: number; tint?: number }) {
  const t = useTokens();
  const tone = TILE_TINTS[tint % TILE_TINTS.length]!;
  // A list row: pastel thumbnail, name and length, a round go button.
  return (
    <Touchable
      label={`${title}, ${meta}`}
      onPress={onPress}
      minSize={44}
      style={{ width, borderRadius: radius.xl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.edge, padding: space.s, gap: space.m, flexDirection: 'row', alignItems: 'center', ...elevation.card }}
    >
      <ExerciseVisual exerciseId={exerciseId} px={72} tone={tone.bg} style={{ borderRadius: radius.l }} />
      <View style={{ flex: 1, gap: space.xs }}>
        <Text variant="title" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="bodySmall" color="osv" numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <View style={{ width: 44, height: 44, borderRadius: radius.round, backgroundColor: t[tone.bg], alignItems: 'center', justifyContent: 'center', marginRight: space.xs }}>
        <Icon name="play_arrow" size={22} color={tone.fg} />
      </View>
    </Touchable>
  );
}

function SectionRow({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.m }}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {action ? <TextButton label={action} onPress={onAction} /> : null}
    </View>
  );
}

function BodyPartGrid({ focus }: { focus: string[] }) {
  const t = useTokens();
  const nav = useBrowseNav();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
      {BODY_PART_TILES.map((p) => {
        const on = focus.includes(p.id);
        return (
          <Touchable
            key={p.id}
            label={on ? `${p.label}, your focus` : p.label}
            onPress={() => nav.navigate('BodyPart', { part: p.id })}
            minSize={56}
            style={{
              flexBasis: '31.5%',
              flexGrow: 1,
              height: 64,
              borderRadius: radius.xl,
              ...curve,
              backgroundColor: on ? t.pc : t.c3,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="labelStrong" color={on ? 'opc' : 'on'}>
              {p.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

type RingCell = { label: string; a11y: string; onPress: () => void; value: number; max: number; tone: 'p' | 't' | 's'; center: string; caption: string; sub?: string };

function RingTile({ cell }: { cell: RingCell }) {
  return (
    <Touchable label={cell.a11y} onPress={cell.onPress} minSize={104} style={{ flex: 1, alignItems: 'center', gap: space.xs, paddingVertical: space.s }}>
      <ProgressRing
        value={cell.value}
        max={cell.max}
        size={76}
        stroke={8}
        tone={cell.tone}
        a11yLabel={cell.caption}
        center={<Text variant="title" tabular>{cell.center}</Text>}
      />
      <Text variant="labelStrong">{cell.caption}</Text>
      {cell.sub ? <Text variant="label" color="osv" tabular>{cell.sub}</Text> : null}
    </Touchable>
  );
}

function TodaySoFar({ today, stepGoal, weekDone, weekTotal }: { today: string; stepGoal: number; weekDone: number; weekTotal: number }) {
  const t = useTokens();
  const nav = useBrowseNav();
  const showCalories = useShowCalories();
  const extras = useTodayExtras(today);
  const { steps, food } = extras;
  const protein = extras.proteinTargetG ?? 0;
  const cells: RingCell[] = [
    {
      label: 'Sessions',
      a11y: `${weekDone} of ${weekTotal} sessions this week`,
      onPress: () => nav.navigate('WeekPlan'),
      value: weekDone,
      max: weekTotal,
      tone: 'p',
      center: `${weekDone}/${weekTotal}`,
      caption: 'Sessions',
      sub: 'this week',
    },
    {
      label: 'Steps',
      a11y: steps ? `${formatCount(steps.steps)} of ${formatCount(stepGoal)} steps, ${steps.briskMinutes} brisk minutes` : 'Count your steps',
      onPress: () => nav.navigate('Steps'),
      value: steps?.steps ?? 0,
      max: stepGoal,
      tone: 't',
      center: steps ? formatCount(steps.steps) : '-',
      caption: 'Steps',
      sub: steps ? `of ${formatCount(stepGoal)}` : 'Tap to count',
    },
    {
      label: 'Protein',
      a11y: food ? `Food, ${Math.round(food.proteinG)} grams protein` : 'Food, log a meal',
      onPress: () => nav.navigate('Main', { screen: 'Nutrition' }),
      value: food?.proteinG ?? 0,
      max: protein,
      tone: 's',
      center: food ? `${Math.round(food.proteinG)}g` : '-',
      caption: 'Protein',
      sub: !food ? 'Log a meal' : showCalories ? `${formatCount(food.kcal)} kcal` : protein ? `of ${protein} g` : 'Calories hidden',
    },
  ];
  return (
    <View style={{ gap: space.s }}>
      <SectionRow title="Today so far" />
      <View style={{ flexDirection: 'row', borderRadius: radius.xxl, ...curve, backgroundColor: t.c3, padding: space.s }}>
        {cells.map((c) => (
          <RingTile key={c.label} cell={c} />
        ))}
      </View>
      {!showCalories ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: t.sc, borderRadius: radius.l, ...curve, paddingLeft: space.l, minHeight: 48 }}>
          <Icon name="visibility_off" size={20} color="osc" />
          <Text variant="bodySmall" color="osc" style={{ flex: 1 }}>
            Calories are hidden everywhere in CasaFit. Protein still counts.
          </Text>
          <TextButton label="Show" onPress={() => void usePreferences.getState().setShowCalories(true)} />
        </View>
      ) : null}
    </View>
  );
}

function TrainingHome({ data, standalone }: { data: PlanData; standalone?: boolean }) {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const clock = data.clock!;
  const plan = data.plan!;
  const [resume, refreshResume] = useResume();
  const [saving, setSaving] = useState(false);
  const [easeAsk, setEaseAsk] = useState(false);
  const [easeState, setEaseState] = useState<'idle' | 'working' | 'done' | 'failed'>('idle');
  const [easePending, setEasePending] = useState(false);
  const done = completedDates(data.logs, data.tz);
  const row = data.rows.find((r) => r.dayIndex === clock.dayIndex)!;
  const comeback = isComeback(data.logs, clock.today, data.tz);
  const doneToday = done.has(clock.today) && !resume;
  const resumeOffered = !!resume && !resume.finished;
  const workouts = data.rows.filter((r) => r.kind === 'workout');
  const nth = workouts.filter((r) => r.dayIndex <= row.dayIndex).length;
  const name = firstName(data.profile?.name);
  const lastSessionAt = data.logs.reduce<number | null>((m, l) => (m === null || l.completedAt > m ? l.completedAt : m), null);
  useEffect(() => {
    if (!comeback) return undefined;
    let live = true;
    void comebackRebuildPending(lastSessionAt).then((p) => live && setEasePending(p));
    return () => {
      live = false;
    };
  }, [comeback, lastSessionAt]);
  const ease = async () => {
    setEaseAsk(false);
    setEaseState('working');
    try {
      const r = await rebuildComebackWeek();
      if (r.ok) {
        setEasePending(false);
        setEaseState('done');
        await data.reload();
      } else setEaseState('failed');
    } catch {
      setEaseState('failed');
    }
  };
  const title = comeback ? (name ? `Welcome back, ${name}` : 'Welcome back') : name ? `Let's move, ${name}` : "Let's move";

  const start = () => {
    const session = parseSession(row);
    if (!session) return;
    nav.navigate(startSession(session, { planWeek: row.planWeek, planDay: row.dayIndex }));
  };

  return (
    <Page
      tabRoot={!standalone}
      header={
        <Header
          today={clock.today}
          week={plan.weekNumber}
          title={title}
          back={standalone ? back : undefined}
          onPaywall={() => nav.navigate('Paywall')}
          onProfile={() => nav.navigate('Profile')}
        />
      }
    >
      {strip({ data, nav, done })}
      {comeback ? (
        <Card tone="tc" style={{ gap: space.xs }}>
          <Text variant="title" color="otc" accessibilityRole="header">
            Good to see you
          </Text>
          <Text color="otc">Start where you are. One session today is plenty.</Text>
          {easePending && easeState !== 'done' ? (
            <TextButton label="Make this week a bit lighter" onPress={() => setEaseAsk(true)} disabled={easeState === 'working'} />
          ) : null}
        </Card>
      ) : null}
      {easeState === 'done' ? (
        <StatusBanner variant="status">Done. Your week starts today and is a little lighter.</StatusBanner>
      ) : null}
      {easeState === 'failed' ? (
        <StatusBanner variant="info">We could not lighten the week just now. Your plan is unchanged, and today's session is still there.</StatusBanner>
      ) : null}
      <ConfirmDialog
        visible={easeAsk}
        icon="spa"
        title="Ease back in?"
        body="We will rebuild this week one step gentler, with a day less, starting today. Your finished sessions stay. Any changes you made to this week's plan will be reset."
        onDismiss={() => setEaseAsk(false)}
        actions={[
          { label: 'Keep my plan', onPress: () => setEaseAsk(false), variant: 'tonal' },
          { label: 'Make it lighter', onPress: () => void ease(), variant: 'filled' },
        ]}
      />
      {row.kind === 'workout' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text tabular>
            Today is session {nth} of {workouts.length}
          </Text>
          <TextButton label="Full plan" onPress={() => nav.navigate('WeekPlan')} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <TextButton label="Full plan" onPress={() => nav.navigate('WeekPlan')} />
        </View>
      )}
      {resume?.finished ? (
        <SaveCard
          resume={resume}
          busy={saving}
          onSave={() => {
            setSaving(true);
            void useSessionStore
              .getState()
              .saveFinished()
              .then(() => {
                useSessionStore.getState().reset();
                refreshResume();
                void data.reload();
              })
              .finally(() => setSaving(false));
          }}
          onDiscard={() => {
            setSaving(true);
            void useSessionStore
              .getState()
              .discardFinished()
              .then(() => {
                useSessionStore.getState().reset();
                refreshResume();
              })
              .finally(() => setSaving(false));
          }}
        />
      ) : resume ? (
        <ResumeCard
          resume={resume}
          onResume={() => nav.navigate('Paused')}
          onDiscard={() => {
            void useSessionStore
              .getState()
              .endWithoutSaving()
              .then(() => {
                useSessionStore.getState().reset();
                refreshResume();
              });
          }}
        />
      ) : null}
      <TodayCard row={row} doneToday={doneToday} resumeShown={resumeOffered} onStart={start} />
      <TodaySoFar today={clock.today} stepGoal={data.profile?.stepGoal ?? 7000} weekDone={workouts.filter((r) => done.has(clock.dates[r.dayIndex]!)).length} weekTotal={workouts.length} />
      <SectionRow title="Ready-made plans" action="See all" onAction={() => nav.navigate('Library')} />
      <View style={{ gap: space.s }} testID="ready-made">
        {READY_MADE.filter((p) => isSafePlan(loadContent(), p.id, contentFlags(data.profile))).map((p, i) => (
          <Tile
            key={p.id}
            planId={p.id}
            tint={i}
            exerciseId={typicalMoveId(loadContent().plan(p.id)?.work)}
            title={p.title}
            meta={p.meta}
            width={undefined}
            onPress={() => openReadyMade(nav, p.id, data)}
          />
        ))}
      </View>
      <SectionRow title="Train a body part" />
      <Text variant="bodySmall" color="osv">
        {plan.bodyParts.length ? 'Shaded: your focus' : 'Pick one for a quick session'}
      </Text>
      <BodyPartGrid focus={plan.bodyParts} />
      <MythCard />
    </Page>
  );
}

// ---- Rest day ----

function RestHome({ data, standalone }: { data: PlanData; standalone?: boolean }) {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const clock = data.clock!;
  const plan = data.plan!;
  const done = completedDates(data.logs, data.tz);
  const doneThisWeek = clock.dates.filter((d) => done.has(d)).length;
  const planned = data.rows.filter((r) => r.kind === 'workout').length;
  const name = firstName(data.profile?.name);
  const tomorrow = data.rows.find((r) => r.dayIndex === (clock.dayIndex + 1) % 7);
  const tomorrowDate = addDays(clock.today, 1);
  const stretch = data.rows.find((r) => r.kind === 'stretch');
  const minutes = data.logs
    .filter((l) => l.status === 'complete' && clock.dates.includes(localDateKey(l.completedAt, data.tz)))
    .reduce((a, l) => a + Math.round(l.durationS / 60), 0);
  const goal = data.profile?.stepGoal ?? 7000;

  return (
    <Page
      tabRoot={!standalone}
      header={
        <Header
          today={clock.today}
          week={plan.weekNumber}
          title={name ? `Rest well, ${name}` : 'Rest well'}
          back={standalone ? back : undefined}
          onPaywall={() => nav.navigate('Paywall')}
          onProfile={() => nav.navigate('Profile')}
        />
      }
    >
      {strip({ data, nav, done })}
      <Text color="osv" tabular>
        {doneThisWeek} of {planned} workouts done this week. Nicely paced.
      </Text>
      <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.s, alignItems: 'center' }}>
        <View accessible accessibilityLabel="Rest day" style={{ minHeight: 44, justifyContent: 'center' }}>
          <Icon name="bedtime" size={36} color="opc" />
        </View>
        <Text variant="label" color="opc">
          Today
        </Text>
        <Text variant="headline" color="opc" accessibilityRole="header">
          Rest day
        </Text>
        <Text color="opc" style={{ textAlign: 'center' }}>
          Your muscles get stronger while you rest. Keep it easy today.
        </Text>
      </Card>
      <View style={{ gap: space.s }}>
        <ListRow icon="directions_walk" title="10-minute easy walk" subtitle={`A little movement toward ${formatCount(goal)} steps`} tone="c3" onPress={() => nav.navigate('Steps')} />
        <ListRow
          icon="spa"
          title="Gentle stretch"
          subtitle={`8 min ${DOT} Easy ${DOT} optional`}
          tone="c3"
          onPress={() => nav.navigate('Plan', stretch ? { planDayId: planDayKey(stretch.planWeek, stretch.dayIndex) } : { readyMadeId: 'morning-stretch' })}
        />
        {doneThisWeek > 0 ? (
          <ListRow
            icon="auto_awesome"
            title={`Week ${plan.weekNumber} recap`}
            subtitle={`${doneThisWeek} ${doneThisWeek === 1 ? 'session' : 'sessions'}, ${minutes} minutes`}
            tone="tc"
            onPress={() => nav.navigate('Recap')}
          />
        ) : null}
      </View>
      {tomorrow ? (
        <View style={{ gap: space.s }}>
          <Text variant="title" accessibilityRole="header">
            Tomorrow
          </Text>
          <ListRow
            icon={dayIcon(tomorrow)}
            title={dayTitle(tomorrow)}
            subtitle={[
              WEEKDAY_LONG[weekdayIndex(tomorrowDate)],
              tomorrow.kind === 'workout' ? `${phaseMinutes(parseSession(tomorrow)).total} min` : 'optional',
              isKneeFriendly(parseSession(tomorrow)) ? 'knee-friendly' : null,
            ]
              .filter(Boolean)
              .join(` ${DOT} `)}
            tone="c3"
            onPress={() => nav.navigate('Plan', { planDayId: planDayKey(tomorrow.planWeek, tomorrow.dayIndex) })}
          />
        </View>
      ) : null}
    </Page>
  );
}

// ---- Screens ----

function Empty() {
  const nav = useBrowseNav();
  return (
    <Page tabRoot>
      <EmptyState icon="event" title="Your plan is on its way" body="Answer a few questions and we build your first week on this phone.">
        <FilledButton label="Build my plan" onPress={() => nav.navigate('Goals')} />
      </EmptyState>
    </Page>
  );
}

function LoadError({ onRetry, tabRoot }: { onRetry: () => void; tabRoot?: boolean }) {
  return (
    <Page tabRoot={tabRoot}>
      <EmptyState icon="refresh" title="We could not load your plan" body="Your plan is still saved on this phone. Give it another go.">
        <FilledButton label="Try again" onPress={onRetry} />
      </EmptyState>
    </Page>
  );
}

function Loading({ tabRoot }: { tabRoot?: boolean }) {
  return (
    <Page tabRoot={tabRoot}>
      <View style={{ paddingTop: space.xl }}>
        <ProgressBar label="Loading your plan" />
      </View>
    </Page>
  );
}

/** Workout tab root. Shows the rest-day layout when today is a rest day. */
export function HomeScreen({ standalone }: { standalone?: boolean } = {}) {
  const data = usePlanData();
  if (data.loading) return <Loading tabRoot />;
  if (data.error) return <LoadError tabRoot onRetry={() => void data.reload()} />;
  if (!data.plan || !data.clock) return <Empty />;
  const row = data.rows.find((r) => r.dayIndex === data.clock!.dayIndex);
  // The engine writes rest days as 'walk' or 'stretch' (the suggestion), so anything but a workout is a rest day.
  if (!row || row.kind !== 'workout') return <RestHome data={data} standalone={standalone} />;
  return <TrainingHome data={data} standalone={standalone} />;
}

/** Route `HomeRest`: the rest-day layout, reached from a rest day pill. */
export function HomeRestScreen() {
  const data = usePlanData();
  if (data.loading) return <Loading />;
  if (data.error) return <LoadError onRetry={() => void data.reload()} />;
  if (!data.plan || !data.clock) return <Empty />;
  return <RestHome data={data} standalone />;
}
