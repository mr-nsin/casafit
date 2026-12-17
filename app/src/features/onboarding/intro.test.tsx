import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { useOnboarding } from '../../state/onboardingDraft';
import { LevelScreen } from './screens/Level';
import { HeardScreen, HowItHelpsScreen } from './screens/Intro';
import { HELP_SLIDES } from './logic';
import { mockNav, setupDb } from './testkit';

jest.mock('@react-navigation/native', () => ({ useNavigation: () => require('./testkit').mockNav }));

let close: () => void;
beforeEach(async () => {
  ({ close } = await setupDb());
});
afterEach(async () => {
  await cleanup();
  close();
});
const press = async (label: string | RegExp) => {
  await fireEvent.press(screen.getByLabelText(label));
};

describe('HowItHelps', () => {
  it('shows every slide to a screen reader and moves on to Heard', async () => {
    await render(<HowItHelpsScreen />);
    for (const s of HELP_SLIDES) expect(screen.getByLabelText(`${s.title}. ${s.body}`)).toBeTruthy();
    expect(screen.queryByText('Skip')).toBeNull();
    for (let i = 0; i < HELP_SLIDES.length; i++) await press(i === HELP_SLIDES.length - 1 ? 'Next: your answers' : 'Next');
    expect(mockNav.navigate).toHaveBeenCalledWith('Heard');
  });
});

describe('Heard', () => {
  it('lets you skip, and a tapped answer is kept and can be undone', async () => {
    await render(<HeardScreen />);
    expect(screen.getByLabelText('Continue').props.accessibilityState.disabled).toBe(true);
    await press('Friend or family');
    await waitFor(() => expect(useOnboarding.getState().draft.heardFrom).toBe('friend'));
    expect(screen.getByLabelText('Continue').props.accessibilityState.disabled).toBe(false);
    await press('Friend or family');
    await waitFor(() => expect(useOnboarding.getState().draft.heardFrom).toBeNull());
    await press('Skip');
    expect(mockNav.navigate).toHaveBeenCalledWith('Goals');
  });
  it('continues to Goals with an answer', async () => {
    await render(<HeardScreen />);
    await press('YouTube');
    await press('Continue');
    expect(mockNav.navigate).toHaveBeenCalledWith('Goals');
  });
});

describe('Level', () => {
  it('says in plain words what the chosen level means for the plan', async () => {
    await render(<LevelScreen />);
    expect(screen.getByText(/gentle moves, longer rests/)).toBeTruthy();
    await press(/Already regular/);
    await waitFor(() => expect(screen.getByText(/fuller week with harder moves/)).toBeTruthy());
  });
});
