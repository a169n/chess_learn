// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { learnerOf } from '@/storage';
import { parseChesscomMonth } from './chesscom';
import { listGames, nameInFile, storedFrom } from './listed';

const recorded = (name: string) =>
  readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8');
const MONTH = recorded('chesscom-2025-11.pgn').split('\n\n\n');

describe('listGames', () => {
  test('the monthly file of Chess.com: the same list as from the site, newest first', () => {
    const { games, learner, others } = listGames(MONTH);
    expect(learner).toBe('Learner'); // The one who played in every game.
    expect(games).toHaveLength(MONTH.length - 1); // One is Chess960.
    expect(others).toBe(1);
    expect(games.every((game, i) => i === 0 || game.playedAt! <= games[i - 1].playedAt!)).toBe(
      true,
    );
    expect(games.find((game) => game.id.endsWith('936c-82a95d01000f'))).toMatchObject({
      id: 'chesscom:53740a7f-cbdd-11f0-936c-82a95d01000f',
      source: 'chesscom',
      black: 'Learner',
      whiteRating: 884,
      blackRating: 1904,
      learner: 'b',
      result: '1-0',
      timeControl: { kind: 'clock', initial: 600, increment: 0 },
      playedAt: Date.UTC(2025, 10, 27, 22, 19, 59),
    });
  });

  test('a game has the same id from the file and from the site', () => {
    const [game] = parseChesscomMonth(JSON.parse(recorded('chesscom-2026-11.json')), 'learner');
    const [listed] = listGames([game.pgn]).games;
    expect(listed.id).toBe(game.id);
    expect(listed.playedAt).toBe(game.playedAt);
    expect(listed.timeControl).toEqual(game.timeControl);
  });

  test('a game of Lichess', () => {
    const { pgn } = JSON.parse(recorded('lichess-games.ndjson').split('\n')[0]) as { pgn: string };
    expect(listGames([pgn], ['learner']).games[0]).toMatchObject({
      id: 'lichess:lkJHPrYa',
      source: 'lichess',
      learner: 'b',
      timeControl: { kind: 'clock', initial: 600, increment: 0 },
    });
  });

  test('a game that is there twice is listed once', () => {
    const { games, others } = listGames([...MONTH, ...MONTH]);
    expect(games).toHaveLength(MONTH.length - 1);
    expect(others).toBe(1);
  });

  const game = (white: string, black: string, more = '') =>
    `[White "${white}"]\n[Black "${black}"]\n${more}[Result "1-0"]\n\n1. e4 1-0`;

  test('any other game keeps its place and what is known of it', () => {
    const { games, learner } = listGames([
      game('Anna', 'Boris', '[Date "2024.03.09"]\n[Event "Club"]\n'),
      game('?', 'Vera'),
    ]);
    expect(learner).toBeNull();
    expect(games).toMatchObject([
      { id: '0', source: 'pgn', white: 'Anna', date: '2024.03.09', event: 'Club', playedAt: null },
      { id: '1', source: 'pgn', white: '', black: 'Vera', learner: null, timeControl: null },
    ]);
  });

  test('whose games they are: a name that is known, or the one that is in all of them', () => {
    const both = [game('Anna', 'Boris'), game('Boris', 'Anna'), game('Anna', 'Boris')];
    // Two people played all of them: nobody can say which of the two is the reader.
    expect(listGames(both).learner).toBeNull();
    expect(listGames(both, ['', 'vera', 'BORIS']).games.map((g) => g.learner)).toEqual([
      'b',
      'w',
      'b',
    ]);
    const three = [game('Anna', 'Boris'), game('Vera', 'Anna'), game('Anna', 'Gleb')];
    expect(listGames(three).learner).toBe('Anna');
    // Two games say too little.
    expect(listGames(three.slice(0, 2)).learner).toBeNull();
  });

  test('games of other variants of chess are left out and counted', () => {
    const variants = [
      game('A', 'B', '[Variant "Chess960"]\n'),
      game('C', 'D', '[Variant "Standard"]\n'),
      game('E', 'F', '[Variant "From Position"]\n'),
    ];
    const { games, others } = listGames(variants);
    expect(games.map((g) => g.white)).toEqual(['C', 'E']);
    expect(others).toBe(1);
  });
});

test('nameInFile: the monthly file has the name of the player in its own', () => {
  expect(nameInFile('ChessCom_erik_202511.pgn')).toBe('erik');
  expect(nameInFile('ChessCom_a_b-c_202511 (1).pgn')).toBe('a_b-c');
  expect(nameInFile('games.pgn')).toBe('');
});

test('storedFrom: the game as it is saved', () => {
  const [first] = listGames(MONTH).games;
  const stored = storedFrom(first, 7)!;
  expect(stored).toMatchObject({ id: first.id, source: 'chesscom', createdAt: 7 });
  expect(learnerOf(stored)).toBe(first.learner);
  // A game from nowhere in particular is known by its moves.
  const [plain] = listGames(['1. e4 e5'], []).games;
  expect(storedFrom(plain, 7)).toMatchObject({ source: 'pgn', white: '' });
  expect(storedFrom(plain, 7)!.id).toMatch(/^pgn:/);
  expect(storedFrom(listGames(['1. e4 e5 2. Ke4']).games[0], 7)).toBeNull();
});
