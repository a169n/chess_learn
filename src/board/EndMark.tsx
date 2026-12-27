// The mark at a king when the game is over: a crown on a green disc for the winner, the
// reason on a red one for the loser, and ½ on a grey one for both kings of a draw. The board
// puts it at the corner of the king's square (`ending` in Board.tsx).
import type { Color, Ending } from '@/chess';
import { useI18n } from '@/i18n/react';
import styles from './EndMark.module.css';
import { SignPaths } from './SignPaths';
import { END_SIGNS, type EndSign } from './signs';

const LOSS_SIGNS = { checkmate: 'mate', resigned: 'flag', time: 'clock', other: 'cross' } as const;

export function EndMark({ ending, color }: { ending: Ending; color: Color }) {
  const { t } = useI18n();
  const words = t.board.ending;

  let sign: EndSign = 'half';
  let name: string;
  if (ending.winner === null) {
    name = words[ending.reason];
  } else if (ending.winner === color) {
    sign = 'crown';
    name = words.wins[color];
  } else {
    sign = LOSS_SIGNS[ending.reason];
    name = words.loses[ending.reason][color];
  }

  const tone = sign === 'crown' ? 'won' : sign === 'half' ? 'drawn' : 'lost';
  return (
    <span className={styles[tone]} role="img" aria-label={name} data-sign={sign}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <SignPaths sign={END_SIGNS[sign]} />
      </svg>
    </span>
  );
}
