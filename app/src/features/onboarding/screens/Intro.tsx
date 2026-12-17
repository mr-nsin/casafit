// HowItHelps (four animated cards), Impact (your plan in numbers) and Heard (one tap, optional).

import { useEffect, useRef, useState } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useOnboarding } from '../../../state/onboardingDraft';
import { CountUp, FilledButton, OptionRow, OptionTile, Rise, Text, TextButton, curve, radius, space, useMotion, useReducedMotion, useTokens, type IconName } from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { WhyArt } from '../WhyArt';
import { HEARD_OPTIONS, HELP_SLIDES } from '../logic';

export function HowItHelpsScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Welcome');
  const t = useTokens();
  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const pageW = width - space.l * 2;
  const [scrollX] = useState(() => new Animated.Value(0));
  const [page, setPage] = useState(0);
  const pager = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const last = page === HELP_SLIDES.length - 1;
  const goTo = (i: number) => {
    pager.current?.scrollTo({ x: i * pageW, animated: !reduced });
    setPage(i);
  };
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      scroll={false}
      footer={<FilledButton label={last ? 'Get started' : 'Next'} trailingIcon="arrow_forward" onPress={() => (last ? nav.navigate('Goals') : goTo(page + 1))} />}
    >
      <Text variant="label" color="osv" accessibilityRole="header">How CasaFit helps you</Text>
      <Animated.ScrollView
        ref={pager as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        decelerationRate="fast"
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => setPage(Math.round(e.nativeEvent.contentOffset.x / pageW)),
        })}
        style={{ flexGrow: 0 }}
      >
        {HELP_SLIDES.map((s, i) => (
          <View key={s.title} style={{ width: pageW, gap: space.l }} accessible accessibilityLabel={`${s.title}. ${s.body}`}>
            <View style={{ height: 340, borderRadius: radius.xxl, ...curve, backgroundColor: t.pc, alignItems: 'center', justifyContent: 'center' }}>
              <WhyArt art={s.art} active={page === i} />
            </View>
            <View style={{ gap: space.s }}>
              <Text variant="headline" style={{ fontSize: 28 }}>{s.title}</Text>
              <Text color="osv">{s.body}</Text>
            </View>
          </View>
        ))}
      </Animated.ScrollView>
      <View style={{ flexDirection: 'row', gap: space.s, justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {HELP_SLIDES.map((s, i) => {
          const w = reduced ? (i === page ? 28 : 8) : scrollX.interpolate({ inputRange: [(i - 1) * pageW, i * pageW, (i + 1) * pageW], outputRange: [8, 28, 8], extrapolate: 'clamp' });
          return <Animated.View key={s.title} style={{ width: w, height: 8, borderRadius: radius.round, backgroundColor: i === page ? t.p : t.sv }} />;
        })}
      </View>
    </Layout>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Your plan in numbers: what a steady month looks like, and an illustration of keeping short sessions going. */
export function ImpactScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Age');
  const t = useTokens();
  const { reduced, timing } = useMotion();
  const { draft } = useOnboarding();
  const days = draft.daysPerWeek ?? 3;
  const sessions = days * 4;
  const [draw] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (!reduced) timing(draw, { duration: 1800, delay: 300 }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const keep = 'M 8 120 C 70 112, 110 70, 170 50 S 260 18, 312 10';
  const drop = 'M 8 120 C 60 100, 90 70, 130 78 S 200 112, 312 128';
  const off = draw.interpolate({ inputRange: [0, 1], outputRange: [360, 0] });
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={<FilledButton label="Continue" trailingIcon="arrow_forward" onPress={() => nav.navigate('Heard')} />}
    >
      <Rise>
        <Text variant="question" accessibilityRole="header">Your plan, in numbers</Text>
      </Rise>
      <Rise index={1}>
        <View style={{ flexDirection: 'row', gap: space.m }}>
          <View style={{ flex: 1, backgroundColor: t.pc, borderRadius: radius.xl, ...curve, padding: space.l }}>
            <CountUp value={sessions} duration={1200} variant="display" tabular />
            <Text variant="bodySmall" color="osv">sessions in your first month</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: t.pc, borderRadius: radius.xl, ...curve, padding: space.l }}>
            <CountUp value={sessions * 15} duration={1200} variant="display" tabular />
            <Text variant="bodySmall" color="osv">minutes of movement</Text>
          </View>
        </View>
      </Rise>
      <Rise index={2}>
        <View accessible accessibilityLabel="Illustration: short sessions you keep doing build up over time, long sessions you drop fade away." style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, padding: space.l, gap: space.s }}>
          <Svg width="100%" height={150} viewBox="0 0 320 140">
            <Path d="M 8 132 L 312 132" stroke={t.c4} strokeWidth={2} />
            <AnimatedPath d={drop} stroke={t.osv} strokeWidth={4} strokeLinecap="round" fill="none" strokeDasharray="360" strokeDashoffset={off as never} />
            <AnimatedPath d={keep} stroke={t.p} strokeWidth={5} strokeLinecap="round" fill="none" strokeDasharray="360" strokeDashoffset={off as never} />
          </Svg>
          <View style={{ flexDirection: 'row', gap: space.l }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.p }} />
              <Text variant="bodySmall">Short sessions you keep</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.osv }} />
              <Text variant="bodySmall" color="osv">Long ones you drop</Text>
            </View>
          </View>
          <Text variant="bodySmall" color="osv">An illustration, not a promise.</Text>
        </View>
      </Rise>
      <Rise index={3}>
        <Text color="osv">That is {days} sessions a week of 15 minutes, with rest days built in. You can change the days any time.</Text>
      </Rise>
    </Layout>
  );
}

export function HeardScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Impact');
  const { draft, update } = useOnboarding();
  const chosen = draft.heardFrom ?? null;
  const pick = (v: string) => void update({ heardFrom: chosen === v ? null : v });
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={
        <>
          <FilledButton label="Continue" trailingIcon="arrow_forward" disabled={!chosen} onPress={() => nav.navigate('Building')} />
          <TextButton label="Skip" onPress={() => nav.navigate('Building')} />
        </>
      }
    >
      <Rise>
        <Text variant="question" accessibilityRole="header">How did you hear about us?</Text>
      </Rise>
      <Rise index={1}>
        <Text color="osv">One tap. It helps us reach people like you, and it stays on this phone.</Text>
      </Rise>
      <View style={{ gap: space.s }}>
        {[HEARD_OPTIONS.slice(0, 3), HEARD_OPTIONS.slice(3, 6)].map((row, r) => (
          <Rise key={r} index={2 + r}>
            <View style={{ flexDirection: 'row', gap: space.s }}>
              {row.map((o) => (
                <OptionTile key={o.value} brand={o.brand!} label={o.label} selected={chosen === o.value} onPress={() => pick(o.value)} />
              ))}
            </View>
          </Rise>
        ))}
        {HEARD_OPTIONS.slice(6).map((o, i) => (
          <Rise key={o.value} index={4 + i}>
            <OptionRow icon={o.icon as IconName} label={o.label} selected={chosen === o.value} onPress={() => pick(o.value)} />
          </Rise>
        ))}
      </View>
    </Layout>
  );
}
