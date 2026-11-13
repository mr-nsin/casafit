// Goals, About, Mix, Health.

import { useEffect, useState } from 'react';
import { View } from 'react-native';

import type { OnboardingDraft } from '../../../db/repositories';
import type { BodyPart, HealthFlag, Style } from '../../../engine';
import { useConsent } from '../../../state/consent';
import { useOnboarding } from '../../../state/onboardingDraft';
import {
  Badge,
  Card,
  Chip,
  ChipGroup,
  CheckboxRow,
  ExerciseVisual,
  FilledButton,
  Icon,
  ProgressBar,
  SectionLabel,
  SegmentedControl,
  HeightInput,
  WeightInput,
  SliderField,
  Stepper,
  StatusBanner,
  Text,
  TextButton,
  Touchable,
  curve,
  elevation,
  space,
  radius,
  useTokens,
} from '../../../ui';
import { Group, Intro, Layout, useBack, useOnboardingNav } from '../Layout';
import { getOnboardingDeps } from '../deps';
import {
  BODY_PART_OPTIONS,
  EXPERIENCE_OPTIONS,
  HEALTH_OPTIONS,
  MAX_BODY_PARTS,
  PAIN_OPTIONS,
  GENDER_OPTIONS,
  STYLE_OPTIONS,
  canContinueGoals,
  defaultMix,
  healthIntro,
  mixTotal,
  nextAfterAbout,
  nextAfterMix,
} from '../logic';

/** The move that stands for each style, drawn still on Goals and Mix. */
const STYLE_MOVE: Record<Style, string> = { normal: 'squat', dance: 'step_touch', yoga: 'warrior_ii' };

/**
 * A selectable card with the picture of a move. Selected is a terracotta outline, an apricot
 * fill and a check, so the state never rests on colour alone. `tile` stacks picture over label.
 */
function PickCard({
  exerciseId,
  label,
  selected,
  onPress,
  role = 'radio',
  tile = false,
}: {
  exerciseId: string;
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
  tile?: boolean;
}) {
  const t = useTokens();
  const check = selected ? <Icon name="check_circle" size={tile ? 18 : 24} color="p" /> : null;
  return (
    <Touchable
      role={role}
      label={label}
      selected={role === 'radio' ? selected : undefined}
      checked={role === 'checkbox' ? selected : undefined}
      onPress={onPress}
      spring={tile}
      style={{
        minHeight: tile ? 132 : 96,
        borderRadius: radius.xl,
        ...curve,
        // The outline is always there (the card's own colour when not selected) so nothing shifts on select.
        borderWidth: 2,
        borderColor: selected ? t.p : t.c3,
        backgroundColor: selected ? t.pc : t.c3,
        padding: (tile ? space.m : space.l) - 2,
        flexDirection: tile ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: tile ? 'center' : 'flex-start',
        gap: tile ? space.s : space.l,
      }}
    >
      <ExerciseVisual exerciseId={exerciseId} size="tile" />
      {tile ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          {check}
          <Text variant="labelStrong" color={selected ? 'opc' : 'on'} style={{ fontSize: 14, lineHeight: 20 }}>
            {label}
          </Text>
        </View>
      ) : (
        <>
          <Text variant="title" color={selected ? 'opc' : 'on'} style={{ flex: 1 }}>
            {label}
          </Text>
          {check}
        </>
      )}
    </Touchable>
  );
}

export function GoalsScreen() {
  const nav = useOnboardingNav();
  const back = useBack();
  const { draft, update } = useOnboarding();
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  return (
    <Layout
      topBar={{ leading: nav.canGoBack() ? 'back' : 'none', onLeading: back, stepLabel: '1 of 2' }}
      footer={
        <FilledButton label="Next: about you" trailingIcon="arrow_forward" disabled={!canContinueGoals(draft)} onPress={() => nav.navigate('About')} />
      }
    >
      <ProgressBar value={50} label="Step 1 of 2" height={4} />
      <Intro title="What do you want?" />
      <Group>
        <SectionLabel title="Your goal" />
        <PickCard exerciseId="jumping_jacks" label="Stay fit, full body" selected={draft.goal === 'stay_fit'} onPress={() => void update({ goal: 'stay_fit' })} />
        <PickCard exerciseId="pushup" label="Train specific body parts" selected={draft.goal === 'body_part'} onPress={() => void update({ goal: 'body_part' })} />
      </Group>
      {draft.goal === 'body_part' ? (
        <Group>
          <SectionLabel title="Which body parts?" hint="Up to 2" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
            {BODY_PART_OPTIONS.map((o) => {
              const sel = draft.bodyParts.includes(o.value);
              return (
                <Chip
                  key={o.value}
                  label={o.label}
                  selected={sel}
                  disabled={!sel && draft.bodyParts.length >= MAX_BODY_PARTS}
                  onPress={() => void update({ bodyParts: toggle<BodyPart>(draft.bodyParts as BodyPart[], o.value) })}
                />
              );
            })}
          </View>
        </Group>
      ) : null}
      <Group>
        <SectionLabel title="What do you enjoy?" hint="One, two or all three" />
        <View style={{ flexDirection: 'row', gap: space.s }}>
          {STYLE_OPTIONS.map((o) => (
            <View key={o.value} style={{ flex: 1 }}>
              <PickCard
                tile
                exerciseId={STYLE_MOVE[o.value]}
                label={o.label}
                role="checkbox"
                selected={draft.styles.includes(o.value)}
                onPress={() => void update({ styles: toggle<Style>(draft.styles, o.value) })}
              />
            </View>
          ))}
        </View>
        <Text variant="bodySmall" color="osv">
          {draft.styles.length === 3
            ? 'All three picked: you choose the mix on a later step.'
            : 'Pick two and we split your week between them. Pick all three and you choose the mix.'}
        </Text>
      </Group>
    </Layout>
  );
}

export function AboutScreen() {
  const nav = useOnboardingNav();
  const back = useBack('Goals');
  const { draft, update } = useOnboarding();
  const [hError, setHError] = useState<string | undefined>();
  const [wError, setWError] = useState<string | undefined>();
  const next = nextAfterAbout(draft);
  const pain = draft.painAreas.length ? draft.painAreas : (['none'] as const);
  const flags = draft.healthFlags.length ? draft.healthFlags : (['none'] as const);

  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back, stepLabel: '2 of 2' }}
      footer={
        <FilledButton
          label={next === 'Building' ? 'Build my plan' : 'Continue'}
          leadingIcon={next === 'Building' ? 'auto_awesome' : undefined}
          disabled={!!hError || !!wError}
          onPress={() => nav.navigate(next)}
        />
      }
    >
      <ProgressBar value={100} label="Step 2 of 2" height={4} />
      <Intro title="About you" />
      <Group>
        <HeightInput
          valueCm={draft.heightCm}
          optional
          helper="Optional. Skip it if you like."
          testID="about-height"
          onChange={(cm, err) => {
            setHError(err);
            if (!err) void update({ heightCm: cm });
          }}
        />
        <WeightInput
          valueKg={draft.weightKg}
          optional
          helper="Optional. Skip it if you like."
          testID="about-weight"
          onChange={(kg, err) => {
            setWError(err);
            if (!err) void update({ weightKg: kg });
          }}
        />
      </Group>
      <Group>
        <SectionLabel title="Gender" />
        <SegmentedControl label="Gender" options={GENDER_OPTIONS} value={(draft.sex ?? '') as never} onChange={(v) => void update({ sex: v })} />
      </Group>
      <Group>
        <SectionLabel title="Training experience" />
        <SegmentedControl
          label="Training experience"
          options={EXPERIENCE_OPTIONS}
          value={(draft.experience ?? '') as never}
          onChange={(v) => void update({ experience: v })}
        />
      </Group>
      <Group>
        <SliderField label="Days a week" min={3} max={7} unit="days" value={draft.daysPerWeek} onChange={(v) => void update({ daysPerWeek: v as OnboardingDraft['daysPerWeek'] })} />
      </Group>
      <Group>
        <SectionLabel title="Any pain or past injury?" />
        <ChipGroup
          multi
          exclusive="none"
          label="Pain or past injury"
          options={PAIN_OPTIONS}
          selected={[...pain]}
          onChange={(v) => void update({ painAreas: v.filter((x) => x !== 'none') as never })}
        />
        {draft.painAreas.includes('knees') ? <Text variant="bodySmall" color="osv">We&apos;ll skip lunges and tell you why.</Text> : null}
      </Group>
      <Group>
        <SectionLabel title="Anything we should know?" />
        <ChipGroup
          multi
          exclusive="none"
          label="Health notes"
          options={HEALTH_OPTIONS}
          selected={[...flags]}
          onChange={(v) => void update({ healthFlags: v.filter((x) => x !== 'none') as HealthFlag[] })}
        />
        <Text variant="bodySmall" color="osv">Your health notes stay on this phone. You choose whether to share them on the next step.</Text>
      </Group>
    </Layout>
  );
}

export function MixScreen() {
  const nav = useOnboardingNav();
  const back = useBack('About');
  const { draft, update } = useOnboarding();
  const styles = draft.styles;
  const days = draft.daysPerWeek;
  useEffect(() => {
    // First visit, or the days or styles changed since: start from an even split.
    if (mixTotal(draft.mix, styles) !== days && Object.keys(draft.mix).length === 0) void update({ mix: defaultMix(styles, days) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const total = mixTotal(draft.mix, styles);
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={<FilledButton label="Use this mix" disabled={total !== days} onPress={() => nav.navigate(nextAfterMix(draft))} />}
    >
      <Intro
        header
        title="Choose your mix"
        lead={`You picked all three styles. Split the ${days} days a week you chose on the last step however you like.`}
      />
      <Badge label={`${total} of ${days} days assigned`} />
      {STYLE_OPTIONS.map((o) => {
        const n = draft.mix[o.value] ?? 0;
        return (
          <Card key={o.value} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.l }}>
            <ExerciseVisual exerciseId={STYLE_MOVE[o.value]} size="tile" />
            <View style={{ flex: 1, gap: space.m, alignItems: 'flex-start' }}>
              <View style={{ gap: 2 }}>
                <Text variant="title">{o.label}</Text>
                <Text variant="bodySmall" color="osv">{o.blurb}</Text>
              </View>
              <Stepper
                label={`${o.label} days`}
                value={n}
                min={0}
                max={Math.min(days, n + (days - total))}
                onChange={(v) => void update({ mix: { ...draft.mix, [o.value]: v } })}
              />
            </View>
          </Card>
        );
      })}
      <StatusBanner variant="info">We never put two hard days for the same muscles back to back. You can change the mix any time in My plan.</StatusBanner>
    </Layout>
  );
}

const GENTLER_CHANGES = [
  'Lower effort and longer rests',
  'No HIIT and no jumping to start',
  'Reverse walking is switched off',
  'You can still change the pace any time',
];

export function HealthScreen() {
  const nav = useOnboardingNav();
  const back = useBack('About');
  const { draft, update } = useOnboarding();
  const [agree, setAgree] = useState(draft.healthConsent?.granted ?? false); // unticked by default (D2)
  const [saving, setSaving] = useState(false);
  const go = async () => {
    setSaving(true);
    await useConsent.getState().record('health_answers', agree, 'onboarding');
    await update({ healthConsent: { granted: agree, at: new Date(getOnboardingDeps().now()).toISOString() } });
    setSaving(false);
    nav.navigate('Building');
  };
  return (
    <Layout
      topBar={{ leading: 'back', onLeading: back }}
      footer={<FilledButton label="Build my gentler plan" loading={saving} onPress={() => void go()} />}
    >
      <Intro title="We picked a gentler plan" lead={healthIntro(draft.healthFlags)} />
      {/* The plan is the hero: apricot, radius 28, the only raised card on the screen. */}
      <Card tone="pc" radiusSize={radius.xxl} style={{ gap: space.l, ...elevation.card }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
          <ExerciseVisual exerciseId="march_in_place" size="card" />
          <Text variant="title" color="opc" style={{ flex: 1 }}>
            What changes in your plan
          </Text>
        </View>
        <View style={{ gap: space.m }}>
          {GENTLER_CHANGES.map((it) => (
            <View key={it} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.m }}>
              <Icon name="check" size={20} color="opc" style={{ marginTop: 2 }} />
              <Text color="opc" style={{ flex: 1 }}>
                {it}
              </Text>
            </View>
          ))}
        </View>
      </Card>
      <StatusBanner variant="medical">
        Please check with your doctor before you start. CasaFit gives general guidance and cannot replace medical advice.
      </StatusBanner>
      <CheckboxRow
        variant="card"
        checked={agree}
        onChange={setAgree}
        label="I agree CasaFit uses my health answers only to keep my plan safe. I can delete them any time."
      />
      <Text variant="bodySmall" color="osv">Not ticked? You can still continue. Your answers stay on this phone and shape your plan there.</Text>
      <TextButton label="Read the privacy notice" onPress={() => getOnboardingDeps().openPrivacyNotice()} />
    </Layout>
  );
}
