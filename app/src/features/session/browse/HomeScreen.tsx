// Workout tab: Home (training day, resume, comeback) and HomeRest (rest day).
// One decision for today, then optional paths. Everything is read locally.

import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { PlanDayRow } from '../../../db/repositories';
import { useAuth } from '../../../state/auth';
import {
  Card,
  ConfirmDialog,
  CountUp,
  EmptyState,
  ExerciseVisual,
  FilledButton,
  Icon,
  IconButton,
  PersonAvatar,
  PhotoCard,
  ListRow,
  ProgressBar,
  ProgressRing,
  Rise,
  StatusBanner,
  Text,
  TextButton,
  Touchable,
  WeekBars,
  WeekCircles,
  curve,
  fixed,
  photoFor,
  radius,
  space,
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
import { Page, useBackOrHome, useBrowseNav } from './Page';
import { HealthSection } from './HealthSection';
import { openReadyMade } from './actions';
import { comebackRebuildPending, rebuildComebackWeek } from './comeback';
import { contentFlags, isSafePlan } from './library';
import { typicalMoveId } from './LibraryScreens';
import { loadContent } from '../../../content';
import { getSessionDeps } from '../deps';

const firstName = (name: string | null | undefined): string =>
  (name ?? '').trim().split(/\s+/)[0] ?? '';

interface Resume {
  title: string;
  /** Exercise ids of the work moves, for the thumbnails. */
  moves: string[];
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
        const inMemory =
          st.plan &&
          !st.trial &&
          !st.logged &&
          (st.status === 'paused' || st.status === 'complete');
        const r = inMemory
          ? {
              title: st.plan!.title,
              minutesDone: Math.floor(st.activeMs / 60000),
              finished: isFinished(st),
            }
          : await loadResumableSession();
        if (!live) return;
        const plan = useSessionStore.getState().plan;
        setResume(
          r
            ? {
                ...r,
                moves: (plan?.steps ?? []).filter((x) => x.phase === 'work').map((x) => x.exerciseId),
                budgetMin: Math.max(1, Math.round((plan?.budgetS ?? 900) / 60)),
              }
            : null,
        );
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

function Header({
  kicker,
  title,
  onProfile,
  onReminders,
  back,
  initials,
}: {
  kicker: string;
  title: string;
  onProfile: () => void;
  /** The bell. Opens the reminder settings. */
  onReminders?: () => void;
  back?: () => void;
  /** One or two letters from the user's name. Without a name the button shows the person icon. */
  initials?: string;
}) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, paddingTop: space.s }}>
      {back ? <IconButton icon="arrow_back" label="Back" onPress={back} /> : null}
      {!back ? (
        <Touchable
          label="Profile"
          onPress={onProfile}
          minSize={52}
          style={{ width: 52, height: 52, borderRadius: 26, overflow: 'hidden' }}
        >
          <PersonAvatar name={initials} size={52} />
        </Touchable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodySmall" color="osv">
          {kicker}
        </Text>
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {!back ? <IconButton icon="notifications" label="Reminders" tone="tonal" size={48} onPress={onReminders ?? onProfile} /> : null}
    </View>
  );
}

const initialsOf = (name: string | null | undefined): string =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toLocaleUpperCase())
    .join('');

const greetingFor = (ms: number): string => {
  const hour = new Date(ms).getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

/** A white card with a hairline edge and one soft shadow. The base of every card on Home. */
const card = (t: ReturnType<typeof useTokens>) =>
  ({
    borderRadius: radius.xxl,
    ...curve,
    backgroundColor: t.el,
    borderWidth: 1,
    borderColor: t.edge,
  }) as const;

// ---- Training day ----

/** The week as a calendar strip: seven small circles. Done is filled, today is outlined, rest is a quiet dot. */
function WeekStrip({ data, done }: { data: PlanData; done: Set<string> }) {
  const nav = useBrowseNav();
  const clock = data.clock!;
  return (
    <WeekCircles
      days={clock.dates.map((date, i) => {
        const row = data.rows.find((r) => r.dayIndex === i);
        const isToday = i === clock.dayIndex;
        const isDone = done.has(date);
        const full = WEEKDAY_LONG[weekdayIndex(date)]!;
        const what = isDone ? 'done' : dayTitle(row);
        return {
          day: WEEKDAY_SHORT[weekdayIndex(date)]!,
          date: String(Number(date.slice(8, 10))),
          done: isDone,
          today: isToday,
          rest: !row || row.kind === 'rest',
          minutes: data.logs
            .filter((l) => l.status === 'complete' && localDateKey(l.completedAt, data.tz) === date)
            .reduce((m, l) => m + Math.round(l.durationS / 60), 0),
          a11yLabel: `${full}${isToday ? ', today' : ''}: ${what}`,
          onPress: () => {
            if (row && isToday && row.kind !== 'rest')
              nav.navigate('Plan', { planDayId: planDayKey(row.planWeek, row.dayIndex) });
            else if (!row || row.kind === 'rest') nav.navigate('HomeRest');
            else nav.navigate('WeekPlan');
          },
        };
      })}
    />
  );
}

/** The calendar strip. Tap a day to open it; the full plan is one tap away from any rest or future day. */
function CalendarBlock({ data, done }: { data: PlanData; done: Set<string> }) {
  return <WeekStrip data={data} done={done} />;
}


type RowTone = 'p' | 'pc' | 'sc';
const ROW_INK = { p: 'op', pc: 'opc', sc: 'osc' } as const;

/** A plan as a soft row: figure, name, one line of detail and a round play button. */
function PlanRow({
  tone,
  exerciseId,
  photoId,
  kicker,
  title,
  meta,
  onOpen,
  playLabel,
  playIcon = 'play_arrow',
  onPlay,
}: {
  tone: RowTone;
  exerciseId: string | undefined;
  photoId?: string;
  kicker?: string;
  title: string;
  meta: string;
  onOpen: () => void;
  playLabel: string;
  playIcon?: 'play_arrow' | 'directions_walk';
  onPlay: () => void;
}) {
  const t = useTokens();
  const ink = ROW_INK[tone];
  const strong = tone === 'p';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: radius.xxl,
        ...curve,
        backgroundColor: t[tone],
        padding: space.s,
        gap: space.s,
      }}
    >
      <Touchable
        label={`${title}, ${meta}`}
        onPress={onOpen}
        minSize={64}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.m }}
      >
        <ExerciseVisual
          exerciseId={exerciseId}
          photoId={photoId}
          px={64}
          playing={false}
          tone="el"
          style={{ borderRadius: radius.l, borderWidth: 0 }}
        />
        <View style={{ flex: 1, gap: 2 }}>
          {kicker ? (
            <Text variant="label" color={ink}>
              {kicker}
            </Text>
          ) : null}
          <Text variant="title" color={ink} numberOfLines={2}>
            {title}
          </Text>
          <Text variant="bodySmall" color={ink} numberOfLines={2}>
            {meta}
          </Text>
        </View>
      </Touchable>
      <Touchable
        label={playLabel}
        onPress={onPlay}
        minSize={48}
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: strong ? t.el : t.p,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={playIcon} size={22} color={strong ? 'p' : 'op'} />
      </Touchable>
    </View>
  );
}

/** Which photo fronts today's hero: by style, then any move in the session that has one, then a calm default. */
function photoIdForRow(row: PlanDayRow, firstMove: string | undefined): string {
  if (row.style === 'yoga') return 'yoga_flow_15';
  if (row.style === 'dance') return 'dance_cardio_15';
  if (row.kind === 'walk' || row.kind === 'rest') return 'gentle_morning';
  const moves = workSteps(parseSession(row)).map((x) => x.exerciseId);
  const withPhoto = [firstMove, ...moves].find((id) => photoFor(id));
  return withPhoto ?? 'full_body_starter';
}

/** Today's session, the strongest row in the list. */
function TodayRow({
  row,
  doneToday,
  resumeShown,
  onStart,
  position,
}: {
  row: PlanDayRow;
  doneToday: boolean;
  resumeShown: boolean;
  onStart: () => void;
  position: string | null;
}) {
  const nav = useBrowseNav();
  const session = parseSession(row);
  const firstMove = workSteps(session)[0]?.exerciseId;
  const label = doneToday ? 'Done today' : resumeShown ? 'Today, or start fresh' : 'Today';
  const playLabel = doneToday
    ? 'Go again'
    : resumeShown
      ? 'Start fresh'
      : row.kind === 'walk'
        ? 'See steps'
        : 'Start';
  const meta = session
    ? sessionMeta(session, row.style)
    : row.kind === 'walk'
      ? 'Easy pace, no equipment'
      : 'Optional, no equipment';
  const open = () => nav.navigate('Plan', { planDayId: planDayKey(row.planWeek, row.dayIndex) });
  const play = () => {
    if (session) onStart();
    else if (row.kind === 'walk') nav.navigate('Steps');
    else open();
  };
  const minutes = session ? Math.max(1, Math.round(session.budgetS / 60)) : null;
  return (
    <Rise index={1}>
      <HeroCard
        exerciseId={firstMove}
        photoId={photoIdForRow(row, firstMove)}
        kicker={position ? `${label} ${DOT} ${position}` : label}
        title={dayTitle(row)}
        meta={meta}
        minutes={minutes}
        onOpen={open}
        playLabel={playLabel}
        playIcon={row.kind === 'walk' ? 'directions_walk' : 'play_arrow'}
        onPlay={play}
      />
    </Rise>
  );
}

/**
 * Today's session as the one big card on Home: the figure on a white tile, the name, a few quiet facts as
 * pills and a single Start button. Tapping the picture or name opens the plan; Start begins it.
 */
function HeroCard({
  exerciseId,
  photoId,
  kicker,
  title,
  meta,
  minutes,
  onOpen,
  playLabel,
  playIcon,
  onPlay,
}: {
  exerciseId: string | undefined;
  photoId?: string;
  kicker: string;
  title: string;
  meta: string;
  minutes: number | null;
  onOpen: () => void;
  playLabel: string;
  playIcon: 'play_arrow' | 'directions_walk';
  onPlay: () => void;
}) {
  const t = useTokens();
  const photo = photoFor(photoId) ?? photoFor(exerciseId);
  if (photo) {
    return (
      <PhotoCard photo={photo} corner={radius.xxl} style={{ minHeight: 280, padding: space.l, gap: space.m }}>
        <Touchable label={`${title}, ${meta}`} onPress={onOpen} minSize={64} style={{ gap: space.xs }}>
          <Text variant="label" style={{ color: fixed.photo.fg }}>
            {kicker}
          </Text>
          <Text variant="headline" style={{ color: fixed.photo.fg }} numberOfLines={2}>
            {title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            {minutes ? (
              <View style={{ backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.s, paddingVertical: 2 }}>
                <Text variant="labelStrong" color="on" tabular>
                  {minutes} min
                </Text>
              </View>
            ) : null}
            <Text variant="bodySmall" style={{ color: fixed.photo.fg, flex: 1 }} numberOfLines={2}>
              {meta}
            </Text>
          </View>
        </Touchable>
        <FilledButton label={playLabel} leadingIcon={playIcon} onPress={onPlay} />
      </PhotoCard>
    );
  }
  return (
    <View style={{ borderRadius: radius.xxl, ...curve, backgroundColor: t.pc, padding: space.m, gap: space.m }}>
      <Touchable
        label={`${title}, ${meta}`}
        onPress={onOpen}
        minSize={64}
        style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}
      >
        <ExerciseVisual exerciseId={exerciseId} px={132} playing={false} tone="el" style={{ borderRadius: radius.xl, borderWidth: 0 }} />
        <View style={{ flex: 1, gap: space.xs }}>
          <Text variant="label" color="opc">
            {kicker}
          </Text>
          <Text variant="headline" color="opc" numberOfLines={3}>
            {title}
          </Text>
          {minutes ? (
            <View style={{ alignSelf: 'flex-start', backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.s, paddingVertical: 2 }}>
              <Text variant="labelStrong" color="on" tabular>
                {minutes} min
              </Text>
            </View>
          ) : null}
          <Text variant="bodySmall" color="opc" numberOfLines={2}>
            {meta}
          </Text>
        </View>
      </Touchable>
      <FilledButton label={playLabel} leadingIcon={playIcon} onPress={onPlay} />
    </View>
  );
}

/** Minutes trained on each day of this week, as seven soft bars. */
function WeekProgress({ data }: { data: PlanData }) {
  const t = useTokens();
  const nav = useBrowseNav();
  const clock = data.clock!;
  const values = clock.dates.map((d) =>
    data.logs
      .filter((l) => l.status === 'complete' && localDateKey(l.completedAt, data.tz) === d)
      .reduce((a, l) => a + Math.round(l.durationS / 60), 0),
  );
  const total = values.reduce((a, b) => a + b, 0);
  const active = values.filter((v) => v > 0);
  const average = active.length ? Math.round(total / active.length) : 0;
  const planned = data.rows.filter((r) => r.kind === 'workout');
  const plannedCount = planned.length;
  const doneCount = planned.filter((r) => values[r.dayIndex]! > 0).length;
  return (
    <View style={{ gap: space.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Text variant="title" accessibilityRole="header">
          Your progress
        </Text>
        <TextButton label="See progress" onPress={() => nav.navigate('Progress')} />
      </View>
      <View
        style={{
          borderRadius: radius.xxl,
          ...curve,
          backgroundColor: t.el,
          borderWidth: 1,
          borderColor: t.edge,
          padding: space.l,
          gap: space.m,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
          <ProgressRing
            value={doneCount}
            max={Math.max(1, plannedCount)}
            size={84}
            stroke={9}
            a11yLabel={`${doneCount} of ${plannedCount} workouts done this week`}
            center={
              <Text variant="labelStrong" tabular>
                {doneCount}/{plannedCount}
              </Text>
            }
          />
          <View style={{ flex: 1 }}>
            <CountUp value={total} variant="headline" tabular />
            <Text variant="bodySmall" color="osv">
              {total === 1 ? 'minute trained this week' : 'minutes trained this week'}
            </Text>
          </View>
        </View>
        {total === 0 ? (
          <Text variant="bodySmall" color="osv">
            Your first session fills these bars in.
          </Text>
        ) : (
          <Text variant="bodySmall" color="osv" tabular>
            Dashed line: your average, {average} min on days you train.
          </Text>
        )}
        <WeekBars
          values={values}
          labels={clock.dates.map((d) => WEEKDAY_SHORT[weekdayIndex(d)]!.slice(0, 1))}
          highlightIndex={clock.dayIndex}
          goal={average > 0 ? average : undefined}
          height={104}
          a11yLabels={clock.dates.map(
            (d, i) => `${WEEKDAY_LONG[weekdayIndex(d)]}: ${values[i]} minutes`,
          )}
        />
      </View>
    </View>
  );
}

/** Shared shell for the resume and save cards: a soft sage card, a round icon, a kicker and a title. */
function SessionCard({
  icon,
  kicker,
  title,
  detail,
  pct,
  children,
}: {
  icon: string;
  kicker: string;
  title: string;
  detail: string;
  pct?: number;
  children: React.ReactNode;
}) {
  const t = useTokens();
  return (
    <View
      style={{
        borderRadius: radius.xxl,
        ...curve,
        backgroundColor: t.pc,
        padding: space.l,
        gap: space.m,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: t.el,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={24} color="p" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="label" color="opc">
            {kicker}
          </Text>
          <Text variant="headline" color="opc" accessibilityRole="header">
            {title}
          </Text>
        </View>
      </View>
      <Text variant="title" color="opc" tabular>
        {detail}
      </Text>
      {pct !== undefined ? <ProgressBar value={pct} label="Session progress" height={10} /> : null}
      {children}
    </View>
  );
}

function ResumeCard({
  resume,
  onResume,
  onDiscard,
}: {
  resume: Resume;
  onResume: () => void;
  onDiscard: () => void;
}) {
  const t = useTokens();
  const left = Math.max(0, resume.budgetMin - resume.minutesDone);
  const pct = Math.min(100, Math.round((resume.minutesDone / resume.budgetMin) * 100));
  const thumbs = Array.from(new Set(resume.moves)).slice(0, 4);
  return (
    <View style={{ borderRadius: radius.xxl, ...curve, backgroundColor: t.c3, padding: space.m, gap: space.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Icon name="timer" size={20} color="osv" />
        <Text variant="labelStrong" color="osv" style={{ flex: 1 }}>
          Ongoing workout
        </Text>
        <TextButton label="Discard" onPress={onDiscard} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="headline" accessibilityRole="header" tabular>
            {left} min left
          </Text>
          <Text variant="bodySmall" color="osv">
            {`${resume.title} ${DOT} ${resume.minutesDone} of ${resume.budgetMin} min done`}
          </Text>
        </View>
      </View>
      {thumbs.length ? (
        <View style={{ flexDirection: 'row', gap: space.s }}>
          {thumbs.map((id) => (
            <ExerciseVisual key={id} exerciseId={id} photoId={id} px={64} playing={false} tone="el" style={{ borderRadius: radius.l, borderWidth: 0 }} />
          ))}
        </View>
      ) : null}
      {pct > 0 ? <ProgressBar value={pct} label="Session progress" height={8} /> : null}
      <FilledButton label="Resume" leadingIcon="play_arrow" onPress={onResume} style={{ minHeight: 52 }} />
    </View>
  );
}

function SaveCard({
  resume,
  onSave,
  onDiscard,
  busy,
}: {
  resume: Resume;
  onSave: () => void;
  onDiscard: () => void;
  busy: boolean;
}) {
  return (
    <SessionCard
      icon="check_circle"
      kicker="Finished session"
      title="Save your session"
      detail={`${resume.title} ${DOT} ${resume.minutesDone} min done`}
    >
      <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
        <FilledButton
          label="Save session"
          leadingIcon="check"
          onPress={onSave}
          disabled={busy}
          style={{ flex: 1, minHeight: 56 }}
        />
        <TextButton label="Discard" onPress={onDiscard} disabled={busy} />
      </View>
      <Text variant="bodySmall" color="opc">
        You finished this one, so it can count toward your week. Discarding is fine too.
      </Text>
    </SessionCard>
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
      style={{
        minHeight: 72,
        borderRadius: radius.xl,
        ...curve,
        backgroundColor: t.c3,
        padding: space.l,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.m,
      }}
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

/** A sideways row that bleeds to the screen edges, so the next card peeks in. */
function SideRow({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      testID={testID}
      style={{ marginHorizontal: -space.l }}
      contentContainerStyle={{ gap: space.s, paddingHorizontal: space.l }}
    >
      {children}
    </ScrollView>
  );
}

function SectionRow({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: space.xs,
      }}
    >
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
    <SideRow>
      {BODY_PART_TILES.map((p) => {
        const on = focus.includes(p.id);
        return (
          <Touchable
            key={p.id}
            label={on ? `${p.label}, your focus` : p.label}
            onPress={() => nav.navigate('BodyPart', { part: p.id })}
            minSize={44}
            style={{
              height: 48,
              paddingHorizontal: space.xl,
              borderRadius: radius.round,
              ...curve,
              backgroundColor: on ? t.pc : t.el,
              borderWidth: on ? 0 : 1,
              borderColor: t.edge,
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
    </SideRow>
  );
}

function StatCard({
  icon,
  bubble,
  ink,
  value,
  caption,
  pct,
  a11y,
  onPress,
}: {
  icon: string;
  bubble: 'pc' | 'tc';
  ink: 'p' | 't';
  value: string;
  caption: string;
  pct: number;
  a11y: string;
  onPress: () => void;
}) {
  const t = useTokens();
  return (
    <Touchable
      label={a11y}
      onPress={onPress}
      minSize={120}
      style={{ ...card(t), flex: 1, padding: space.l, gap: space.s }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: t[bubble],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={22} color={ink} />
      </View>
      <Text variant="headline" tabular>
        {value}
      </Text>
      <Text variant="bodySmall" color="osv">
        {caption}
      </Text>
      <ProgressBar value={pct} label={caption} height={6} tone={ink} />
    </Touchable>
  );
}

const pctOf = (value: number, max: number): number =>
  max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));

/** Sessions and steps, side by side. Workout things only: food lives on the Nutrition tab. */
function WeekStats({
  today,
  stepGoal,
  weekDone,
  weekTotal,
}: {
  today: string;
  stepGoal: number;
  weekDone: number;
  weekTotal: number;
}) {
  const nav = useBrowseNav();
  const steps = useTodayExtras(today).steps;
  const count = steps?.steps ?? 0;
  return (
    <View style={{ flexDirection: 'row', gap: space.s }}>
      <StatCard
        icon="check_circle"
        bubble="pc"
        ink="p"
        value={`${weekDone} of ${weekTotal}`}
        caption="Sessions this week"
        pct={pctOf(weekDone, weekTotal)}
        a11y={`${weekDone} of ${weekTotal} sessions this week`}
        onPress={() => nav.navigate('WeekPlan')}
      />
      <StatCard
        icon="directions_walk"
        bubble="tc"
        ink="t"
        value={steps ? formatCount(count) : '0'}
        caption={`of ${formatCount(stepGoal)} steps`}
        pct={pctOf(count, stepGoal)}
        a11y={
          steps
            ? `${formatCount(count)} of ${formatCount(stepGoal)} steps, ${steps.briskMinutes} brisk minutes`
            : 'Count your steps'
        }
        onPress={() => nav.navigate('Steps')}
      />
    </View>
  );
}

const TYPE_TINTS = [
  { bg: 'pc', fg: 'opc' },
  { bg: 'tc', fg: 'otc' },
  { bg: 'sc', fg: 'osc' },
] as const;

/** A kind of workout: tinted card, round icon, name, length and level. */
function TypeCard({
  icon,
  exerciseId,
  photoId,
  title,
  meta,
  tint,
  onPress,
}: {
  icon: string;
  /** When set, the tile shows this move's figure instead of the icon. */
  exerciseId?: string;
  photoId?: string;
  title: string;
  meta: string;
  tint: number;
  onPress: () => void;
}) {
  const t = useTokens();
  const tone = TYPE_TINTS[tint % TYPE_TINTS.length]!;
  return (
    <Touchable
      label={`${title}, ${meta}`}
      onPress={onPress}
      minSize={120}
      style={{
        width: 156,
        minHeight: 168,
        borderRadius: radius.xxl,
        ...curve,
        backgroundColor: t[tone.bg],
        padding: space.l,
        gap: space.m,
        justifyContent: 'space-between',
      }}
    >
      {exerciseId ? (
        <ExerciseVisual exerciseId={exerciseId} photoId={photoId} px={72} playing={false} tone="el" style={{ borderRadius: radius.l, borderWidth: 0 }} />
      ) : (
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: t.el,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={24} color={tone.fg} />
        </View>
      )}
      <View style={{ gap: 2 }}>
        <Text variant="title" color={tone.fg} numberOfLines={2}>
          {title}
        </Text>
        <Text variant="bodySmall" color={tone.fg}>
          {meta}
        </Text>
      </View>
    </Touchable>
  );
}

/** One slim row for the free form checks. Hidden for Pro users. */
function FormCheckRow({ onPress }: { onPress: () => void }) {
  const t = useTokens();
  const { left, pro } = useFormChecks();
  if (pro) return null;
  return (
    <Touchable
      label={`Form check, ${left} free left`}
      onPress={onPress}
      minSize={64}
      style={{ ...card(t), flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.m }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: t.tc,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="photo_camera" size={22} color="otc" />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="title">Form check</Text>
        <Text variant="bodySmall" color="osv" tabular>
          {left} free left
        </Text>
      </View>
      <Icon name="chevron_right" color="osv" />
    </Touchable>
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
  const safePlans = READY_MADE.filter((p) => isSafePlan(loadContent(), p.id, contentFlags(data.profile)));
  const suggested = safePlans.slice(0, 2);
  const name = firstName(data.profile?.name);
  const lastSessionAt = data.logs.reduce<number | null>(
    (m, l) => (m === null || l.completedAt > m ? l.completedAt : m),
    null,
  );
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
  const greet = greetingFor(getSessionDeps().clock.wall());
  const kicker = comeback && name ? 'Welcome back,' : `${greet},`;
  const title = name || (comeback ? 'Welcome back' : "Let's move");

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
          kicker={kicker}
          title={title}
          back={standalone ? back : undefined}
          initials={initialsOf(data.profile?.name)}
          onProfile={() => nav.navigate('Main', { screen: 'ProfileTab' })}
          onReminders={() => nav.navigate('Notify')}
        />
      }
    >
      <Rise>
        <CalendarBlock data={data} done={done} />
      </Rise>
      {comeback ? (
        <Card tone="tc" style={{ gap: space.xs }}>
          <Text variant="title" color="otc" accessibilityRole="header">
            Good to see you
          </Text>
          <Text color="otc">Start where you are. One session today is plenty.</Text>
          {easePending && easeState !== 'done' ? (
            <TextButton
              label="Make this week a bit lighter"
              onPress={() => setEaseAsk(true)}
              disabled={easeState === 'working'}
            />
          ) : null}
        </Card>
      ) : null}
      {easeState === 'done' ? (
        <StatusBanner variant="status">
          Done. Your week starts today and is a little lighter.
        </StatusBanner>
      ) : null}
      {easeState === 'failed' ? (
        <StatusBanner variant="info">
          We could not lighten the week just now. Your plan is unchanged, and today&apos;s session
          is still there.
        </StatusBanner>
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
      <SectionRow title="Today's plan" />
      <View style={{ gap: space.s }} testID="todays-plan">
        <TodayRow
          row={row}
          doneToday={doneToday}
          resumeShown={resumeOffered}
          onStart={start}
          position={row.kind === 'workout' ? `Session ${nth} of ${workouts.length}` : null}
        />
        {suggested.map((p, i) => (
          <PlanRow
            key={p.id}
            tone={i === 0 ? 'pc' : 'sc'}
            exerciseId={typicalMoveId(loadContent().plan(p.id)?.work)}
            photoId={p.id}
            title={p.title}
            meta={p.meta}
            onOpen={() => openReadyMade(nav, p.id, data)}
            playLabel={`Start ${p.title}`}
            onPlay={() => openReadyMade(nav, p.id, data)}
          />
        ))}
      </View>
      <Rise index={2}>
        <WeekStats
          today={clock.today}
          stepGoal={data.profile?.stepGoal ?? 7000}
          weekDone={workouts.filter((r) => done.has(clock.dates[r.dayIndex]!)).length}
          weekTotal={workouts.length}
        />
      </Rise>
      <HealthSection
        today={clock.today}
        workoutMin={data.logs
          .filter((l) => l.status === 'complete' && localDateKey(l.completedAt, data.tz) === clock.today)
          .reduce((m, l) => m + Math.round(l.durationS / 60), 0)}
      />
      <WeekProgress data={data} />
      <SectionRow title="Explore workouts" action="See all" onAction={() => nav.navigate('Main', { screen: 'Exercises' })} />
      <SideRow testID="ready-made">
        {safePlans.slice(2).map(
          (p, i) => (
            <TypeCard
              key={p.id}
              icon={p.icon}
              exerciseId={typicalMoveId(loadContent().plan(p.id)?.work)}
              photoId={p.id}
              tint={i}
              title={p.title}
              meta={p.meta}
              onPress={() => openReadyMade(nav, p.id, data)}
            />
          ),
        )}
      </SideRow>
      <SectionRow title="Train a body part" />
      <Text variant="bodySmall" color="osv">
        {plan.bodyParts.length ? 'Shaded: your focus' : 'Pick one for a quick session'}
      </Text>
      <BodyPartGrid focus={plan.bodyParts} />
      <FormCheckRow onPress={() => nav.navigate('Paywall')} />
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
    .filter(
      (l) => l.status === 'complete' && clock.dates.includes(localDateKey(l.completedAt, data.tz)),
    )
    .reduce((a, l) => a + Math.round(l.durationS / 60), 0);
  const goal = data.profile?.stepGoal ?? 7000;

  return (
    <Page
      tabRoot={!standalone}
      header={
        <Header
          kicker={`${WEEKDAY_LONG[weekdayIndex(clock.today)]} ${DOT} Week ${plan.weekNumber}`}
          title={name ? `Rest well, ${name}` : 'Rest well'}
          back={standalone ? back : undefined}
          onProfile={() => nav.navigate('Main', { screen: 'ProfileTab' })}
        />
      }
    >
      <CalendarBlock data={data} done={done} />
      <Text color="osv" tabular>
        {doneThisWeek} of {planned} workouts done this week. Nicely paced.
      </Text>
      <Rise index={1}>
        <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.s, alignItems: 'center' }}>
          <View
            accessible
            accessibilityLabel="Rest day"
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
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
      </Rise>
      <HealthSection
        today={clock.today}
        workoutMin={data.logs
          .filter((l) => l.status === 'complete' && localDateKey(l.completedAt, data.tz) === clock.today)
          .reduce((m, l) => m + Math.round(l.durationS / 60), 0)}
      />
      <View style={{ gap: space.s }}>
        <ListRow
          icon="directions_walk"
          title="10-minute easy walk"
          subtitle={`A little movement toward ${formatCount(goal)} steps`}
          tone="c3"
          onPress={() => nav.navigate('Steps')}
        />
        <ListRow
          icon="spa"
          title="Gentle stretch"
          subtitle={`8 min ${DOT} Easy ${DOT} optional`}
          tone="c3"
          onPress={() =>
            nav.navigate(
              'Plan',
              stretch
                ? { planDayId: planDayKey(stretch.planWeek, stretch.dayIndex) }
                : { readyMadeId: 'morning-stretch' },
            )
          }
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
              tomorrow.kind === 'workout'
                ? `${phaseMinutes(parseSession(tomorrow)).total} min`
                : 'optional',
              isKneeFriendly(parseSession(tomorrow)) ? 'knee-friendly' : null,
            ]
              .filter(Boolean)
              .join(` ${DOT} `)}
            tone="c3"
            onPress={() =>
              nav.navigate('Plan', { planDayId: planDayKey(tomorrow.planWeek, tomorrow.dayIndex) })
            }
          />
        </View>
      ) : null}
      <FormCheckRow onPress={() => nav.navigate('Paywall')} />
    </Page>
  );
}

// ---- Screens ----

function Empty() {
  const nav = useBrowseNav();
  return (
    <Page tabRoot>
      <EmptyState
        icon="event"
        title="Your plan is on its way"
        body="Answer a few questions and we build your first week on this phone."
      >
        <FilledButton label="Build my plan" onPress={() => nav.navigate('Goals')} />
      </EmptyState>
    </Page>
  );
}

function LoadError({ onRetry, tabRoot }: { onRetry: () => void; tabRoot?: boolean }) {
  return (
    <Page tabRoot={tabRoot}>
      <EmptyState
        icon="refresh"
        title="We could not load your plan"
        body="Your plan is still saved on this phone. Give it another go."
      >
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
