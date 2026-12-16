// Android adapter for sleep and heart rate. The Health Connect library is injected, so Jest never loads native code.

import type { HeartDay, SleepNight, VitalsPermissionState, VitalsReading, VitalsService } from './types';

type RecordType = 'SleepSession' | 'HeartRate';
type Range = { operator: 'between'; startTime: string; endTime: string };

export interface VitalsLib {
  SdkAvailabilityStatus: { SDK_AVAILABLE: number };
  getSdkStatus(): Promise<number>;
  initialize(): Promise<boolean>;
  requestPermission(p: { accessType: 'read'; recordType: RecordType }[]): Promise<unknown[]>;
  getGrantedPermissions(): Promise<{ accessType?: string; recordType?: string }[]>;
  readRecords(type: RecordType, o: { timeRangeFilter: Range }): Promise<{ records: any[] }>;
  openHealthConnectSettings(): void;
}

const iso = (ms: number) => new Date(ms).toISOString();
const NEEDS: RecordType[] = ['SleepSession', 'HeartRate'];

// Health Connect sleep stage codes: 1 awake, 2 sleeping, 3 out of bed, 4 light, 5 deep, 6 REM, 7 awake in bed.
const DEPTH: Record<number, number> = { 1: 0, 2: 0.5, 3: 0, 4: 0.45, 5: 1, 6: 0.7, 7: 0 };
const ASLEEP = new Set([2, 4, 5, 6]);

const BARS = 24;

export function summariseSleep(records: { startTime: string; endTime: string; stages?: { startTime: string; endTime: string; stage: number }[] }[]): SleepNight | null {
  if (!records.length) return null;
  // The longest session is the night; naps are ignored.
  const night = [...records].sort((a, b) => Date.parse(b.endTime) - Date.parse(b.startTime) - (Date.parse(a.endTime) - Date.parse(a.startTime)))[0]!;
  const startMs = Date.parse(night.startTime);
  const endMs = Date.parse(night.endTime);
  if (!(endMs > startMs)) return null;
  const stages = night.stages ?? [];
  const asleepMs = stages.length
    ? stages.filter((s) => ASLEEP.has(s.stage)).reduce((m, s) => m + (Date.parse(s.endTime) - Date.parse(s.startTime)), 0)
    : endMs - startMs;
  const span = (endMs - startMs) / BARS;
  const bars = Array.from({ length: BARS }, (_, i) => {
    if (!stages.length) return 0.5;
    const mid = startMs + span * (i + 0.5);
    const hit = stages.find((s) => Date.parse(s.startTime) <= mid && mid < Date.parse(s.endTime));
    return hit ? (DEPTH[hit.stage] ?? 0.5) : 0.1;
  });
  return { asleepMin: Math.round(asleepMs / 60_000), startMs, endMs, bars };
}

export function summariseHeart(records: { samples?: { time: string; beatsPerMinute: number }[] }[]): HeartDay | null {
  const all = records
    .flatMap((r) => r.samples ?? [])
    .map((s) => ({ t: Date.parse(s.time), bpm: s.beatsPerMinute }))
    .filter((s) => s.bpm > 20 && s.bpm < 250)
    .sort((a, b) => a.t - b.t);
  if (!all.length) return null;
  const bpms = all.map((s) => s.bpm);
  const step = Math.max(1, Math.floor(all.length / 24));
  const points = all.filter((_, i) => i % step === 0).slice(-24).map((s) => s.bpm);
  return {
    latestBpm: all[all.length - 1]!.bpm,
    minBpm: Math.min(...bpms),
    maxBpm: Math.max(...bpms),
    avgBpm: Math.round(bpms.reduce((a, b) => a + b, 0) / bpms.length),
    points,
  };
}

export function createVitalsHealthConnect(opts: { lib: VitalsLib; denials?: { get(): number; set(n: number): void } }): VitalsService {
  const { lib } = opts;
  let denied = opts.denials?.get() ?? 0;
  let ready = false;

  async function available(): Promise<boolean> {
    try {
      if ((await lib.getSdkStatus()) !== lib.SdkAvailabilityStatus.SDK_AVAILABLE) return false;
      if (!ready) ready = await lib.initialize();
      return ready;
    } catch {
      return false;
    }
  }
  async function hasAll(): Promise<boolean> {
    const granted = await lib.getGrantedPermissions();
    return NEEDS.every((n) => granted.some((g) => g.recordType === n && g.accessType === 'read'));
  }

  return {
    source: 'health_connect',
    async getPermissionState(): Promise<VitalsPermissionState> {
      if (!(await available())) return 'unavailable';
      if (await hasAll()) return 'granted';
      if (denied >= 2) return 'denied_permanent';
      return denied === 1 ? 'denied_can_ask' : 'needs_consent';
    },
    async requestPermission() {
      if (!(await available())) return 'unavailable';
      try {
        await lib.requestPermission(NEEDS.map((recordType) => ({ accessType: 'read' as const, recordType })));
      } catch {
        /* counted as a denial below */
      }
      if (await hasAll()) return 'granted';
      denied += 1;
      opts.denials?.set(denied);
      return denied >= 2 ? 'denied_permanent' : 'denied_can_ask';
    },
    async openSystemSettings() {
      lib.openHealthConnectSettings();
    },
    async readToday(now: number): Promise<VitalsReading> {
      const day = new Date(now);
      const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
      const nightFilter: Range = { operator: 'between', startTime: iso(midnight - 6 * 3_600_000), endTime: iso(Math.min(now, midnight + 14 * 3_600_000)) };
      const dayFilter: Range = { operator: 'between', startTime: iso(midnight), endTime: iso(now) };
      const [sleep, heart] = await Promise.all([
        lib.readRecords('SleepSession', { timeRangeFilter: nightFilter }).catch(() => ({ records: [] })),
        lib.readRecords('HeartRate', { timeRangeFilter: dayFilter }).catch(() => ({ records: [] })),
      ]);
      return { sleep: summariseSleep(sleep.records), heart: summariseHeart(heart.records) };
    },
  };
}
