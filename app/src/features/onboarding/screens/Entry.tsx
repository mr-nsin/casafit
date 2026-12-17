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
  IconBadge,
  PhotoCard,
  ProgressBar,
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
  useReducedMotion,
  useTokens,
} from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { getOnboardingDeps } from '../deps';
import { birthYearOptions, canContinueAge, isAdult } from '../logic';

export function SplashScreen() {
  const nav = useOnboardingNav();
  const t = useTokens();
  const reduced = useReducedMotion();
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
    const id = setTimeout(go, reduced ? 300 : 1200);
    return () => {
      alive = false;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: t.p, alignItems: 'center', justifyContent: 'center', gap: space.l, padding: space.xxl }}>
      <View accessible accessibilityLabel="CasaFit, loading" style={{ alignItems: 'center', gap: space.l }}>
        <IconBadge icon="home" size={112} shape="squircle" tone="pc" />
        <Text variant="headline" color="op">casafit</Text>
        <Text color="op">15 minutes, at home</Text>
      </View>
      <View style={{ width: 160 }}>
        <ProgressBar label="Loading" />
      </View>
    </View>
  );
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
    <Layout
      scroll={false}
      footer={
        <>
          {ended ? (
            <StatusBanner variant="info" icon="info">
              Your sign-in ended, so please sign in again. Your plan and logs are still on this phone.
            </StatusBanner>
          ) : null}
          <FilledButton label="Get my 15-minute plan" trailingIcon="arrow_forward" onPress={() => go('Age')} />
          <TextButton label="Log in" onPress={() => go('Verify')} />
        </>
      }
    >
      <Rise>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <Image source={LOGO} accessibilityIgnoresInvertColors style={{ width: 40, height: 40, borderRadius: radius.m }} />
          <Text variant="title">CasaFit</Text>
        </View>
      </Rise>
      <Rise index={1} style={{ flex: 1 }}>
        <PhotoCard photo={photoFor('full_body_starter') ?? LOGO} corner={radius.xxl} style={{ flex: 1, minHeight: 360, padding: space.l, gap: space.s }}>
          <Text variant="label" style={{ color: fixed.photo.fg }}>15 minutes, at home</Text>
          <Text variant="display" style={{ color: fixed.photo.fg }}>Get fit at home, one short session at a time</Text>
          <Text variant="bodySmall" style={{ color: fixed.photo.fg }}>No equipment. No gym. English and हिन्दी.</Text>
        </PhotoCard>
      </Rise>
    </Layout>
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
        <FilledButton
          label="Continue"
          disabled={!ok}
          onPress={() => nav.navigate('HowItHelps')}
        />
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
