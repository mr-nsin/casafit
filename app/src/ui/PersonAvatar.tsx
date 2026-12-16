// A friendly head-and-shoulders avatar for people who have no photo. Soft tinted disc, shoulders, a face-less head
// and one of four hair shapes picked from the name, so the same person always gets the same one. Colours come from
// tokens; no hex here.

import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { fixed, type ColorKey } from './tokens';
import { useTokens } from './useTokens';

const DISCS: readonly ColorKey[] = ['pc', 'tc', 'sc'];
const SKINS = [fixed.illustration.skinLight, fixed.illustration.skinMedium, fixed.illustration.skinDeep] as const;

const hash = (s: string): number => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

export function PersonAvatar({ name, size = 52 }: { name?: string | null; size?: number }) {
  const t = useTokens();
  const h = hash((name ?? '').trim().toLowerCase());
  const disc = t[DISCS[h % DISCS.length]!];
  const skin = SKINS[(h >> 3) % SKINS.length]!;
  const hairStyle = (h >> 5) % 4;
  const hair = fixed.illustration.hair;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <ClipPath id="avatarClip">
          <Circle cx={32} cy={32} r={32} />
        </ClipPath>
      </Defs>
      <Circle cx={32} cy={32} r={32} fill={disc} />
      <G clipPath="url(#avatarClip)">
        {/* back hair for the long styles */}
        {hairStyle === 1 ? <Path d="M16 30c0-12 7-18 16-18s16 6 16 18v20H16z" fill={hair} /> : null}
        {hairStyle === 2 ? <Circle cx={32} cy={13} r={7} fill={hair} /> : null}
        {/* shoulders */}
        <Path d="M6 66c0-14 11-22 26-22s26 8 26 22z" fill={t.p} />
        <Rect x={28} y={36} width={8} height={10} rx={3} fill={skin} />
        {/* head */}
        <Circle cx={32} cy={28} r={11} fill={skin} />
        {/* front hair */}
        {hairStyle === 0 ? <Path d="M20.5 27c0-8 5-12 11.5-12s11.5 4 11.5 12c-3-4-7-6-11.5-6s-8.500 2-11.500 6z" fill={hair} /> : null}
        {hairStyle === 1 ? <Path d="M20.500 28c1-8 6-12 11.500-12s10.500 4 11.500 12c-4-2-8-6-11.500-8-3 3-7 6-11.500 8z" fill={hair} /> : null}
        {hairStyle === 2 ? <Path d="M21 26c1-7 5-10 11-10s10 3 11 10c-4-3-7-4-11-4s-7 1-11 4z" fill={hair} /> : null}
        {hairStyle === 3 ? <Path d="M20.500 27c-1-9 5-14 11.500-14s12.500 5 11.500 14c-2-5-6-7-11.500-7s-9.500 2-11.500 7z" fill={hair} /> : null}
        {/* a small smile */}
        <Path d="M28 31.500c2.500 2.500 5.500 2.500 8 0" stroke={hair} strokeWidth={1.500} strokeLinecap="round" fill="none" />
      </G>
    </Svg>
  );
}
