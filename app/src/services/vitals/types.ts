// Sleep and heart rate, read from the phone's health store on demand. Nothing is stored by the app and nothing
// leaves the phone. Android reads Health Connect; there is no iOS adapter yet.

export type VitalsPermissionState =
  | 'unknown'
  | 'needs_consent' // never asked: show the card's primer
  | 'denied_can_ask'
  | 'denied_permanent' // only Settings can change it
  | 'unavailable' // no Health Connect on this phone
  | 'granted';

export interface SleepNight {
  /** Minutes actually asleep, not time in bed. */
  asleepMin: number;
  /** Epoch ms of falling asleep and waking. */
  startMs: number;
  endMs: number;
  /** About 24 bars across the night, each 0..1 (0 awake, 1 deep sleep), for the picture. */
  bars: number[];
}

export interface HeartDay {
  latestBpm: number;
  minBpm: number;
  maxBpm: number;
  avgBpm: number;
  /** Up to 24 evenly spaced readings, for the line. */
  points: number[];
}

export interface VitalsReading {
  sleep: SleepNight | null;
  heart: HeartDay | null;
}

export interface VitalsService {
  readonly source: 'health_connect' | 'sample' | 'none';
  getPermissionState(): Promise<VitalsPermissionState>;
  /** Call only after the 'vitals' consent record is written. */
  requestPermission(): Promise<VitalsPermissionState>;
  openSystemSettings(): Promise<void>;
  /** Last night's sleep and today's heart rate. Either may be null when nothing was recorded. */
  readToday(now: number): Promise<VitalsReading>;
}
