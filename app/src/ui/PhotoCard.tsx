// A photo with a warm scrim and text over it, for Home and plan cards. The scrim is a light veil all over
// and a deeper fade from the bottom, so white text stays readable wherever the photo is bright.

import { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { curve, fixed, radius } from './tokens';

/** `portrait` is for tall photos: the card shows a band of it, centred on `focusY` (0 top, 1 bottom), e.g. the face. */
export function PhotoCard({ photo, children, style, corner = radius.xl, portrait }: { photo: ImageSourcePropType; children?: ReactNode; style?: StyleProp<ViewStyle>; corner?: number; portrait?: { aspect: number; focusY: number } }) {
  // The picture gets the measured size, so it always covers the card exactly.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  return (
    <View
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={[{ borderRadius: corner, ...curve, overflow: 'hidden', justifyContent: 'flex-end' }, style]}
    >
      {box ? (
        <Image
          source={photo}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          style={
            portrait && box.w / portrait.aspect > box.h
              ? { position: 'absolute', left: 0, width: box.w, height: box.w / portrait.aspect, top: -(box.w / portrait.aspect - box.h) * portrait.focusY }
              : { position: 'absolute', top: 0, left: 0, width: box.w, height: box.h }
          }
        />
      ) : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fixed.photo.scrim, opacity: 0.35 }]} />
      <Svg style={StyleSheet.absoluteFill} width={box?.w ?? 0} height={box?.h ?? 0}>
        <Defs>
          <LinearGradient id="photoFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.3" stopColor={fixed.photo.scrimInk} stopOpacity={0} />
            <Stop offset="1" stopColor={fixed.photo.scrimInk} stopOpacity={0.82} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#photoFade)" />
      </Svg>
      {children}
    </View>
  );
}
