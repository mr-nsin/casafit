import { fireEvent, render, screen } from '@testing-library/react-native';

import { MoveRow } from './LibraryScreens';

describe('MoveRow', () => {
  const props = { exerciseId: 'squat', title: 'Squat', subtitle: 'Sit back and down', trailing: '3 × 40s', onPress: jest.fn() };

  it('opens the move when the row is tapped', async () => {
    await render(<MoveRow {...props} />);
    await fireEvent.press(screen.getByLabelText('Squat, Sit back and down'));
    expect(props.onPress).toHaveBeenCalled();
  });

  it('has no steps button when the move has no steps', async () => {
    await render(<MoveRow {...props} />);
    expect(screen.queryByLabelText(/steps for Squat/)).toBeNull();
  });

  it('opens its steps and muscles in place, and closes them again', async () => {
    await render(<MoveRow {...props} steps={['Stand tall.', 'Sit back.']} muscles={['quadriceps', 'glutes']} />);
    expect(screen.queryByText('Sit back.')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Show steps for Squat'));
    expect(screen.getByText('Sit back.')).toBeTruthy();
    expect(screen.getByText('Works: Quadriceps, Glutes')).toBeTruthy();
    expect(screen.getByLabelText('Hide steps for Squat')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Hide steps for Squat'));
    expect(screen.queryByText('Sit back.')).toBeNull();
  });
});
