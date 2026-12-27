// The piece sets of the board. "Carved", the default, is twelve pictures in public/pieces/carved/
// that scripts/build-pieces.mjs draws, with five plain ones in public/pieces/figurines/ for
// lines of moves. "Standard" is twelve in public/pieces/standard/: the
// Kaneo pieces with a softer outline and a king of our own. "Kaneo" is that set as its author
// drew it, in public/pieces/kaneo/ (both credited in THIRD_PARTY_NOTICES.md). "Classic" is the
// set react-chessboard draws by itself.
import { useEffect, useState } from 'react';
import { defaultPieces, type PieceRenderObject } from 'react-chessboard';
import type { Square } from '@/chess';
import { cx } from '@/lib/cx';
import { withBase } from '@/lib/paths';
import type { Settings } from '@/storage';
import styles from './pieces.module.css';

/** The twelve pieces as the board library names them: the colour, then the letter of the piece. */
export const PIECE_CODES = [
  'wK',
  'wQ',
  'wR',
  'wB',
  'wN',
  'wP',
  'bK',
  'bQ',
  'bR',
  'bB',
  'bN',
  'bP',
] as const;

export type PieceCode = (typeof PIECE_CODES)[number];

export type PieceSet = Settings['pieceSet'];

/** A set the learner can choose, or the drawings that stand for "Carved" in lines of moves. */
type DrawnSet = PieceSet | 'figurines';

/** The address of the image of a piece in a set that is made of images. */
export function pieceImage(piece: PieceCode, set: Exclude<DrawnSet, 'classic'>): string {
  return withBase(`pieces/${set}/${piece}.${set === 'carved' ? 'webp' : 'svg'}`);
}

/**
 * The set whose pictures stand in a line of text. The carved pieces have thin light parts between
 * dark lines, which run together at the size of a letter: there the same silhouettes are drawn
 * in one light colour. They are White's pieces only, and without a pawn (MoveText.tsx).
 */
export function figurineSet(set: PieceSet): DrawnSet {
  return set === 'carved' ? 'figurines' : set;
}

/**
 * Loads all the pictures of a set, with those for its lines of moves. A screen that will show a
 * board later calls it as soon as it opens: the connection may be gone by then.
 */
export function loadPieces(set: PieceSet): void {
  if (set === 'classic') return;
  for (const piece of PIECE_CODES) new Image().src = pieceImage(piece, set);
  const small = figurineSet(set);
  if (small === set || small === 'classic') return;
  for (const piece of ['wK', 'wQ', 'wR', 'wB', 'wN'] as const) {
    new Image().src = pieceImage(piece, small);
  }
}

export interface PieceIconProps {
  piece: PieceCode;
  set: DrawnSet;
  /** The name of the piece for screen readers. Without it the picture is decoration. */
  label?: string;
  /** Sizes the picture; without it the picture is a square as wide as the box it is in. */
  className?: string;
}

/**
 * The picture of one piece in a piece set: on a square of the board, in the promotion
 * picker, or in front of a move in a move list
 * (`<PieceIcon piece="wN" set={settings.pieceSet} className={styles.figurine} />`).
 */
export function PieceIcon({ piece, set, label, className }: PieceIconProps) {
  const hidden = label ? undefined : true;
  // A picture that cannot be loaded is drawn by the set that needs none, until the
  // connection is back.
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!failed) return;
    const tryAgain = () => setFailed(false);
    window.addEventListener('online', tryAgain);
    return () => window.removeEventListener('online', tryAgain);
  }, [failed]);

  if (set === 'classic' || failed) {
    return (
      <span
        className={cx(styles.piece, className)}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={hidden}
      >
        {defaultPieces[piece]()}
      </span>
    );
  }
  return (
    <img
      className={cx(styles.piece, className)}
      src={pieceImage(piece, set)}
      alt={label ?? ''}
      aria-hidden={hidden}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

/**
 * A piece set in the form react-chessboard takes. `nameOf` gives each piece its name for
 * screen readers from the piece and the square it stands on.
 *
 * The library uses each entry as a React component, so keep the object between renders
 * (`useMemo`): with a new object every piece on the board would be drawn afresh.
 */
export function boardPieces(
  set: PieceSet,
  nameOf: (piece: PieceCode, square?: Square) => string,
): PieceRenderObject {
  const pieces: PieceRenderObject = {};
  for (const piece of PIECE_CODES) {
    pieces[piece] = (props) => (
      <PieceIcon piece={piece} set={set} label={nameOf(piece, props?.square)} />
    );
  }
  return pieces;
}
