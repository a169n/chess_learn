// @vitest-environment node
// Whole games as a learner reads them: two games of beginners with the engine's evaluations.
import { describe, expect, test } from 'vitest';
import { LABELS } from '@/chess';
import { LOCALES } from '@/i18n/config';
import { classifyGame } from './classify';
import beginners from './fixtures/beginners.json';
import longer from './fixtures/longer.json';
import { isError, keyMoments } from './keyMoments';
import { names, sumUp, tellGame } from './tell';
import { gameFrom, type GameFixture } from './testing';
import type { GameReview, MoveReview } from './types';
import { openingWords } from './voice';

const reviewOf = (fixture: GameFixture) => {
  const { game, evals } = gameFrom(fixture);
  return classifyGame(game, evals, null);
};
const GAMES = { beginners: reviewOf(beginners), longer: reviewOf(longer) };
const everyGame = (Object.keys(GAMES) as (keyof typeof GAMES)[]).flatMap((name) =>
  LOCALES.map((lang) => [name, lang] as const),
);

describe.each(everyGame)('the game %s in %s', (name, lang) => {
  const review = GAMES[name];
  const told = tellGame(review, lang, 'latin', { learner: 'w' });

  test('has a text for every move, without a figure of the chances', () => {
    expect(told).toHaveLength(review.moves.length);
    for (const { text, hidden } of told) {
      expect(text).not.toBe('');
      expect(hidden).not.toBe('');
      expect(text + hidden).not.toMatch(/%|undefined|null/);
    }
  });

  test('reads the same every time', () => {
    expect(tellGame(review, lang, 'latin', { learner: 'w' })).toEqual(told);
  });

  test('uses no frame more than twice', () => {
    const count = new Map<string, number>();
    for (const frame of told.flatMap(({ frames }) => frames)) {
      count.set(frame, (count.get(frame) ?? 0) + 1);
    }
    expect([...count].filter(([, n]) => n > 2)).toEqual([]);
  });

  test('never begins three texts in a row alike, nor says one thing twice running', () => {
    const at = (move: MoveReview) => told[review.moves.indexOf(move)];
    const rows = [
      review.moves,
      ...(['w', 'b', 'both'] as const).map((side) => keyMoments(review, side)),
    ];
    for (const row of rows) {
      const words = row.map((move) =>
        openingWords(isError(move) ? at(move).hidden : at(move).text),
      );
      for (let i = 2; i < words.length; i++) {
        expect(new Set(words.slice(i - 2, i + 1)).size, words.slice(i - 2, i + 1).join()).not.toBe(
          1,
        );
      }
      for (let i = 1; i < row.length; i++) {
        const before = at(row[i - 1]).frames;
        expect(at(row[i]).frames.filter((frame) => before.includes(frame))).toEqual([]);
      }
    }
  });

  test('says how the game stands at most twice in the same way, and never as a machine', () => {
    const verdicts = told.filter(({ frames }) =>
      frames.some((frame) => frame.startsWith('state/')),
    );
    const count = new Map<string, number>();
    for (const { text } of verdicts) {
      const verdict = text.match(
        /(?:the opponent is|you are) \w+|(?:game|position) is lost for \w+|соперник выигрывает|вы выигрываете|позиция \S+ проиграна|ваша позиция проиграна/i,
      )?.[0];
      if (verdict) count.set(verdict, (count.get(verdict) ?? 0) + 1);
    }
    for (const [verdict, n] of count) expect(n, verdict).toBeLessThanOrEqual(2);
    for (const { text, hidden } of told) {
      expect(text + hidden).not.toMatch(/the other side is|другая сторона|қарсы жақтың позициясы/);
    }
  });

  test('a text that has the answer to the next question in it can be put off', () => {
    let teasers = 0;
    review.moves.forEach((move, i) => {
      const next = review.moves[i + 1];
      const { text, teaser } = told[i];
      if (teaser) teasers += 1;
      if (!next || !isError(next) || !next.best) return expect(teaser).toBeNull();
      const { san } = next.best;
      // «d4» is a square, too, and a good move may have the name of the one behind it.
      const isSame = san.replace(/[+#]/g, '') === move.san.replace(/[+#]/g, '');
      const isPlain = san.length > 2 && (!isSame || isError(move));
      if (isPlain && names(text, san)) expect(teaser, text).not.toBeNull();
      if (teaser) expect(names(teaser, san), teaser).toBe(false);
    });
    expect(teasers).toBeGreaterThan(0);
  });

  test('a good move does not name what the same side is asked for next', () => {
    review.moves.forEach((move, i) => {
      if (isError(move)) return;
      for (const later of [review.moves[i + 2], review.moves[i + 4]]) {
        if (!later || !isError(later) || !later.best || later.best.san.length < 3) continue;
        // The move itself may have the same name.
        if (later.best.san === move.san) continue;
        expect(names(told[i].text, later.best.san), told[i].text).toBe(false);
      }
    });
  });

  test('fits the card', () => {
    for (const { text, hidden } of told) {
      expect(Math.max(text.length, hidden.length), text).toBeLessThanOrEqual(165);
    }
  });

  test('a hidden text does not name the better move', () => {
    review.moves.forEach((move, i) => {
      if (!isError(move) || !move.best) return;
      const san = move.best.san.replace(/[+#]/g, '');
      // The opponent's reply may have the same name as the answer; a line is cut before it.
      const replies = move.facts.flatMap((fact) =>
        'after' in fact && fact.after ? [fact.after, 'then' in fact ? fact.then : ''] : [],
      );
      if (replies.some((reply) => reply.startsWith(san))) return;
      const words = told[i].hidden.split(/[\s\u00A0,:.?]+/).map((w) => w.replace(/[+#]/g, ''));
      if (san.length > 2) expect(words, told[i].hidden).not.toContain(san);
    });
  });

  test('each rule comes once, never at two errors in a row, and only for the learner', () => {
    const tips = told.flatMap(({ tip }) => tip?.id ?? []);
    expect(tips.length).toBeGreaterThanOrEqual(2);
    expect(new Set(tips).size).toBe(tips.length);
    told.forEach(({ tip }, i) => tip && expect(review.moves[i].color).toBe('w'));
    const errors = told.filter((_told, i) => {
      const move = review.moves[i];
      return isError(move) && move.color === 'w';
    });
    errors.forEach(({ tip }, i) => expect(tip !== null && errors[i - 1]?.tip != null).toBe(false));
  });
});

test('White and Black are named where nobody knows who the learner is', () => {
  const all = (learner: 'b' | null) =>
    tellGame(GAMES.beginners, 'en', 'latin', { learner })
      .map(({ text }) => text)
      .join(' ');
  expect(all(null)).toMatch(/White/);
  expect(all(null)).not.toMatch(/\b(the opponent|your)\b/i);
  expect(all('b')).toMatch(/\bthe opponent\b/);
  expect(all('b')).not.toMatch(/White|Black/);
});

describe('the end of the review', () => {
  const only = (labels: Partial<Record<number, MoveReview['label']>>): GameReview => {
    const review = GAMES.beginners;
    const moves = review.moves.map((move, i) => ({ ...move, label: labels[i] ?? 'best' }) as const);
    return { ...review, moves };
  };

  test('says what cost most, what came most often and what to do next', () => {
    const { sentences, next } = sumUp(GAMES.beginners, 'b', 'en', 'latin', { learner: 'b' });
    expect(sentences[0]).toMatch(/^What cost most was \d+…\u00A0\S+[.:]/);
    expect(sentences[1]).toMatch(/^Most often, \d+ times, /);
    expect(sentences.length).toBeLessThanOrEqual(3);
    expect(next).toEqual({ lesson: 'hanging-pieces', theme: 'hangingPiece' });
  });

  test('of a game without errors there is something good to say, and no homework', () => {
    const { sentences, next } = sumUp(only({ 10: 'superb' }), 'w', 'en', 'latin', { learner: 'w' });
    expect(sentences[0]).toBe('You made no mistakes in this game.');
    expect(sentences[1]).toMatch(/^What went best: the brilliant move 6\.\u00A0\S+\.$/);
    expect(next).toBeNull();
    expect(sumUp(only({}), 'both', 'ru', 'latin').sentences[0]).toMatch(/^Ошибок/);
  });

  test('a side that has made no move has no story', () => {
    const review = { ...GAMES.beginners, moves: GAMES.beginners.moves.slice(0, 1) };
    expect(sumUp(review, 'b', 'en', 'latin')).toEqual({ sentences: [], next: null });
  });

  test('every kind of error has a sentence in every language', () => {
    for (const lang of LOCALES) {
      for (const review of Object.values(GAMES)) {
        for (const side of ['w', 'b', 'both'] as const) {
          const { sentences } = sumUp(review, side, lang, 'latin');
          expect(sentences.length).toBeGreaterThanOrEqual(2);
          for (const sentence of sentences) expect(sentence).not.toMatch(/undefined|%/);
        }
      }
    }
  });
});

test('no label is without words', () => {
  const review = GAMES.beginners;
  for (const label of Object.keys(LABELS) as MoveReview['label'][]) {
    const one = { ...review, moves: [{ ...review.moves[20], label }] };
    expect(tellGame(one, 'en', 'latin')[0].text, label).not.toBe('');
  }
});
