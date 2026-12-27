// The state of the puzzles page, apart from the screen: which puzzle is on the board, how it
// stands, the learner's figures, and the order of things that take time. It picks puzzles,
// records each result once, and keeps the puzzle on the board for a reload (session.ts).
//
//     const trainer = createTrainer({ onMove: (move) => playSound(soundFor(move)) });
//     trainer.open('fork');                    // when the page opens and when the theme changes
//     trainer.dispatch({ type: 'hint' });      // everything solver.ts knows; false: refused
//     trainer.next();                          // after the end, and after a failure
//
// The source 'mistakes' is the learner's own games (./mistakes/source.ts). It picks and records by
// itself: the rating and the row of solved puzzles stay as they are.
//
// A screen reads it with `useSyncExternalStore(trainer.subscribe, trainer.getState)` and sends
// `step` when `waitsForStep` says so. A new object comes with every change and only then.
import type { MoveResult } from '@/chess';
import { hasReturned } from '@/lib/returning';
import { A_DAY } from '@/mistakes/plan';
import { type Mistake, type PuzzleProfile, db, isWaiting } from '@/storage';
import { limitForMore, mistakeRow, nextMistake, noteResult } from './mistakes/source';
import { nextPuzzle } from './picker';
import { type FileSource, type Puzzle, type PuzzleSource, loadPuzzleIndex } from './puzzleData';
import { type PuzzleResult, recordResult } from './rating';
import { forgetPuzzle, keepPuzzle, keptPuzzle } from './session';
import {
  type SolverEvent,
  type SolverState,
  asNewTry,
  isOver,
  movePlayed,
  resumePuzzle,
  solve,
  startPuzzle,
} from './solver';

export interface TrainerState {
  /**
   * `loading`: a puzzle is being picked; the one before it, if any, stays in `solver`.
   * `empty`: every puzzle of the source has been attempted, or no mistake waits for today.
   * `failed`: the files did not load.
   */
  readonly status: 'loading' | 'ready' | 'empty' | 'failed';
  readonly source: PuzzleSource;
  /** Of the learner's mistakes: those of one game alone, and how many the day has. */
  readonly game: string | null;
  readonly limit: number;
  /** The puzzle on the board. */
  readonly solver: SolverState | null;
  /** The learner's figures; null until they have been read. */
  readonly profile: PuzzleProfile | null;
  /** By how much the puzzle on the board has moved the rating; null before that. */
  readonly change: number | null;
  /**
   * Of a mistake of the learner's own, once it has its result: when it comes back, and whether it
   * has counted as one more solved puzzle.
   */
  readonly noted: { row: Mistake; counts: boolean } | null;
}

export interface Trainer {
  getState(): TrainerState;
  /** Calls `listener` after every change. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Puts a puzzle of this source on the board. Does nothing when the source is open. */
  open(source: PuzzleSource, game?: string | null): void;
  /** Whether the event meant something: a move the trainer refuses goes back. */
  dispatch(event: SolverEvent): boolean;
  /** Another puzzle of the same source. Does nothing before the puzzle has ended. */
  next(): void;
  /** Ten more of the learner's mistakes than the day has. */
  more(): void;
}

export interface TrainerOptions {
  /** Told of each move that has come onto the board: for its sound. */
  onMove?: (move: MoveResult) => void;
  /** For tests. */
  pick?: (from: {
    source: FileSource;
    rating: number;
    used: ReadonlySet<string>;
  }) => Promise<Puzzle | null>;
  /** For tests. */
  now?: () => number;
  /** For tests. */
  hasReturned?: () => boolean;
}

function areSame(one: PuzzleProfile | null, other: PuzzleProfile): boolean {
  const names = Object.keys(other) as (keyof PuzzleProfile)[];
  return one !== null && names.every((name) => one[name] === other[name]);
}

export function createTrainer({
  onMove,
  pick = async (from) => nextPuzzle({ index: await loadPuzzleIndex(), ...from }),
  now = Date.now,
  hasReturned: isBack = hasReturned,
}: TrainerOptions = {}): Trainer {
  let state: TrainerState = {
    status: 'loading',
    source: 'mixed',
    game: null,
    limit: A_DAY,
    solver: null,
    profile: null,
    change: null,
    noted: null,
  };
  let isOpen = false;
  const listeners = new Set<() => void>();
  // Picks are numbered: only the last one that was asked for reaches the board.
  let picks = 0;
  // Settles when every result so far is saved. The next pick reads what it leaves.
  let saving: Promise<void> = Promise.resolve();

  function set(patch: Partial<TrainerState>): void {
    state = { ...state, ...patch };
    for (const listener of [...listeners]) listener();
  }

  function keep(): void {
    const { source, game, solver, change } = state;
    if (!solver) return;
    const { puzzle, hinted, result, isPractice, phase } = solver;
    const end = phase === 'solved' || phase === 'shown' ? phase : null;
    keepPuzzle({ source, ...(game && { game }), puzzle, hinted, result, end, isPractice, change });
  }

  function fromBefore(source: PuzzleSource, used: ReadonlySet<string>) {
    const kept = keptPuzzle();
    if (kept?.source !== source || (kept.game ?? null) !== state.game) return null;
    // Another tab may have asked it since, or put it away. And one that had its result, on the day
    // before say, may be due again: then it is asked as any other, and that try counts.
    const row = source === 'mistakes' ? mistakeRow(kept.puzzle.id) : null;
    if (row && isWaiting(row, now()) === (kept.result !== null)) return null;
    if (kept.end ? !isBack() : !kept.result && used.has(kept.puzzle.id)) return null;
    try {
      return { solver: resumePuzzle(kept.puzzle, kept), change: kept.change };
    } catch {
      return null;
    }
  }

  async function pickPuzzle(): Promise<void> {
    const mine = (picks += 1);
    const { source, game, limit, solver: last } = state;
    set({ status: 'loading' });
    try {
      await saving;
      const [profile, used] = await Promise.all([db.puzzles.profile(), db.puzzles.attemptedIds()]);
      if (mine !== picks) return;
      set({ profile });
      const before = last ? null : fromBefore(source, used);
      if (before) {
        set({ status: 'ready', ...before });
        return;
      }
      if (source === 'mistakes') {
        const solver = nextMistake(game, limit, now());
        set({
          change: null,
          noted: null,
          ...(solver ? { status: 'ready', solver } : { status: 'empty' }),
        });
        if (solver) keep();
        else forgetPuzzle();
        return;
      }
      if (last) used.add(last.puzzle.id);
      const puzzle = await pick({ source, rating: profile.rating, used });
      if (mine !== picks) return;
      if (puzzle) {
        set({ status: 'ready', solver: startPuzzle(puzzle), change: null, noted: null });
        keep();
      } else {
        set({ status: 'empty' });
        forgetPuzzle();
      }
    } catch {
      if (mine === picks) set({ status: 'failed' });
    }
  }

  /** The figures as they are saved. When they are the ones that are shown, that is no news. */
  function show(puzzle: Puzzle, profile: PuzzleProfile, change: number | null): void {
    const isOnBoard = state.solver?.puzzle === puzzle;
    if (areSame(state.profile, profile) && (!isOnBoard || state.change === change)) return;
    if (isOnBoard) {
      set({ profile, change });
      keep();
    } else {
      set({ profile });
    }
  }

  async function record(puzzle: Puzzle, result: PuzzleResult): Promise<void> {
    // Read again: another tab may have changed the figures, or have had this very puzzle.
    const [saved, earlier] = await Promise.all([
      db.puzzles.profile(),
      db.puzzles.attempt(puzzle.id),
    ]);
    if (earlier) {
      show(puzzle, saved, null);
      return;
    }
    const { profile, attempt, change } = recordResult(saved, puzzle, result, now());
    show(puzzle, profile, change);
    await Promise.all([db.puzzles.saveProfile(profile), db.puzzles.putAttempt(attempt)]);
  }

  /** One more puzzle is solved, and nothing else has changed. */
  async function countOne(): Promise<void> {
    const saved = await db.puzzles.profile();
    const profile = { ...saved, solved: saved.solved + 1 };
    if (!areSame(state.profile, profile)) set({ profile });
    await db.puzzles.saveProfile(profile);
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    open(source, game = null) {
      if (isOpen && source === state.source && game === state.game) return;
      isOpen = true;
      set({ source, game, solver: null, change: null, noted: null });
      void pickPuzzle();
    },
    dispatch(event) {
      const { status, solver, profile } = state;
      if (status !== 'ready' || !solver) return false;
      let after = solve(solver, event);
      if (after === solver) return false;
      // The page was open overnight: the puzzle is due again, and this is no practice.
      const row = event.type === 'retry' && solver.puzzle.own && mistakeRow(solver.puzzle.id);
      const isAnew = !!row && isWaiting(row, now());
      if (isAnew) after = asNewTry(after);
      const result = solver.result ? null : after.result;
      const move = movePlayed(solver, after);
      if (after.puzzle.own) {
        const noted = result && noteResult(after.puzzle.id, result, now());
        const counted = noted?.counts && profile && { ...profile, solved: profile.solved + 1 };
        set({
          solver: after,
          ...(isAnew && { noted: null }),
          ...(noted && { noted }),
          ...(counted && { profile: counted }),
        });
        keep();
        if (move) onMove?.(move);
        if (noted?.counts) saving = saving.then(countOne);
        return true;
      }
      // What the result brings comes with it, so that the first thing Tai says about it is the
      // right one: a new level is not known only after a look into the storage.
      const brings = result && profile && recordResult(profile, after.puzzle, result, now());
      set({ solver: after, ...(brings && { profile: brings.profile, change: brings.change }) });
      keep();
      if (move) onMove?.(move);
      if (result) saving = saving.then(() => record(after.puzzle, result));
      return true;
    },
    next() {
      const { status, solver } = state;
      if (status === 'loading' || (status === 'ready' && solver && !isOver(solver))) return;
      void pickPuzzle();
    },
    more() {
      set({ limit: limitForMore(now()) });
      this.next();
    },
  };
}
