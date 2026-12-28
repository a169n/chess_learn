// @vitest-environment node
// The script that makes the list of the days, on small tables and made-up candidates. What it has
// written for the site is checked in dayFiles.test.ts.
import { describe, expect, test } from 'vitest';
import {
  DAYS_BETWEEN,
  RATINGS,
  familiesOf,
  isFair,
  lookAt,
  planWeeks,
  readCandidates,
} from '../../../../scripts/build-day.mjs';

// The rook is given on e1 to win the queen: 1. Qxc4 Re1+ 2. Rxe1 Qxc4.
const GIVEN = {
  fen: '4r1k1/p5pp/8/2Pq4/1PpP1P2/2Q5/P4P1P/2R3K1 w - - 1 26',
  moves: 'c3c4 e8e1 c1e1 d5c4',
};
const HEADER =
  'PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags';

interface Row {
  id?: string;
  rating?: number;
  popularity?: number;
  plays?: number;
  themes?: string;
}
async function* table(...rows: Row[]) {
  yield `${HEADER}\n`;
  for (const { id = 'a', rating = 1000, popularity = 95, plays = 2000, themes } of rows) {
    const { fen, moves } = GIVEN;
    yield `${id},${fen},${moves},${rating},80,${popularity},${plays},${themes ?? 'deflection'},,\n`;
  }
}

test('what is seen by playing a puzzle through', () => {
  const seen = lookAt(GIVEN);
  expect(seen).toMatchObject({ length: 2, isMate: false, ahead: -4, given: 5, won: 4 });
  expect(seen.answer).toBe('Re1,Qxc4');
  expect(isFair(seen)).toBe(true);
});

test('the course of the moves: what is given, how, and what comes of it', () => {
  const ideaIn = (fen: string, moves: string) => lookAt({ fen, moves }).idea;
  expect(lookAt(GIVEN)).toMatchObject({ idea: 'gives check > q', end: 'q' });
  // A king that steps aside at the end changes nothing: the queen was taken before.
  expect(ideaIn(GIVEN.fen, `${GIVEN.moves} e1e8 g8f7`)).toBe('gives check > q');
  // Mate at once, and nothing is given.
  expect(ideaIn('1r5k/6pp/8/8/8/8/6PP/4R1K1 b - - 0 1', 'b8b7 e1e8')).toBe('calm > mate r');
});

test('what only takes what hangs, takes back or is won already is no puzzle of a day', () => {
  const seen = lookAt(GIVEN);
  for (const spoilt of [
    { takesWhatHangs: true },
    { takesBack: true },
    { ahead: 4 },
    { choices: 11 },
    { length: 1 },
    { pieces: 27 },
    { isMate: false, won: 2 },
  ]) {
    expect(isFair({ ...seen, ...spoilt }), JSON.stringify(spoilt)).toBe(false);
  }
});

test('the kinds of ideas go by what is given and by the names of Lichess', () => {
  const mate = { ...lookAt(GIVEN), isMate: true, given: 9 };
  expect(familiesOf(mate, ['sacrifice', 'mate'])).toEqual(['gift']);
  expect(familiesOf({ ...mate, given: 0 }, ['mate'])).toEqual([]);
  expect(familiesOf({ ...mate, given: 0 }, ['smotheredMate'])).toEqual(['pattern']);
  const first = { ...mate.first, captured: undefined };
  const win = { ...mate, isMate: false, first, given: 0, startsCalmly: true };
  expect(familiesOf(win, ['pin', 'quietMove'])).toEqual(['line', 'net']);
});

test('the table is read with the rules, and without the puzzles that are known', async () => {
  const ids = async (row: Row, except?: Set<string>) =>
    (await readCandidates(table(row), except)).map(({ id }) => id);
  const good = {};
  expect(await ids(good)).toEqual(['a']);
  expect(await ids({ ...good, popularity: 93 })).toEqual([]);
  expect(await ids({ ...good, plays: 999 })).toEqual([]);
  expect(await ids({ ...good, rating: 1290 })).toEqual([]);
  expect(await ids({ ...good, themes: 'hangingPiece deflection' })).toEqual([]);
  expect(await ids(good, new Set(['a']))).toEqual([]);
});

describe('the weeks', () => {
  const FAMILIES = ['line', 'discovered', 'pattern', 'gift', 'invest', 'pawn', 'fork', 'net'];
  /** More than enough of every kind for every day. */
  const candidates = FAMILIES.flatMap((family, f) =>
    RATINGS.flatMap(([from, to], d) =>
      Array.from({ length: 6 }, (_, i) => ({
        id: `${family}-${d}-${i}`,
        ...GIVEN,
        // Sunday's is to be the hardest of its week.
        rating: d === 6 ? to - 1 : from,
        themes: [],
        families: [family],
        beauty: ((f * 31 + d * 7 + i * 13) % 17) / 4,
        isMate: family === 'pattern' || family === 'gift',
        promotes: family === 'pawn',
        answer: `${family}-${d}-${i}`,
        idea: `${family}-${d}-${i}`,
        end: `${family}`,
        isEndgame: i % 2 === 0,
      })),
    ),
  );

  test('have seven kinds each, and none comes twice', () => {
    const weeks = planWeeks(candidates, 4);
    expect(weeks).toHaveLength(4);
    for (const week of weeks) {
      expect(new Set(week.map(({ families }) => families[0])).size).toBe(7);
      week.forEach(({ rating }, day) => {
        const [from, to] = RATINGS[day];
        expect(rating >= from && rating < to).toBe(true);
      });
    }
    expect(new Set(weeks.flat().map(({ id }) => id)).size).toBe(28);
  });

  test('are the same whatever the order of the table', () => {
    const ids = (list: typeof candidates) =>
      planWeeks(list, 4).map((week) => week.map((x) => x.id));
    expect(ids([...candidates].reverse())).toEqual(ids(candidates));
  });

  test('do not have the same course of moves twice in three weeks, nor the same prize two days in a row', () => {
    // Eight puzzles of each kind and day have one of thirty courses between them.
    const few = candidates.map((each, i) => ({ ...each, idea: `idea ${i % 30}` }));
    const days = planWeeks(few, 4).flat();
    days.forEach(({ idea, end }, i) => {
      const before = days.slice(Math.max(0, i - DAYS_BETWEEN + 1), i);
      expect(before.map((each) => each.idea)).not.toContain(idea);
      expect(days[i - 1]?.end).not.toBe(end);
    });
    // The days that are there already count, too.
    const [first] = planWeeks(few, 1).flat();
    const known = [{ answer: '', idea: first.idea, end: '' }];
    expect(planWeeks(few, 1, known).flat()[0].idea).not.toBe(first.idea);
  });

  test('leave out an answer that is in the list already', () => {
    const [[first]] = planWeeks(candidates, 4);
    const before = [{ answer: first.answer, idea: '', end: '' }];
    const ids = planWeeks(candidates, 4, before).flatMap((week) => week.map(({ id }) => id));
    expect(ids).not.toContain(first.id);
  });
});
