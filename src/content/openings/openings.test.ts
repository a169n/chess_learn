// @vitest-environment node
// Every opening that is written keeps to the rules, and its file of answers belongs to its lines.
// (Run in Node: files are read from disk. What the engine thinks is asked by
// `npm run openings:check` alone.)
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { applyMove, epdOf, legalDests, OpeningBook } from '@/chess';
import { readAnswer, writeAnswer, type AnswerFile } from './answers';
import {
  CATALOGUE,
  GROUPS,
  openingBegunBy,
  openingOfGame,
  positionsAfter,
  sideOfGroup,
  WRITTEN,
} from './catalogue';
import { OPENINGS } from './index';
import { taughtFor } from './taught';
import { isBadHabit } from './reasons';
import { placeOf, playLine, positionAt } from './lines';
import { nameOf } from './name';
import type { Opening } from './schema';
import { playableLines, validateOpening } from './validate';

const fromRoot = (path: string) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));

describe('the catalogue', () => {
  const book = new OpeningBook(
    JSON.parse(readFileSync(fromRoot('public/data/openings.json'), 'utf8')),
  );

  test('has every id once, and every written opening', () => {
    const ids = CATALOGUE.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([...WRITTEN]));
    expect(OPENINGS.map(({ id }) => id)).toEqual(ids.filter((id) => WRITTEN.has(id)));
  });

  test('recommends one opening in each group', () => {
    for (const group of GROUPS) {
      const chosen = CATALOGUE.filter((entry) => entry.group === group && entry.recommended);
      expect(chosen, group).toHaveLength(1);
    }
  });

  test.each(CATALOGUE)(
    '$id: its moves are legal, and a name of the book is that of its position',
    (entry) => {
      const fens = positionsAfter(entry.moves);
      for (const moves of entry.meets ?? []) expect(positionsAfter(moves)).not.toHaveLength(0);
      if (typeof entry.name === 'string') {
        expect(book.nameAt(fens.at(-1)!)?.name).toBe(entry.name);
      }
      for (const lang of ['en', 'ru', 'kk'] as const) {
        expect(nameOf(entry, lang)).not.toMatch(/Defense/);
        if (lang !== 'en') expect(nameOf(entry, lang)).toMatch(/[а-яё]/i);
      }
    },
  );

  test('finds the opening of a game for the side the learner had', () => {
    const all = () => true;
    const pirc = positionsAfter('e4 d6 d4 Nf6 Nc3 g6 Nf3');
    expect(openingOfGame(pirc, 'b', all)?.id).toBe('pirc-defence');
    expect(openingOfGame(pirc, 'w', all)).toBeNull();
    const caroKann = positionsAfter('e4 c6 d4 d5 exd5 cxd5');
    expect(openingOfGame(caroKann, 'b', all)?.id).toBe('caro-kann-defence');
    expect(openingOfGame(caroKann, 'w', all)?.id).toBe('caro-kann-advance');
    // The latest that begins on the way counts.
    expect(openingOfGame(positionsAfter('e4 e5 Nf3 Nc6 Bc4 Bc5'), 'w', all)?.id).toBe(
      'italian-game',
    );
    expect(openingOfGame(positionsAfter('d4 d5 Bf4 Nf6'), 'b', all)?.id).toBe('against-the-london');
    // Only what is written is offered.
    expect(openingOfGame(pirc, 'b', () => false)).toBeNull();
  });
});

describe.each(OPENINGS)('$id', (opening) => {
  test('has no problems', () => {
    expect(validateOpening(opening)).toEqual([]);
  });

  test('has the answers to every other move at every turn: run openings:check', () => {
    const path = fromRoot(`src/content/openings/answers/${opening.id}.json`);
    expect(existsSync(path), `${path} is missing`).toBe(true);
    const answers = JSON.parse(readFileSync(path, 'utf8')) as AnswerFile;
    const turns = playableLines(opening)
      .flatMap(({ plies }) => plies)
      .filter(({ byLearner }) => byLearner);
    expect(new Set(Object.keys(answers))).toEqual(
      new Set(turns.map(({ before }) => epdOf(before))),
    );
    for (const { before, move } of turns) {
      const rated = answers[epdOf(before)];
      const written = [...(move.also ?? []), ...(move.wrong ?? [])].map(({ san }) => san);
      const legal = [...legalDests(before)].flatMap(([from, squares]) =>
        squares.map((to) => applyMove(before, { from, to, promotion: 'q' })!.san),
      );
      expect(Object.keys(rated)).toEqual(
        expect.arrayContaining(legal.filter((san) => san !== move.san && !written.includes(san))),
      );
      for (const [san, text] of Object.entries(rated)) {
        const answer = readAnswer(text);
        expect(answer, `${san}: ${text}`).not.toBeNull();
        const { fen } = applyMove(before, san)!;
        if (answer!.reply) expect(applyMove(fen, answer!.reply), `${san} ${text}`).not.toBeNull();
      }
    }
  });
});

describe('all the openings together', () => {
  const read = (id: string) =>
    JSON.parse(
      readFileSync(fromRoot(`src/content/openings/answers/${id}.json`), 'utf8'),
    ) as AnswerFile;

  test.each(['white', 'black'] as const)(
    'one position, one verdict: a move of %s that one page praises is no mistake on another',
    (side) => {
      const taught = taughtFor(side, OPENINGS);
      const said = new Map<string, { isGood: boolean; where: string }>();
      const against: string[] = [];
      const say = (position: string, san: string, isGood: boolean, where: string) => {
        const key = `${position} ${san}`;
        const before = said.get(key);
        if (before && before.isGood !== isGood) against.push(`${key}: ${before.where}, ${where}`);
        else said.set(key, { isGood, where });
      };
      for (const opening of OPENINGS) {
        if (sideOfGroup(CATALOGUE.find(({ id }) => id === opening.id)!.group) !== side) continue;
        const { id } = opening;
        for (const { plies } of playableLines(opening)) {
          for (const { before, byLearner, move } of plies) {
            if (!byLearner) continue;
            const position = epdOf(before);
            say(position, move.san, true, id);
            for (const { san } of move.also ?? []) say(position, san, true, id);
            for (const { san } of move.wrong ?? []) say(position, san, false, id);
            for (const [san, text] of Object.entries(read(id)[position])) {
              const isGood = readAnswer(text)!.verdict === 'good';
              say(position, san, isGood, id);
              const played = applyMove(before, san)!;
              if (isGood && isBadHabit(played, before) && !taught(before, san)) {
                against.push(`${id} praises ${san} in ${position}`);
              }
            }
          }
        }
      }
      expect(against).toEqual([]);
    },
  );

  test('a beginner is not told that a pawn from the edge is a good first move', () => {
    const start = epdOf(positionsAfter('e4 e5').at(-1)!);
    for (const san of ['a3', 'h4', 'f3', 'Qh5']) {
      expect(readAnswer(read('kings-gambit')[start][san])?.verdict, san).not.toBe('good');
    }
    const black = epdOf(positionsAfter('e4').at(-1)!);
    for (const san of ['a5', 'a6', 'h6']) {
      expect(readAnswer(read('pirc-defence')[black][san])?.verdict, san).not.toBe('good');
    }
    expect(readAnswer(read('pirc-defence')[black].c5)?.verdict).toBe('good');
  });

  test('a move that begins another opening leads to it', () => {
    const after = (moves: string) => positionsAfter(moves).at(-1)!;
    expect(openingBegunBy(after('e4 c5'), 'black')?.id).toBe('sicilian-defence');
    expect(openingBegunBy(after('e4 d6'), 'black')?.id).toBe('pirc-defence');
    expect(openingBegunBy(after('e4 e5 f4'), 'white')?.id).toBe('kings-gambit');
    // It may become a Pirc, and is not called one.
    expect(openingBegunBy(after('e4 g6'), 'black')).toBeNull();
    // The opponent's move.
    expect(openingBegunBy(after('e4 c5'), 'white')).toBeNull();
  });
});

describe('an opening with a slip', () => {
  const model = OPENINGS.find(({ id }) => id === 'italian-game')!;
  /** The model with something changed in a copy of it. */
  const broken = (change: (copy: Opening) => void): string[] => {
    const copy = structuredClone(model);
    change(copy);
    return validateOpening(copy);
  };

  test.each<[string, (copy: Opening) => void, RegExp]>([
    ['an illegal move', (o) => (o.lines[0].moves[2].san = 'Nf4'), /2\. Nf4 is not a legal move/],
    ['a move without its check', (o) => (o.lines[2].moves[1].san = 'Bb5'), /is written "Bb5\+"/],
    ['no text in Kazakh', (o) => (o.lines[0].moves[2].text.kk = ''), /"kk" is empty/],
    ['no lead', (o) => delete o.lines[0].moves[2].lead, /2\. Nf3, lead: is missing/],
    [
      'a lead that names the square',
      (o) => (o.lines[0].moves[2].lead!.en = 'The knight wants to go to f3.'),
      /gives the move away/,
    ],
    [
      'a text that says nothing',
      (o) => (o.lines[0].moves[2].text.en = 'A good move.'),
      /too short/,
    ],
    [
      'chances in per cent',
      (o) => (o.lines[0].moves[2].text.en = 'After this move White wins 54% of all the games.'),
      /per cent/,
    ],
    [
      'the same text twice',
      (o) => (o.lines[0].moves[4].text = o.lines[0].moves[2].text),
      /says in "en" the same as/,
    ],
    [
      'an arrow from nowhere',
      (o) => (o.lines[0].moves[2].arrows = [['e6', 'e7']]),
      /begins on an empty square/,
    ],
    [
      'an arrow no piece can go',
      (o) => (o.lines[0].moves[2].arrows = [['f3', 'e6']]),
      /not the way of any piece/,
    ],
    [
      'a line that leaves with the learner’s move',
      (o) => (o.lines[1].from = { line: 'main', move: '3... Bc5' }),
      /only the opponent chooses|not a legal move/,
    ],
    [
      'a branch that is not there',
      (o) => (o.lines[1].from = { line: 'main', move: '3. Bb5' }),
      /"3\. Bb5" is not a move of the line "main"/,
    ],
    [
      'two moves for one position',
      (o) => {
        const copy = structuredClone(o.lines[1]);
        copy.id = 'other';
        copy.moves = copy.moves.slice(0, 2);
        copy.moves[1].san = 'd3';
        copy.moves[1].also = [];
        o.lines.push(copy);
      },
      /one move for each position/,
    ],
    [
      'a mistake that is not called one',
      (o) =>
        (o.lines[1].moves[4].text.en = 'The knight comes back to the centre, where it stands.'),
      /marked as a mistake, and the text does not say so/,
    ],
  ])('%s', (_what, change, problem) => {
    expect(broken(change).join('\n')).toMatch(problem);
  });
});

describe('lines', () => {
  const [italian] = OPENINGS;

  test('a line that leaves another begins with its moves', () => {
    const { plies, start } = playLine(italian, italian.lines[1], 'white');
    expect(start).toBe(5);
    expect(plies.slice(0, 6).map(({ played }) => played.san)).toEqual([
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bc4',
      'Nf6',
    ]);
    expect(plies.map(({ byLearner }) => byLearner).slice(0, 3)).toEqual([true, false, true]);
  });

  test('a place names a move of either side', () => {
    expect(placeOf(5, 'Bc4')).toBe('3. Bc4');
    expect(placeOf(6, 'Bc5')).toBe('3... Bc5');
    const side = sideOfGroup('white');
    expect(positionAt(italian, { line: 'main', move: '1... e5' }, side)).toMatch(
      /^rnbqkbnr\/pppp1ppp/,
    );
  });
});

test('an answer is written and read back', () => {
  for (const answer of [
    { verdict: 'good' as const },
    { verdict: 'playable' as const, reply: 'Nxe4' },
    { verdict: 'bad' as const, reply: 'Qxf2#', lost: '#' as const },
    { verdict: 'good' as const, why: { kind: 'in-centre' as const } },
    {
      verdict: 'playable' as const,
      reply: 'd5',
      why: { kind: 'hits' as const, what: [{ piece: 'n' as const, square: 'c6' }] },
    },
  ]) {
    expect(readAnswer(writeAnswer(answer))).toEqual(answer);
  }
  expect(readAnswer(undefined)).toBeNull();
  expect(readAnswer('?')).toBeNull();
  // A reason this page does not know, from a newer file: the general text is left.
  expect(readAnswer('p d5 - unheard-of:nc6')).toEqual({ verdict: 'playable', reply: 'd5' });
});
