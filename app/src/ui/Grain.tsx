// A fine film grain laid over a card so flat colour reads as paper. One small tiled image (assets/textures/grain.png,
// neutral grey with low alpha), never interactive and hidden from screen readers. Pass a lower `strength` on dark cards.

import React from 'react';
import { Image, StyleSheet } from 'react-native';

const TILE = require('../../assets/textures/grain.png');

export function Grain({ strength = 0.5 }: { strength?: number }) {
  return (
    <Image
      source={TILE}
      resizeMode="repeat"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { opacity: strength, width: undefined, height: undefined }]}
    />
  );
}
