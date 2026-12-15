// Library (ready-made plans), BodyPart (moves for one part, and a session on the spot) and
// Exercise (one move in detail). All read the bundled content; none needs a network.

import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useRoute, type RouteProp } from '@react-navigation/native';

import type { RootStackParamList } from '../../../app/types';
import { loadContent } from '../../../content';
import { startTrial } from '../start';
import { useSessionStore } from '../store';
import { useTrialNotice } from '../trial';
import { getRepositories, hasRepositories } from '../../../state/storage';
import {
  Badge,
  Chip,
  ChipGroup,
  SearchField,
  SegmentedControl,
  EmptyState,
  Expandable,
  ExerciseRow,
  ExerciseVisual,
  FilledButton,
  HiddenByFlagRow,
  Icon,
  InfoNote,
  Card,
  SessionSegmentBar,
  TonalButton,
  Text,
  Touchable,
  curve,
  elevation,
  radius,
  space,
  useTokens,
} from '../../../ui';
import { openReadyMade, startPartSession, startReadyMadePlan } from './actions';
import { persistSession } from './editing';
import type { PlanData } from './hooks';
import { usePlanData } from './hooks';
import {
  DIFFICULTY_LABEL,
  LIBRARY_FILTERS,
  contentFlags,
  exerciseName,
  flagPhrase,
  libraryPlans,
  moveMeta,
  partInfo,
  partMoves,
  searchMoves,
  partsLabel,
  planMeta,
  isSafePlan,
  LEVEL_LABEL,
  planMinutes,
  planTitle,
  restrictionsOf,
  sessionFromReadyMade,
  type LibraryFilter,
  type PartStyle,
} from './library';
import { BODY_PART_TILES, cap, phaseMinutes, workSteps } from './model';
import { Page, useBrowseNav, useBackOrHome } from './Page';
import { getSessionDeps } from '../deps';

// ---- Shared by Home, Library and Plan ----

/** The move that stands for a plan in a picture: the one with the most work time, the earliest on a tie. */
export function typicalMoveId(moves: readonly { exerciseId: string; sets: number; workS: number }[] | null | undefined): string | undefined {
  let best: { exerciseId: string; sets: number; workS: number } | undefined;
  for (const m of moves ?? []) if (!best || m.sets * m.workS > best.sets * best.workS) best = m;
  return best?.exerciseId;
}

/** True while the screen has focus, so its one moving figure rests when the screen is covered. */
export function useScreenFocused(): boolean {
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  return focused;
}

const muscleName = (m: string): string => m.charAt(0).toUpperCase() + m.slice(1).replace(/_/g, ' ');

/**
 * One move of a plan: its picture, name, cue and "sets x seconds". Tapping the row opens the move. When the
 * move has steps, a small button opens them in place (how to do it, and which muscles it works).
 */
export function MoveRow({
  exerciseId,
  title,
  subtitle,
  trailing,
  onPress,
  steps,
  muscles,
}: {
  exerciseId: string;
  title: string;
  subtitle?: string;
  trailing: string;
  onPress: () => void;
  steps?: string[];
  muscles?: string[];
}) {
  const t = useTokens();
  const [open, setOpen] = useState(false);
  const hasMore = !!steps?.length;
  return (
    <View style={{ borderRadius: radius.xl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: space.s }}>
        <Touchable
          label={subtitle ? `${title}, ${subtitle}` : title}
          onPress={onPress}
          minSize={72}
          style={{ flex: 1, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.s }}
        >
          <ExerciseVisual exerciseId={exerciseId} size="row" />
          <View style={{ flex: 1 }}>
            <Text>{title}</Text>
            {subtitle ? (
              <Text variant="bodySmall" color="osv">
                {subtitle}
              </Text>
            ) : null}
          </View>
          <Text variant="bodySmall" color="osv" tabular>
            {trailing}
          </Text>
        </Touchable>
        {hasMore ? (
          <Touchable
            label={`${open ? 'Hide' : 'Show'} steps for ${title}`}
            onPress={() => setOpen((v) => !v)}
            minSize={44}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={open ? 'expand_less' : 'expand_more'} size={22} color="osv" />
          </Touchable>
        ) : null}
      </View>
      {hasMore ? (
        <Expandable open={open}>
          <View style={{ gap: space.s, paddingHorizontal: space.l, paddingBottom: space.l }}>
            {steps!.map((step, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: space.m, alignItems: 'flex-start' }}>
                <View style={{ width: 24, height: 24, borderRadius: radius.round, backgroundColor: t.pc, alignItems: 'center', justifyContent: 'center' }}>
                  <Text variant="labelStrong" color="opc" tabular>
                    {i + 1}
                  </Text>
                </View>
                <Text variant="bodySmall" style={{ flex: 1 }}>
                  {step}
                </Text>
              </View>
            ))}
            {muscles?.length ? (
              <Text variant="bodySmall" color="osv">
                Works: {muscles.map(muscleName).join(', ')}
              </Text>
            ) : null}
          </View>
        </Expandable>
      ) : null}
    </View>
  );
}

// ---- Library ----

function PlanListRow({ exerciseId, photoId, title, meta, onPress }: { exerciseId: string | undefined; photoId?: string; title: string; meta: string; onPress: () => void }) {
  const t = useTokens();
  return (
    <Touchable
      label={`${title}, ${meta}`}
      onPress={onPress}
      minSize={80}
      style={{ minHeight: 80, borderRadius: radius.xl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv, flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.s }}
    >
      <ExerciseVisual exerciseId={exerciseId} photoId={photoId} size="tile" />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title">{title}</Text>
        <Text variant="bodySmall" color="osv">
          {meta}
        </Text>
      </View>
      <View style={{ width: 48, alignItems: 'center' }}>
        <Icon name="chevron_right" color="osv" />
      </View>
    </Touchable>
  );
}

function ModeSwitch({ mode, onChange }: { mode: 'plans' | 'moves'; onChange: (m: 'plans' | 'moves') => void }) {
  return (
    <SegmentedControl
      label="Show"
      value={mode}
      onChange={onChange}
      options={[
        { value: 'plans', label: 'Workouts' },
        { value: 'moves', label: 'Moves' },
      ]}
    />
  );
}

/** Every move you can do, with a search box and a body-part filter. Each row opens its steps in place. */
function MovesBrowser({ flags }: { flags: ReturnType<typeof contentFlags> }) {
  const nav = useBrowseNav();
  const content = loadContent();
  const [query, setQuery] = useState('');
  const [part, setPart] = useState('all');
  const moves = searchMoves(content, flags, { query, part });
  return (
    <View style={{ gap: space.m }}>
      <SearchField label="Search moves" placeholder="Search moves" value={query} onChange={setQuery} onClear={() => setQuery('')} />
      <ChipGroup
        label="Filter by body part"
        scrollable
        options={[{ value: 'all', label: 'All' }, ...BODY_PART_TILES.map((b) => ({ value: b.id, label: b.label }))]}
        selected={[part]}
        onChange={(next) => setPart(next[0] ?? 'all')}
      />
      <Text variant="bodySmall" color="osv" tabular accessibilityLiveRegion="polite">
        {moves.length} {moves.length === 1 ? 'move' : 'moves'}
      </Text>
      {moves.length ? (
        <View style={{ gap: space.s }}>
          {moves.map((ex) => (
            <MoveRow
              key={ex.id}
              exerciseId={ex.id}
              title={exerciseName(content, ex)}
              subtitle={content.t(ex.cueKey)}
              trailing={`${ex.defaultSets} × ${ex.defaultWorkS}s`}
              steps={ex.stepKeys.map((k) => content.t(k))}
              muscles={ex.muscles}
              onPress={() => nav.navigate('Exercise', { exerciseId: ex.id })}
            />
          ))}
        </View>
      ) : (
        <EmptyState icon="search" title="No moves match" body="Try a different word, or pick All." />
      )}
    </View>
  );
}

/** `tabRoot`: the screen is the Exercises tab, so it has no back arrow and its own title. */
export function LibraryScreen({ tabRoot }: { tabRoot?: boolean } = {}) {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const data = usePlanData();
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [mode, setMode] = useState<'plans' | 'moves'>('plans');
  const content = loadContent();
  const topBar = tabRoot ? { title: 'Exercises', leading: 'none' as const } : { title: 'Ready-made plans', leading: 'back' as const, onLeading: back };
  if (data.loading) return <Page tabRoot={tabRoot} topBar={topBar}><View /></Page>;

  const flags = contentFlags(data.profile);
  const { shown, hiddenCount } = libraryPlans(content, flags, filter);

  if (tabRoot && mode === 'moves') {
    return (
      <Page tabRoot topBar={topBar}>
        <ModeSwitch mode={mode} onChange={setMode} />
        <MovesBrowser flags={flags} />
      </Page>
    );
  }

  return (
    <Page tabRoot={tabRoot} topBar={topBar}>
      {tabRoot ? <ModeSwitch mode={mode} onChange={setMode} /> : null}
      <ChipGroup
        label="Filter by style"
        scrollable
        options={LIBRARY_FILTERS.map((f) => ({ value: f.value, label: f.label }))}
        selected={[filter]}
        onChange={(next) => setFilter(next[0] ?? 'all')}
      />
      {shown.length ? (
        <View style={{ gap: space.s }}>
          {shown.map((p) => (
            <PlanListRow
              key={p.id}
              exerciseId={typicalMoveId(p.work)}
              photoId={p.id}
              title={planTitle(content, p)}
              meta={planMeta(p)}
              onPress={() => openReadyMade(nav, p.id, data)}
            />
          ))}
        </View>
      ) : (
        <EmptyState icon="event" title="No plans here yet" body="Try another style, or pick All." />
      )}
      {hiddenCount > 0 ? (
        <Text variant="bodySmall" color="osv">
          {hiddenCount} {hiddenCount === 1 ? 'plan is' : 'plans are'} hidden because of your {flagPhrase(flags)}.
        </Text>
      ) : null}
    </Page>
  );
}

// ---- BodyPart ----

type PartRoute = RouteProp<RootStackParamList, 'BodyPart'>;

export function BodyPartScreen() {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const route = useRoute<PartRoute>();
  const data = usePlanData();
  const content = loadContent();
  const [style, setStyle] = useState<PartStyle>('normal');
  const [easyFirst, setEasyFirst] = useState(false);
  const [failed, setFailed] = useState(false);
  const info = partInfo(route.params?.part ?? 'core');
  if (data.loading) return <Page topBar={{ title: info.title, leading: 'back', onLeading: back }}><View /></Page>;

  const flags = contentFlags(data.profile);
  const { shown, hidden } = partMoves(content, info.id, style, flags, easyFirst);
  const kneeFriendly = flags.includes('knee');
  const n = shown.length;

  const start = () => {
    setFailed(false);
    if (!startPartSession(nav, info.id, style, data)) setFailed(true);
  };

  return (
    <Page
      topBar={{ title: info.title, leading: 'back', onLeading: back }}
      footer={<FilledButton label={`Start a 15-minute ${info.title.toLowerCase()} session`} leadingIcon="play_arrow" onPress={start} />}
    >
      <Card tone="pc" radiusSize={radius.xxl} style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
        <ExerciseVisual exerciseId={shown[0]?.id} size="card" />
        <View style={{ flex: 1 }}>
          <Text variant="headline" color="opc" accessibilityRole="header">
            {info.title}
          </Text>
          <Text variant="bodySmall" color="opc">
            {n} {n === 1 ? 'move' : 'moves'} for {info.blurb}.{kneeFriendly ? ' All knee-friendly.' : ''}
          </Text>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }} accessibilityLabel="Filters">
        <Chip label="Normal" role="radio" selected={style === 'normal'} onPress={() => setStyle('normal')} />
        <Chip label="Yoga" role="radio" selected={style === 'yoga'} onPress={() => setStyle('yoga')} />
        <Chip label="Easy first" role="checkbox" selected={easyFirst} onPress={() => setEasyFirst((v) => !v)} />
      </View>
      {failed ? (
        <InfoNote
          icon="info"
          tone="erc"
          text={
            style === 'yoga'
              ? 'We do not have enough yoga poses that suit your answers to build this one yet. Try Normal for this part, or a ready-made yoga plan.'
              : 'We could not build that session with your answers. Try another body part or style.'
          }
        />
      ) : null}
      {n ? (
        <View style={{ gap: space.s }}>
          {shown.map((ex) => (
            <ExerciseRow
              key={ex.id}
              exerciseId={ex.id}
              title={exerciseName(content, ex)}
              meta={moveMeta(ex)}
              onPress={() => nav.navigate('Exercise', { exerciseId: ex.id })}
            />
          ))}
        </View>
      ) : (
        <EmptyState icon="event" title="No moves here yet" body={style === 'yoga' ? 'Try Normal for this one.' : 'Try another body part.'} />
      )}
      {hidden.slice(0, 3).map((h) => (
        <HiddenByFlagRow key={h.exercise.id} exerciseName={exerciseName(content, h.exercise)} reason={`hidden for your ${flagPhrase(h.flags)}.`} />
      ))}
      {hidden.length > 3 ? (
        <Text variant="bodySmall" color="osv">
          And {hidden.length - 3} more hidden for your answers.
        </Text>
      ) : null}
    </Page>
  );
}

// ---- Exercise ----

type ExerciseRoute = RouteProp<RootStackParamList, 'Exercise'>;

export function ExerciseScreen() {
  const nav = useBrowseNav();
  const back = useBackOrHome();
  const route = useRoute<ExerciseRoute>();
  const data = usePlanData();
  const t = useTokens();
  const focused = useScreenFocused();
  const content = loadContent();
  const ex = content.exercise(route.params?.exerciseId ?? '');
  const [saved, setSaved] = useState(false);
  const trialNote = useTrialNotice((s) => s.message);
  // The message is for the one visit that follows a trial; clear it when the screen is left.
  useEffect(() => () => useTrialNotice.getState().set(null), []);

  useEffect(() => {
    if (!ex || !hasRepositories()) return undefined;
    let live = true;
    void getRepositories()
      .favourites.all()
      .then((ids) => {
        if (live) setSaved(ids.includes(ex.id));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [ex?.id]);

  if (!ex) {
    return (
      <Page topBar={{ leading: 'back', onLeading: back }}>
        <EmptyState icon="event" title="We could not find that move" body="Open it again from your plan." />
      </Page>
    );
  }

  const flags = contentFlags(data.profile);
  const blocked = content.blockingFlags(ex, flags);
  const caution = content.cautionFlagsFor(ex, flags);
  const easier = content.easier(ex.id);
  const harder = content.harder(ex.id);
  const kneeFriendly = !ex.excludedByFlags.includes('knee');
  const canAdd = blocked.length === 0 && ex.phases.includes('work');

  const toggle = () => {
    setSaved((v) => !v);
    if (hasRepositories()) {
      void getRepositories()
        .favourites.toggle(ex.id, Date.now())
        .then((now) => setSaved(now))
        .catch(() => undefined);
    }
  };

  const tryIt = () => {
    const st = useSessionStore.getState();
    // Never replace a session the user has in progress.
    if (st.plan && (st.status === 'active' || st.status === 'paused' || st.status === 'confirm_end') && !st.trial) {
      useTrialNotice.getState().set('Finish or save your current session first, then try this move.');
      return;
    }
    useTrialNotice.getState().set(null);
    nav.navigate(startTrial({ id: ex.id, name: exerciseName(content, ex), style: ex.style, mode: ex.mode, formCheckable: ex.formCheckable, lowImpact: ex.lowImpact }));
  };

  const rung = (label: string, icon: string, target: typeof easier, none: string) => (
    <Touchable
      label={target ? `${label}: ${exerciseName(content, target)}` : `${label}: ${none}`}
      onPress={target ? () => nav.navigate('Exercise', { exerciseId: target.id }) : undefined}
      disabled={!target}
      minSize={72}
      style={{ flex: 1, minHeight: 72, borderRadius: radius.xl, ...curve, backgroundColor: t.el, borderWidth: 1, borderColor: t.olv, padding: space.l, gap: space.xs }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
        <Icon name={icon} size={18} color="osv" />
        <Text variant="label" color="osv">
          {label}
        </Text>
      </View>
      <Text>{target ? exerciseName(content, target) : none}</Text>
    </Touchable>
  );

  return (
    <Page
      topBar={{
        leading: 'back',
        onLeading: back,
        trailing: [{ icon: saved ? 'bookmark' : 'bookmark_border', label: saved ? 'Remove from favourites' : 'Save to favourites', onPress: toggle }],
      }}
      footer={
        <View style={{ flexDirection: 'row', gap: space.s }}>
          <TonalButton label="Try 30 seconds" leadingIcon="timer" disabled={blocked.length > 0} onPress={tryIt} style={{ flex: 1 }} />
          <FilledButton label="Add to today" leadingIcon="add" disabled={!canAdd} onPress={() => nav.navigate('Editor', { addExerciseId: ex.id })} style={{ flex: 1 }} />
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: space.m }}>
        {/* The figure carries the spoken description; the caption below repeats it for sighted readers only. */}
        <ExerciseVisual exerciseId={ex.id} size="hero" playing={focused} loopMs={ex.demo.loopMs} label={content.t(ex.demo.altKey)} />
        <Text variant="bodySmall" color="osv" importantForAccessibility="no" accessibilityElementsHidden style={{ textAlign: 'center' }}>
          {content.t(ex.demo.altKey)}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          <Icon name="repeat" size={16} color="osv" />
          <Text variant="label" color="osv">
            Demo loop
          </Text>
        </View>
      </View>
      <Text variant="headline" accessibilityRole="header" style={{ marginTop: space.s }}>
        {exerciseName(content, ex)}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        <Badge label={DIFFICULTY_LABEL[ex.difficulty]} tone="sc" />
        <Badge label={partsLabel(ex, content)} tone="c4" />
        <Badge label="No equipment" tone="c4" />
        {kneeFriendly ? <Badge label="Knee-friendly" tone="tc" /> : null}
      </View>
      {trialNote ? <InfoNote icon="info" text={trialNote} /> : null}
      {blocked.length ? <InfoNote icon="block" tone="erc" text={`Hidden from your plan for your ${flagPhrase(blocked)}.`} /> : null}
      {caution.length ? <InfoNote icon="info" text={`Go gently if your ${flagPhrase(caution)} bother you. Stop if a move hurts.`} /> : null}
      <View style={{ gap: space.m, marginVertical: space.s }}>
        {ex.stepKeys.map((k, i) => (
          <View key={k} style={{ flexDirection: 'row', gap: space.m, alignItems: 'flex-start' }}>
            <View style={{ width: 28, height: 28, borderRadius: radius.round, backgroundColor: t.pc, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="labelStrong" color="opc" tabular>
                {i + 1}
              </Text>
            </View>
            <Text style={{ flex: 1 }}>{content.t(k)}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        {rung('Easier', 'arrow_downward', easier, 'This is the easiest')}
        {rung('Harder', 'arrow_upward', harder, 'This is the hardest')}
      </View>
      <InfoNote
        icon={ex.formCheckable ? 'videocam' : 'videocam_off'}
        text={
          ex.formCheckable
            ? 'Form check works for this move. The camera view stays on your phone.'
            : 'No camera check for this move. Form checks work on squat, push-up, plank and lunge.'
        }
      />
    </Page>
  );
}

// ---- A ready-made plan, as shown by the Plan route ----

export function ReadyMadePlanView({ id, data, back }: { id: string; data: PlanData; back: () => void }) {
  const nav = useBrowseNav();
  const content = loadContent();
  const plan = content.plan(id);
  const [added, setAdded] = useState(false);
  const [failed, setFailed] = useState(false);
  const bar = { leading: 'back' as const, onLeading: back };
  if (data.loading) return <Page topBar={bar}><View /></Page>;
  if (!plan) {
    return (
      <Page topBar={bar}>
        <EmptyState icon="event" title="We could not find that plan" body="Open it again from the plan library.">
          <FilledButton label="See all plans" onPress={() => nav.navigate('Library')} />
        </EmptyState>
      </Page>
    );
  }

  const flags = contentFlags(data.profile);
  const safe = isSafePlan(content, plan.id, flags);
  const micro = plan.kind === 'micro';
  const session = micro ? null : sessionFromReadyMade(plan, content, restrictionsOf(data.profile), 'preview');
  const mins = phaseMinutes(session);
  const moves = micro ? plan.work.map((m, i) => ({ id: `${m.exerciseId}-${i}`, exerciseId: m.exerciseId, name: '', sets: m.sets, workS: m.workS })) : workSteps(session);
  const today = data.rows.find((r) => r.dayIndex === data.clock?.dayIndex);

  const addToPlan = async () => {
    const live = sessionFromReadyMade(plan, content, restrictionsOf(data.profile), getSessionDeps().newId());
    if (!live || !today) return;
    try {
      await persistSession(getRepositories(), today.planWeek, today.dayIndex, live);
      setAdded(true);
      void data.reload();
    } catch {
      setFailed(true);
    }
  };

  return (
    <Page
      topBar={bar}
      footer={
        micro ? (
          <FilledButton label="Start desk reset" leadingIcon="play_arrow" onPress={() => nav.navigate('Desk')} disabled={!safe} />
        ) : (
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <TonalButton label="Add to my plan" onPress={() => void addToPlan()} disabled={!safe || !today || added} style={{ flex: 1 }} />
            <FilledButton label="Start now" leadingIcon="play_arrow" onPress={() => startReadyMadePlan(nav, plan.id, data)} disabled={!safe} style={{ flex: 1 }} />
          </View>
        )
      }
    >
      <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.l, ...elevation.card }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.l }}>
          <ExerciseVisual exerciseId={typicalMoveId(plan.work)} size="card" />
          <View style={{ flex: 1, gap: space.xs }}>
            <Text variant="label" color="opc">
              Ready-made plan
            </Text>
            <Text variant="display" color="opc" accessibilityRole="header">
              {planTitle(content, plan)}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: space.s, flexWrap: 'wrap' }}>
          <Badge label={`${micro ? planMinutes(plan) : mins.total} min`} tone="el" />
          <Badge label="No equipment" tone="el" />
          <Badge label={cap(plan.style)} tone="el" />
          <Badge label={LEVEL_LABEL[plan.level]} tone="el" />
        </View>
      </Card>
      <Text color="osv">{content.t(plan.blurbKey)}</Text>
      {!safe ? <InfoNote icon="block" tone="erc" text={`This plan is hidden for your ${flagPhrase(flags)}.`} /> : null}
      {added ? <InfoNote icon="check_circle" tone="tc" text="Added. This is now today's session." /> : null}
      {failed ? <InfoNote icon="info" tone="erc" text="We could not add that. Try again in a moment." /> : null}
      {session ? <SessionSegmentBar warm={mins.warm} work={mins.work} cool={mins.cool} height={36} /> : null}
      <Text variant="title" tabular accessibilityRole="header" style={{ marginTop: space.s }}>
        {moves.length} {moves.length === 1 ? 'move' : 'moves'}
      </Text>
      <View style={{ gap: space.s }}>
        {moves.map((m) => {
          const ex = content.exercise(m.exerciseId);
          return (
            <MoveRow
              key={m.id}
              exerciseId={m.exerciseId}
              title={ex ? exerciseName(content, ex) : m.name}
              subtitle={ex ? content.t(ex.cueKey) : undefined}
              steps={ex?.stepKeys.map((k) => content.t(k))}
              muscles={ex?.muscles}
              trailing={`${m.sets} × ${m.workS}s`}
              onPress={() => nav.navigate('Exercise', { exerciseId: m.exerciseId })}
            />
          );
        })}
      </View>
      {!micro ? (
        <Text variant="bodySmall" color="osv">
          Warm-up and cool-down are included.
        </Text>
      ) : null}
    </Page>
  );
}

/** The Exercises tab. */
export const ExercisesTab = () => <LibraryScreen tabRoot />;
