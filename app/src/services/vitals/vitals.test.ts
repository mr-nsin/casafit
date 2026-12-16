import { createVitalsHealthConnect, summariseHeart, summariseSleep, type VitalsLib } from '.';
import { estimateBurn, hoursAndMinutes } from '../../features/session/browse/HealthSection';

const T = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 16, h, m)).toISOString();

function lib(over: Partial<VitalsLib> = {}, granted: string[] = []): VitalsLib {
  return {
    SdkAvailabilityStatus: { SDK_AVAILABLE: 3 },
    getSdkStatus: async () => 3,
    initialize: async () => true,
    requestPermission: async () => [],
    getGrantedPermissions: async () => granted.map((recordType) => ({ recordType, accessType: 'read' })),
    readRecords: async () => ({ records: [] }),
    openHealthConnectSettings: () => undefined,
    ...over,
  };
}

describe('sleep and heart summaries', () => {
  it('counts only the time asleep and ignores naps', () => {
    const night = summariseSleep([
      { startTime: T(14), endTime: T(14, 30) },
      {
        startTime: T(0),
        endTime: T(8),
        stages: [
          { startTime: T(0), endTime: T(1), stage: 1 },
          { startTime: T(1), endTime: T(5), stage: 4 },
          { startTime: T(5), endTime: T(8), stage: 5 },
        ],
      },
    ]);
    expect(night?.asleepMin).toBe(7 * 60);
    expect(night?.bars).toHaveLength(24);
  });
  it('returns null with nothing recorded', () => {
    expect(summariseSleep([])).toBeNull();
    expect(summariseHeart([])).toBeNull();
  });
  it('summarises heart rate and drops impossible readings', () => {
    const h = summariseHeart([{ samples: [{ time: T(8), beatsPerMinute: 60 }, { time: T(9), beatsPerMinute: 120 }, { time: T(10), beatsPerMinute: 900 }] }]);
    expect(h).toMatchObject({ latestBpm: 120, minBpm: 60, maxBpm: 120, avgBpm: 90 });
  });
});

describe('Health Connect vitals reader', () => {
  it('walks the permission states and counts denials', async () => {
    let denials = 0;
    const svc = createVitalsHealthConnect({ lib: lib(), denials: { get: () => denials, set: (n) => (denials = n) } });
    expect(await svc.getPermissionState()).toBe('needs_consent');
    expect(await svc.requestPermission()).toBe('denied_can_ask');
    expect(await svc.requestPermission()).toBe('denied_permanent');
  });
  it('is granted only when both record types are readable', async () => {
    expect(await createVitalsHealthConnect({ lib: lib({}, ['SleepSession']) }).getPermissionState()).toBe('needs_consent');
    expect(await createVitalsHealthConnect({ lib: lib({}, ['SleepSession', 'HeartRate']) }).getPermissionState()).toBe('granted');
  });
  it('reports unavailable without Health Connect', async () => {
    expect(await createVitalsHealthConnect({ lib: lib({ getSdkStatus: async () => 1 }) }).getPermissionState()).toBe('unavailable');
  });
});

describe('calorie estimate', () => {
  it('adds steps and workout minutes', () => {
    expect(estimateBurn(5000, 15)).toBe(290);
    expect(estimateBurn(0, 0)).toBe(0);
  });
  it('writes sleep as hours and minutes', () => expect(hoursAndMinutes(468)).toBe('7h 48m'));
});
