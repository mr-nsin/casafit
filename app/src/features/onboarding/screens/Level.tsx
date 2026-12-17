// Level: one question, a squat to picture the moves, three answer cards.

import { View } from 'react-native';

import { useOnboarding } from '../../../state/onboardingDraft';
import { ExerciseVisual, FilledButton, OptionRow, Reveal, Rise, StepBar, Text, curve, radius, space, useTokens } from '../../../ui';
import { Layout, useBack, useOnboardingNav } from '../Layout';
import { EXPERIENCE_CARDS } from '../logic';

export function LevelScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Goals');
  const t = useTokens();
  const { draft, update } = useOnboarding();
  // Leaving it unanswered stores 'new', as the plan builder always did.
  const chosen = draft.experience ?? null;

  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back, stepLabel: '2 of 3' }}
      footer={
        <>
          <FilledButton label="Continue" onPress={() => nav.navigate('About')} />
          <Text variant="bodySmall" color="osv" style={{ textAlign: 'center' }}>
            About a minute. No account needed yet.
          </Text>
        </>
      }
    >
      <StepBar step={2} of={3} />
      <Text variant="question" accessibilityRole="header">How active are you now?</Text>
      <Text color="osv">We start gently and build from here.</Text>
      <Rise index={1}>
      <View
        style={{ height: 220, borderRadius: radius.xxl, ...curve, backgroundColor: t.pc, alignItems: 'center', justifyContent: 'center' }}
      >
        <ExerciseVisual exerciseId="squat" size="hero" playing label="A squat" tone="pc" />
      </View>
      </Rise>
      <View style={{ gap: space.s }}>
        {EXPERIENCE_CARDS.map((o, i) => (
          <Rise key={o.value} index={2 + i}>
            <OptionRow label={o.label} hint={o.hint} selected={chosen === o.value} onPress={() => void update({ experience: o.value })} />
          </Rise>
        ))}
      </View>
      <Reveal key={chosen ?? 'new'}>
        <Text variant="bodySmall" color="osv" style={{ textAlign: 'center' }}>
          {EXPERIENCE_CARDS.find((c) => c.value === (chosen ?? 'new'))?.plan}
        </Text>
      </Reveal>
    </Layout>
  );
}
