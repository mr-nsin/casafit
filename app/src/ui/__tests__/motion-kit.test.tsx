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
