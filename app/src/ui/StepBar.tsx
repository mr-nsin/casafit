// Onboarding progress: one segment per step. Done steps are filled, the current one fills on arrival.

import { Animated, View } from 'react-native';
import { radius, space } from './tokens';
import { useEntrance } from './useMotion';
import { useTokens } from './useTokens';

export function StepBar({ step, of }: { step: number; of: number }) {
  const t = useTokens();
  const fill = useEntrance({ duration: 500, delay: 120 });
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${of}`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round((step / of) * 100) }}
      style={{ flexDirection: 'row', gap: space.s }}
    >
      {Array.from({ length: of }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 8, borderRadius: radius.round, backgroundColor: t.sv, overflow: 'hidden' }}>
          {i < step ? (
            <Animated.View
              style={{
                height: 8,
                borderRadius: radius.round,
                backgroundColor: t.p,
                width: i === step - 1 ? fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) : '100%',
              }}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}
