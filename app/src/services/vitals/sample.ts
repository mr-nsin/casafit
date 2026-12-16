// Clearly fake readings, for Jest and for the debug build's "Try sample data" button. Never used in a release build.

import type { VitalsReading, VitalsService } from './types';

export const SAMPLE_READING: VitalsReading = {
  sleep: {
    asleepMin: 7 * 60 + 48,
    startMs: 0,
    endMs: 0,
    bars: [0.1, 0.45, 0.9, 1, 1, 0.8, 0.5, 0.7, 0.9, 1, 0.8, 0.45, 0.5, 0.7, 0.7, 0.5, 0.45, 0.1, 0.45, 0.7, 0.5, 0.45, 0.2, 0.1],
  },
  heart: { latestBpm: 72, minBpm: 58, maxBpm: 164, avgBpm: 76, points: [62, 60, 58, 64, 70, 88, 110, 95, 80, 74, 72, 78, 96, 164, 120, 88, 76, 72, 70, 74, 72, 71, 73, 72] },
};

export function createSampleVitals(over: Partial<VitalsReading> = {}): VitalsService {
  return {
    source: 'sample',
    getPermissionState: async () => 'granted',
    requestPermission: async () => 'granted',
    openSystemSettings: async () => undefined,
    readToday: async () => ({ ...SAMPLE_READING, ...over }),
  };
}
