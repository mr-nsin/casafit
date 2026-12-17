// Splash, Welcome, Age.

import { useEffect } from 'react';
import { Image, View } from 'react-native';

import { useAuth } from '../../../state/auth';
import { useOnboarding } from '../../../state/onboardingDraft';
import { getRepositories, hasRepositories } from '../../../state/storage';
import {
  CheckboxRow,
  FilledButton,
  FullBleed,
  Rise,
  StatusBanner,
  Text,
  TextButton,
  YearWheel,
  fixed,
  photoFor,
  radius,
  space,
  useTokens,
} from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { getOnboardingDeps } from '../deps';
import { birthYearOptions, canContinueAge, isAdult } from '../logic';

export function SplashScreen() {
  const nav = useOnboardingNav();
  const t = useTokens();
  // The native splash stays up until the app is ready (App.tsx), so there is no second splash and no wait:
  // decide where to go as soon as this mounts.
  useEffect(() => {
    let alive = true;
    const go = async () => {
      const session = useAuth.getState().session;
      let hasPlan = false;
      if (hasRepositories()) hasPlan = !!(await getRepositories().plan.get().catch(() => null));
      if (!alive) return;
      if (!session && hasPlan) return nav.reset({ index: 0, routes: [{ name: 'Verify', params: { saveFirst: true } }] });
      const name = !session ? 'Welcome' : hasPlan ? 'Main' : 'Goals';
      nav.reset({ index: 0, routes: [{ name }] });
    };
    void go();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <View accessible accessibilityLabel="CasaFit, loading" style={{ flex: 1, backgroundColor: t.bg }} />;
}

// The placeholder house mark (white on the primary colour). Replace with real branding later.
const LOGO = require('../../../../assets/brand/icon.png');

export function WelcomeScreen() {
  const nav = useOnboardingNav();
  const ended = useAuth((s) => s.sessionEnded);
  const go = (to: 'HowItHelps' | 'Verify') => {
    useAuth.getState().clearSessionEnded();
    nav.navigate(to);
  };
  return (
    <FullBleed
      photo={photoFor('ob_welcome') ?? LOGO}
      top={
        <Rise>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <Image source={LOGO} accessibilityIgnoresInvertColors style={{ width: 40, height: 40, borderRadius: radius.m }} />
            <Text variant="title" style={{ color: fixed.photo.fg }}>CasaFit</Text>
          </View>
        </Rise>
      }
      footer={
        <>
          {ended ? (
            <StatusBanner variant="info" icon="info">
              Your sign-in ended, so please sign in again. Your plan and logs are still on this phone.
            </StatusBanner>
          ) : null}
          <FilledButton onPhoto label="Get started" trailingIcon="arrow_forward" onPress={() => go('HowItHelps')} />
          {ended ? <TextButton onPhoto label="Log in" onPress={() => go('Verify')} /> : null}
        </>
      }
    >
      <Rise index={1}>
        <Text variant="display" style={{ color: fixed.photo.fg, fontSize: 38, lineHeight: 44, letterSpacing: -0.8 }}>Get fit at home.</Text>
        <Text variant="display" style={{ color: fixed.photo.fg, fontSize: 38, lineHeight: 44, letterSpacing: -0.8, opacity: 0.78 }}>15 minutes at a time.</Text>
      </Rise>
      <Rise index={2}>
        <Text variant="title" style={{ color: fixed.photo.fg, fontWeight: '500', opacity: 0.9 }}>No equipment. No gym.</Text>
      </Rise>
    </FullBleed>
  );
}

export function AgeScreen() {
  const nav = useOnboardingNav();
  const back = useBack('About');
  const { draft, update } = useOnboarding();
  const thisYear = new Date(getOnboardingDeps().now()).getFullYear();
  const under = draft.birthYear !== null && !isAdult(draft.birthYear, thisYear);
  const ok = canContinueAge(draft, thisYear);
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={
        <>
          <FilledButton
            label="Continue"
            disabled={!ok}
            onPress={() => nav.navigate('Impact')}
          />
          <TextButton label="I already have an account" onPress={() => nav.navigate('Verify')} />
        </>
      }
    >
      <Rise>
        <Text variant="headline">CasaFit is for adults</Text>
      </Rise>
      <Rise index={1}>
        <Text color="osv">We need to confirm your age before we build your plan.</Text>
      </Rise>
      <Rise index={2}>
        <YearWheel
          label="Year of birth"
          years={birthYearOptions(thisYear)}
          value={draft.birthYear}
          startAt={thisYear - 30}
          onChange={(y) => void update({ birthYear: y })}
        />
      </Rise>
      <Rise index={3}>
        <CheckboxRow checked={draft.confirmed18} onChange={(v) => void update({ confirmed18: v })} label="I confirm I am 18 or older." />
      </Rise>
      {under ? (
        <StatusBanner variant="error">
          CasaFit is for people 18 and over, so we cannot make an account. Ask a parent or a doctor about safe exercise for your age.
        </StatusBanner>
      ) : (
        <StatusBanner variant="info">
          If you are under 18 we cannot make an account. Ask a parent or a doctor about safe exercise for your age.
        </StatusBanner>
      )}
    </Layout>
  );
}
