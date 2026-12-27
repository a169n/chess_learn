// A move as it is written for the reader, in the notation of the settings: Latin letters
// (Nf3), Russian letters (Кf3) or figurines. A figurine is the picture of the piece from
// the piece set of the settings, so that it looks the same in every browser; the
// figurine character (♘) is behind it for screen readers and for whoever copies the text.
import { formatSan } from '@/chess';
import { useSettings } from '@/storage';
import styles from './MoveText.module.css';
import { PieceIcon, type PieceCode } from './pieces';

// The characters `formatSan` writes for the pieces, and the piece each one stands for.
// They are White's pieces for both sides, as in printed figurine notation; the dark
// pieces would not show on a dark panel either.
const FIGURINES = new Map<string, PieceCode>([
  ['♔', 'wK'],
  ['♕', 'wQ'],
  ['♖', 'wR'],
  ['♗', 'wB'],
  ['♘', 'wN'],
]);

export interface MoveTextProps {
  /** The move in SAN, as the chess core writes it: 'Nf3', 'exd5', 'O-O', 'a8=Q+'. */
  san: string;
}

/**
 * The text of one move, to put into a button, a sentence or a list. It is plain inline
 * text that takes the size and the colour of what is round it.
 */
export function MoveText({ san }: MoveTextProps) {
  const [{ notation, pieceSet }] = useSettings();
  const written = formatSan(san, notation);
  if (notation !== 'figurine') return written;

  // Split at the figurine characters and keep them: every other part is one of them.
  return written.split(/([♔♕♖♗♘])/).map((part, index) => {
    const piece = FIGURINES.get(part);
    if (!piece) return part;
    return (
      <span className={styles.figurine} key={index}>
        <span className="visually-hidden">{part}</span>
        <PieceIcon piece={piece} set={pieceSet} />
      </span>
    );
  });
}
