// The board page for developers (/en/dev/board/, /ru/dev/board/): the whole board kit at
// work, in the layout every board screen uses. Both sides can be moved on the board; the
// game is a tree, shown in the move list, that the buttons and the arrow keys step
// through; the engine analyses the current position when it is switched on. The game
// starts from the usual position, or from the one given as `?fen=…` in the address.
//
// With `&dests=free` the position is taken as it is, legal or not, and every piece moves
// in its plain way with no thought for check or turns. That shows a board without kings
// at work, as the lessons use it. There is no game then, and no engine: the engine ends
// its program on a position that is not legal. `&movable=none`, `white` or `black` gives
// a board that is only shown, or one on which a single side can be moved. `&list=mainline`
// shows the move list as a game against the computer or a review has it: the main line
// in two columns, without variations. With `&select=on` a click or a tap on a square
// marks it, as in a lesson that asks for squares: together with `&movable=none` that is
// the board of such a lesson, under which the page scrolls when a finger swipes over it.
//
// The words of this page are plain English in both languages: it is a tool, not a page
// for learners. The parts of the board kit speak the language of the page.
import { RotateCcw, Star, Trash2 } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Board,
  BoardLayout,
  EngineLines,
  EvalBar,
  GameNav,
  LabelBadge,
  MoveList,
  PlayerBar,
  playSound,
  soundFor,
  useGameTree,
  type BoardArrow,
  type BoardMove,
  type BoardProps,
  type SquareTone,
} from '@/board';
import {
  GameTree,
  LABELS,
  endingOnBoard,
  materialBalance,
  normalizeFen,
  pieceAt,
  positionStatus,
  START_FEN,
  validateFen,
  type Label,
  type PieceSymbol,
  type Square,
} from '@/chess';
import { useAnalysis, type Score } from '@/engine';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import { AppShell, Button, Toggle } from '@/ui';
import styles from './BoardDemo.module.css';

/** How deep the engine looks at a position on this page. */
const ENGINE_DEPTH = 16;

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

/**
 * What the address asks for: a position, whether its pieces move freely, who may move
 * them, how the moves are listed, and whether a click on a square marks it.
 */
function readAddress(): {
  fen: string;
  free: boolean;
  movable: Movable;
  list: 'mainline' | 'tree';
  select: boolean;
} {
  const params = new URLSearchParams(window.location.search);
  const text = params.get('fen')?.trim() || START_FEN;
  const free = params.get('dests') === 'free';
  return {
    // A legal position is written the way the chess core writes it. Anything else, and
    // every board whose pieces move freely, is shown as it came.
    fen: free ? text : (normalizeFen(text) ?? text),
    free,
    movable: MOVABLE.find((value) => value === params.get('movable')) ?? 'both',
    list: params.get('list') === 'mainline' ? 'mainline' : 'tree',
    select: params.get('select') === 'on',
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

/** Every label there is, in the order of the design document. */
const ALL_LABELS = Object.keys(LABELS) as Label[];

function Demo() {
  const { t } = useI18n();
  const [settings] = useSettings();
  const [start] = useState(readAddress);

  // The game, when the position in the address is one a game can start from. A board
  // whose pieces move freely has no game: only where its pieces stand now.
  const [firstGame] = useState(() => GameTree.fromFen(start.fen));
  const game = useGameTree(firstGame);
  const [drill, setDrill] = useState<{ fen: string; lastMove: BoardProps['lastMove'] }>({
    fen: start.fen,
    lastMove: null,
  });
  const fen = start.free ? drill.fen : game.fen;
  const lastMove = start.free ? drill.lastMove : game.lastMove;

  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [samples, setSamples] = useState(false);
  const [engineOn, setEngineOn] = useState(false);
  // The squares that were clicked or tapped, where the address asks for that.
  const [picked, setPicked] = useState<Square[]>([]);

  const [placement, ...otherFields] = fen.split(/\s+/);
  const dests = useMemo(() => (start.free ? freeDests(placement) : undefined), [start, placement]);
  const validity = validateFen(fen);
  const status = positionStatus(fen);

  // Whether there is a game: a legal position, played by the rules of chess.
  const playable = validity.ok && !start.free;

  // The engine ends its program on a position that is not legal. It is switched on only
  // for a position that passed `validateFen`, and is given that position as the chess
  // core writes it, never as it came.
  const analysing = engineOn && playable;
  const engineFen = analysing ? normalizeFen(fen) : null;
  const analysis = useAnalysis(engineFen, {
    enabled: engineFen !== null,
    multipv: settings.analysisLines,
    depth: ENGINE_DEPTH,
  });

  // The evaluation bar shows the last score until the next one is there: a search that
  // has just begun has no line yet, and the bar would go to the middle and back.
  const found = analysis.lines[0]?.score ?? null;
  const [score, setScore] = useState<Score | null>(null);
  if (!analysing) {
    if (score !== null) setScore(null);
  } else if (found !== null && found !== score) {
    setScore(found);
  }
  // Where the game is over the engine has no line; the bar shows who has won.
  let result: 'white' | 'black' | 'draw' | undefined;
  if (status.isCheckmate) result = status.turn === 'w' ? 'black' : 'white';
  else if (status.isStalemate) result = 'draw';

  function play(move: BoardMove): boolean {
    if (start.free) {
      playSound(pieceAt(fen, move.to) ? 'capture' : 'move');
      setDrill({
        fen: [movePiece(placement, move), ...otherFields].join(' '),
        lastMove: { from: move.from, to: move.to },
      });
      return true;
    }
    const played = game.play(move);
    if (!played?.move) return false;
    playSound(soundFor(played.move));
    return true;
  }

  /** Plays the first moves of a line of the engine, as far as the move that was clicked. */
  function playLine(moves: string[]): void {
    let last = null;
    for (const move of moves) {
      const played = game.play(move);
      if (!played) break;
      last = played;
    }
    if (last?.move) playSound(soundFor(last.move));
  }

  function stepForward(): void {
    const [next] = game.node.children;
    const move = next === undefined ? null : game.tree.get(next).move;
    if (move) playSound(soundFor(move));
    game.next();
  }

  function startAgain(): void {
    if (start.free) setDrill({ fen: start.fen, lastMove: null });
    else game.reset();
    setPicked([]);
  }

  /** Marks a square, or takes its mark off. */
  function pick(square: Square): void {
    setPicked((squares) =>
      squares.includes(square) ? squares.filter((other) => other !== square) : [...squares, square],
    );
  }

  const tones = useMemo(() => {
    const all: Partial<Record<Square, SquareTone>> = samples ? { ...SAMPLE_TONES } : {};
    for (const square of picked) all[square] = 'target';
    return all;
  }, [samples, picked]);

  let statusText = status.turn === 'w' ? 'White to move' : 'Black to move';
  if (status.isCheckmate) statusText = 'Checkmate';
  else if (status.isStalemate) statusText = 'Stalemate';
  else if (status.inCheck) statusText += ', in check';

  // Each side's bar: how far ahead in material the side is, and whether it is to move.
  // Nobody is to move once the game is over, or where there are no turns.
  const balance = materialBalance(fen);
  const toMove = playable && status.legalMoveCount > 0 ? status.turn : null;
  const playerBar = (color: 'white' | 'black') => (
    <PlayerBar
      name={color === 'white' ? 'White' : 'Black'}
      color={color}
      advantage={color === 'white' ? balance : -balance}
      active={toMove === (color === 'white' ? 'w' : 'b')}
    />
  );
  const top = orientation === 'white' ? 'black' : 'white';

  // With the samples on, the moves of the main line get one label after the other.
  const sampleLabels = samples
    ? new Map(
        game.tree
          .mainline()
          .map((node, index) => [node.id, ALL_LABELS[index % ALL_LABELS.length]] as const),
      )
    : undefined;

  return (
    <BoardLayout
      above={playerBar(top)}
      below={playerBar(orientation)}
      // The bar keeps its place while the engine is off, and is empty then. A bar that came
      // and went with the engine would move the board, and the switch that was just
      // pressed, each time. Where the engine cannot be used there is no bar at all.
      evalBar={
        playable ? (
          <EvalBar
            score={analysing ? score : null}
            orientation={orientation}
            result={analysing ? result : undefined}
          />
        ) : undefined
      }
      board={
        <Board
          fen={fen}
          orientation={orientation}
          movable={start.movable}
          dests={dests}
          onMove={play}
          lastMove={lastMove}
          arrows={samples ? SAMPLE_ARROWS : undefined}
          squareTones={tones}
          badges={samples ? SAMPLE_BADGES : undefined}
          ending={endingOnBoard(fen)}
          markers={samples ? SAMPLE_MARKERS : undefined}
          onSquareClick={start.select ? pick : undefined}
        />
      }
      side={
        <div className={styles.panel}>
          <h1 className={styles.title}>Board demo</h1>

          <section className={styles.engine}>
            <Toggle
              checked={analysing}
              onChange={setEngineOn}
              label="Engine"
              disabled={!playable}
            />
            <EngineLines
              analysis={analysis}
              fen={engineFen ?? fen}
              onPlay={playLine}
              multipv={settings.analysisLines}
            />
          </section>

          {playable && (
            <div className={styles.moves}>
              {game.tree.mainline().length === 0 && (
                <p className={styles.hint}>The moves of the game will be listed here.</p>
              )}
              <MoveList
                tree={game.tree}
                currentId={game.currentId}
                onSelect={game.goTo}
                labels={sampleLabels}
                mode={start.list}
              />
            </div>
          )}

          <div className={styles.nav}>
            <GameNav
              onFirst={game.first}
              onPrev={game.prev}
              onNext={stepForward}
              onLast={game.last}
              onFlip={() => setOrientation(orientation === 'white' ? 'black' : 'white')}
              canPrev={playable && game.node.parentId !== null}
              canNext={playable && game.node.children.length > 0}
              keyboard
            />
          </div>

          <div className={styles.buttons}>
            {playable && (
              <Button
                size="sm"
                icon={<Trash2 />}
                onClick={() => game.remove()}
                disabled={game.node.parentId === null}
              >
                Delete from here
              </Button>
            )}
            <Button size="sm" icon={<RotateCcw />} onClick={startAgain}>
              Start again
            </Button>
          </div>

          <dl className={styles.facts}>
            <dt>Position</dt>
            <dd>
              <code data-testid="fen">{fen}</code>
            </dd>
            {playable && (
              <>
                <dt>Status</dt>
                <dd data-testid="status">{statusText}</dd>
              </>
            )}
            {start.select && (
              <>
                <dt>Selected</dt>
                <dd data-testid="selected">{picked.join(' ') || 'no square yet'}</dd>
              </>
            )}
          </dl>
          {!playable && (
            <p className={styles.note} data-testid="note">
              {start.free
                ? 'The pieces move freely: there are no turns and no check, so there is no game to list and nothing for the engine to analyse.'
                : `This is not a legal position, so nothing can be moved and the engine stays off. ${validity.ok ? '' : validity.error}`}
            </p>
          )}

          <Toggle checked={samples} onChange={setSamples} label="Samples" />
          {samples && (
            <ul className={styles.legend} data-testid="label-samples">
              {ALL_LABELS.map((label) => (
                <li key={label}>
                  <span className={styles.legendBadge} aria-hidden="true">
                    <LabelBadge label={label} />
                  </span>
                  {t.board.labels[label]}
                </li>
              ))}
            </ul>
          )}

          <details className={styles.about}>
            <summary>About this page</summary>
            <p>
              Both sides can be moved, by clicks or by dragging. The right mouse button marks a
              square or draws an arrow: orange, green with Shift, red with Ctrl, blue with Alt.
            </p>
            <p>
              The arrow keys step through the game: Left and Right by one move, Up to the start,
              Down to the end. F turns the board round. &ldquo;Samples&rdquo; shows what else a
              board can carry: arrows, square tones, badges and markers, and labels in the move
              list.
            </p>
            <p>
              The address takes a position as <code>?fen=…</code>, <code>&amp;dests=free</code> to
              move the pieces of any board freely, <code>&amp;movable=none</code>,{' '}
              <code>white</code> or <code>black</code>, <code>&amp;list=mainline</code> for a move
              list in two columns without variations, and <code>&amp;select=on</code> to mark the
              squares that are clicked or tapped.
            </p>
          </details>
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
