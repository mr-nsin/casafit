import { createVitalsHealthConnect, type VitalsLib } from './healthConnect';
import type { VitalsService } from './types';

export * from './types';
export { createSampleVitals, SAMPLE_READING } from './sample';
export { createVitalsHealthConnect, summariseHeart, summariseSleep } from './healthConnect';
export type { VitalsLib } from './healthConnect';

declare const require: (id: string) => any;

let current: VitalsService | null = null;

export function setVitals(s: VitalsService | null): void {
  current = s;
}

/** The reader the app shell configured, else Health Connect on Android, else a reader that says unavailable. */
export function getVitals(): VitalsService {
  if (current) return current;
  const { Platform } = require('react-native');
  if (Platform.OS === 'android') {
    let lib: VitalsLib | null = null;
    const get = () => (lib ??= require('react-native-health-connect') as VitalsLib);
    current = createVitalsHealthConnect({
      lib: {
        get SdkAvailabilityStatus() {
          return get().SdkAvailabilityStatus;
        },
        getSdkStatus: () => get().getSdkStatus(),
        initialize: () => get().initialize(),
        requestPermission: (p) => get().requestPermission(p),
        getGrantedPermissions: () => get().getGrantedPermissions(),
        readRecords: (t, o) => get().readRecords(t, o),
        openHealthConnectSettings: () => get().openHealthConnectSettings(),
      },
    });
  } else {
    current = {
      source: 'none',
      getPermissionState: async () => 'unavailable',
      requestPermission: async () => 'unavailable',
      openSystemSettings: async () => undefined,
      readToday: async () => ({ sleep: null, heart: null }),
    };
  }
  return current;
}
