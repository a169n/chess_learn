// What a board does in answer to a move, from outside of it: the square of the move swells with
// light, a wrong piece shakes its head, a mated king tips, a finished puzzle sends out a ring.
// Each function is given an element with a board (`@/board`) in it and finds the squares by their
// names; nothing of it is there before or after. A board without the square, or a page on which
// nothing moves, is left alone.
//
// It stands here because the puzzles, the lessons and the games against the computer share it.
import styles from './onBoard.module.css';
import { EASE, moves, play } from './motion';

/** A function that ends what it was given for, wherever it is. */
export type Stop = () => void;
const NOTHING: Stop = () => {};

const squareOf = (board: Element, square: string) =>
  board.querySelector<HTMLElement>(`[data-square="${square}"]`);

/** The square of a hint: it glows in once and pulses twice. */
export function glow(board: Element, square: string): void {
  const tone = squareOf(board, square)?.querySelector('[data-tone]');
  play(
    tone,
    [
      { opacity: 0, offset: 0, easing: 'ease-out' },
      { opacity: 1, offset: 0.16, easing: 'ease-in-out' },
      { opacity: 0.8, offset: 0.3, easing: 'ease-in-out' },
      { opacity: 0.45, offset: 0.47, easing: 'ease-in-out' },
      { opacity: 0.8, offset: 0.64, easing: 'ease-in-out' },
      { opacity: 0.45, offset: 0.82, easing: 'ease-in-out' },
      { opacity: 0.8, offset: 1 },
    ],
    { duration: 1700, easing: 'linear' },
  );
}

/** How long a piece may take to come to its square before nobody waits for it any more, in ms. */
const ARRIVES_WITHIN = 700;

/** Calls `then` with the picture of a piece as soon as that piece stands on the square. */
function whenThere(
  board: Element,
  square: string,
  piece: string | null,
  then: (picture: Element) => Stop | void,
): Stop {
  if (!moves()) return NOTHING;
  const until = performance.now() + ARRIVES_WITHIN;
  const pieceOn = piece ? `[data-piece="${piece}"]` : '[data-piece]';
  let frame = 0;
  let stop: Stop | void;
  const look = () => {
    const picture = squareOf(board, square)?.querySelector(`${pieceOn} > *`);
    if (picture) stop = then(picture);
    else if (performance.now() < until) frame = requestAnimationFrame(look);
  };
  look();
  return () => {
    cancelAnimationFrame(frame);
    stop?.();
  };
}

/**
 * The colour on a square comes up softly, a little stronger than it stays, when the piece has
 * arrived there (`piece`: 'wR'), or at once where none is expected.
 */
export function flash(board: Element, square: string, piece: string | null = null): Stop {
  const tone = squareOf(board, square)?.querySelector('[data-tone]');
  const comes = play(tone, [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0.8 }], {
    duration: 320,
    easing: 'ease-out',
  });
  if (!comes || !piece) return NOTHING;
  comes.pause();
  // A piece that does not come, on a page that is busy say, keeps the colour waiting no longer.
  const timer = window.setTimeout(() => comes.play(), ARRIVES_WITHIN);
  const stop = whenThere(board, square, piece, () => {
    window.clearTimeout(timer);
    comes.play();
  });
  return () => {
    window.clearTimeout(timer);
    stop();
    comes.cancel();
  };
}

/** The foot of a piece: what it turns on. */
const FOOT = '50% 88%';

/** A piece that has made a wrong move shakes its head, once it has arrived. `piece`: 'wR'. */
export function shakeHead(board: Element, square: string, piece: string): Stop {
  return whenThere(board, square, piece, (picture) => {
    play(
      picture,
      [0, -7, 6, -3.5, 0].map((turn) => ({
        transform: `rotate(${turn}deg)`,
        transformOrigin: FOOT,
      })),
      { duration: 320, delay: 40, easing: 'ease-in-out' },
    );
  });
}

/** The king that is mated tips over a little, when the piece that mates has arrived. */
export function tipKing(
  board: Element,
  king: string,
  by: { square: string; piece: string } | null = null,
): Stop {
  const tip = () => {
    const picture = squareOf(board, king)?.querySelector('[data-piece] > *');
    play(
      picture,
      [
        { transform: 'rotate(0deg)', transformOrigin: FOOT, easing: 'ease-in' },
        { transform: 'rotate(13deg)', transformOrigin: FOOT, offset: 0.35, easing: 'ease-out' },
        { transform: 'rotate(10deg)', transformOrigin: FOOT, offset: 0.62, easing: EASE.both },
        { transform: 'rotate(0deg)', transformOrigin: FOOT },
      ],
      { duration: 600, delay: 60 },
    );
  };
  if (!by) {
    tip();
    return NOTHING;
  }
  return whenThere(board, by.square, by.piece, tip);
}

export interface Splinter {
  /** How far it flies, in squares. */
  x: number;
  y: number;
  turn: number;
  /** Of the dark or the light wood, or a star. */
  kind: 'dark' | 'light' | 'star';
}

/** Six of them, all round and none like the other. `chance` gives a number from 0 up to 1. */
export function splinters(chance: () => number): Splinter[] {
  const kinds = ['light', 'star', 'dark', 'light', 'star', 'dark'] as const;
  const start = chance() * 60;
  return kinds.map((kind, place) => {
    const angle = ((start + place * 60 + (chance() - 0.5) * 26) * Math.PI) / 180;
    const far = 0.95 + 0.45 * chance();
    return {
      kind,
      x: Math.cos(angle) * far,
      y: Math.sin(angle) * far,
      turn: Math.round((chance() - 0.5) * 300),
    };
  });
}

/**
 * The end of a puzzle: a ring of light from the square of the last move and, for one that was
 * solved, a few splinters and stars. All of it is over in 0.6 s.
 */
export function shine(
  board: Element,
  { square, piece, isWon }: { square: string; piece: string; isWon: boolean },
  chance: () => number = Math.random,
): Stop {
  return whenThere(board, square, piece, () => {
    const on = squareOf(board, square);
    const whole = on?.closest<HTMLElement>('[role="group"]');
    if (!on || !whole) return;
    const [from, all] = [on.getBoundingClientRect(), whole.getBoundingClientRect()];
    const layer = document.createElement('div');
    layer.className = styles.layer;
    layer.setAttribute('aria-hidden', 'true');
    const spot = document.createElement('div');
    spot.className = styles.spot;
    spot.style.left = `${from.left - all.left}px`;
    spot.style.top = `${from.top - all.top}px`;
    spot.style.width = spot.style.height = `${from.width}px`;
    layer.append(spot);
    whole.append(layer);

    const add = (className: string) =>
      spot.appendChild(document.createElement('i')).classList.add(className);
    add(styles.ring);
    play(
      spot.lastElementChild,
      [
        { transform: 'scale(0.3)', opacity: 0 },
        { transform: 'scale(0.75)', opacity: 1, offset: 0.25 },
        { transform: 'scale(1.5)', opacity: 0 },
      ],
      { duration: 560, flow: 'cubic-bezier(0.2, 0.6, 0.4, 1)', fill: 'both' },
    );
    for (const { x, y, turn, kind } of isWon ? splinters(chance) : []) {
      add(styles[kind]);
      const go = (part: number) =>
        `translate(${x * part * from.width}px, ${(y * part + 0.25 * part * part) * from.width}px) rotate(${turn * part}deg)`;
      play(
        spot.lastElementChild,
        [
          { transform: `${go(0.3)} scale(0.6)`, opacity: 0 },
          { transform: `${go(0.62)} scale(1)`, opacity: 1, offset: 0.3 },
          { transform: `${go(0.88)} scale(1)`, opacity: 1, offset: 0.62 },
          { transform: `${go(1)} scale(0.7)`, opacity: 0 },
        ],
        { duration: 600, flow: 'cubic-bezier(0.15, 0.7, 0.5, 1)', fill: 'both' },
      );
    }
    const timer = window.setTimeout(() => layer.remove(), 620);
    return () => {
      window.clearTimeout(timer);
      layer.remove();
    };
  });
}

/** When the piece on a square of the board as it is seen comes, in ms: in a wave to the right and down. */
export function comesAt(column: number, row: number): number {
  return Math.round((column + row) * 11);
}
export const COMES_IN = 170;

/** The pieces of a new board are set up in a quick wave. */
export function setUp(board: Element): void {
  board.querySelectorAll('[data-square]').forEach((square, place) => {
    play(
      square.querySelector('[data-piece] > *'),
      [
        { transform: 'translateY(-16%) scale(0.94)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: COMES_IN, delay: comesAt(place % 8, Math.floor(place / 8)), fill: 'backwards' },
    );
  });
}
