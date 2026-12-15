// Community v1.0 has no server: sharing goes through the phone's own share sheet, and only when the user taps.
// The text is built here so it can be tested and so it never carries anything but counts.

import { localDateKey } from '../../engine';
import type { PlanData } from '../session/browse/hooks';

export interface WeekSummary {
  sessions: number;
  minutes: number;
}

/** Finished sessions and minutes trained in the current plan week. */
export function weekSummary(data: Pick<PlanData, 'logs' | 'clock' | 'tz'>): WeekSummary {
  if (!data.clock) return { sessions: 0, minutes: 0 };
  const days = new Set(data.clock.dates);
  const done = data.logs.filter((l) => l.status === 'complete' && days.has(localDateKey(l.completedAt, data.tz)));
  return { sessions: done.length, minutes: done.reduce((a, l) => a + Math.round(l.durationS / 60), 0) };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The message the share sheet opens with. Counts only: no name, no dates, no food or body data. */
export function shareWeekMessage(s: WeekSummary): string {
  return `This week I did ${plural(s.sessions, 'workout', 'workouts')} and ${plural(s.minutes, 'minute', 'minutes')} of movement with CasaFit. 15 minutes a day, no equipment.`;
}

export const INVITE_MESSAGE = 'I am doing 15-minute home workouts with CasaFit. No equipment, no gym. Join me?';

export interface Tip {
  id: string;
  icon: string;
  title: string;
  body: string;
}

/** Short, plain tips from the team. They never shame and never promise results. */
export const TIPS: readonly Tip[] = [
  { id: 'same-time', icon: 'schedule', title: 'Pick one time', body: 'A session at the same time each day turns into a habit faster than a perfect plan.' },
  { id: 'warm-up', icon: 'whatshot', title: 'Keep the warm-up', body: 'Two minutes of warm-up makes the work feel lighter. It is part of the 15.' },
  { id: 'rest-day', icon: 'bedtime', title: 'Rest days count', body: 'Muscles get stronger while you rest. A walk or a stretch is plenty.' },
  { id: 'missed', icon: 'favorite', title: 'Missed a day?', body: 'Start where you are. One session today is a good week.' },
];
