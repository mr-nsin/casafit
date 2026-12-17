// HowItHelps and Heard: the two warm-up screens before the plan questions.

import { useRef, useState } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';

import { useOnboarding } from '../../../state/onboardingDraft';
import { FilledButton, OptionRow, PhotoCard, Rise, Text, TextButton, photoFor, radius, space, useReducedMotion, useTokens, type IconName } from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { HEARD_OPTIONS, HELP_SLIDES } from '../logic';

export function HowItHelpsScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Age');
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
      footer={
        <>
          <FilledButton
            label={last ? 'Next: your answers' : 'Next'}
            trailingIcon="arrow_forward"
            onPress={() => (last ? nav.navigate('Heard') : goTo(page + 1))}
          />
          <TextButton label="Skip" onPress={() => nav.navigate('Heard')} />
        </>
      }
    >
      <Rise>
        <Text variant="headline" accessibilityRole="header">How CasaFit helps you</Text>
      </Rise>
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
        {HELP_SLIDES.map((s, i) => {
          const photo = photoFor(s.photo);
          const shift = reduced ? 0 : scrollX.interpolate({ inputRange: [(i - 1) * pageW, i * pageW, (i + 1) * pageW], outputRange: [40, 0, -40], extrapolate: 'clamp' });
          return (
            <View key={s.title} style={{ width: pageW, gap: space.l }} accessible accessibilityLabel={`${s.title}. ${s.body}`}>
              <Animated.View style={{ transform: [{ translateX: shift }] }}>
                {photo ? (
                  <PhotoCard photo={photo} corner={radius.xxl} style={{ height: 340, padding: space.l }}>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.xs }}>
                      <Text variant="labelStrong" color="on">{s.chip}</Text>
                    </View>
                  </PhotoCard>
                ) : null}
              </Animated.View>
              <View style={{ gap: space.s }}>
                <Text variant="headline" style={{ fontSize: 26 }}>{s.title}</Text>
                <Text color="osv">{s.body}</Text>
              </View>
            </View>
          );
        })}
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

export function HeardScreen() {
  const nav = useOnboardingNav();
  const back = useBack('HowItHelps');
  const { draft, update } = useOnboarding();
  const chosen = draft.heardFrom ?? null;
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={
        <>
          <FilledButton label="Continue" trailingIcon="arrow_forward" disabled={!chosen} onPress={() => nav.navigate('Goals')} />
          <TextButton label="Skip" onPress={() => nav.navigate('Goals')} />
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
        {HEARD_OPTIONS.map((o, i) => (
          <Rise key={o.value} index={2 + i}>
            <OptionRow icon={o.icon as IconName} label={o.label} selected={chosen === o.value} onPress={() => void update({ heardFrom: chosen === o.value ? null : o.value })} />
          </Rise>
        ))}
      </View>
    </Layout>
  );
}
