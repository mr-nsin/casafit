// CasaFit colour, type, shape and motion tokens. The keys are the Material role names the
// screens already use; the values are a calm palette: warm cream canvas, deep sage brand,
// peach and lavender accents. This is the only file that may contain hex colours.

export const light = {
  // Brand sage and its pressed tint; soft sage container for hero cards.
  p: '#4A6B55', pp: '#3A5544', op: '#FBF9F5', pc: '#DCE7DA', opc: '#1F2A22',
  // Secondary peach: warm text colour and the peach container.
  s: '#7A5B4C', os: '#FBF9F5', sc: '#F3E0D3', osc: '#3A2A22',
  // Lavender accent: warm-up, cardio, the "2 free" chip. Never carries text on its own colour.
  t: '#5B5480', ot: '#FBF9F5', tc: '#E6E1F2', otc: '#2A2540',
  // Canvas, charcoal ink, soft grey-brown text, hairline.
  bg: '#FBF9F5', on: '#2A2A26', sv: '#EFEAE2', osv: '#66665D',
  ol: '#85817A', olv: '#E5DFD4',
  // Surfaces from lightest to deepest. c3 is the resting sand card; el is the elevated surface.
  el: '#FFFEFC', c1: '#F8F5EF', c2: '#F4F0E8', c3: '#EFEBE2', c4: '#E8E3D8',
  // Cool-down segment and the soft 12% edge used on cards and illustration frames.
  cd: '#F3E0D3', edge: 'rgba(74,107,85,0.12)',
  er: '#BA1A1A', erc: '#FFDAD6', eoc: '#410002',
};

export type Tokens = { [K in keyof typeof light]: string };

export const dark: Tokens = {
  p: '#A9CDB4', pp: '#98BCA3', op: '#12261A', pc: '#2F4A39', opc: '#DCE7DA',
  s: '#E3C5B3', os: '#3A2519', sc: '#5A4033', osc: '#F6DFD0',
  t: '#CFC8E8', ot: '#231E3E', tc: '#3E3862', otc: '#E6E1F2',
  bg: '#151713', on: '#E8E6DE', sv: '#3F433B', osv: '#C3C4B8',
  ol: '#8D9185', olv: '#3F433B',
  el: '#2B2E28', c1: '#1B1D19', c2: '#1F221D', c3: '#262922', c4: '#2B2E28',
  cd: '#5A4033', edge: 'rgba(169,205,180,0.16)',
  er: '#FFB4AB', erc: '#93000A', eoc: '#FFDAD6',
};

export type ColorKey = keyof Tokens;
export type Scheme = 'light' | 'dark';
export const palettes: Record<Scheme, Tokens> = { light, dark };

/** Surfaces that are not theme roles: scrim, camera view, illustration skin/hair. */
export const fixed = {
  scrim: 'rgba(0,0,0,0.4)',
  camera: { bg: '#000000', fg: '#FFFFFF', overlay: 'rgba(0,0,0,0.55)' },
  /** Text and scrim over a photo card. Warm espresso scrim, never pure black. */
  brand: { instagram: '#E4405F', facebook: '#0866FF', youtube: '#FF0000', whatsapp: '#25D366', google: '#4285F4', googleplay: '#34A853' },
  photo: { scrim: 'rgba(42,42,38,0.42)', scrimInk: '#2A2A26', fg: '#FBF9F5' },
  illustration: {
    skinDeep: '#8D5524',
    skinMedium: '#B07445',
    skinLight: '#D49A6A',
    hair: '#2A1A12',
  },
} as const;

/** Font files loaded in app/src/app/fonts.ts. Static files, so the family carries the weight. */
export const fonts = {
  display: 'Fraunces_600SemiBold',
  ui500: 'PlusJakartaSans_500Medium',
  ui600: 'PlusJakartaSans_600SemiBold',
  ui700: 'PlusJakartaSans_700Bold',
  ui800: 'PlusJakartaSans_800ExtraBold',
} as const;
/** Default UI family (text fields, Paper). */
export const fontFamily = fonts.ui500;
export const MIN_FONT = 12;
export const MIN_TAP = 44;

/** `face` picks the family: 'display' is Fraunces, 'ui' is Plus Jakarta Sans at `fontWeight`. */
export const type = {
  display: { face: 'display', fontSize: 40, lineHeight: 46, fontWeight: '600', letterSpacing: -0.6 },
  timer: { face: 'ui', fontSize: 72, lineHeight: 78, fontWeight: '800', letterSpacing: -1.5 },
  question: { face: 'display', fontSize: 32, lineHeight: 38, fontWeight: '600', letterSpacing: -0.4 },
  headline: { face: 'display', fontSize: 26, lineHeight: 32, fontWeight: '600', letterSpacing: -0.2 },
  title: { face: 'ui', fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { face: 'ui', fontSize: 16, lineHeight: 24, fontWeight: '500' },
  bodySmall: { face: 'ui', fontSize: 14, lineHeight: 20, fontWeight: '500' },
  label: { face: 'ui', fontSize: 12, lineHeight: 16, fontWeight: '500' },
  labelStrong: { face: 'ui', fontSize: 12, lineHeight: 16, fontWeight: '600' },
} as const;
export type TypeVariant = keyof typeof type;

/** Family for a UI weight. Anything lighter than 600 is Medium; there is no Regular. */
export function uiFamily(weight: string | number | undefined): string {
  const w = weight === 'bold' ? 700 : Number(weight) || 500;
  if (w >= 800) return fonts.ui800;
  if (w >= 700) return fonts.ui700;
  if (w >= 600) return fonts.ui600;
  return fonts.ui500;
}

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
/** xl is the standard card (22), xxl the hero card (28), pill the day pill (20), frame the illustration frame (18). */
export const radius = { xs: 4, s: 8, m: 12, l: 16, frame: 18, pill: 20, xl: 22, xxl: 28, round: 999 } as const;
/** Inner radius of a shape nested inside `outer` with `gap` padding between them. */
export const concentric = (outer: number, gap: number): number => Math.max(8, outer - gap);

/** Continuous (squircle) corners. Only iOS draws the difference. */
export const curve = { borderCurve: 'continuous' } as const;
/** One soft warm shadow. Use on at most one layer per screen besides the tab bar. */
export const elevation = {
  card: { boxShadow: '0px 6px 16px 0px rgba(44,34,30,0.06)' },
  // Cast upward: a bar at the bottom of the screen must not smear a shadow into the gesture area.
  bar: { boxShadow: '0px -4px 16px 0px rgba(44,34,30,0.08)' },
} as const;

/** Motion tokens (m3-people board): emphasised 500 ms cubic-bezier(.2,0,0,1). */
export const motion = {
  easing: [0.2, 0, 0, 1] as const,
  durations: { short: 150, standard: 250, emphasised: 500, demoFlip: 1800, breathe: 6000 },
};
