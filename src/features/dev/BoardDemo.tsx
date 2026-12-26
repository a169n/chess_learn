// The board page for developers (/en/dev/board/, /ru/dev/board/): a board on which both
// sides can be moved, in the layout every board screen uses. It starts from the start
// position, or from the one given as `?fen=…` in the address.
//
// With `&dests=free` the position is taken as it is, legal or not, and every piece moves
// in its plain way with no thought for check or turns. That shows a board without kings
// at work, as the lessons use it. `&movable=none`, `white` or `black` gives a board that
// is only shown, or one on which a single side can be moved.
//
// The words of this page are plain English in both languages: it is a tool, not a page
// for learners. The board itself speaks the language of the page.
import { FlipVertical2, RotateCcw, Star } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Board,
  BoardLayout,
  playSound,
  soundFor,
  type BoardArrow,
  type BoardMove,
  type BoardProps,
  type SquareTone,
} from '@/board';
import {
  applyMove,
  normalizeFen,
  pieceAt,
  positionStatus,
  START_FEN,
  validateFen,
  type Label,
  type PieceSymbol,
  type Square,
} from '@/chess';
import type { Lang } from '@/i18n/config';
import { AppShell, Button, Toggle } from '@/ui';
import styles from './BoardDemo.module.css';

const FILES = 'abcdefgh';
/** The 64 squares, from a8 along each rank down to h1: the order FEN lists them in. */
const SQUARES: Square[] = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) =>
  [...FILES].map((file) => `${file}${rank}`),
);

const STRAIGHT = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const DIAGONAL = [
  [1, 1],
  [1, -1],
  [-1, -1],
  [-1, 1],
];
const JUMPS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

/**
 * Where every piece on a board can go when only the way the pieces move counts: a rook,
 * a bishop and a queen slide until something is in their way, a knight jumps, a king
 * steps, a pawn goes forward and takes diagonally. A piece of the other colour can be
 * taken. There is no check, no turn, no castling and no en passant.
 */
function freeDests(placement: string): Map<Square, Square[]> {
  const dests = new Map<Square, Square[]>();
  for (const from of SQUARES) {
    const piece = pieceAt(placement, from);
    if (!piece) continue;
    const file = FILES.indexOf(from[0]);
    const rank = Number(from[1]);
    const targets: Square[] = [];

    /** Looks at the square that many files and ranks away. True when the way goes on beyond it. */
    const look = (files: number, ranks: number, how: 'move' | 'take' | 'both'): boolean => {
      const to = `${FILES[file + files] ?? ''}${rank + ranks}`;
      if (!SQUARES.includes(to)) return false;
      const there = pieceAt(placement, to);
      if (there ? how !== 'move' && there.color !== piece.color : how !== 'take') targets.push(to);
      return !there;
    };
    const slide = (directions: number[][], far: boolean) => {
      for (const [files, ranks] of directions) {
        for (let steps = 1; look(files * steps, ranks * steps, 'both') && far; steps++);
      }
    };

    if (piece.type === 'r' || piece.type === 'q') slide(STRAIGHT, true);
    if (piece.type === 'b' || piece.type === 'q') slide(DIAGONAL, true);
    if (piece.type === 'k') slide([...STRAIGHT, ...DIAGONAL], false);
    if (piece.type === 'n') slide(JUMPS, false);
    if (piece.type === 'p') {
      const forward = piece.color === 'w' ? 1 : -1;
      const firstRank = piece.color === 'w' ? 2 : 7;
      if (look(0, forward, 'move') && rank === firstRank) look(0, 2 * forward, 'move');
      look(-1, forward, 'take');
      look(1, forward, 'take');
    }
    dests.set(from, targets);
  }
  return dests;
}

/** The placement after a piece has gone from one square to another, as a FEN field. */
function movePiece(placement: string, move: BoardMove): string {
  const letterOn = (square: Square): string => {
    const piece = pieceAt(placement, square === move.to ? move.from : square);
    if (!piece || square === move.from) return '';
    const type: PieceSymbol = square === move.to && move.promotion ? move.promotion : piece.type;
    return piece.color === 'w' ? type.toUpperCase() : type;
  };
  const ranks: string[] = [];
  for (let start = 0; start < 64; start += 8) {
    const letters = SQUARES.slice(start, start + 8).map(letterOn);
    // Each run of empty squares is written as its length.
    ranks.push(
      letters
        .map((letter) => letter || '1')
        .join('')
        .replace(/1+/g, (run) => String(run.length)),
    );
  }
  return ranks.join('/');
}

type Movable = NonNullable<BoardProps['movable']>;
const MOVABLE: Movable[] = ['none', 'white', 'black', 'both'];

/** What the address asks for: a position, whether its pieces move freely, and who may move them. */
function readAddress(): { fen: string; free: boolean; movable: Movable } {
  const params = new URLSearchParams(window.location.search);
  const text = params.get('fen')?.trim() || START_FEN;
  const free = params.get('dests') === 'free';
  return {
    // A legal position is written the way the chess core writes it. Anything else, and
    // every board whose pieces move freely, is shown as it came.
    fen: free ? text : (normalizeFen(text) ?? text),
    free,
    movable: MOVABLE.find((value) => value === params.get('movable')) ?? 'both',
  };
}

const SAMPLE_ARROWS: BoardArrow[] = [
  { from: 'e2', to: 'e4', tone: 'best' },
  { from: 'g1', to: 'f3', tone: 'hint' },
  { from: 'd8', to: 'h4', tone: 'threat' },
  { from: 'b8', to: 'c6', tone: 'info' },
  { from: 'a2', to: 'a4', tone: 'played' },
];

const SAMPLE_TONES: Partial<Record<Square, SquareTone>> = {
  c5: 'hint',
  d5: 'target',
  e5: 'correct',
  f5: 'wrong',
};

const SAMPLE_BADGES: Partial<Record<Square, Label>> = {
  a8: 'superb',
  b8: 'strong',
  c8: 'best',
  d8: 'excellent',
  e8: 'good',
  f8: 'theory',
  g8: 'forced',
  h8: 'inaccuracy',
  a1: 'mistake',
  b1: 'blunder',
  h6: 'missed',
};

const SAMPLE_MARKERS: Partial<Record<Square, ReactNode>> = {
  b3: <Star className={styles.star} data-testid="sample-marker" aria-hidden="true" />,
  g3: <Star className={styles.star} data-testid="sample-marker" aria-hidden="true" />,
};

function Demo() {
  const [start] = useState(readAddress);
  const [fen, setFen] = useState(start.fen);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [samples, setSamples] = useState(false);

  const [placement, ...otherFields] = fen.split(/\s+/);
  const dests = useMemo(() => (start.free ? freeDests(placement) : undefined), [start, placement]);
  const validity = validateFen(fen);
  const status = positionStatus(fen);

  function play(move: BoardMove): boolean {
    if (start.free) {
      playSound(pieceAt(fen, move.to) ? 'capture' : 'move');
      setFen([movePiece(placement, move), ...otherFields].join(' '));
      setLastMove({ from: move.from, to: move.to });
      return true;
    }
    const result = applyMove(fen, move);
    if (!result) return false;
    playSound(soundFor(result));
    setFen(result.fen);
    setLastMove({ from: result.from, to: result.to });
    return true;
  }

  function startAgain(): void {
    setFen(start.fen);
    setLastMove(null);
  }

  let statusText = status.turn === 'w' ? 'White to move' : 'Black to move';
  if (status.isCheckmate) statusText = 'Checkmate';
  else if (status.isStalemate) statusText = 'Stalemate';
  else if (status.inCheck) statusText += ', in check';

  const top = orientation === 'white' ? 'Black' : 'White';
  const bottom = orientation === 'white' ? 'White' : 'Black';

  return (
    <BoardLayout
      above={<p className={styles.bar}>{top}</p>}
      below={<p className={styles.bar}>{bottom}</p>}
      board={
        <Board
          fen={fen}
          orientation={orientation}
          movable={start.movable}
          dests={dests}
          onMove={play}
          lastMove={lastMove}
          arrows={samples ? SAMPLE_ARROWS : undefined}
          squareTones={samples ? SAMPLE_TONES : undefined}
          badges={samples ? SAMPLE_BADGES : undefined}
          markers={samples ? SAMPLE_MARKERS : undefined}
        />
      }
      side={
        <div className={styles.panel}>
          <h1>Board demo</h1>
          <p>
            Both sides can be moved, by clicks or by dragging. The right mouse button marks a square
            or draws an arrow: orange, green with Shift, red with Ctrl, blue with Alt.
          </p>
          <p>
            The address takes a position as <code>?fen=…</code>, <code>&amp;dests=free</code> to
            move the pieces of any board freely, and <code>&amp;movable=none</code>,{' '}
            <code>white</code> or <code>black</code>.
          </p>
          <dl className={styles.facts}>
            <dt>Position</dt>
            <dd>
              <code data-testid="fen">{fen}</code>
            </dd>
            {validity.ok && (
              <>
                <dt>Status</dt>
                <dd data-testid="status">{statusText}</dd>
              </>
            )}
          </dl>
          {!validity.ok && (
            <p className={styles.note} data-testid="note">
              {start.free
                ? 'The pieces move freely: there are no turns and no check.'
                : `This is not a legal position, so nothing can be moved. ${validity.error}`}
            </p>
          )}
          <div className={styles.buttons}>
            <Button
              icon={<FlipVertical2 />}
              onClick={() => setOrientation(orientation === 'white' ? 'black' : 'white')}
            >
              Flip board
            </Button>
            <Button icon={<RotateCcw />} onClick={startAgain}>
              Start again
            </Button>
          </div>
          <Toggle
            checked={samples}
            onChange={setSamples}
            label="Samples: arrows, square tones, badges, markers"
          />
        </div>
      }
    />
  );
}

/** The page component: the demo inside the site's shell, which every page component has. */
export function BoardDemo({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <Demo />
    </AppShell>
  );
}
