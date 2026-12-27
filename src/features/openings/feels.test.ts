import { describe, expect, test } from 'vitest';
import { epdOf } from '@/chess';
import { opening } from '@/content/openings/data/italian-game';
import { playLine } from '@/content/openings/lines';
import { drillAfter, startDrill, type Drill, type DrillAction, type Way } from './drill';
import { feltAtEnd, momentOf } from './feels';

const main = playLine(opening, opening.lines[0], 'white');
const answers = {
  [epdOf(main.plies[2].before)]: {
    Ke2: 'b Bc5',
    Ba6: 'b Nxa6 m',
    Qg4: 'b d5 q',
    d4: 'g',
    a3: 'p',
    Bb5: 'b a6 p bad-trade:pa6,bb5',
    b3: 'b d5 p',
  },
};
const run = (drill: Drill, ...actions: DrillAction[]) => actions.reduce(drillAfter, drill);
const move = (from: string, to: string): DrillAction => ({ type: 'move', move: { from, to } });
const next: DrillAction = { type: 'next' };
const second = run(startDrill(main, 'practise', answers), move('e2', 'e4'), next);

/** The squares Tai looks at. */
const squares = (drill: Drill) =>
  momentOf(drill)
    .glances(800)
    .flatMap(({ at }) => (typeof at === 'string' ? [] : at.square));

/** Every position of the line, each reached by the right move. */
function through(way: Way): Drill[] {
  let drill = startDrill(main, way, answers);
  const all = [drill];
  while (drill.at < main.plies.length) {
    const { byLearner, played } = main.plies[drill.at];
    drill = run(drill, byLearner ? { type: 'move', move: played } : next);
    all.push(drill);
  }
  return all;
}

describe('a move that is not of the line', () => {
  test('what it costs decides how Tai feels it', () => {
    const felt = (from: string, to: string) => {
      const { feeling, mood } = momentOf(run(second, move(from, to)));
      return [feeling, mood];
    };
    expect(felt('d1', 'g4')).toEqual(['alarm', 'worried']);
    expect(felt('f1', 'a6')).toEqual(['wince', 'sorry']);
    expect(felt('e1', 'e2')).toEqual(['doubt', 'worried']);
    // A piece for a pawn: the words speak of the piece.
    expect(felt('f1', 'b5')).toEqual(['wince', 'sorry']);
    expect(felt('b2', 'b3')).toEqual(['doubt', 'doubtful']);
    expect(felt('a2', 'a3')).toEqual(['not-quite', 'puzzled']);
    // Nothing is known of it.
    expect(felt('h2', 'h4')).toEqual(['not-quite', 'puzzled']);
    // Another good move is no error.
    expect(felt('d2', 'd4')).toEqual(['respect', 'watching']);
  });

  test('is not felt with the same face twice in a row in one position', () => {
    const tries = ['a2 a3', 'h2 h4', 'f1 a6', 'f1 b5', 'b2 b3', 'b2 b3', 'd1 g4', 'e1 e2'];
    let drill = second;
    let last = null;
    for (const [from, to] of tries.map((each) => each.split(' '))) {
      drill = run(drill, move(from, to));
      const { mood } = momentOf(drill);
      expect(mood, `${from}${to}`).not.toBe(last);
      drill = run(drill, { type: 'return' });
      expect(momentOf(drill).mood).toBe(mood);
      last = mood;
    }
  });

  test('stays felt as long as its words stand there, and is felt once', () => {
    const astray = run(second, move('f1', 'a6'));
    const back = run(astray, { type: 'return' });
    expect(momentOf(back)).toMatchObject({ key: momentOf(astray).key, mood: 'sorry' });
    const again = run(back, move('f1', 'a6'));
    expect(momentOf(again).key).not.toBe(momentOf(astray).key);
  });

  test('Tai looks at it, and at the answer that is drawn', () => {
    expect(squares(run(second, move('f1', 'a6')))).toEqual(['a6', 'b8', 'a6']);
  });
});

test('from memory Tai never looks at the move that is asked for', () => {
  for (const drill of through('practise')) {
    const asked = main.plies[drill.at];
    if (!asked?.byLearner) continue;
    const seen = main.plies[drill.at - 1]?.played;
    const looks = squares(drill).filter((square) => square !== seen?.from && square !== seen?.to);
    expect(looks, `move ${drill.at}`).toEqual([]);
    // Nor does the face tell more than the board, which has the sign of a mistake.
    if (!main.plies[drill.at - 1]?.move.mistake) expect(momentOf(drill).feeling).toBeNull();
  }
});

test('a hint is thought over together, and shows no more than it says', () => {
  const { from, to } = main.plies[2].played;
  const one = run(second, { type: 'hint' });
  expect(momentOf(one)).toMatchObject({ feeling: 'ponder', mood: 'thinking' });
  expect(squares(one)).toEqual([from]);
  expect(squares(run(one, { type: 'hint' }))).toEqual([from, to]);
});

test('Tai is glad at some of the right moves, and always at one that took some looking for', () => {
  const own = through('practise').filter(({ said }) => said?.kind === 'right');
  const glad = own.filter((drill) => momentOf(drill).feeling !== null);
  expect(glad.length).toBeGreaterThan(0);
  expect(glad.length).toBeLessThanOrEqual(own.length / 2);
  const found = run(second, move('f1', 'a6'), { type: 'return' }, move('g1', 'f3'));
  expect(momentOf(found)).toMatchObject({ feeling: 'nod', mood: 'pleased' });
});

test('in learning Tai looks along the arrow of the move, when all is said', () => {
  const learn = run(startDrill(main, 'learn', answers), { type: 'goto', at: 2 });
  const { from, to } = main.plies[2].played;
  const glances = momentOf(learn).glances(0);
  expect(glances.slice(-2).map(({ at }) => at)).toEqual([{ square: from }, { square: to }]);
  expect(glances.at(-2)!.after).toBeGreaterThan(1500);
});

test('the end of a line: proud of a clean one, and glad all the same of the others', () => {
  const end = (way: Way, slips: number) => feltAtEnd({ ...second, way, slips }).mood;
  expect(end('practise', 0)).toBe('proud');
  expect(end('practise', 3)).toBe('pleased');
  expect(end('learn', 0)).toBe('pleased');
});
