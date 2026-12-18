// Pure rules for the onboarding screens. No React, no storage: easy to test.

import type { OnboardingDraft } from '../../db/repositories';
import { parseHeightCm, parseWeightKg } from '../../ui/measureMath';
import type { BodyPart, Experience, HealthFlag, PainArea, Sex, Style } from '../../engine';

export const MIN_AGE = 18;

export function ageFrom(birthYear: number, thisYear: number): number {
  return thisYear - birthYear;
}
export const isAdult = (birthYear: number | null, thisYear: number): boolean =>
  birthYear !== null && ageFrom(birthYear, thisYear) >= MIN_AGE;

/** Adults only: the newest year offered is the current year minus 18. */
export function birthYearOptions(thisYear: number): number[] {
  return Array.from({ length: 83 }, (_, i) => thisYear - 18 - i);
}

export function canContinueAge(
  d: Pick<OnboardingDraft, 'birthYear' | 'confirmed18'>,
  thisYear: number,
): boolean {
  return isAdult(d.birthYear, thisYear) && d.confirmed18;
}

export const BODY_PART_OPTIONS: { value: BodyPart; label: string }[] = [
  { value: 'arms', label: 'Arms' },
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'core', label: 'Core' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'legs', label: 'Legs' },
];
export const MAX_BODY_PARTS = 2;

export const STYLE_OPTIONS: { value: Style; label: string; icon: string; blurb: string }[] = [
  {
    value: 'normal',
    label: 'Normal',
    icon: 'self_improvement',
    blurb: 'Strength and HIIT-style circuits',
  },
  { value: 'dance', label: 'Dance', icon: 'music_note', blurb: 'Follow-along cardio routines' },
  { value: 'yoga', label: 'Yoga', icon: 'spa', blurb: 'Flows and gentle holds' },
];

export function canContinueGoals(
  d: Pick<OnboardingDraft, 'goal' | 'bodyParts' | 'styles'>,
): boolean {
  if (!d.goal || d.styles.length < 1) return false;
  if (d.goal === 'body_part')
    return d.bodyParts.length >= 1 && d.bodyParts.length <= MAX_BODY_PARTS;
  return true;
}

/** Stored values stay man, woman and other; the labels are Male, Female and Other. */
export const GENDER_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'man', label: 'Male' },
  { value: 'woman', label: 'Female' },
  { value: 'other', label: 'Other' },
];
/** Level question answers: the stored value, the card title and a plain-words line. */
export const EXPERIENCE_CARDS: { value: Experience; label: string; hint: string; plan: string }[] =
  [
    {
      value: 'new',
      label: 'Just starting',
      hint: 'New to exercise, or a long break',
      plan: 'Your first weeks: gentle moves, longer rests, and a rest day between sessions.',
    },
    {
      value: 'on_and_off',
      label: 'On and off',
      hint: 'I move some weeks and not others',
      plan: 'We start steady and build a habit, so a missed week never sets you back.',
    },
    {
      value: 'regular',
      label: 'Already regular',
      hint: 'I train most weeks',
      plan: 'You get a fuller week with harder moves from the start.',
    },
  ];
export const PAIN_OPTIONS: { value: PainArea | 'none'; label: string; icon: string }[] = [
  { value: 'none', label: 'None', icon: 'check_circle' },
  { value: 'knees', label: 'Knees', icon: 'directions_walk' },
  { value: 'back', label: 'Back', icon: 'accessibility_new' },
  { value: 'shoulders', label: 'Shoulders', icon: 'sports_gymnastics' },
  { value: 'wrists', label: 'Wrists', icon: 'waving_hand' },
  { value: 'other', label: 'Other', icon: 'bone' },
];
export const HEALTH_OPTIONS: { value: HealthFlag | 'none'; label: string; icon: string }[] = [
  { value: 'heart_bp', label: 'Heart or BP', icon: 'monitor_heart' },
  { value: 'pregnancy', label: 'Pregnancy or postpartum', icon: 'baby' },
  { value: 'recent_surgery', label: 'Recent surgery', icon: 'surgery' },
  { value: 'none', label: 'None', icon: 'check_circle' },
];

/** Height and weight are optional. Empty is fine; a filled value must be in range. */
export const parseHeight = (raw: string): { value: number | null; error?: string } =>
  parseHeightCm(raw);
export const parseWeight = (raw: string): { value: number | null; error?: string } =>
  parseWeightKg(raw);

/** Even split of the training days across the chosen styles. First styles get the extra days. */
export function defaultMix(styles: readonly Style[], days: number): Partial<Record<Style, number>> {
  const out: Partial<Record<Style, number>> = {};
  if (styles.length === 0) return out;
  const base = Math.floor(days / styles.length);
  let extra = days - base * styles.length;
  for (const s of styles) {
    out[s] = base + (extra > 0 ? 1 : 0);
    extra = Math.max(0, extra - 1);
  }
  return out;
}
export const mixTotal = (mix: Partial<Record<Style, number>>, styles: readonly Style[]): number =>
  styles.reduce((a, s) => a + (mix[s] ?? 0), 0);

/** Where About goes next (D4): Mix for three styles, else Health for any flag, else Building. */
export type AfterAbout = 'Mix' | 'Health' | 'Building';
export function nextAfterAbout(d: Pick<OnboardingDraft, 'styles' | 'healthFlags'>): AfterAbout {
  if (d.styles.length === 3) return 'Mix';
  return d.healthFlags.length > 0 ? 'Health' : 'Building';
}
export function nextAfterMix(d: Pick<OnboardingDraft, 'healthFlags'>): 'Health' | 'Building' {
  return d.healthFlags.length > 0 ? 'Health' : 'Building';
}
export function backFromHealth(d: Pick<OnboardingDraft, 'styles'>): 'Mix' | 'About' {
  return d.styles.length === 3 ? 'Mix' : 'About';
}

const FLAG_PHRASE: Record<HealthFlag, string> = {
  heart_bp: 'your heart or blood pressure',
  pregnancy: 'pregnancy or postpartum',
  recent_surgery: 'your recent surgery',
};

export function healthIntro(flags: readonly HealthFlag[]): string {
  const parts = flags.map((f) => FLAG_PHRASE[f]);
  const list =
    parts.length <= 1
      ? (parts[0] ?? 'your health')
      : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `You told us about ${list}. We start slower so your body can settle in.`;
}

export function formatClock(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** The "how it helps" slides: photo id, a short chip over the photo, a headline and a plain line. */
export const HELP_SLIDES: { art: 'ring' | 'mat' | 'week' | 'lock'; title: string; body: string }[] =
  [
    {
      art: 'ring',
      title: 'Short enough to finish',
      body: 'Two minutes to warm up, eleven of work, two to cool down. A short session you finish beats a long one you skip.',
    },
    {
      art: 'mat',
      title: 'Nothing to buy',
      body: 'Every move uses your own body. A bit of floor is all you need, in your living room.',
    },
    {
      art: 'week',
      title: 'A plan that bends',
      body: 'Tell us about sore knees or a busy week and we change the moves for you. Never the other way round.',
    },
    {
      art: 'lock',
      title: 'Private by design',
      body: 'Form checks use your camera and stay on your phone. Your first two are free, for life.',
    },
  ];

/** Where people heard about CasaFit. Optional; the answer stays in the onboarding draft on this phone. */
export const HEARD_OPTIONS: {
  value: string;
  label: string;
  icon: string;
  brand?: 'instagram' | 'facebook' | 'youtube' | 'whatsapp' | 'google' | 'googleplay';
}[] = [
  { value: 'instagram', label: 'Instagram', icon: 'share', brand: 'instagram' },
  { value: 'facebook', label: 'Facebook', icon: 'share', brand: 'facebook' },
  { value: 'youtube', label: 'YouTube', icon: 'smart_display', brand: 'youtube' },
  { value: 'whatsapp', label: 'WhatsApp', icon: 'share', brand: 'whatsapp' },
  { value: 'google', label: 'Google', icon: 'search', brand: 'google' },
  { value: 'store', label: 'Play Store', icon: 'storefront', brand: 'googleplay' },
  { value: 'friend', label: 'Friend or family', icon: 'groups' },
  { value: 'doctor', label: 'Doctor or trainer', icon: 'stethoscope' },
  { value: 'other', label: 'Somewhere else', icon: 'more_horiz' },
];
