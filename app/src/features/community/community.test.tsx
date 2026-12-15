import { INVITE_MESSAGE, TIPS, shareWeekMessage, weekSummary } from './model';

const log = (completedAt: number, durationS: number, status = 'complete') => ({ completedAt, durationS, status }) as never;

describe('weekSummary', () => {
  const day = 86_400_000;
  const base = Date.UTC(2026, 11, 14, 12); // a Monday, noon UTC
  const dates = Array.from({ length: 7 }, (_, i) => new Date(base + i * day).toISOString().slice(0, 10));
  const clock = { dates } as never;

  it('is zero without a clock or logs', () => {
    expect(weekSummary({ logs: [], clock: null, tz: 0 })).toEqual({ sessions: 0, minutes: 0 });
    expect(weekSummary({ logs: [], clock, tz: 0 })).toEqual({ sessions: 0, minutes: 0 });
  });

  it('counts only finished sessions inside the week', () => {
    const logs = [log(base, 900), log(base + 2 * day, 840), log(base + 3 * day, 600, 'abandoned'), log(base - 3 * day, 900)];
    expect(weekSummary({ logs, clock, tz: 0 })).toEqual({ sessions: 2, minutes: 29 });
  });
});

describe('share text', () => {
  it('carries counts only', () => {
    expect(shareWeekMessage({ sessions: 3, minutes: 45 })).toBe('This week I did 3 workouts and 45 minutes of movement with CasaFit. 15 minutes a day, no equipment.');
    expect(shareWeekMessage({ sessions: 1, minutes: 1 })).toContain('1 workout and 1 minute');
  });
  it('has a plain invite and kind tips', () => {
    expect(INVITE_MESSAGE).toMatch(/CasaFit/);
    expect(TIPS.length).toBeGreaterThanOrEqual(3);
    for (const tip of TIPS) expect(`${tip.title} ${tip.body}`).not.toMatch(/lazy|fail|shame|guilt|fat/i);
  });
});
