// HowItHelps and Heard: the two warm-up screens before the plan questions.

import { useContext, useRef, useState } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useOnboarding } from '../../../state/onboardingDraft';
import { FilledButton, Icon, LightStatusBar, OptionRow, PhotoScrims, Rise, Text, TextButton, Touchable, fixed, photoFor, radius, space, useReducedMotion, type IconName } from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { HEARD_OPTIONS, HELP_SLIDES } from '../logic';

export function HowItHelpsScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Age');
  const reduced = useReducedMotion();
  const insets = useContext(SafeAreaInsetsContext) ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const { width, height } = useWindowDimensions();
  const [scrollX] = useState(() => new Animated.Value(0));
  const [page, setPage] = useState(0);
  const pager = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const last = page === HELP_SLIDES.length - 1;
  const goTo = (i: number) => {
    pager.current?.scrollTo({ x: i * width, animated: !reduced });
    setPage(i);
  };
  return (
    <View style={{ flex: 1, backgroundColor: fixed.photo.scrimInk }}>
      <LightStatusBar />
      {HELP_SLIDES.map((s, i) => {
        const photo = photoFor(s.photo);
        const opacity = scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [0, 1, 0], extrapolate: 'clamp' });
        const drift = reduced ? 0 : scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [60, 0, -60], extrapolate: 'clamp' });
        return photo ? (
          <Animated.Image
            key={s.title}
            source={photo}
            accessibilityIgnoresInvertColors
            resizeMode="cover"
            style={{ position: 'absolute', top: 0, left: -30, width: width + 60, height, opacity: i === 0 ? 1 : opacity, transform: [{ translateX: drift }] }}
          />
        ) : null;
      })}
      <PhotoScrims w={width} h={height} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: insets.top + space.s, paddingHorizontal: space.s }}>
        <Touchable label="Back" onPress={back} minSize={48} style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrow_back" size={24} color="op" />
        </Touchable>
        <TextButton onPhoto label="Skip" height={48} onPress={() => nav.navigate('Heard')} />
      </View>
      <Animated.ScrollView
        ref={pager as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        decelerationRate="fast"
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => setPage(Math.round(e.nativeEvent.contentOffset.x / width)),
        })}
        style={{ flex: 1 }}
      >
        {HELP_SLIDES.map((s) => (
          <View key={s.title} style={{ width, justifyContent: 'flex-end', paddingHorizontal: space.l, paddingBottom: space.l, gap: space.s }} accessible accessibilityLabel={`${s.title}. ${s.body}`}>
            <View style={{ alignSelf: 'flex-start', backgroundColor: fixed.photo.fg, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.xs }}>
              <Text variant="labelStrong" color="p">{s.chip}</Text>
            </View>
            <Text variant="display" accessibilityRole="header" style={{ color: fixed.photo.fg }}>{s.title}</Text>
            <Text style={{ color: fixed.photo.fg }}>{s.body}</Text>
          </View>
        ))}
      </Animated.ScrollView>
      <View style={{ paddingHorizontal: space.l, paddingBottom: Math.max(insets.bottom, space.l), gap: space.m }}>
        <View style={{ flexDirection: 'row', gap: space.s }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {HELP_SLIDES.map((s, i) => {
            const w = reduced ? (i === page ? 28 : 8) : scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [8, 28, 8], extrapolate: 'clamp' });
            return <Animated.View key={s.title} style={{ width: w, height: 8, borderRadius: radius.round, backgroundColor: fixed.photo.fg, opacity: i === page ? 1 : 0.45 }} />;
          })}
        </View>
        <FilledButton onPhoto label={last ? 'Next: your answers' : 'Next'} trailingIcon="arrow_forward" onPress={() => (last ? nav.navigate('Heard') : goTo(page + 1))} />
      </View>
    </View>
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
