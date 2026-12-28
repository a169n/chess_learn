import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { applyMove } from '@/chess';
import { getDict } from '@/i18n';
import { mistake, TO_SOLVE } from '@/mistakes/testing';
import { DEFAULT_PUZZLE_PROFILE, type Mistake, db, mistakeBook, replaceMistakes } from '@/storage';
import { levelReached } from '../level';
import { momentOf } from '../moments';
import {
  type SolverEvent,
  type SolverState,
  isPastEnd,
  positionOf,
  solve,
  startPuzzle,
  waitsForStep,
} from '../solver';
import { type TrainerState, createTrainer } from '../trainer';
import { puzzleOfRow } from './source';
import type { Reply } from './useReply';
import { type Telling, mistakeText, restOf } from './words';

const DAY = 86_400_000;
/** An afternoon, by the learner's clock. */
const NOW = new Date(2026, 11, 27, 15).getTime();
const RIGHT = { from: 'a1', to: 'a7' };
const NEAR = { from: 'a1', to: 'a6' };
const WRONG = { from: 'g1', to: 'h1' };
const OLD = { from: 'g1', to: 'f1' };
const move = (what: typeof RIGHT): SolverEvent => ({ type: 'move', move: what });
const STEP: SolverEvent = { type: 'step' };

const keep = (...rows: Mistake[]) => replaceMistakes({ rows, looked: [], gone: {} });
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

beforeEach(async () => {
  sessionStorage.clear();
  localStorage.clear();
  replaceMistakes(null);
  await db.clear();
});
afterEach(() => vi.restoreAllMocks());

describe('the solver at a mistake of the learner’s own', () => {
  const play = (row: Mistake, ...events: SolverEvent[]) =>
    events.reduce<SolverState>(solve, startPuzzle(puzzleOfRow(row)));

  test('a good move that is not the best goes back by itself and counts for nothing', () => {
    const near = play(mistake(), STEP, move(NEAR));
    expect(near).toMatchObject({ phase: 'near', wrongMove: { uci: 'a1a6' }, result: null });
    expect(waitsForStep(near)).toBe(true);
    const back = solve(near, STEP);
    expect(back).toMatchObject({ phase: 'solving', wrongMove: null, nearMove: { uci: 'a1a6' } });
    expect(positionOf(back)).toBe(TO_SOLVE);
    expect(solve(back, move(RIGHT))).toMatchObject({
      phase: 'solved',
      nearMove: null,
      isPractice: false,
      result: { solved: true, hinted: false },
    });
  });

  test('a hint can be asked for while it stands', () => {
    const hinted = play(mistake(), STEP, move(NEAR), { type: 'hint' });
    expect(hinted).toMatchObject({ phase: 'solving', hintSquare: 'a1', hinted: true });
  });

  test('another right first move ends the puzzle, whatever its line is', () => {
    const row = mistake({ moves: ['g8h8', 'a1a7', 'h7h6', 'a7f7'], right: ['a1a7', 'g2g3'] });
    const other = play(row, STEP, move({ from: 'g2', to: 'g3' }));
    expect(other).toMatchObject({ phase: 'solved', rest: [], result: { solved: true } });
    expect(waitsForStep(other)).toBe(false);
    expect(play(row, STEP, move(RIGHT)).phase).toBe('replying');
  });

  test('what was promised is played out behind the solution, and is no new result', () => {
    const row = mistake({ moves: ['g8h8', 'g2g3'], rest: ['h7h6', 'a1a7'], right: ['g2g3'] });
    let state = play(row, STEP, move({ from: 'g2', to: 'g3' }));
    expect(state.phase).toBe('solved');
    const { result } = state;
    for (const uci of ['h7h6', 'a1a7']) {
      expect(waitsForStep(state)).toBe(true);
      const next = solve(state, STEP);
      expect(isPastEnd(next)).toBe(true);
      expect(momentOf(state, next)).toMatchObject({ kind: 'move', move: { uci }, how: 'page' });
      state = next;
    }
    expect(waitsForStep(state)).toBe(false);
    expect(state.result).toBe(result);
    // The solution shows it as well, and another try begins at the beginning.
    let shown = play(row, STEP, { type: 'solution' });
    while (waitsForStep(shown)) shown = solve(shown, STEP);
    expect(shown.phase).toBe('shown');
    expect(shown.moves).toHaveLength(4);
    expect(solve(state, { type: 'retry' })).toMatchObject({ phase: 'intro', moves: [] });
  });

  test('the file puzzles know nothing of it', () => {
    const { own, ...puzzle } = puzzleOfRow(mistake());
    expect(own).toBeDefined();
    const near = [STEP, move(NEAR)].reduce<SolverState>(solve, startPuzzle(puzzle));
    expect(near.phase).toBe('wrong');
  });
});

let clock = NOW;
beforeEach(() => {
  clock = NOW;
});

function trainer() {
  return createTrainer({ now: () => clock, hasReturned: () => false, pick: async () => null });
}

describe('the trainer', () => {
  async function opened(game: string | null = null) {
    const made = trainer();
    made.open('mistakes', game);
    await settle();
    return made;
  }

  test('a clean solve leaves the rating alone, counts once and comes back in three days', async () => {
    await db.puzzles.saveProfile({ ...DEFAULT_PUZZLE_PROFILE, rating: 900, solved: 4, streak: 2 });
    keep(mistake());
    const made = await opened();
    made.dispatch(STEP);
    made.dispatch(move(RIGHT));
    expect(made.getState()).toMatchObject({
      change: null,
      noted: { counts: true, row: { clean: 1, counted: true } },
      profile: { rating: 900, solved: 5, failed: 0, streak: 2 },
    });
    // The fifth puzzle brings the second level.
    expect(levelReached(made.getState())).toBe(2);
    await settle();
    expect(await db.puzzles.profile()).toMatchObject({ rating: 900, solved: 5, streak: 2 });
    expect(await db.puzzles.attemptedIds()).toEqual(new Set());
    made.next();
    await settle();
    expect(made.getState().status).toBe('empty');
  });

  test('a mistake costs nothing but brings it back tomorrow, also when it is found then', async () => {
    keep(mistake());
    const made = await opened();
    made.dispatch(STEP);
    made.dispatch(move(WRONG));
    made.dispatch({ type: 'retry' });
    made.dispatch(move(RIGHT));
    await settle();
    expect(mistakeBook().rows[0]).toMatchObject({ clean: 0, tries: 1, counted: false });
    expect(await db.puzzles.profile()).toEqual(DEFAULT_PUZZLE_PROFILE);
  });

  test('a hint is no clean solve', async () => {
    keep(mistake());
    const made = await opened();
    made.dispatch(STEP);
    made.dispatch({ type: 'hint' });
    made.dispatch(move(RIGHT));
    expect(made.getState()).toMatchObject({ noted: { counts: false, row: { clean: 0 } } });
  });

  test('the day has ten, and more on demand', async () => {
    const rows = Array.from({ length: 12 }, (_, i) =>
      mistake({ id: `${i}`, ...(i < 10 && { triedAt: NOW, dueAt: NOW + DAY }) }),
    );
    keep(...rows);
    const made = await opened();
    expect(made.getState().status).toBe('empty');
    made.more();
    await settle();
    expect(made.getState()).toMatchObject({ status: 'ready', solver: { puzzle: { id: '10' } } });
  });

  test('one game alone, and then all of them', async () => {
    keep(mistake({ id: 'a', madeAt: 1 }), mistake({ id: 'b', games: [['other', 3]] }));
    const made = await opened('other');
    expect(made.getState().solver?.puzzle.id).toBe('b');
    made.open('mistakes');
    await settle();
    expect(made.getState().solver?.puzzle.id).toBe('a');
  });

  test('one that cannot be played is not asked, and not again', async () => {
    keep(mistake({ id: 'broken', moves: ['a1a2', 'a2a3'], madeAt: 9 }), mistake());
    const made = await opened();
    expect(made.getState().solver?.puzzle.id).toBe(mistake().id);
    expect(mistakeBook().rows[0].away).toBe(true);
  });

  test('after a reload it is there with its result', async () => {
    keep(mistake());
    const made = await opened();
    made.dispatch(STEP);
    made.dispatch(move(WRONG));
    const again = await opened();
    expect(again.getState()).toMatchObject({
      solver: { phase: 'intro', isPractice: true, puzzle: { own: { ask: 'find' } } },
    });
    // One that another tab has asked meanwhile is not asked once more.
    keep(mistake());
    sessionStorage.clear();
    await opened();
    keep(mistake({ tries: 1, triedAt: NOW, dueAt: NOW + DAY }));
    expect((await opened()).getState().status).toBe('empty');
    // It is not the one of a game that was not asked for.
    const other = await opened('other');
    expect(other.getState().status).toBe('empty');
  });
});

describe('a puzzle that was failed yesterday', () => {
  const failed = async () => {
    keep(mistake());
    const made = trainer();
    made.open('mistakes');
    await settle();
    made.dispatch(STEP);
    made.dispatch(move(WRONG));
    clock = NOW + DAY;
    return made;
  };

  test('is asked anew after a reload, and the try counts', async () => {
    await failed();
    const made = trainer();
    made.open('mistakes');
    await settle();
    expect(made.getState().solver).toMatchObject({ isPractice: false, result: null });
    made.dispatch(STEP);
    made.dispatch(move(RIGHT));
    expect(mistakeBook().rows[0]).toMatchObject({ clean: 1, tries: 2 });
    made.next();
    await settle();
    expect(made.getState().status).toBe('empty');
  });

  test('also when the page has stayed open overnight', async () => {
    const made = await failed();
    made.dispatch({ type: 'retry' });
    expect(made.getState()).toMatchObject({
      ...{ noted: null, solver: { phase: 'solving', isPractice: false, result: null } },
    });
    made.dispatch(move(RIGHT));
    expect(mistakeBook().rows[0]).toMatchObject({ clean: 1, tries: 2 });
  });

  test('one that had come further begins at the beginning', async () => {
    const long = { moves: ['g8h8', 'a1a7', 'h7h6', 'a7f7'] };
    keep(mistake(long));
    const made = trainer();
    made.open('mistakes');
    await settle();
    for (const event of [STEP, move(RIGHT), STEP, move(WRONG)]) made.dispatch(event);
    expect(made.getState().solver?.phase).toBe('wrong');
    clock = NOW + DAY;
    made.dispatch({ type: 'retry' });
    expect(made.getState().solver).toMatchObject({ phase: 'intro', moves: [], result: null });
  });
});

describe('what Tai says', () => {
  const dict = getDict('en');
  const { mistakes: words, puzzles } = dict;

  function said(row: Mistake, events: SolverEvent[], telling: Partial<Telling> = {}) {
    keep(row);
    const solver = events.reduce<SolverState>(solve, startPuzzle(puzzleOfRow(row)));
    const state: TrainerState = {
      ...{ status: 'ready', source: 'mistakes', game: null, limit: 10, solver },
      ...{ profile: null, change: null, noted: null, date: null, isOnTime: false },
      wasShown: false,
    };
    const text = mistakeText(state, {
      ...{ t: dict, rows: [row], now: NOW, say: (san) => `<${san}>`, reply: null, isBack: false },
      ...telling,
    });
    return text && `${text.title}: ${text.text}`;
  }

  test('what there is to do, and nothing of the move of the game', () => {
    const task = said(mistake(), [STEP]);
    expect(words.task.find.win.map((ask) => `White to move: ${ask('n')}`)).toContain(task);
    expect(task).not.toContain('Kf1');
    const save = { kind: 'save', piece: 'r', square: 'a1', many: false } as const;
    expect(said(mistake({ goal: save }), [STEP])).toContain('Your rook on a1 is');
    expect(said(mistake({ goal: { kind: 'mate', moves: 2 } }), [STEP])).toContain('mate in two');
  });

  test('of a move of the learner’s own the opponent’s answer is asked', () => {
    const row = mistake({ ask: 'punish' });
    expect(said(row, [])).toContain(words.yourMove);
    expect(said(row, [STEP])).toContain('<Kh8>');
  });

  test('a good move that is not the best stays named until something else is done', () => {
    const text = `${words.near}: ${words.nearText('<Ra6>')}`;
    expect(said(mistake(), [STEP, move(NEAR)])).toBe(text);
    expect(said(mistake(), [STEP, move(NEAR), STEP])).toBe(text);
    expect(said(mistake(), [STEP, move(NEAR), STEP, { type: 'hint' }])).toBeNull();
  });

  test('the answer to a wrong move, once it is known', () => {
    const { wrong } = puzzles.status;
    expect(said(mistake(), [STEP, move(WRONG)])).toBe(`${wrong}: ${words.wrongText}`);
    const board = '7k/n4ppp/8/8/8/8/5PPP/R6K b - - 0 1';
    const reply = applyMove(board, 'a7b5')!;
    const because = (why: Reply['why']) =>
      said(mistake(), [STEP, move(WRONG)], { reply: { move: reply, why } });
    expect(because({ kind: 'quiet', isWin: false })).toBe(
      `${wrong}: ${words.answer.quiet('<Nb5>')}`,
    );
    expect(because({ kind: 'leaves', piece: 'n' })).toMatch(/knight.*<Nb5>/);
    expect(because({ kind: 'loses', piece: 'r' })).toContain(words.answer.loses('r', '<Nb5>'));
    expect(because({ kind: 'after-trade', move: { ...reply, san: 'Bf5' } })).toContain('<Bf5>');
    // The same as in the game: that is said, and only now.
    expect(said(mistake(), [STEP, move(OLD)])).toBe(`${words.asInGame}: ${words.wrongText}`);
  });

  test('solved: what was played then, and when it comes back', () => {
    const row = mistake({ clean: 1, dueAt: new Date(2026, 11, 30).getTime() });
    const text = said(row, [STEP, move(RIGHT)]);
    expect(text).toContain('<Kf1>');
    expect(text).toContain(words.comes(3));
    expect(said(mistake({ clean: 3 }), [STEP, move(RIGHT)])).toContain(words.learnt);
    const punish = mistake({ ask: 'punish', played: 'g1f1' });
    expect(said(punish, [STEP, move(RIGHT)])).toContain(words.opponent.missed);
    expect(said({ ...punish, played: 'a1a7' }, [STEP, move(RIGHT)])).toContain(words.opponent.saw);
    // The opponent had found another one that is as good.
    const other = { ...punish, played: 'a1a5', right: ['a1a7', 'a1a5'] };
    expect(said(other, [STEP, move(RIGHT)])).toContain(words.opponent.other('<Ra5>'));
    expect(said({ ...punish, played: null }, [STEP, move(RIGHT)])).toBe(`${words.solved}: `);
  });

  test('of one that was put away, or is due by now, it is not said when it comes back', () => {
    const row = mistake({ clean: 1, dueAt: NOW + 3 * DAY });
    expect(said(row, [STEP, move(RIGHT)])).toContain('It comes back');
    expect(said({ ...row, away: true }, [STEP, move(RIGHT)])).not.toContain('It comes back');
    expect(said({ ...row, dueAt: NOW - 1 }, [STEP, move(RIGHT)])).not.toContain('It comes back');
  });

  test('not every question sounds alike, and one puzzle always asks the same', () => {
    const asked = (id: string, own: Partial<Mistake> = {}) =>
      said(mistake({ id, ...own }), [STEP])!;
    const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(new Set(ids.map((id) => asked(id))).size).toBe(3);
    expect(new Set(ids.map((id) => asked(id, { ask: 'punish' }))).size).toBe(4);
    expect(asked('a')).toBe(asked('a'));
    // The knight has just gone to where it is taken: that can be said, and only then.
    const given = { fen: '6k1/2n2ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', moves: ['c7a8', 'a1a8'] };
    const texts = ids.map((id) => asked(id, { ...given, right: ['a1a8'] }));
    expect(texts.join()).toContain(words.task.find.given('n'));
    expect(ids.map((id) => asked(id)).join()).not.toContain(words.task.find.given('n'));
  });

  test('why there is nothing to solve', () => {
    const state = { game: null } as TrainerState;
    const waits = mistake();
    const later = mistake({ id: 'b', dueAt: NOW + DAY });
    expect(restOf(state, [waits, later], NOW)).toBe('day');
    expect(restOf(state, [later], NOW)).toBe('later');
    expect(restOf(state, [mistake({ clean: 3 })], NOW)).toBe('learnt');
    expect(restOf(state, [mistake({ away: true })], NOW)).toBe('nothing');
    expect(restOf({ ...state, game: 'game' }, [later], NOW)).toBe('game');
  });
});
