// Splash, Welcome, Age.

import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { useAuth } from '../../../state/auth';
import { useOnboarding } from '../../../state/onboardingDraft';
import { getRepositories, hasRepositories } from '../../../state/storage';
import {
  BottomSheet,
  CheckboxRow,
  FilledButton,
  FullBleed,
  RadioList,
  Rise,
  SelectField,
  StatusBanner,
  Text,
  TextButton,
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
  const go = (to: 'Age' | 'Verify') => {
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
          <FilledButton onPhoto label="Get started" trailingIcon="arrow_forward" onPress={() => go('Age')} />
          {ended ? <TextButton onPhoto label="Log in" onPress={() => go('Verify')} /> : null}
        </>
      }
    >
      <Rise index={1}>
        <Text variant="label" style={{ color: fixed.photo.fg }}>15 minutes, at home</Text>
      </Rise>
      <Rise index={2}>
        <Text variant="display" style={{ color: fixed.photo.fg }}>Get fit at home, one short session at a time</Text>
      </Rise>
      <Rise index={3}>
        <Text variant="bodySmall" style={{ color: fixed.photo.fg }}>No equipment. No gym. English and हिन्दी.</Text>
      </Rise>
    </FullBleed>
  );
}

export function AgeScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Welcome');
  const { draft, update } = useOnboarding();
  const [open, setOpen] = useState(false);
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
            onPress={() => nav.navigate('HowItHelps')}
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
        <SelectField label="Year of birth" valueLabel={draft.birthYear ? String(draft.birthYear) : undefined} onPress={() => setOpen(true)} />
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
      <BottomSheet visible={open} title="Year of birth" onDismiss={() => setOpen(false)}>
        <RadioList
          options={birthYearOptions(thisYear).map((y) => ({ id: String(y), label: String(y) }))}
          value={draft.birthYear ? String(draft.birthYear) : ''}
          onChange={(id) => {
            void update({ birthYear: Number(id) });
            setOpen(false);
          }}
        />
      </BottomSheet>
    </Layout>
  );
}
