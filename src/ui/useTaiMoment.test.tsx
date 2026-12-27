import { render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { TaiCues } from './Tai';
import { RUN, STAY, type TaiMoment, useTaiMoment } from './useTaiMoment';

const cues = {
  look: vi.fn(),
  notice: vi.fn(),
  react: vi.fn<TaiCues['react']>(() => 800),
  rest: vi.fn(),
};
const words = document.createElement('p');
const board = document.createElement('div');
board.innerHTML = '<i data-square="e4"></i>';

function Screen({ moment }: { moment?: Partial<TaiMoment> }) {
  const tai = useRef<TaiCues>(cues);
  useTaiMoment(
    tai,
    {
      key: '0',
      feeling: null,
      isStep: true,
      glances: (ms) => [
        { at: { square: 'e4' }, after: 0 },
        { at: 'words', after: ms },
      ],
      ...moment,
    },
    { words: () => words, board: () => board },
  );
  return null;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
});
afterEach(() => vi.useRealTimers());

/** Goes to a step; the one before it was `after` ms ago. */
function stepper() {
  const { rerender, unmount } = render(<Screen />);
  return {
    unmount,
    show: (moment: Partial<TaiMoment>, after = 1000) => {
      vi.advanceTimersByTime(after);
      rerender(<Screen moment={moment} />);
    },
  };
}

it('is not surprised by what is there from the start', () => {
  stepper();
  vi.advanceTimersByTime(5000);
  expect(cues.react).not.toHaveBeenCalled();
  expect(cues.look).toHaveBeenCalledWith(words);
});

it('answers what has brought Tai to the screen', () => {
  render(<Screen moment={{ feeling: 'joy', isStep: false, isNews: true }} />);
  expect(cues.react).toHaveBeenCalledExactlyOnceWith('joy', { isLate: false });
});

it('answers a step at once, follows it with the eyes and then reads', () => {
  const { show } = stepper();
  show({ key: '1', feeling: 'alarm' });
  expect(cues.react).toHaveBeenCalledExactlyOnceWith('alarm', { isLate: false });
  vi.advanceTimersByTime(10);
  expect(cues.look).toHaveBeenLastCalledWith(board.firstElementChild);
  vi.advanceTimersByTime(800);
  expect(cues.look).toHaveBeenLastCalledWith(words);
});

it('in a run only answers the step the learner stays at', () => {
  const { show } = stepper();
  show({ key: '1', feeling: 'alarm' });
  for (const key of ['2', '3', '4', '5']) show({ key, feeling: 'wince' }, RUN - 50);
  expect(cues.react).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(STAY);
  expect(cues.react).toHaveBeenCalledTimes(2);
  expect(cues.react).toHaveBeenLastCalledWith('wince', { isLate: true });
  vi.advanceTimersByTime(5000);
  expect(cues.react).toHaveBeenCalledTimes(2);
});

it('is at rest with any press, and looks no further', () => {
  const { show } = stepper();
  show({ key: '1', feeling: 'alarm' });
  vi.advanceTimersByTime(300);
  window.dispatchEvent(new Event('pointerdown'));
  expect(cues.rest).toHaveBeenCalledOnce();
  const looks = cues.look.mock.calls.length;
  vi.advanceTimersByTime(5000);
  expect(cues.look).toHaveBeenCalledTimes(looks);
});

it('is alarmed once at an error, also when the learner comes back to it from a try', () => {
  const { show } = stepper();
  show({ key: '1', feeling: 'alarm' });
  show({ key: 'try', feeling: 'joy', isStep: false });
  show({ key: '1', feeling: 'alarm' });
  expect(cues.react.mock.calls.map(([feeling]) => feeling)).toEqual(['alarm', 'joy', null]);
  // Another arrival is another alarm.
  show({ key: '2', feeling: null });
  show({ key: '1', feeling: 'alarm' });
  expect(cues.react).toHaveBeenLastCalledWith('alarm', { isLate: false });
});

it('waits for nothing once it is gone', () => {
  const { show, unmount } = stepper();
  show({ key: '1', feeling: 'alarm' });
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
