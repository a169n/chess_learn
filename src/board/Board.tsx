// The chessboard. It shows a position and reports the moves a learner makes on it; the
// screen that owns it plays the move and passes the new position back. It looks and
// behaves as section 6 of the design document says: flat squares in the colours of the
// board-theme setting, coordinates inside the squares, yellow on the last move and under
// the selected piece, a dot on each square that piece can go to and a ring round each
// piece it can take, a red glow under a king in check, click-to-move and drag, marks and
// arrows with the right mouse button, and a picker for the piece a pawn becomes.
//
// Underneath is react-chessboard 5, which brings the squares, the pieces, dragging, the
// animation of a move and the arrows. Everything else on a square is drawn here, in
// `squareRenderer`. The promotion picker is ours as well: the library has none.
//
// A board never starts the engine and never decides what a move leads to.
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { flushSync } from 'react-dom';
import {
  Chessboard,
  defaultArrowOptions,
  getPositionUpdates,
  type Arrow,
  type ChessboardOptions,
  type PositionDataType,
} from 'react-chessboard';
import {
  isPromotion,
  legalDests,
  pieceAt,
  positionStatus,
  validateFen,
  type Color,
  type Ending,
  type Label,
  type PieceSymbol,
  type Square,
} from '@/chess';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { ANIMATION_MS, useSettings } from '@/storage';
import styles from './Board.module.css';
import { EndMark } from './EndMark';
import { LabelBadge } from './LabelBadge';
import { boardPieces, holdPieces, PieceIcon, type PieceCode } from './pieces';
import { PromotionPicker, type PromotionPiece } from './PromotionPicker';
import { playSound } from './sounds';
import {
  ARROW_COLORS,
  BOARD_THEMES,
  squareTexture,
  themeColors,
  DRAWING_OPACITY,
  drawingTone,
  TONE_COLORS,
  type ArrowTone,
  type DrawingTone,
  type SquareTone,
} from './themes';

export type { ArrowTone, SquareTone } from './themes';

/** A move as the board reports it. `promotion` is there when a pawn reaches the last rank. */
export interface BoardMove {
  from: Square;
  to: Square;
  promotion?: PieceSymbol;
}

/** An arrow from one square to another; orange (`hint`) unless a tone is given. */
export interface BoardArrow {
  from: Square;
  to: Square;
  tone?: ArrowTone;
}

export interface BoardProps {
  /**
   * The position: a FEN, or its first field alone. It need not be a legal position: a
   * drill with one rook and no kings is shown like any other board.
   */
  fen: string;
  /** The side at the bottom. Default `white`. */
  orientation?: 'white' | 'black';
  /** Whose pieces the learner may move. Default `none`: the board is only shown. */
  movable?: 'none' | 'white' | 'black' | 'both';
  /**
   * Where each piece may go, in place of the legal moves of `fen`. Only the pieces on its
   * key squares can then be picked up. This is how a board that is not a legal position
   * is moved; without it such a board stands still.
   */
  dests?: Map<Square, Square[]>;
  /**
   * Called once a move is chosen, with the piece for a promotion. The owner plays the move
   * and passes the new `fen` at once, in the same update; it returns false to refuse the
   * move, and a piece that was dragged goes back. A piece that was dragged then stands
   * where it was dropped, and whatever else the move changes slides into place. With an
   * owner that takes the move and passes the new `fen` later, the piece goes back to its
   * square in between and slides from there when the position comes.
   */
  onMove?: (move: BoardMove) => boolean | void;
  /** The move that led to the position: its two squares are marked. */
  lastMove?: { from: Square; to: Square } | null;
  arrows?: BoardArrow[];
  /** Squares to colour: a hint, a target, a right or a wrong answer. */
  squareTones?: Partial<Record<Square, SquareTone>>;
  /** Review labels, each drawn as a badge in the top right corner of its square. */
  badges?: Partial<Record<Square, Label>>;
  /**
   * The game is over at this position: a mark at the upper right corner of each king's square
   * says who has won and why (`endingAt` of '@/chess' knows).
   */
  ending?: Ending | null;
  /** Anything else to draw on a square, under the piece: a star to collect, a number. */
  markers?: Partial<Record<Square, ReactNode>>;
  /**
   * Called for every click or tap on a square, whether or not a piece can be moved. A
   * finger that swipes over the board, or scrolls the page from it, does not tap. A piece
   * that is dragged and let go over its own square was clicked: a hand often slips.
   */
  onSquareClick?: (square: Square) => void;
  /**
   * A finger has tapped a square (it did not scroll the page). It is called before the board looks
   * at what may be moved there, so that a position set with `flushSync` takes the same tap. The
   * browser makes no `click` of a tap on the board.
   */
  onTap?: (square: Square) => void;
  /** Whether the learner can mark squares and draw arrows with the right mouse button. Default true. */
  userDrawing?: boolean;
  /**
   * What a pawn does that reaches the last rank. `setting`, the default: the board asks
   * which piece it becomes, or takes a queen where the settings say so, and reports the
   * move with that piece. `ask`: it asks whatever the settings say. That is for a lesson
   * or a puzzle, whose answer may be another piece than a queen. `never`: the move is
   * reported like any other, without a piece. That is for a drill in which a pawn is only
   * walked across the board, whose owner moves the pawn as a pawn.
   */
  promotion?: 'setting' | 'ask' | 'never';
}

const NO_MOVES: ReadonlyMap<Square, Square[]> = new Map();
const NO_MARKS: Partial<Record<Square, DrawingTone>> = {};

/** The 64 squares, from a8 along each rank down to h1. */
const SQUARES: Square[] = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) =>
  [...'abcdefgh'].map((file) => `${file}${rank}`),
);

/**
 * A piece the learner has just put down by hand: one that was dragged and dropped, or a
 * pawn whose promotion piece was chosen. `before` is how the pieces stood before it.
 */
interface Placed {
  from: Square;
  to: Square;
  before: PositionDataType;
}

/** The pieces after the one on `from` has gone to `to`, whatever stood there. */
function withMove(pieces: PositionDataType, from: Square, to: Square): PositionDataType {
  if (!pieces[from]) return pieces;
  const moved = { ...pieces, [to]: pieces[from] };
  delete moved[from];
  return moved;
}

/**
 * The pieces of a board in the form the board library takes. The chess core reads the
 * placement, so text that describes no board gives an empty one instead of an error.
 */
function readPieces(placement: string): PositionDataType {
  const pieces: PositionDataType = {};
  for (const square of SQUARES) {
    const piece = pieceAt(placement, square);
    if (piece) pieces[square] = { pieceType: `${piece.color}${piece.type.toUpperCase()}` };
  }
  return pieces;
}

// The arrows: section 6 gives the orange and the opacity; the rest is tuned by eye to sit
// near what chess.com draws (an arrow that starts at the edge of its piece, not under it).
const ARROW_OPTIONS: NonNullable<ChessboardOptions['arrowOptions']> = {
  ...defaultArrowOptions,
  colors: {
    default: ARROW_COLORS.hint,
    shift: ARROW_COLORS.best,
    ctrl: ARROW_COLORS.threat,
    alt: ARROW_COLORS.info,
    // The Cmd or Windows key is no colour of ours: the default.
    meta: ARROW_COLORS.hint,
  },
  color: ARROW_COLORS.hint,
  secondaryColor: ARROW_COLORS.best,
  tertiaryColor: ARROW_COLORS.threat,
  opacity: DRAWING_OPACITY,
  activeOpacity: 0.6,
  arrowWidthDenominator: 5.5,
  arrowStartOffset: 0.3,
  // Arrows that meet on a square end at the edge of its piece: that piece is what they are about.
  sameTargetArrowLengthReducerDenominator: 2.2,
};

/**
 * What the library puts on the square a dragged piece is over: the switch for the ring
 * that every square has ready (`.cell::after` in Board.module.css), above its neighbours.
 */
const OVER_A_SQUARE = { '--over': 'block', zIndex: 5 };
/** The same while the keyboard carries a piece: nothing, not even the library's own line. */
const OVER_NOTHING = { boxShadow: 'none' };

/**
 * How far a finger may slip between going down and coming up for the touch to be a tap, in
 * pixels. It is about as far as a phone's browser allows for the taps it makes itself.
 */
const TAP_SLOP = 15;

/** How long the board waits for a piece to be drawn on its new square to give it the focus, in ms. */
const REFOCUS_MS = 1000;

/**
 * How long after the time of a slide the board looks whether the library draws the pieces
 * it was given, in ms: by then every timer of the library has run out.
 */
const SETTLE_MS = 100;

/** One finger on the board: which, where it went down, and where the board was on the screen then. */
interface Touching {
  finger: number;
  x: number;
  y: number;
  left: number;
  top: number;
}

/**
 * A piece that is being carried, from the start of a drag to its end: the square it came
 * from, which piece it is, the square it is over, and whether the keyboard carries it (see
 * `handleKeyDown`).
 */
interface Carried {
  from: Square;
  piece: string | undefined;
  over: Square;
  keys: boolean;
  /** A key has put it down or back, and it goes no further: see `handleKeyDown`. */
  ended?: boolean;
}

/** The keys with which the library ends a carry with the keyboard; Escape puts the piece back. */
const ENDS_CARRY: readonly string[] = [' ', 'Enter', 'Tab', 'Escape'];

/**
 * The square next to another one in the direction an arrow key points as the board is
 * seen, or the square itself where the board ends.
 */
function neighbour(square: Square, key: string, orientation: 'white' | 'black'): Square {
  const turn = orientation === 'white' ? 1 : -1;
  const right = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
  const up = key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : 0;
  const file = square.charCodeAt(0) - 97 + turn * right;
  const rank = Number(square[1]) + turn * up;
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return square;
  return `${String.fromCharCode(97 + file)}${rank}`;
}

/**
 * Makes the library put a carried piece back, as Escape does. It has no function for that;
 * it does it when the page is hidden, which it hears of on the window. (Others listen for
 * that on the document, where this event does not come.)
 */
function giveUpCarry(): void {
  window.dispatchEvent(new Event('visibilitychange'));
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function watchReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia?.(REDUCED_MOTION);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

/** Whether an element is a piece on its square: the part of it that takes the focus. */
function isPiece(element: unknown): element is HTMLElement {
  return element instanceof HTMLElement && element.matches('[data-square] [role="button"]');
}

/**
 * How many of the fingers on the screen are on the board. A thumb that rests beside the
 * board, on the edge of a phone or a tablet that it holds, is none of the board's.
 */
function fingersOn(board: HTMLElement, touches: TouchEvent['touches']): number {
  let count = 0;
  for (let index = 0; index < touches.length; index++) {
    const { target } = touches[index];
    if (!(target instanceof Node) || board.contains(target)) count += 1;
  }
  return count;
}

/** Whether the board is where it was on the screen when the finger went down: nothing was scrolled. */
function stoodStill(board: HTMLElement, began: Touching): boolean {
  const { left, top } = board.getBoundingClientRect();
  return Math.abs(left - began.left) < 1 && Math.abs(top - began.top) < 1;
}

/** True for a visitor whose system asks for less motion: then nothing slides. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    watchReducedMotion,
    () => window.matchMedia?.(REDUCED_MOTION).matches ?? false,
    () => false,
  );
}

/**
 * A function that stays the same one from render to render and does what the one of the
 * newest render does. It is for whoever keeps a function longer than a render: the drag
 * library ends a drag with the handler it was given when the drag began.
 */
function useNewest<Args extends unknown[], Result>(
  handler: (...args: Args) => Result,
): (...args: Args) => Result {
  const newest = useRef(handler);
  useLayoutEffect(() => {
    newest.current = handler;
  });
  return useCallback((...args: Args) => newest.current(...args), []);
}

export function Board({
  fen,
  orientation = 'white',
  movable = 'none',
  dests,
  onMove,
  lastMove = null,
  arrows,
  squareTones,
  badges,
  ending = null,
  markers,
  onSquareClick,
  onTap,
  userDrawing = true,
  promotion: promotions = 'setting',
}: BoardProps) {
  const { t } = useI18n();
  const [settings] = useSettings();
  const reducedMotion = useReducedMotion();
  // The library finds its squares by id, with a CSS selector: letters and digits only.
  const id = `board${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const [placement] = fen.trim().split(/\s+/);
  const pieces = useMemo(() => readPieces(placement), [placement]);

  // What the rules of chess say. For a board that is not a legal position: nothing.
  const rules = useMemo(() => {
    const status = positionStatus(fen);
    return { legal: validateFen(fen).ok, turn: status.turn, checkSquare: status.checkSquare };
  }, [fen]);
  const legalMoves = useMemo(
    () => (dests || movable === 'none' ? NO_MOVES : legalDests(fen)),
    [dests, movable, fen],
  );
  const moves: ReadonlyMap<Square, Square[]> = dests ?? legalMoves;

  // What the learner has done so far on this position: the piece in hand, the promotion
  // that waits for its piece, the squares that are marked.
  const [selection, setSelection] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [marks, setMarks] = useState(NO_MARKS);
  // The piece that has just been put down, for the one redraw that follows: see `place`.
  const [placed, setPlaced] = useState<Placed | null>(null);
  // The piece the keyboard carries, as far as it is drawn: the square it came from and the
  // square it is over. (A carry does not end when another position is shown: the library
  // goes on with it, and so does this.)
  const [keyCarry, setKeyCarry] = useState<{ from: Square; over: Square } | null>(null);

  // All of it belongs to the position it was done on and goes when another one is shown,
  // for good: stepping back to the position must not bring it back. The marks go with the
  // pieces, as the arrows the library keeps do; a FEN that says the same in other words
  // leaves them. (State is set while rendering here, which React allows for exactly this:
  // it draws again at once, before anything of the old state is shown.)
  const [shown, setShown] = useState({ fen, placement });
  if (shown.fen !== fen) {
    setShown({ fen, placement });
    setSelection(null);
    setPromotion(null);
    if (shown.placement !== placement) setMarks(NO_MARKS);
  }

  // The press that is going on: on which square, and whether it picked the piece up.
  const pressed = useRef<{ square: Square; fresh: boolean } | null>(null);
  const rightPressed = useRef<Square | null>(null);
  // The piece that is being carried, by the mouse, a finger or the keyboard.
  const carried = useRef<Carried | null>(null);
  // The pointer (the mouse, a finger) that is down on a piece that can be moved, until it
  // is lifted: see `handlePointer`.
  const holding = useRef<number | null>(null);
  // Whether the learner last used the keyboard on the board, and not a mouse or a finger.
  const byKeyboard = useRef(false);
  // The square whose piece is to get the focus once it is drawn there, and the piece that
  // has got it so far: see `focusPieceOn`.
  const refocus = useRef<{ square: Square; until: number; given: HTMLElement | null } | null>(null);
  // The finger that is on the board, or 'several' from the moment a second one comes down
  // on it until all of them are up again.
  const touching = useRef<Touching | 'several' | null>(null);
  // True while the browser deals with a press of the mouse on the board: see `handlePress`.
  const pressing = useRef(false);

  // What the library draws is put right here for the keyboard and for screen readers. It
  // draws its pieces again whenever it likes, so this watches the board instead of
  // following the renders of this component.
  //
  // - The library makes every piece a stop of the Tab key, also the pieces that cannot be
  //   moved: 32 stops between the header and whatever follows the board. Only the pieces
  //   it marks as draggable stay stops.
  // - It calls every piece "draggable" and describes it with English instructions. Here a
  //   piece has no such name, so that a screen reader says what it is in its own language,
  //   and the instructions are the dictionary's, on the pieces that can be moved only.
  // - It announces every step of a carry in English. That is switched off and taken out
  //   of the page: the board says it in the language of the page (`say`).
  // - A piece that is to get the focus gets it when it is there (`focusPieceOn`).
  const root = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const tidy = useRef(() => {});
  const instructions = t.board.carry.instructions;
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    // The id of the library's instructions: every piece comes with it.
    let helpId: string | null = null;
    const sync = () => {
      for (const piece of element.querySelectorAll<HTMLElement>('[data-square] [role="button"]')) {
        const fixed = piece.getAttribute('aria-disabled') === 'true';
        const tabIndex = fixed ? -1 : 0;
        if (piece.tabIndex !== tabIndex) piece.tabIndex = tabIndex;
        if (piece.hasAttribute('aria-roledescription'))
          piece.removeAttribute('aria-roledescription');
        helpId ??= piece.getAttribute('aria-describedby');
        if (fixed) piece.removeAttribute('aria-describedby');
        else if (helpId && !piece.hasAttribute('aria-describedby')) {
          piece.setAttribute('aria-describedby', helpId);
        }
      }
      // The text is changed where it stands, in the node React has made for it.
      const help = helpId ? document.getElementById(helpId)?.firstChild : null;
      if (help && help.nodeValue !== instructions) help.nodeValue = instructions;
      const theirs = element.querySelector('[id^="DndLiveRegion"]');
      if (theirs && theirs.getAttribute('aria-live') !== 'off') {
        theirs.setAttribute('aria-live', 'off');
        theirs.setAttribute('aria-hidden', 'true');
        theirs.removeAttribute('role');
      }
      // What it has written there is taken out, in the node React has made for it.
      const theirWords = theirs?.firstChild;
      if (theirWords?.nodeValue) theirWords.nodeValue = '';

      const wanted = refocus.current;
      if (!wanted) return;
      const focused = document.activeElement;
      // It is over when its time is up, and when the piece that got the focus is still
      // there without it: the learner has gone on from it.
      const left = wanted.given !== null && wanted.given.isConnected && focused !== wanted.given;
      if (left || performance.now() > wanted.until) {
        refocus.current = null;
        return;
      }
      // The focus is given once the piece is there and the focus is nowhere: what had it
      // has gone with the old piece. That can happen more than once, because the library
      // slides a piece and then puts another element in its place.
      const free = !focused || focused === document.body || !focused.isConnected;
      const piece = element.querySelector<HTMLElement>(
        `[data-square="${wanted.square}"] [role="button"]`,
      );
      if (free && piece) {
        wanted.given = piece;
        piece.focus({ preventScroll: true });
      }
    };
    tidy.current = sync;
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(element, {
      subtree: true,
      childList: true,
      // The library writes each announcement into the text it wrote the last one into.
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-disabled'],
    });
    // Where the learner takes the focus to another part of the page, it stays there.
    const leave = ({ target }: Event) => {
      if (!(target instanceof Node) || target === document.body) return;
      if (!element.contains(target)) refocus.current = null;
    };
    document.addEventListener('focusin', leave);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', leave);
    };
  }, [instructions]);

  // A piece the keyboard carries to a part of the board that is outside the window brings
  // that part into view.
  const carriedOver = keyCarry?.over;
  useEffect(() => {
    if (!carriedOver) return;
    root.current
      ?.querySelector(`[data-square="${carriedOver}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [carriedOver]);

  const colorOn = (square: Square): Color | null => {
    const piece = pieces[square];
    return piece ? (piece.pieceType[0] as Color) : null;
  };

  /** Whether the learner may pick up the piece on this square. */
  const canPick = (square: Square): boolean => {
    const color = colorOn(square);
    if (!color || movable === 'none') return false;
    if (movable !== 'both' && movable !== (color === 'w' ? 'white' : 'black')) return false;
    if (dests) return dests.has(square);
    return rules.legal && color === rules.turn;
  };

  const canGo = (from: Square, to: Square): boolean => moves.get(from)?.includes(to) ?? false;

  // The promotion that waits for its piece, as long as the pawn may still make that move.
  // A board that can no longer be moved asks no more, also where the position is the
  // same: a game that was given up while the picker was open, say.
  const pending =
    promotion !== null && canPick(promotion.from) && canGo(promotion.from, promotion.to)
      ? promotion
      : null;
  if (promotion !== null && pending === null) setPromotion(null);
  const selected = selection !== null && !pending && canPick(selection) ? selection : null;
  const shownMarks = userDrawing ? marks : NO_MARKS;

  // While the picker is open the pawn stands on the square it is promoting on.
  const promoting = useMemo(
    () => (pending ? withMove(pieces, pending.from, pending.to) : null),
    [pieces, pending],
  );
  // A piece that was put down can bring another with it: the rook, in castling. Then the
  // board first shows the piece on its square and the other one where it still stands,
  // and with the next redraw the other one slides to its place.
  const landing = useMemo(() => {
    if (!placed || placed.before === pieces) return null;
    const stood = withMove(placed.before, placed.from, placed.to);
    const slides = getPositionUpdates(stood, pieces, 8, orientation);
    return Object.keys(slides).length > 0 ? stood : null;
  }, [placed, pieces, orientation]);
  const standing = promoting ?? landing ?? pieces;

  // The library moves its pieces by timers of its own, and it does not stop every one of
  // them when another position comes: the timer that ends the slide of a pawn to the
  // last rank, where it becomes a piece, runs on. When it runs out, the position it
  // belongs to is drawn again, also over one that came since and was shown without a
  // slide (a piece that was dropped: see `place`). So, once the time of a slide is over,
  // the board looks whether the pieces that are drawn are the ones it passed. Where they
  // are not, it passes them again: as a copy, which the library takes for a new position.
  const duration = ANIMATION_MS[settings.animation];
  const [again, setAgain] = useState<{ of: PositionDataType; pieces: PositionDataType } | null>(
    null,
  );
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const drawn: Partial<Record<Square, string>> = {};
      const found = root.current?.querySelectorAll<HTMLElement>('[data-square] [data-piece]');
      for (const piece of found ?? []) {
        const square = piece.closest<HTMLElement>('[data-square]')?.dataset.square;
        if (square) drawn[square] = piece.dataset.piece;
      }
      if (SQUARES.some((square) => drawn[square] !== standing[square]?.pieceType)) {
        setAgain({ of: standing, pieces: { ...standing } });
      }
    }, duration + SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [standing, duration]);
  const position = again?.of === standing ? again.pieces : standing;

  // The pictures of all the pieces are here before a move or the next position needs them.
  useEffect(() => holdPieces(settings.pieceSet), [settings.pieceSet]);

  const pieceSet = useMemo(
    () =>
      boardPieces(settings.pieceSet, (piece: PieceCode, square?: Square) =>
        square ? t.board.pieceOn(t.board.pieces[piece], square) : t.board.pieces[piece],
      ),
    [settings.pieceSet, t],
  );

  const shownArrows = useMemo(() => {
    const seen = new Set<string>();
    const list: Arrow[] = [];
    for (const arrow of arrows ?? []) {
      // The library tells arrows apart by their squares: the first of two wins.
      const key = `${arrow.from}${arrow.to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        startSquare: arrow.from,
        endSquare: arrow.to,
        color: ARROW_COLORS[arrow.tone ?? 'hint'],
      });
    }
    return list;
  }, [arrows]);

  /** Says something to a screen reader, at once. */
  function say(text: string): void {
    if (live.current) live.current.textContent = text;
  }

  /** A square as a screen reader hears it: the piece on it with the square, or the square alone. */
  function named(square: Square): string {
    const piece = pieces[square];
    return piece ? t.board.pieceOn(t.board.pieces[piece.pieceType as PieceCode], square) : square;
  }

  /**
   * Gives the focus to the piece on a square, as soon as that piece is drawn there and
   * the focus is nowhere. A piece that was moved with the keyboard is drawn anew on its
   * new square, and what had the focus goes with the old one; left alone, the focus
   * would fall to the page, and the next Tab would begin at the top of it. For a moment
   * the piece gets the focus again each time the library draws it anew. A press of the
   * mouse on the board, or the focus going elsewhere, ends that.
   */
  function focusPieceOn(square: Square): void {
    refocus.current = { square, until: performance.now() + REFOCUS_MS, given: null };
    tidy.current();
  }

  /** Tells the owner. True when the owner takes the move. */
  function report(move: BoardMove): boolean {
    setSelection(null);
    return onMove ? onMove(move) !== false : false;
  }

  /** Plays a move the piece may make, or first asks what the pawn becomes. */
  function tryMove(from: Square, to: Square): 'played' | 'asked' | 'refused' {
    const promotes = promotions !== 'never' && isPromotion(fen, from, to);
    if (promotes && (promotions === 'ask' || !settings.autoQueen)) {
      setSelection(null);
      setPromotion({ from, to });
      return 'asked';
    }
    const taken = report(promotes ? { from, to, promotion: 'q' } : { from, to });
    return taken ? 'played' : 'refused';
  }

  /**
   * Notes that the learner has put a piece on its square by hand. It stands there
   * already, so the redraw that follows slides nothing: the position the owner passes in
   * answer appears at once. (Left to itself the library would slide the piece once more
   * from the square it came from, or wait the length of a move before it showed what a
   * pawn has become.) What the library offers for a piece that was dropped is not used:
   * told that a dropped piece stays, it moves a second piece of the same move, the rook
   * in castling, by a timer of its own that it never stops, and a position that came
   * before that timer ran out was overwritten with the one after castling.
   */
  function place(from: Square, to: Square): void {
    setPlaced({ from, to, before: pieces });
    window.setTimeout(() => setPlaced(null), 0);
  }

  function choose(piece: PromotionPiece): void {
    if (!pending) return;
    setPromotion(null);
    // The pawn already stands on its square, so the new piece appears there at once.
    place(pending.from, pending.to);
    const taken = report({ from: pending.from, to: pending.to, promotion: piece });
    if (byKeyboard.current) focusPieceOn(taken ? pending.to : pending.from);
  }

  /** The picker was closed without a choice: the pawn goes back. */
  function cancelPromotion(): void {
    setPromotion(null);
    if (pending && byKeyboard.current) focusPieceOn(pending.from);
  }

  /**
   * The start of a press on a square with the left mouse button, or of a drag: it picks
   * the piece up at once, as on chess.com, and remembers whether it was already held.
   */
  function press(square: Square): void {
    pressed.current = null;
    if (pending || !canPick(square)) return;
    if (selected === square) {
      pressed.current = { square, fresh: false };
      return;
    }
    // A press on a square the held piece can go to is the second half of a move.
    if (selected !== null && canGo(selected, square)) return;
    setSelection(square);
    pressed.current = { square, fresh: true };
  }

  /** A click or a tap. A tap comes with no press before it. */
  function handleClick(square: Square): void {
    onSquareClick?.(square);
    const began = pressed.current;
    pressed.current = null;
    if (pending) return;
    if (selected === square) {
      // The press that picked the piece up does not put it down again.
      if (!(began?.square === square && began.fresh)) setSelection(null);
    } else if (selected !== null && canGo(selected, square)) {
      tryMove(selected, square);
    } else if (canPick(square)) {
      setSelection(square);
    } else {
      setSelection(null);
    }
  }

  /** The start of a drag, by hand or with the keyboard. */
  const pickUp = useNewest((square: Square): void => {
    // Space on a piece that has the focus starts a carry as a press of the mouse does.
    const keys = byKeyboard.current;
    carried.current = { from: square, piece: pieces[square]?.pieceType, over: square, keys };
    if (keys) setKeyCarry({ from: square, over: square });
    say(t.board.carry.pickedUp(named(square)));
    // A drag by mouse starts with a press that is already known; a drag by touch does not.
    if (pressed.current?.square !== square) press(square);
  });

  /**
   * The end of a drag. A piece that may go where it was dropped is put down there. The
   * board can have changed while the piece was in the air: what counts is how it is now.
   */
  const putDown = useNewest((from: Square, target: Square | null): void => {
    const carry = carried.current;
    const began = pressed.current;
    carried.current = null;
    pressed.current = null;
    setKeyCarry(null);
    if (!carry) return;
    const to = carry.keys ? carry.over : target;
    if (to === null) {
      // Let go outside the board: the piece goes back and stays in hand.
      say(t.board.carry.putBack(from));
    } else if (to === from) {
      // A press that slipped a little is a drag for the library, which reports no click,
      // and a click for the learner: it puts down a piece that was already held.
      if (!carry.keys) onSquareClick?.(from);
      if (!(began?.square === from && began.fresh)) setSelection(null);
      say(t.board.carry.putBack(from));
    } else if (!canPick(from) || pieces[from]?.pieceType !== carry.piece) {
      // It may no longer be moved, or is no longer the piece on its square.
      say(t.board.carry.putBack(from));
    } else if (!canGo(from, to)) {
      playSound('illegal');
      say(t.board.carry.notAllowed(from));
    } else {
      const outcome = tryMove(from, to);
      if (outcome === 'refused') {
        say(t.board.carry.notAllowed(from));
        return;
      }
      place(from, to);
      // What the piece was carried over is no news any more. A screen reader hears of
      // the move from the piece itself, which gets the focus on its new square, or
      // from the picker that asks what the pawn becomes.
      say('');
      if (outcome === 'played' && byKeyboard.current) focusPieceOn(to);
    }
  });

  /**
   * The library listens for the keys only a moment after the piece is up (a timer of its own),
   * and on a page that is busy, while the pieces of the last move still slide, that moment can be
   * longer than a quick hand needs for a whole move. It has then not heard the key that ends the
   * carry, and the piece would hang in the air until the next one. So the board looks after the
   * library: a timer that is set later runs later, and by then the library listens and can be
   * told to let the piece go. Where it has heard the key, the carry is over and nothing is done.
   */
  const endUnheard = useNewest((carry: Carried, key: string): void => {
    // (Nor where the board has left the page since.)
    if (carried.current !== carry || !root.current) return;
    if (key !== 'Escape') putDown(carry.from, carry.over);
    giveUpCarry();
  });

  /**
   * A piece that has the focus is picked up with Space, carried with the arrow keys and
   * put down with Space; Escape puts it back. The library begins and ends such a carry.
   * What the arrow keys do is the board's own: each press carries the piece one square.
   * (The library would move it 25 px for each press, whatever the size of the board, so
   * that a square took two presses or three, and it listens for the keys only a moment
   * after the piece is up. It never hears of them: for it the piece stays over the square
   * it came from, and where it is put down is for the board to say.)
   *
   * While a piece is in the air, however it got there, the arrow keys are the piece's:
   * they do not scroll the page, and whoever else listens for them (`GameNav` steps
   * through the game with them) sees that they are taken. They are heard on the document,
   * before anyone else hears them: while the mouse drags a piece, nothing on the board has
   * the focus (see `handlePress`), and a key goes to the page.
   */
  const handleKeyDown = useNewest((event: KeyboardEvent): void => {
    const carry = carried.current;
    if (carry?.keys && ENDS_CARRY.includes(event.key)) {
      event.preventDefault();
      if (carry.ended) return;
      carry.ended = true;
      window.setTimeout(() => endUnheard(carry, event.key), 0);
      return;
    }
    if (!carry || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    if (!carry.keys) return;
    event.stopPropagation();
    if (carry.ended) return;
    const over = neighbour(carry.over, event.key, orientation);
    if (over === carry.over) return;
    carry.over = over;
    setKeyCarry({ from: carry.from, over });
    say(over === carry.from ? over : named(over));
  });
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [handleKeyDown]);

  // A press of the mouse or of a finger, anywhere on the page, ends a carry with the
  // keyboard as Escape does. The press takes the focus from the piece; left in the air, the
  // piece would keep the keys from whatever was pressed, and the next Space would put it
  // down. It ends before the press is dealt with, which can then pick up another piece; and
  // it is drawn at once, while the piece still has the focus: found without it, the library
  // would give it back a moment later, and take it from the field that was pressed.
  useEffect(() => {
    const endCarry = () => {
      if (carried.current?.keys) flushSync(giveUpCarry);
    };
    window.addEventListener('pointerdown', endCarry, true);
    return () => window.removeEventListener('pointerdown', endCarry, true);
  }, []);

  /** The start of a press on the board, with the mouse or a finger. */
  function handlePointerDown(event: PointerEvent): void {
    byKeyboard.current = false;
    refocus.current = null;
    if (carried.current || pending || !event.isPrimary || event.button !== 0) return;
    const on = event.target instanceof Element ? event.target.closest('[data-square]') : null;
    const square = on?.getAttribute('data-square');
    holding.current = square && canPick(square) ? event.pointerId : null;
  }

  /**
   * The library follows a dragged piece by the pointer events of the document and does not
   * ask which pointer they are of. The thumb of the hand that holds a phone would take the
   * piece from the finger that drags it, and put it down when it is lifted. So from the
   * press on a piece until its end the events of any other pointer stop here, on the
   * window, before the library hears of them.
   */
  useEffect(() => {
    const handlePointer = (event: globalThis.PointerEvent) => {
      if (holding.current === null) return;
      if (event.pointerId !== holding.current) event.stopPropagation();
      else if (event.type !== 'pointermove') holding.current = null;
    };
    const kinds = ['pointermove', 'pointerup', 'pointercancel'] as const;
    for (const kind of kinds) window.addEventListener(kind, handlePointer, true);
    return () => {
      for (const kind of kinds) window.removeEventListener(kind, handlePointer, true);
    };
  }, []);

  // The library does not end a drag when its board leaves the page: a piece that was let go
  // later would still be reported, and the keys would stay taken.
  useEffect(
    () => () => {
      if (carried.current || holding.current !== null) giveUpCarry();
    },
    [],
  );

  /**
   * A browser gives the focus to what is pressed with the mouse, and draws the ring of
   * the keyboard round whatever has the focus when a key is pressed next. The arrow keys
   * step through a game: a piece that kept the focus of a click would then get that ring,
   * on a square nobody chose. So a press of the mouse on the board leaves the focus on
   * none of its pieces: on the one that had it, and on the one the browser gives it to
   * in answer to the press (`handleFocus`). The keyboard is how a piece gets the focus.
   */
  function handlePress(): void {
    pressing.current = true;
    window.setTimeout(() => {
      pressing.current = false;
    }, 0);
    const focused = document.activeElement;
    if (isPiece(focused) && root.current?.contains(focused)) focused.blur();
  }

  function handleFocus(event: FocusEvent): void {
    if (pressing.current && isPiece(event.target)) event.target.blur();
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>): void {
    const finger = event.changedTouches[0];
    if (fingersOn(event.currentTarget, event.touches) !== 1 || !finger) {
      touching.current = 'several';
      return;
    }
    const { left, top } = event.currentTarget.getBoundingClientRect();
    touching.current = {
      finger: finger.identifier,
      x: finger.clientX,
      y: finger.clientY,
      left,
      top,
    };
  }

  /**
   * The board library takes every touch that ends over the square it began on for a tap,
   * and cancels every touch that ends. Neither is right for a finger that was not
   * tapping: one that scrolled the page from a board that is only shown is still over its
   * square, because the square moved with it, and a touch that the browser has taken for
   * itself cannot be cancelled, which the browser writes into the console as an error.
   * Such a touch ends here, before the library hears of it. (The library follows a
   * dragged piece by pointer events, which go on as before.) Where it can be cancelled the
   * board does that itself: a browser that still takes the touch for a tap would send the
   * events of a mouse after it, which are a second press on the square.
   */
  function handleTouchEnd(event: TouchEvent<HTMLDivElement>): void {
    const began = touching.current;
    if (fingersOn(event.currentTarget, event.touches) === 0) touching.current = null;
    // A touch whose beginning the board did not see is left to the library.
    if (event.cancelable && began === null) return;
    const finger = event.changedTouches[0];
    const isTap =
      event.cancelable &&
      began !== null &&
      began !== 'several' &&
      finger?.identifier === began.finger &&
      Math.hypot(finger.clientX - began.x, finger.clientY - began.y) <= TAP_SLOP &&
      stoodStill(event.currentTarget, began);
    if (isTap) {
      const { target } = event;
      const square = target instanceof Element && target.closest<HTMLElement>('[data-square]');
      if (square) onTap?.(square.dataset.square as Square);
      return;
    }
    event.stopPropagation();
    if (event.cancelable) event.preventDefault();
  }

  function handleMouseDown(square: Square, event: MouseEvent): void {
    if (event.button === 2) {
      rightPressed.current = square;
    } else if (event.button === 0) {
      // A left click clears what was drawn; the library clears its arrows the same way.
      setMarks(NO_MARKS);
      press(square);
    }
  }

  /** The right button let go on the square it was pressed on marks that square. */
  function handleMouseUp(square: Square, event: MouseEvent): void {
    if (event.button !== 2) return;
    const from = rightPressed.current;
    rightPressed.current = null;
    if (!userDrawing || from !== square) return;
    const tone = drawingTone(event);
    setMarks((current) => {
      const next = { ...current };
      if (next[square] === tone) delete next[square];
      else next[square] = tone;
      return next;
    });
  }

  const theme = BOARD_THEMES[settings.boardTheme];
  const leftFile = orientation === 'white' ? 'a' : 'h';
  const rightFile = orientation === 'white' ? 'h' : 'a';
  const bottomRank = orientation === 'white' ? '1' : '8';
  const topRank = orientation === 'white' ? '8' : '1';

  /** Everything on a square except the square itself: `children` is its piece, if any. */
  function renderSquare(square: Square, children: ReactNode) {
    const file = square[0];
    const rank = square[1];
    const texture = squareTexture(theme, square);
    const light = (square.charCodeAt(0) - 97 + Number(rank)) % 2 === 0;
    const isSelected = square === selected;
    const isLastMove = lastMove != null && (square === lastMove.from || square === lastMove.to);
    const isCheck = square === rules.checkSquare;
    const isTarget = selected !== null && canGo(selected, square);
    // The piece the keyboard carries, where this is the square it is over.
    const isCarriedOver = square === keyCarry?.over;
    const carriedPiece = isCarriedOver ? pieces[keyCarry.from]?.pieceType : undefined;
    const tone = squareTones?.[square];
    const mark = shownMarks[square];
    const marker = markers?.[square];
    const badge = badges?.[square];
    const isKing = ending !== null && pieces[square]?.pieceType[1] === 'K';
    const showRank = settings.showCoordinates && file === leftFile;
    const showFile = settings.showCoordinates && rank === bottomRank;

    return (
      <div
        className={cx(
          styles.cell,
          isTarget ? styles.target : canPick(square) && styles.pickable,
          isCarriedOver && styles.carriedOver,
        )}
        data-selected={isSelected ? '' : undefined}
        data-last-move={isLastMove ? '' : undefined}
        data-check={isCheck ? '' : undefined}
        data-carried-over={isCarriedOver ? '' : undefined}
      >
        {texture && <span className={styles.texture} data-texture="" style={texture} />}
        {(isSelected || isLastMove) && <span className={styles.highlight} />}
        {tone && (
          <span
            className={cx(styles.tone, tone === 'hint' && styles.framed)}
            data-tone={tone}
            style={{ '--tone': TONE_COLORS[tone] } as CSSProperties}
          />
        )}
        {mark && (
          <span
            className={cx(styles.tone, mark === 'hint' && styles.framed)}
            data-mark={mark}
            style={{ '--tone': ARROW_COLORS[mark] } as CSSProperties}
          />
        )}
        {isCheck && <span className={styles.check} />}
        {(showRank || showFile) && (
          <span
            className={cx(
              styles.coords,
              isSelected || isLastMove || tone || mark
                ? styles.onMarked
                : light
                  ? styles.onLight
                  : styles.onDark,
              pieces[square] && styles.overPiece,
            )}
            aria-hidden="true"
          >
            {showRank && (
              <span className={styles.rank} data-coord="rank">
                {rank}
              </span>
            )}
            {showFile && (
              <span className={styles.file} data-coord="file">
                {file}
              </span>
            )}
          </span>
        )}
        {marker != null && <span className={styles.marker}>{marker}</span>}
        {isTarget &&
          settings.showLegalMoves &&
          (colorOn(square) ? (
            <span className={styles.ring} data-hint="capture" />
          ) : (
            <span className={styles.dot} data-hint="move" />
          ))}
        <div className={styles.piece}>{children}</div>
        {carriedPiece && (
          <span className={styles.carried} data-carried={carriedPiece} aria-hidden="true">
            <PieceIcon piece={carriedPiece as PieceCode} set={settings.pieceSet} />
          </span>
        )}
        {badge && (
          // Decoration here: the label is named where the move is listed.
          <span
            className={cx(styles.badge, isKing && styles.besideEnd)}
            data-badge={badge}
            aria-hidden="true"
          >
            <LabelBadge label={badge} gleams={settings.animation !== 'off'} />
          </span>
        )}
        {isKing && (
          <span
            className={cx(
              styles.end,
              file === rightFile && styles.atRightEdge,
              rank === topRank && styles.atTopEdge,
            )}
          >
            <EndMark ending={ending} color={colorOn(square) ?? 'w'} />
          </span>
        )}
      </div>
    );
  }

  const options: ChessboardOptions = {
    id,
    position,
    boardOrientation: orientation,
    pieces: pieceSet,
    // The coordinates are drawn in `renderSquare`, where they scale with the board.
    showNotation: false,
    boardStyle: {
      // What is drawn on a square is measured against the width of the board (see the
      // head of Board.module.css).
      containerType: 'inline-size',
      // Keeps the library's stacking order (a sliding piece above the squares, the arrows
      // above the pieces) inside the board, away from the rest of the page.
      isolation: 'isolate',
      // Eight equal columns, whatever is on the squares: the library's own ones grow with a
      // picture that is too wide, as one that has not loaded is.
      gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
      borderRadius: 'var(--board-radius, 4px)',
    },
    lightSquareStyle: { backgroundColor: theme.light },
    darkSquareStyle: { backgroundColor: theme.dark },
    // For the library a piece the keyboard carries never leaves its square: there the
    // board draws the ring itself, on the square the piece is over (`renderSquare`).
    dropSquareStyle: (keyCarry ? OVER_NOTHING : OVER_A_SQUARE) as CSSProperties,
    // While a piece is dragged its own square is empty, as on chess.com. Under a finger
    // the piece is drawn larger, and higher too (Board.module.css).
    draggingPieceGhostStyle: { opacity: 0 },
    draggingPieceStyle: { transform: 'scale(var(--drag-scale, 1))' },
    animationDurationInMs: duration,
    showAnimations: duration > 0 && !reducedMotion && !placed,
    allowDragging: movable !== 'none',
    canDragPiece: ({ square }) => square !== null && !pending && canPick(square),
    // A slip of the hand during a click is not yet a drag.
    dragActivationDistance: 3,
    allowDragOffBoard: true,
    // Dragging a piece to the edge of the window must not scroll the page.
    allowAutoScroll: false,
    arrows: shownArrows,
    arrowOptions: ARROW_OPTIONS,
    allowDrawingArrows: userDrawing,
    clearArrowsOnClick: true,
    clearArrowsOnPositionChange: true,
    onSquareClick: ({ square }) => handleClick(square),
    onSquareMouseDown: ({ square }, event) => handleMouseDown(square, event),
    onSquareMouseUp: ({ square }, event) => handleMouseUp(square, event),
    onPieceDrag: ({ square }) => {
      // (The library has pieces that come from beside the board, with no square. Not here.)
      if (square !== null) pickUp(square);
    },
    // The library reports the square a carried piece is over, and every square the mouse
    // passes over. Only the first is news, and only when the square is another one. A
    // piece the keyboard carries is over the square the board says (see `handleKeyDown`).
    onMouseOverSquare: ({ square }) => {
      const carry = carried.current;
      if (!carry || carry.keys || carry.over === square) return;
      carry.over = square;
      say(square === carry.from ? square : named(square));
    },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      putDown(sourceSquare, targetSquare);
      // For the library every piece goes back to where it was: where it stands now is
      // for the board to say, with the position it passes (see `place`).
      return false;
    },
    // Given up with Escape: the piece is back on its square, still in hand, and nothing
    // is reported.
    onPieceDragCancel: () => {
      if (carried.current) say(t.board.carry.putBack(carried.current.from));
      carried.current = null;
      pressed.current = null;
      setKeyCarry(null);
    },
    squareRenderer: ({ square, children }) => renderSquare(square, children),
  };

  return (
    <div
      className={cx(
        styles.board,
        movable === 'none' ? styles.still : styles.playable,
        onSquareClick && styles.clickable,
        keyCarry && styles.byKeys,
      )}
      ref={root}
      style={themeColors(theme) as CSSProperties}
      data-carried-by={keyCarry ? 'keys' : undefined}
      role="group"
      aria-label={t.board.name}
      onKeyDownCapture={() => {
        byKeyboard.current = true;
      }}
      onPointerDownCapture={handlePointerDown}
      onMouseDownCapture={handlePress}
      onFocus={handleFocus}
      onTouchStartCapture={handleTouchStart}
      onTouchEndCapture={handleTouchEnd}
      onTouchCancelCapture={() => {
        touching.current = null;
      }}
    >
      <Chessboard options={options} />
      {pending && (
        <PromotionPicker
          color={colorOn(pending.from) ?? 'w'}
          square={pending.to}
          orientation={orientation}
          onPick={choose}
          onCancel={cancelPromotion}
        />
      )}
      {/* What the board says to a screen reader while a piece is carried. */}
      <div
        ref={live}
        className="visually-hidden"
        role="status"
        aria-live="assertive"
        aria-atomic="true"
      />
    </div>
  );
}
