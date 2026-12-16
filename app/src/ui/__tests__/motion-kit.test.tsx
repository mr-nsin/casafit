import { render, screen } from '@testing-library/react-native';

import { Rise, StepBar, Text } from '..';

describe('Rise', () => {
  it('renders its children', async () => {
    await render(
      <Rise index={2}>
        <Text>Hello</Text>
      </Rise>,
    );
    expect(screen.getByText('Hello', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('StepBar', () => {
  it('speaks the step and its progress', async () => {
    await render(<StepBar step={2} of={3} />);
    const bar = screen.getByLabelText('Step 2 of 3');
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 67 });
  });
});

describe('motion kit v2', () => {
  const { act } = require('@testing-library/react-native');
  const { AccessibilityInfo } = require('react-native');
  const { CountUp, Expandable, Reveal, Skeleton, ProgressBar, ProgressRing, WeekBars } = require('..');

  afterEach(() => jest.restoreAllMocks());

  it('CountUp shows the final number at once under reduced motion', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await render(<CountUp value={42} />);
    await act(async () => Promise.resolve());
    expect(screen.getByText('42')).toBeTruthy();
  });

  it('CountUp formats its number', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await render(<CountUp value={4200} format={(n: number) => `${Math.round(n).toLocaleString('en-US')} steps`} />);
    await act(async () => Promise.resolve());
    expect(screen.getByText('4,200 steps')).toBeTruthy();
  });

  it('Expandable hides its content from screen readers while closed', async () => {
    const { rerender } = await render(
      <Expandable open={false}>
        <Text>Details</Text>
      </Expandable>,
    );
    expect(screen.queryByText('Details')).toBeNull();
    await rerender(
      <Expandable open>
        <Text>Details</Text>
      </Expandable>,
    );
    expect(screen.getByText('Details')).toBeTruthy();
  });

  it('Reveal renders its children', async () => {
    await render(
      <Reveal>
        <Text>Loaded</Text>
      </Reveal>,
    );
    expect(screen.getByText('Loaded', { includeHiddenElements: true })).toBeTruthy();
  });

  it('Skeleton is hidden from screen readers', async () => {
    await render(<Skeleton height={20} />);
    expect(screen.toJSON()).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('ProgressBar, ProgressRing and WeekBars keep their spoken values while animating', async () => {
    await render(
      <>
        <ProgressBar value={60} label="Session" />
        <ProgressRing value={3} max={4} a11yLabel="Steps" />
        <WeekBars values={[1, 2, 0, 3]} labels={['M', 'T', 'W', 'T']} />
      </>,
    );
    expect(screen.getByLabelText('Session').props.accessibilityValue).toEqual({ min: 0, max: 100, now: 60 });
    expect(screen.getByLabelText('Steps').props.accessibilityValue).toEqual({ min: 0, max: 4, now: 3 });
    expect(screen.getByLabelText('M 1, T 2, W 0, T 3')).toBeTruthy();
  });
});

describe('WeekCircles', () => {
  const { WeekCircles } = require('..');
  const day = (over: object) => ({ day: 'Mon', date: '14', done: false, today: false, rest: false, a11yLabel: 'Monday', onPress: jest.fn(), ...over });

  it('shows the date for a plain day and keeps the spoken label for the rest', async () => {
    await render(<WeekCircles days={[day({ done: true, minutes: 30, a11yLabel: 'Monday: done' }), day({ day: 'Tue', date: '15', today: true, a11yLabel: 'Tuesday, today' })]} />);
    expect(screen.getByText('15')).toBeTruthy(); // today shows its date in the ringed circle
    expect(screen.getByLabelText('Monday: done')).toBeTruthy();
    expect(screen.getByLabelText('Tuesday, today')).toBeTruthy();
  });
});
