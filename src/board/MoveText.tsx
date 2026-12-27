// A move as it is written for the reader, in the notation of the settings: Latin letters
// (Nf3), Russian letters (Кf3) or figurines. A figurine is the picture of the piece from
// the piece set of the settings (or the one that stands for it in text, `figurineSet`), so that it looks the same in every browser; the
// figurine character (♘) is behind it for screen readers and for whoever copies the text.
import type { ReactNode } from 'react';
import { formatSan, type NotationStyle } from '@/chess';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import styles from './MoveText.module.css';
import { figurineSet, PieceIcon, type PieceCode } from './pieces';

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

/**
 * The letters of each language, for a move that is said and not drawn. Kazakh writes moves with
 * the Russian ones (docs/lessons/kazakh-guide.md, section 4).
 */
const SPOKEN: Record<Lang, NotationStyle> = { en: 'latin', ru: 'russian', kk: 'russian' };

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
        <PieceIcon piece={piece} set={figurineSet(pieceSet)} />
      </span>
    );
  });
}

/**
 * The name of a move for screen readers, in the language of the page: 'Move 2, White:
 * Nf3'. `ply` is the number of half-moves up to and including the move, as a game tree
 * counts them. The move is said in letters also when it is written with a figurine.
 */
export function useMoveName(): (ply: number, san: string) => string {
  const { lang, t } = useI18n();
  const [{ notation }] = useSettings();
  const letters = notation === 'figurine' ? SPOKEN[lang] : notation;
  return (ply, san) =>
    t.board.moves.move(Math.ceil(ply / 2), ply % 2 === 1 ? 'w' : 'b', formatSan(san, letters));
}

/**
 * The parts of a line of moves with one space between each two of them. The spaces are
 * real text, so that a line reads "1. e4 e5" to a screen reader and when it is copied.
 */
export function spaced(parts: ReactNode[]): ReactNode[] {
  return parts.flatMap((part, index) => (index === 0 ? [part] : [' ', part]));
}
