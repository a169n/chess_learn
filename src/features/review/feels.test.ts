import { describe, expect, it } from 'vitest';
import { LABELS, type Label } from '@/chess';
import type { MoveReview, TryResult } from '@/review';
import type { Glance } from '@/ui';
import { facesIn, feltAt, glancesAt, nodsIn, type Scene, type Whose } from './feels';
import type { Mode } from './view';

const GAME: Mode = { kind: 'game' };

/** 11. Bd5 of a game, where Bf4 was better and the best reply takes the bishop. */
const move = (label: Label, more: Partial<MoveReview> = {}) =>
  ({
    ply: 21,
    color: 'w',
    san: 'Bd5',
    uci: 'c4d5',
    label,
    best: LABELS[label].isError ? { uci: 'c1f4', san: 'Bf4', line: ['Bf4'] } : null,
    ...more,
  }) as MoveReview;

const scene = (more: Partial<Scene> = {}): Scene => ({
  move: move('blunder'),
  whose: 'own',
  mode: GAME,
  nods: false,
  hidesBetter: false,
  isBeforeQuestion: false,
  reply: 'f6d5',
  ...more,
});
const played = { from: 'c1', to: 'f4', uci: 'c1f4', san: 'Bf4' } as TryResult['move'];
const judged = (result: Partial<TryResult>): Mode => ({
  kind: 'try',
  phase: 'judged',
  move: played,
  result: { move: played, accepted: false, isBest: false, ...result } as TryResult,
});

const feeling = (label: Label, whose: Whose) => feltAt(scene({ move: move(label), whose })).feeling;
const seen = (glances: Glance[]) =>
  glances.map(({ at }) => (typeof at === 'string' ? at : at.square));

describe('what Tai feels', () => {
  it('is another thing at every kind of error of the learner', () => {
    const errors = (['blunder', 'mistake', 'missed', 'inaccuracy'] as const).map((label) =>
      feltAt(scene({ move: move(label) })),
    );
    expect(errors.map(({ feeling }) => feeling)).toEqual(['alarm', 'wince', 'regret', 'doubt']);
    expect(new Set(errors.map(({ mood }) => mood)).size).toBe(4);
  });

  it('is another thing at every kind of error, too, where Tai only looks on', () => {
    const errors = (['blunder', 'mistake', 'missed', 'inaccuracy'] as const).map((label) =>
      feltAt(scene({ move: move(label), whose: 'any' })),
    );
    expect(new Set(errors.map(({ feeling }) => feeling)).size).toBe(4);
    expect(new Set(errors.map(({ mood }) => mood)).size).toBe(4);
  });

  it('is no sorrow at an error of the opponent, but a chance', () => {
    for (const label of ['blunder', 'mistake', 'missed', 'inaccuracy'] as const) {
      const felt = feltAt(scene({ move: move(label), whose: 'foe' }));
      expect(felt.feeling).toBe('chance');
      expect(['sly', 'eager', 'watching']).toContain(felt.mood);
    }
  });

  it('grows with a good move', () => {
    expect(feeling('good', 'own')).toBeNull();
    expect(feeling('strong', 'own')).toBe('pride');
    expect(feeling('superb', 'own')).toBe('amazement');
    expect(feltAt(scene({ move: move('best'), nods: true })).feeling).toBe('nod');
    // An opponent's is respected, and nobody's victory.
    expect(feeling('superb', 'foe')).toBe('respect');
  });

  it('is with the learner at the end of the game', () => {
    const mate = move('best', { san: 'Qe3#' });
    expect(feltAt(scene({ move: mate })).mood).toBe('pleased');
    expect(feltAt(scene({ move: mate, whose: 'foe' })).mood).toBe('sorry');
    expect(feltAt(scene({ move: mate, whose: 'any' })).mood).toBe('pleased');
  });

  it('answers a try by how it went', () => {
    expect(feltAt(scene({ mode: { kind: 'try', phase: 'waiting' } })).feeling).toBeNull();
    expect(feltAt(scene({ mode: judged({ isBest: true, accepted: true }) })).mood).toBe('pleased');
    expect(feltAt(scene({ mode: judged({ accepted: true }) })).mood).toBe('pleased');
    expect(feltAt(scene({ mode: judged({}) }))).toEqual({
      feeling: 'not-quite',
      mood: 'puzzled',
    });
  });

  it('is nothing before the first move', () => {
    expect(feltAt(scene({ move: undefined }))).toEqual({ feeling: null, mood: 'thinking' });
  });
});

describe('where Tai looks', () => {
  it('along the move, at the words, and then once along the arrow', () => {
    expect(seen(glancesAt(scene(), 1200))).toEqual(['c4', 'd5', 'words', 'c1', 'f4', 'words']);
  });
  it('after a chance that has gone by, before anything is read', () => {
    const glances = seen(glancesAt(scene({ move: move('missed') }), 900));
    expect(glances.slice(0, 5)).toEqual(['c4', 'd5', 'c1', 'f4', 'words']);
  });
  it('slyly at the reply to an error of the opponent', () => {
    const glances = seen(glancesAt(scene({ whose: 'foe' }), 800));
    expect(glances).toEqual(['c4', 'd5', 'f6', 'd5', 'words']);
  });

  it('gives nothing away: not the answer that is kept back, nor that to the next question', () => {
    // The reply goes to another square than the move, so that it can be told from that.
    const all = (['blunder', 'mistake', 'missed', 'inaccuracy', 'best'] as const).flatMap((label) =>
      (['own', 'foe', 'any'] as const).flatMap((whose) =>
        [{ hidesBetter: true }, { isBeforeQuestion: true }].map((kept) =>
          scene({ move: move(label), whose, reply: 'e5c4', ...kept }),
        ),
      ),
    );
    for (const each of all) {
      expect(seen(glancesAt(each, 900))).toEqual(['c4', 'd5', 'words']);
    }
    // Nor while the learner looks for it, or has tried something else.
    const waiting = glancesAt(scene({ mode: { kind: 'try', phase: 'waiting' } }), 0);
    expect(seen(waiting)).toEqual(['words', 'board']);
    const wrong = judged({});
    if (wrong.kind === 'try' && wrong.phase === 'judged') wrong.move = { ...played, to: 'g5' };
    expect(seen(glancesAt(scene({ mode: wrong, hidesBetter: true }), 700))).toEqual([
      'g5',
      'words',
    ]);
  });

  it('is in order', () => {
    for (const whose of ['own', 'foe', 'any'] as const) {
      for (const label of Object.keys(LABELS) as Label[]) {
        const times = glancesAt(scene({ move: move(label), whose }), 900).map(({ after }) => after);
        expect([...times].sort((a, b) => a - b)).toEqual(times);
      }
    }
  });
});

it('never leaves the same face twice in a row, however alike the errors are', () => {
  const labels = (['inaccuracy', 'mistake', 'blunder', 'missed', 'strong', 'good'] as const)
    // Each kind twice in a row, and each after each.
    .flatMap((label, _, all) => all.flatMap((other) => [label, label, other]));
  const moves = labels.map((label, i) =>
    move(label, { ply: i + 1, color: i % 2 ? ('b' as const) : ('w' as const) }),
  );
  const review = { moves } as unknown as Parameters<typeof facesIn>[0];
  const views: ((color: string) => Whose)[] = [
    () => 'any',
    (color) => (color === 'w' ? 'own' : 'foe'),
  ];
  for (const whose of views) {
    const faces = [...facesIn(review, whose)];
    expect(faces).toHaveLength(labels.filter((label) => label !== 'good').length);
    faces.slice(1).forEach(([ply, face], i) => expect(face, `ply ${ply}`).not.toBe(faces[i][1]));
    const [ply, face] = faces[1];
    const again = scene({ move: moves[ply - 1], whose: whose(moves[ply - 1].color), face });
    expect(feltAt(again).mood).toBe(face);
  }
});

it('nods now and then: at some of the good moves, never at two in a row, nor at a foe', () => {
  const moves = Array.from({ length: 60 }, (_, i) => ({
    ...move('best', { ply: i + 1, uci: `a1${'abcdefgh'[i % 8]}${1 + (i % 7)}` }),
    color: i % 2 ? ('b' as const) : ('w' as const),
  }));
  const review = { moves } as unknown as Parameters<typeof nodsIn>[0];
  const nods = [...nodsIn(review, (color) => (color === 'w' ? 'own' : 'foe'))];
  expect(nods.length).toBeGreaterThan(5);
  expect(nods.length).toBeLessThan(16);
  expect(nods.every((ply) => ply % 2 === 1)).toBe(true);
  nods.slice(1).forEach((ply, i) => expect(ply - nods[i]).toBeGreaterThan(2));
});
