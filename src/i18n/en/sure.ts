// The switch "Are you sure?", its buttons, and what is said of it after a game. What Tai asks and
// explains is in sureSpeech.ts, which only the play page loads.
import { plural } from '../plural';

const times = (n: number) => (n === 1 ? 'once' : `${n} times`);
const moves = (n: number) => `${n} ${plural('en', n, { one: 'move', other: 'moves' })}`;

export const sure = {
  actions: {
    back: 'Take back',
    keep: 'Keep it',
    why: 'Why?',
    off: 'Stop asking',
  },
  /** For whoever hears the question. */
  escape: 'The Escape key takes the move back.',
  isOff: '“Are you sure?” is off. You can switch it on in the settings.',
  setting: '“Are you sure?”',
  /** On the start screen, in one line where there is room. */
  startNote: 'After a gross mistake Tai offers the move back.',
  settingNote:
    'After a gross mistake Tai asks, and offers the move back. That is help, so it is off at first.',
  /** At the end of the game. */
  result: (asked: number, back: number) =>
    asked === 0
      ? 'Tai never asked “Are you sure?”.'
      : `Tai asked “Are you sure?” ${times(asked)}, and you took back ${back === 0 ? 'no move' : moves(back)}.`,
  /** In the review, which does not know the moves that were taken back. */
  review: (asked: number, back: number) =>
    back === 0
      ? `Tai asked “Are you sure?” ${times(asked)}. You took back no move.`
      : `Tai asked “Are you sure?” ${times(asked)}. You took back ${moves(back)}, which ${back === 1 ? 'is' : 'are'} not in this review.`,
};
