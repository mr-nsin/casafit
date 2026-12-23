import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { coachTip } from './CoachBar';
import { dotsLit } from './MacroDots';
import { WaterTile } from './WaterTile';

describe('coachTip', () => {
  const base = { hour: 9, steps: 0, stepGoal: 7000, water: 0, doneToday: false, restDay: false };
  it('starts the morning with water', () => expect(coachTip(base)).toMatch(/glass of water/));
  it('praises a reached step goal first', () => expect(coachTip({ ...base, steps: 7000 })).toMatch(/Step goal done/));
  it('encourages an evening session without nagging', () => expect(coachTip({ ...base, hour: 18, water: 5 })).toMatch(/Even half counts/));
  it('stays quiet on a rest evening with water drunk', () => expect(coachTip({ ...base, hour: 19, water: 6, restDay: true, steps: 3000 })).toBeNull());
});

describe('dotsLit', () => {
  it('fills proportionally and clamps', () => {
    expect(dotsLit(45, 90)).toBe(5);
    expect(dotsLit(500, 90)).toBe(10);
    expect(dotsLit(10, 0)).toBe(0);
  });
});

describe('WaterTile', () => {
  it('fills the next glass on tap', async () => {
    await render(<WaterTile today="2026-12-23" index={0} />);
    expect(screen.getByLabelText('0 of 8 glasses of water today')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Add a glass'));
    expect(screen.getByLabelText('1 of 8 glasses of water today')).toBeTruthy();
  });
});
