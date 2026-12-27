import { describe, expect, test } from 'vitest';
import { epdOf } from '@/chess';
import { playLine } from '@/content/openings/lines';
import { opening } from '@/content/openings/data/italian-game';
import {
  drillAfter,
  fenOf,
  isLearnersTurn,
  nextPly,
  placeIn,
  resumeDrill,
  startDrill,
  type Drill,
  type DrillAction,
} from './drill';

const main = playLine(opening, opening.lines[0], 'white');
const twoKnights = playLine(
  opening,
  opening.lines.find(({ id }) => id === 'two-knights')!,
  'white',
);
const answers = { [epdOf(main.plies[2].before)]: { Ke2: 'b Bc5', Ba6: 'b Nxa6 m', d4: 'g' } };

const run = (drill: Drill, ...actions: DrillAction[]) => actions.reduce(drillAfter, drill);
const move = (from: string, to: string): DrillAction => ({ type: 'move', move: { from, to } });
const next: DrillAction = { type: 'next' };

describe('from memory', () => {
  const start = startDrill(main, 'practise', answers);
  const second = run(start, move('e2', 'e4'), next);

  test('begins at the first move, and the right move goes on', () => {
    expect(isLearnersTurn(start)).toBe(true);
    const after = run(start, move('e2', 'e4'));
    expect(after).toMatchObject({ at: 1, slips: 0, said: { kind: 'right', isLate: false } });
    expect(isLearnersTurn(after)).toBe(false);
    expect(isLearnersTurn(second)).toBe(true);
  });

  test('a move the author wrote about gets the author’s words and goes back', () => {
    const astray = run(second, move('d1', 'h5'));
    expect(astray.said).toMatchObject({ kind: 'remark', isGood: false, san: 'Qh5' });
    expect(astray.astray?.move.san).toBe('Qh5');
    expect(fenOf(astray)).not.toBe(fenOf(second));
    const back = run(astray, { type: 'return' });
    expect(fenOf(back)).toBe(fenOf(second));
    expect(back).toMatchObject({ misses: 1, slips: 1, said: astray.said });
  });

  test('another good move is no mistake, whoever says so', () => {
    expect(run(second, move('b1', 'c3'))).toMatchObject({ slips: 0, said: { isGood: true } });
    expect(run(second, move('d2', 'd4'))).toMatchObject({
      slips: 0,
      said: { kind: 'answer', isGood: true },
    });
  });

  test('a move that begins another opening says which', () => {
    expect(run(second, move('f2', 'f4')).said).toMatchObject({ opens: 'kings-gambit' });
    expect(run(second, move('d2', 'd4')).said).toMatchObject({ opens: null });
  });

  test('goes on where it was left, with what counts against it', () => {
    const left = placeIn(run(second, move('f1', 'a6'), { type: 'return' }, { type: 'hint' }));
    expect(left).toEqual({ at: 2, slips: 1, misses: 1, hint: 1 });
    expect(resumeDrill(start, left)).toMatchObject({ at: 2, slips: 1, hint: 1, said: null });
    expect(resumeDrill(start, null)).toBe(start);
    // A line that has become shorter since.
    expect(resumeDrill(start, { ...left, at: 99 })).toBe(start);
  });

  test('a bad move has the answer to it', () => {
    const astray = run(second, move('f1', 'a6'));
    expect(astray.said).toMatchObject({ answer: { verdict: 'bad', reply: 'Nxa6', lost: 'm' } });
    expect(astray.astray?.reply).toMatchObject({ from: 'b8', to: 'a6' });
  });

  test('a move nobody has rated is still answered', () => {
    expect(run(second, move('a2', 'a3')).said).toMatchObject({ kind: 'answer', answer: null });
  });

  test('two hints for one position weigh as one slip, and none after a mistake', () => {
    const hinted = run(second, { type: 'hint' }, { type: 'hint' });
    expect(hinted).toMatchObject({ hint: 2, slips: 1 });
    expect(drillAfter(hinted, { type: 'hint' })).toBe(hinted);
    expect(run(second, move('a2', 'a3'), { type: 'hint' }).slips).toBe(1);
    expect(run(hinted, move('g1', 'f3'))).toMatchObject({ hint: 0, misses: 0, slips: 1 });
  });

  test('ends after the last move', () => {
    let drill = start;
    while (!drill.isOver) {
      const ply = nextPly(drill);
      drill = drillAfter(drill, ply?.byLearner ? { type: 'move', move: ply.played } : next);
    }
    expect(drill).toMatchObject({ at: main.plies.length, slips: 0 });
    expect(isLearnersTurn(drill)).toBe(false);
    expect(run(drill, { type: 'restart' })).toMatchObject({ at: 0, isOver: false });
  });

  test('nothing can be moved out of turn', () => {
    const waiting = run(start, move('e2', 'e4'));
    expect(drillAfter(waiting, move('e7', 'e5'))).toBe(waiting);
    expect(drillAfter(second, move('e4', 'e6'))).toBe(second);
  });
});

describe('learning', () => {
  test('begins where the line leaves the other, and Back leads before that', () => {
    const drill = startDrill(twoKnights, 'learn');
    expect(drill.at).toBe(9);
    expect(run(drill, { type: 'back' }).at).toBe(8);
    expect(run(drill, { type: 'goto', at: 3 }).at).toBe(3);
  });

  test('"Next" makes the move of either side', () => {
    const drill = startDrill(main, 'learn');
    expect(run(drill, next, next, next)).toMatchObject({ at: 3, slips: 0 });
  });
});
