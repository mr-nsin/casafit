// Photos for Home cards, keyed by exercise id or ready-made plan id. A card with no entry here
// keeps the tinted card and the animated figure, so adding a photo is one line plus the file.
// Files live in assets/photos (landscape 4:3, about 1200 px wide, under 200 KB).

import type { ImageSourcePropType } from 'react-native';

const PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {};

export const photoFor = (id: string | null | undefined): ImageSourcePropType | undefined => (id ? PHOTOS[id] : undefined);
