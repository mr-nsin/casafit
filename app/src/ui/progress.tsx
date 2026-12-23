import React, { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
import { Icon, Text, Touchable, type IconName } from './primitives';
import { radius, space, type ColorKey } from './tokens';
import { useMotion } from './useMotion';
import { useTokens } from './useTokens';

/** Linear progress. `value` 0..100; undefined = indeterminate. */
export function ProgressBar({
  value,
  label,
  height = 8,
  tone = 'p',
}: {
  value?: number;
  label: string;
  height?: number;
  tone?: ColorKey;
}) {
  const t = useTokens();
  const { reduced, timing, loop } = useMotion();
  // Two values so each keeps one driver: `fill` is native (scaleX), `sweep` is the JS-driven indeterminate loop.
  const [fill] = useState(() => new Animated.Value(value === undefined ? 0 : Math.min(100, Math.max(0, value)) / 100));
  const [sweep] = useState(() => new Animated.Value(0));
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (value === undefined) return loop(sweep, 1600);
    timing(fill, { toValue: Math.min(100, Math.max(0, value)) / 100, duration: 500, useNativeDriver: true }).start();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={
        value === undefined ? undefined : { min: 0, max: 100, now: Math.round(value) }
      }
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: height / 2, backgroundColor: t.sv, overflow: 'hidden' }}
    >
      {value === undefined ? (
        <Animated.View
          style={{
            height,
            width: width * 0.3,
            borderRadius: height / 2,
            backgroundColor: t[tone],
            transform: [{ translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [0, width * 0.7] }) }],
          }}
        />
      ) : (
        <Animated.View
          style={{
            height,
            width: '100%',
            borderRadius: height / 2,
            backgroundColor: t[tone],
            transformOrigin: 'left center',
            transform: [{ scaleX: fill }],
          }}
        />
      )}
    </View>
  );
}

export type RingProps = {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  tone?: ColorKey;
  /** Spoken description, e.g. "4,200 of 6,000 steps". */
  a11yLabel: string;
  center?: React.ReactNode;
  role?: 'progressbar' | 'timer';
};

/** Circular progress ring (ProgressRing, StepRing, TimerRing, ScoreRing). */
export function ProgressRing({
  value,
  max,
  size = 192,
  stroke = 16,
  tone = 'p',
  a11yLabel,
  center,
  role = 'progressbar',
}: RingProps) {
  const t = useTokens();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  // The arc sweeps to its value on mount and whenever the value changes. A timer ring updates every tick, so
  // it follows the value directly instead of easing.
  const { reduced, timing } = useMotion();
  const [sweep] = useState(() => new Animated.Value(role === 'timer' || reduced ? frac : 0));
  useEffect(() => {
    if (role === 'timer' || reduced) sweep.setValue(frac);
    else timing(sweep, { toValue: frac, duration: 900 }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frac, reduced, role]);
  return (
    <View
      accessible
      accessibilityRole={role}
      accessibilityLabel={a11yLabel}
      accessibilityValue={
        role === 'progressbar' ? { min: 0, max, now: Math.min(max, Math.max(0, value)) } : undefined
      }
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.sv} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={sweep.interpolate({ inputRange: [0, 1], outputRange: [c, 0] })}
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {center}
    </View>
  );
}
export const StepRing = ProgressRing;
export const ScoreRing = ProgressRing;
export function TimerRing({
  remainingMs,
  totalMs,
  size = 240,
  ...rest
}: Omit<RingProps, 'value' | 'max' | 'role'> & { remainingMs: number; totalMs: number }) {
  return (
    <ProgressRing {...rest} size={size} value={totalMs - remainingMs} max={totalMs} role="timer" />
  );
}

export type Segment = {
  weight: number;
  state: 'done' | 'current' | 'todo';
  fill?: number;
  tone?: ColorKey;
};

/** Weighted segmented bar (session shape, budget). Welcome/WeekOne use SessionSegmentBar. */
export function SegmentedProgress({
  segments,
  label,
  height = 12,
}: {
  segments: Segment[];
  label: string;
  height?: number;
}) {
  const t = useTokens();
  const done = segments.filter((s) => s.state === 'done').length;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: segments.length, now: done }}
      style={{ flexDirection: 'row', gap: 4 }}
    >
      {segments.map((s, i) => {
        const fill = s.state === 'done' ? 1 : s.state === 'current' ? (s.fill ?? 0.5) : 0;
        return (
          <View
            key={i}
            style={{
              flex: s.weight,
              height,
              borderRadius: height / 2,
              backgroundColor: t.sv,
              overflow: 'hidden',
            }}
          >
            <View style={{ width: `${fill * 100}%`, height, backgroundColor: t[s.tone ?? 'p'] }} />
          </View>
        );
      })}
    </View>
  );
}

/**
 * 2 min warm-up, 11 min work, 2 min cool-down.
 * `onTonal` is for a bar that sits on a primary-container card (Week one): the cool-down colour is
 * nearly the same as that card, so the end segments get their own contrast colours and an outline.
 * `captions` names the warm-up and cool-down under the bar (they are too narrow to hold a name).
 */
export function SessionSegmentBar({
  warm = 2,
  work = 11,
  cool = 2,
  height = 32,
  showLabels = true,
  onTonal = false,
  captions = false,
}: {
  warm?: number;
  work?: number;
  cool?: number;
  height?: number;
  showLabels?: boolean;
  onTonal?: boolean;
  captions?: boolean;
}) {
  const t = useTokens();
  const parts: { label: string; min: number; bg: string; fg: ColorKey }[] = [
    { label: 'Warm-up', min: warm, bg: t.tc, fg: 'otc' },
    { label: 'Work', min: work, bg: t.p, fg: 'op' },
    // The cool-down tone is nearly the same as an apricot card, so there it takes the secondary colour.
    onTonal
      ? { label: 'Cool-down', min: cool, bg: t.s, fg: 'os' }
      : { label: 'Cool-down', min: cool, bg: t.cd, fg: 'on' },
  ];
  const h = Math.max(36, height);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${warm} minutes warm-up, ${work} minutes work, ${cool} minutes cool-down`}
      style={{ gap: space.xs }}
    >
      {/* One pill track; the 2 px gaps show the canvas through, so each segment reads as a part. */}
      <View
        style={{
          flexDirection: 'row',
          gap: 2,
          height: h,
          borderRadius: radius.round,
          overflow: 'hidden',
          backgroundColor: t.bg,
        }}
      >
        {parts.map((p) => (
          <View
            key={p.label}
            style={{
              flex: p.min,
              backgroundColor: p.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {showLabels && p.min >= 4 ? (
              <Text variant="label" color={p.fg} tabular>
                {p.label} {p.min} min
              </Text>
            ) : showLabels ? (
              <Text variant="labelStrong" color={p.fg} tabular>
                {p.min}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
      {captions ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant={onTonal ? 'bodySmall' : 'label'} color={onTonal ? 'opc' : 'osv'} tabular>
            Warm-up {warm} min
          </Text>
          <Text variant={onTonal ? 'bodySmall' : 'label'} color={onTonal ? 'opc' : 'osv'} tabular>
            Cool-down {cool} min
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/** Target bar for nutrition macros. */
export function MacroBar({
  value,
  target,
  unit,
  label,
}: {
  value: number;
  target: number;
  unit: string;
  label: string;
}) {
  return (
    <View>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.xs }}
      >
        <Text variant="bodySmall">{label}</Text>
        <Text variant="bodySmall" color="osv" tabular>
          {value} of {target} {unit}
        </Text>
      </View>
      <ProgressBar
        value={target > 0 ? (value / target) * 100 : 0}
        label={`${label}: ${value} of ${target} ${unit}`}
      />
    </View>
  );
}

/** Seven bars with an optional dashed goal line. */
export function WeekBars({
  values,
  labels,
  goal,
  highlightIndex,
  height = 120,
  a11yLabels,
}: {
  values: number[];
  labels: string[];
  goal?: number;
  highlightIndex?: number;
  height?: number;
  a11yLabels?: string[];
}) {
  const t = useTokens();
  const top = Math.max(goal ?? 0, ...values, 1);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        a11yLabels
          ? a11yLabels.join('. ')
          : labels.map((l, i) => `${l} ${values[i] ?? 0}`).join(', ')
      }
    >
      <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', gap: space.s }}>
        {goal !== undefined ? (
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: (goal / top) * height,
              borderTopWidth: 1,
              borderStyle: 'dashed',
              borderColor: t.ol,
            }}
          />
        ) : null}
        {values.map((v, i) => {
          const met = goal !== undefined && v >= goal;
          const bg = i === highlightIndex ? t.s : met ? t.p : t.pc;
          // The pale tonal bar is nearly invisible on the page (1.2:1), so it gets a darker edge.
          const pale = bg === t.pc;
          return (
            <GrowBar
              key={i}
              index={i}
              height={Math.max(4, (v / top) * height)}
              style={{ backgroundColor: bg, borderRadius: radius.s, borderWidth: pale ? 1.5 : 0, borderColor: t.s }}
            />
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.xs }}>
        {labels.map((l, i) => (
          <Text key={i} variant="label" color="osv" style={{ flex: 1, textAlign: 'center' }}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** One bar that grows up from its base, a beat after the one before it. */
function GrowBar({ index, height, style }: { index: number; height: number; style: object }) {
  const { timing } = useMotion();
  const [grow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    timing(grow, { toValue: 1, duration: 520, delay: 80 + index * 50, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      style={[{ flex: 1, height, transformOrigin: 'center bottom', transform: [{ scaleY: grow }] }, style]}
    />
  );
}

export function WeekDots({ days }: { days: { label: string; done: boolean }[] }) {
  const t = useTokens();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map((d, i) => (
        <View
          key={i}
          accessible
          accessibilityLabel={`${d.label}, ${d.done ? 'done' : 'not done'}`}
          style={{ alignItems: 'center', gap: space.xs }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: d.done ? t.p : 'transparent',
              borderWidth: d.done ? 0 : 1,
              borderColor: t.ol,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {d.done ? <Icon name="check" size={20} color="op" /> : null}
          </View>
          <Text variant="label" color="osv">
            {d.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export interface WeekCircle {
  /** Short weekday above the circle. */
  day: string;
  /** Day of month, shown inside a circle that is not done. */
  date: string;
  done: boolean;
  today: boolean;
  /** A rest day: a quiet dot instead of the date, so it never reads as missed. */
  rest: boolean;
  a11yLabel: string;
  /** Minutes trained that day, shown under the circle. */
  minutes?: number;
  /** Shown in a small bubble under the strip while the day is held down (long press). */
  peek?: string;
  onPress: () => void;
}

/**
 * The week as seven day circles with the minutes trained under each. Done is filled with a check that pops
 * in, today is warm with a flame, rest is a quiet dot. No red, ever. Circles pop in one after the other.
 */
export function WeekCircles({ days }: { days: WeekCircle[] }) {
  const t = useTokens();
  const [peek, setPeek] = useState<number | null>(null);
  useEffect(() => {
    if (peek === null) return;
    const id = setTimeout(() => setPeek(null), 2600);
    return () => clearTimeout(id);
  }, [peek]);
  const shown = peek !== null ? days[peek] : undefined;
  return (
    <View style={{ gap: space.s }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        {days.map((d, i) => (
          <DayCircle key={d.day + d.date} day={d} index={i} onHold={d.peek ? () => setPeek(i) : undefined} />
        ))}
      </View>
      {shown?.peek ? (
        <View
          accessibilityLiveRegion="polite"
          style={{ alignSelf: 'center', backgroundColor: t.on, borderRadius: radius.pill, paddingHorizontal: space.m, paddingVertical: space.s }}
        >
          <Text variant="bodySmall" color="op">
            {shown.peek}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * One day as a column: weekday over a white date circle. Today is a tall sage pill with a ringed circle, a day
 * that is done carries a check, rest is a quiet dot. The seven rise in one after the other, which is the only
 * motion on the strip.
 */
function DayCircle({ day: d, index, onHold }: { day: WeekCircle; index: number; onHold?: () => void }) {
  const t = useTokens();
  const { timing } = useMotion();
  const [pop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    timing(pop, { toValue: 1, duration: 440, delay: 40 + index * 55, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const rise = pop.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  return (
    <Touchable label={d.a11yLabel} selected={d.today} onPress={d.onPress} onLongPress={onHold} delayLongPress={350} minSize={44} style={{ width: 46 }}>
      <Animated.View style={{ alignItems: 'center', gap: space.xs, opacity: pop, transform: [{ translateY: rise }] }}>
        <View
          style={{
            alignItems: 'center',
            gap: space.s,
            paddingTop: space.s,
            paddingBottom: space.xs,
            width: 46,
            borderRadius: 23,
            backgroundColor: d.today ? t.p : 'transparent',
          }}
        >
          <Text variant="label" color={d.today ? 'op' : 'osv'}>
            {d.day}
          </Text>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: d.done ? t.pc : t.el,
              borderWidth: d.today ? 2 : 1,
              borderColor: d.today ? t.pc : t.edge,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {d.done ? (
              <Icon name="check" size={18} color="opc" />
            ) : d.rest ? (
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.ol }} />
            ) : (
              <Text variant="labelStrong" color="on" tabular>
                {d.date}
              </Text>
            )}
          </View>
        </View>
        <Text variant="label" color={d.today ? 'p' : 'osv'} tabular style={{ minHeight: 16, opacity: d.minutes ? 1 : 0 }}>
          {d.minutes ? `${d.minutes}m` : ' '}
        </Text>
      </Animated.View>
    </Touchable>
  );
}

/** 28-cell activity grid; values 0..3 map to tonal steps. */
export function Heatmap({ cells, summary }: { cells: number[]; summary: string }) {
  const t = useTokens();
  const shade = [t.c3, t.pc, t.s, t.p];
  // Cells are sized from the measured width. A percentage width with aspectRatio collapsed
  // to hairlines on Android, so the size is set in pixels.
  const [width, setWidth] = useState(0);
  const gap = space.xs;
  const size = width > 0 ? Math.floor((width - gap * 6) / 7) : 0;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={summary}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap, minHeight: 8 }}
    >
      {size > 0
        ? cells.map((c, i) => (
            <View
              key={i}
              style={{
                width: size,
                height: size,
                borderRadius: radius.s,
                backgroundColor: shade[Math.min(3, Math.max(0, c))],
                borderWidth: c === 1 ? 1.5 : 0,
                borderColor: t.s,
              }}
            />
          ))
        : null}
    </View>
  );
}

export type DayKind = 'today' | 'planned' | 'active-rest' | 'rest' | 'done' | 'yoga' | 'optional';

export function DayPill({
  day,
  kind,
  icon,
  caption,
  onPress,
  a11yLabel,
}: {
  day: string;
  kind: DayKind;
  icon?: IconName;
  caption?: string;
  /** Kept for callers that set a row height; the column sizes itself like the Home calendar. */
  height?: number;
  onPress?: () => void;
  /** Spoken label; defaults to day, caption and "today". */ a11yLabel?: string;
}) {
  const t = useTokens();
  const isToday = kind === 'today';
  const isDone = kind === 'done';
  const quiet = kind === 'rest' || kind === 'active-rest';
  const desc = `${day}${caption ? `, ${caption}` : ''}${isToday ? ', today' : ''}`;
  // Same shape as the Home calendar: weekday over a circle, today a sage pill around both, done carries a check.
  const glyph: ColorKey = isDone ? 'opc' : isToday ? 'p' : quiet ? 'osv' : 'on';
  const body = (
    <View style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
      <View
        style={{
          alignItems: 'center',
          gap: space.s,
          paddingTop: space.s,
          paddingBottom: space.xs,
          width: 46,
          borderRadius: 23,
          backgroundColor: isToday ? t.p : 'transparent',
        }}
      >
        <Text variant="label" color={isToday ? 'op' : 'osv'}>
          {day}
        </Text>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: isDone ? t.pc : t.el,
            borderWidth: isToday ? 2 : 1,
            borderColor: isToday ? t.pc : t.edge,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon ? <Icon name={isDone ? 'check' : icon} size={18} color={glyph} /> : quiet ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.ol }} /> : null}
        </View>
      </View>
      {caption ? (
        <Text variant="label" color={isToday ? 'p' : 'osv'}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
  // No action: a plain labelled column, not announced as a button.
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={a11yLabel ?? desc} style={{ flex: 1 }}>
        {body}
      </View>
    );
  }
  return (
    <Touchable label={a11yLabel ?? desc} selected={isToday} onPress={onPress} haptic="select" minSize={44} style={{ flex: 1 }}>
      {body}
    </Touchable>
  );
}

export function WeekStrip({ days }: { days: React.ComponentProps<typeof DayPill>[] }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map((d) => (
        <DayPill key={d.day} {...d} />
      ))}
    </View>
  );
}
