// A photo with a warm scrim and text over it, for Home and plan cards.

import type { ReactNode } from 'react';
import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { curve, fixed, radius } from './tokens';

export function PhotoCard({ photo, children, style, corner = radius.xl }: { photo: ImageSourcePropType; children?: ReactNode; style?: StyleProp<ViewStyle>; corner?: number }) {
  return (
    <View style={[{ borderRadius: corner, ...curve, overflow: 'hidden', justifyContent: 'flex-end' }, style]}>
      <Image source={photo} accessibilityIgnoresInvertColors resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }} />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: fixed.photo.scrim }} />
      {children}
    </View>
  );
}
