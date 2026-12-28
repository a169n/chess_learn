// The piece sets of the board. "Carved", the default, is twelve pictures in public/pieces/carved/
// that scripts/build-pieces.mjs draws, with five plain ones in public/pieces/figurines/ for
// lines of moves. "Standard" is twelve in public/pieces/standard/: the
// Kaneo pieces with a softer outline and a king of our own. "Kaneo" is that set as its author
// drew it, in public/pieces/kaneo/ (both credited in THIRD_PARTY_NOTICES.md). "Classic" is the
// set react-chessboard draws by itself.
import { type ReactNode, useEffect, useRef, useState } from 'react';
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

/** The pictures that were loaded ahead. A browser may forget one that nothing on the page holds. */
const held = new Map<string, HTMLImageElement>();

function hold(url: string): void {
  if (held.has(url)) return;
  const image = new Image();
  held.set(url, image);
  // One that did not come is asked for again the next time.
  image.onerror = () => held.delete(url);
  image.src = url;
}

/**
 * Loads the twelve pictures of a set and keeps them: the next position of a board that has been
 * open for a while must not wait for the connection.
 */
export function holdPieces(set: PieceSet): void {
  if (set === 'classic') return;
  for (const piece of PIECE_CODES) hold(pieceImage(piece, set));
}

/**
 * Loads all the pictures of a set, with those for its lines of moves. A screen that will show a
 * board later calls it as soon as it opens: the connection may be gone by then.
 */
export function loadPieces(set: PieceSet): void {
  holdPieces(set);
  const small = figurineSet(set);
  if (small === set || small === 'classic') return;
  for (const piece of ['wK', 'wQ', 'wR', 'wB', 'wN'] as const) hold(pieceImage(piece, small));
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
  const shown = { piece, label, className };
  if (set === 'classic') return <Drawing {...shown} />;
  const url = pieceImage(piece, set);
  return <Picture key={url} url={url} {...shown} />;
}

type ShownProps = Pick<PieceIconProps, 'piece' | 'label' | 'className'>;

/** The piece as the set draws it that needs no picture. */
function Drawing({ piece, label, className, children }: ShownProps & { children?: ReactNode }) {
  return (
    <span
      className={cx(styles.piece, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {defaultPieces[piece]()}
      {children}
    </span>
  );
}

/** How long a square may stand empty until its piece is drawn without the picture, in ms. */
const PATIENCE_MS = 400;
/** When a picture that did not come is asked for again, in ms; each time it takes twice as long. */
const AGAIN_MS = 4000;
const MOST_TRIES = 4;

/**
 * A piece as its picture. A square without its piece is a wrong position, so the drawing stands in
 * for a picture that cannot be loaded and for one that takes long: a request can hang for minutes,
 * and the browser says nothing about it. Meanwhile the picture is asked for again.
 */
function Picture({ url, piece, label, className }: ShownProps & { url: string }) {
  const [{ stands, tries, asks }, setState] = useState({ stands: false, tries: 0, asks: true });
  const image = useRef<HTMLImageElement>(null);
  // Another address each time: with the same one the browser waits for the request that hangs.
  const address = tries === 0 ? url : `${url}?${tries}`;

  useEffect(() => {
    if (stands || image.current?.complete) return;
    const timer = window.setTimeout(() => {
      if (!image.current?.complete) setState((state) => ({ ...state, stands: true }));
    }, PATIENCE_MS);
    return () => window.clearTimeout(timer);
  }, [stands]);

  useEffect(() => {
    if (!stands) return;
    const askAgain = () =>
      setState((state) => ({ stands: true, tries: state.tries + 1, asks: true }));
    const timer =
      tries < MOST_TRIES ? window.setTimeout(askAgain, AGAIN_MS * 2 ** tries) : undefined;
    window.addEventListener('online', askAgain);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', askAgain);
    };
  }, [stands, tries]);

  const fails = () => setState((state) => ({ ...state, stands: true, asks: false }));
  if (stands) {
    return (
      <Drawing piece={piece} label={label} className={className}>
        {asks && (
          <img
            key={address}
            src={address}
            alt=""
            hidden
            onLoad={() => setState((state) => ({ ...state, stands: false }))}
            onError={fails}
          />
        )}
      </Drawing>
    );
  }
  return (
    <img
      ref={image}
      className={cx(styles.piece, className)}
      src={address}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      onError={fails}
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
