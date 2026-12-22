// Hand-drawn tab icons for the five tabs. Outline when idle; when selected the shape takes a soft sage
// fill and the glyph pops once. One family: 24 px grid, 1.75 stroke, round caps. Colours come from tokens.

import React, { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { TabRouteName } from './types';
import { useMotion } from '../ui/useMotion';
import { useTokens } from '../ui/useTokens';

const STROKE = 1.75;

export function TabGlyph({ name, focused, size = 26 }: { name: TabRouteName; focused: boolean; size?: number }) {
  const t = useTokens();
  const { timing } = useMotion();
  const [pop] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    if (focused) {
      pop.setValue(0);
      timing(pop, { toValue: 1, duration: 360, useNativeDriver: true }).start();
    } else pop.setValue(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);
  const scale = pop.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.82, 1.14, 1] });
  // The pill behind us carries the sage fill; just switch ink and keep the pop.
  const ink = focused ? t.op : t.osv;
  const fill = 'none';
  const line = { stroke: ink, strokeWidth: STROKE, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  return (
    <Animated.View style={{ transform: [{ scale: focused ? scale : 1 }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {name === 'Home' ? (
          <>
            <Path d="M3.5 11.2 12 4l8.5 7.2v8.3a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z" {...line} fill={fill} />
            <Path d="M9.5 21v-6.5h5V21" {...line} />
          </>
        ) : name === 'Exercises' ? (
          <>
            <Circle cx={12} cy={4.8} r={2.2} {...line} fill={fill} />
            <Path d="M6.5 9.8 12 8.4l5.5 1.4M12 8.4v5.6M12 14l-3.6 6.2M12 14l3.6 6.2" {...line} />
          </>
        ) : name === 'Nutrition' ? (
          <>
            <Path d="M3.5 12.5h17a8.5 7.5 0 0 1-17 0z" {...line} fill={fill} />
            <Path d="M12 12.5C11.6 8.6 13.6 5.4 17.5 4c.2 4-1.7 7.4-5.5 8.5z" {...line} />
            <Path d="M8.6 8.8c-.6-1.2.2-2.2.2-3.4" {...line} />
          </>
        ) : name === 'Community' ? (
          <>
            <Circle cx={9} cy={8.4} r={3.1} {...line} fill={fill} />
            <Path d="M3.4 20a5.6 5.6 0 0 1 11.2 0" {...line} fill={fill} />
            <Circle cx={17.2} cy={9.4} r={2.4} {...line} />
            <Path d="M16.6 14.3a4.6 4.6 0 0 1 4.4 4.3" {...line} />
          </>
        ) : (
          <>
            <Circle cx={12} cy={8.4} r={3.6} {...line} fill={fill} />
            <Path d="M4.8 20.6a7.2 7.2 0 0 1 14.4 0" {...line} fill={fill} />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}
