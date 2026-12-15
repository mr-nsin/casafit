// Desk reset: a 4-minute seated micro-session. It has its own tiny clock and never touches
// the session store, the streak or SessionLog (micro sessions count to active minutes only).

import { useEffect, useReducer, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../app/types';
import { Badge, Card, ExerciseVisual, Icon, Text, curve, radius, space, useTokens } from '../../../ui';
import { Btn, InfoNote, Screen, TimerRing, TopBar } from '../components';
import { getSessionDeps } from '../deps';
import { formatClock } from '../view';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export interface DeskMove {
  id: string;
  name: string;
  cue: string;
  /** Total seconds. Moves with sides spend half on each. */
  durationS: number;
  sides: boolean;
}

export const DESK_MOVES: readonly DeskMove[] = [
  { id: 'desk-shoulder-roll', name: 'Shoulder rolls', cue: 'Roll back slowly, then forward.', durationS: 60, sides: false },
  { id: 'desk-neck-release', name: 'Neck release', cue: 'Ear towards shoulder. Let the head hang.', durationS: 60, sides: true },
  { id: 'desk-seated-twist', name: 'Seated twist', cue: 'Sit tall, turn from the ribs.', durationS: 60, sides: true },
  { id: 'desk-wrist-stretch', name: 'Wrist stretch', cue: 'Arm out, palm up, gentle pull.', durationS: 60, sides: true },
];

/** Where a micro session is after `elapsedMs`. Pure, so it can be tested with a fake clock. */
export function deskPosition(moves: readonly DeskMove[], elapsedMs: number) {
  let t = 0;
  for (let i = 0; i < moves.length; i += 1) {
    const m = moves[i]!;
    const end = t + m.durationS * 1000;
    if (elapsedMs < end) {
      const into = elapsedMs - t;
      const half = (m.durationS * 1000) / 2;
      const side = m.sides ? (into < half ? 'Left side' : 'Right side') : null;
      const segEnd = m.sides ? (into < half ? t + half : end) : end;
      return { done: false as const, index: i, move: m, side, remainingMs: segEnd - elapsedMs, segmentMs: m.sides ? half : m.durationS * 1000 };
    }
    t = end;
  }
  return { done: true as const, index: moves.length - 1, move: moves[moves.length - 1]!, side: null, remainingMs: 0, segmentMs: 0 };
}

/** The drawn figure for each desk move: the matching id in the exercise content. */
const DESK_FIGURES: Record<string, string> = {
  'desk-shoulder-roll': 'shoulder_rolls',
  'desk-neck-release': 'neck_release',
  'desk-seated-twist': 'seated_twist',
  'desk-wrist-stretch': 'wrist_stretch',
};
const figureFor = (move: DeskMove): string => DESK_FIGURES[move.id] ?? move.id;

/** The whole routine in one row of small still figures: done, now and to come. */
function RoutineStrip({ moves, index }: { moves: readonly DeskMove[]; index: number }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', gap: space.s }}>
      {moves.map((m, i) => {
        const now = i === index;
        const done = i < index;
        return (
          <View key={m.id} style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
            {/* The move in progress has a terracotta ring; finished moves get a check beside the name. */}
            <View style={{ borderRadius: radius.pill, ...curve, borderWidth: 2, borderColor: now ? t.p : 'transparent', padding: 2 }}>
              <ExerciseVisual exerciseId={figureFor(m)} size="row" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              {done ? <Icon name="check" size={14} color="osv" /> : null}
              <Text variant={now ? 'labelStrong' : 'label'} color={now ? 'on' : 'osv'} numberOfLines={2} style={{ textAlign: 'center', flexShrink: 1 }}>
                {m.name}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function DeskScreen({ moves = DESK_MOVES }: { moves?: readonly DeskMove[] }) {
  const nav = useNavigation<Nav>();
  const focused = useIsFocused();
  const deps = getSessionDeps();
  const [startMono] = useState(() => deps.clock.now());
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const logged = useRef(false);
  // "Next move" jumps the displayed position forward without changing real active time.
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const id = setInterval(bump, 250);
    return () => clearInterval(id);
  }, []);

  const elapsed = deps.clock.now() - startMono + offset;
  const pos = deskPosition(moves, elapsed);
  const realActiveMs = deps.clock.now() - startMono;

  const finish = () => {
    if (!logged.current) {
      logged.current = true;
      const activeS = Math.round(Math.min(realActiveMs, moves.reduce((a, m) => a + m.durationS * 1000, 0)) / 1000);
      if (activeS > 0) void deps.micro.insert({ id: deps.newId(), planId: 'desk', activeS, at: deps.clock.wall() });
    }
    nav.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  useEffect(() => {
    if (pos.done) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos.done]);

  const next = () => {
    let t = 0;
    for (let i = 0; i <= pos.index; i += 1) t += moves[i]!.durationS * 1000;
    setOffset((o) => o + t - elapsed);
  };

  return (
    <Screen>
      <TopBar title={`Move ${pos.index + 1} of ${moves.length}`} subtitle="Desk reset · 4 min" onClose={finish} closeLabel="Close" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: space.l, paddingBottom: space.l }} showsVerticalScrollIndicator={false}>
        {/* The move in progress: the only figure on the screen that moves. */}
        <Card tone="c3" radiusSize={radius.xxl} style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
          <ExerciseVisual exerciseId={figureFor(pos.move)} size="card" playing={focused && !pos.done} label={`${pos.move.name}, seated`} />
          <View style={{ flex: 1, gap: space.xs }}>
            <Text variant="headline" accessibilityRole="header">
              {pos.move.name}
            </Text>
            <Text color="osv">{pos.move.cue}</Text>
            <Badge label="Quiet · no sweat" tone="el" />
          </View>
        </Card>
        <View style={{ alignItems: 'center' }}>
          <TimerRing
            size={160}
            remainingMs={pos.remainingMs}
            totalMs={pos.segmentMs}
            centre={formatClock(pos.remainingMs)}
            sub={pos.side ?? undefined}
            label={`${formatClock(pos.remainingMs)} left${pos.side ? `, ${pos.side}` : ''}`}
          />
        </View>
        <RoutineStrip moves={moves} index={pos.index} />
        <InfoNote>Short breaks add up. They count toward your active minutes, not your 15-minute session.</InfoNote>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <View style={{ flex: 1 }}>
          <Btn label="Skip" kind="outline" onPress={finish} />
        </View>
        <View style={{ flex: 1 }}>
          <Btn label="Next move" onPress={next} />
        </View>
      </View>
    </Screen>
  );
}
