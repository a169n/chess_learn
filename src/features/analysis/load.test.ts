import { describe, expect, test } from 'vitest';
import { START_FEN } from '@/chess';
import { readLoadText } from './load';

const KINGS = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';
const GAME = '[White "Anna"]\n[Black "Boris"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 (2. f4) Nc6 1-0';

/** The moves and the starting position of what was read; fails when nothing was. */
function loaded(text: string) {
  const result = readLoadText(text);
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
  const { tree, games, variations } = result;
  return {
    start: tree.get(tree.rootId).fen,
    moves: tree.mainline().map((node) => node.move?.san),
    headers: tree.headers,
    games,
    variations,
  };
}

const refusal = (text: string) => {
  const result = readLoadText(text);
  return result.ok ? null : result.problem;
};

describe('readLoadText', () => {
  test('a FEN gives that position without moves', () => {
    expect(loaded(KINGS)).toMatchObject({ start: KINGS, moves: [], games: 1 });
  });

  test('a FEN is loaded as the chess core writes it', () => {
    // A no-break space, spaces round it, no counters and a right to castle that is not there.
    expect(loaded(`  4k3/8/8/8/8/8/8/4K2R\u00A0w KQ \n`).start).toBe(KINGS);
  });

  test('a PGN gives its main line and its tags', () => {
    expect(loaded(GAME)).toMatchObject({
      start: START_FEN,
      moves: ['e4', 'e5', 'Nf3', 'Nc6'],
      headers: { White: 'Anna', Black: 'Boris' },
      games: 1,
    });
  });

  test.each([
    `"${KINGS}"`,
    `«${KINGS}»`,
    `FEN: ${KINGS}`,
    `fen:${KINGS}`,
    `FEN "${KINGS}"`,
    `"FEN: ${KINGS}"`,
  ])('a FEN is found in quotation marks and behind its name: %s', (text) => {
    expect(loaded(text)).toMatchObject({ start: KINGS, moves: [] });
  });

  test('a position in quotation marks that is not legal is still a FEN', () => {
    expect(refusal('"8/8/8/8/8/8/8/4K2R w K - 0 1"')).toBe('fen');
    expect(refusal('FEN: 8/8/8/8/8/8/8/4K2R w K - 0 1')).toBe('fen');
  });

  test('moves in long notation are a PGN', () => {
    expect(loaded('e2-e4 e7-e5').moves).toEqual(['e4', 'e5']);
    expect(loaded('1. e2-e4 e7-e5 2. Ng1-f3').moves).toEqual(['e4', 'e5', 'Nf3']);
    expect(loaded('1. e2e4 d7d5 2. e4xd5').moves).toEqual(['e4', 'd5', 'exd5']);
    expect(refusal('e2-e4 e7-e2')).toBe('pgn');
  });

  test('says whether variations were left out', () => {
    expect(loaded(GAME).variations).toBe(true);
    expect(loaded('1. e4 e5 (1... c5 {x} (1... e6)) 2. Nf3 *').variations).toBe(true);
    expect(loaded('1. e4 e5 2. Nf3 *').variations).toBe(false);
    // Parentheses in a tag or in a comment are no variation, nor are those of the next game.
    expect(
      loaded('[Event "Cup (final)"]\n\n1. e4 {good (very)} e5 ; (so\n2. Nf3 *').variations,
    ).toBe(false);
    expect(loaded('1. e4 *\n\n1. d4 (1. c4) *').variations).toBe(false);
    expect(loaded(KINGS).variations).toBe(false);
  });

  test('bare moves are a PGN too', () => {
    expect(loaded('1.e4 c5').moves).toEqual(['e4', 'c5']);
    expect(loaded('e4 c5 Nf3').moves).toEqual(['e4', 'c5', 'Nf3']);
  });

  test('a PGN with a FEN tag starts from that position', () => {
    expect(loaded(`[SetUp "1"]\n[FEN "${KINGS}"]\n\n1. O-O+ *`)).toMatchObject({
      start: KINGS,
      moves: ['O-O'],
    });
  });

  test('of several games the first is loaded, and their number is told', () => {
    expect(loaded(`${GAME}\n\n[White "C"]\n\n1. d4 d5 *`)).toMatchObject({
      moves: ['e4', 'e5', 'Nf3', 'Nc6'],
      games: 2,
    });
  });

  test.each(['', '   \n\t '])('an empty box is told apart (%j)', (text) => {
    expect(refusal(text)).toBe('empty');
  });

  test.each([
    ['no black king', '8/8/8/8/8/8/8/4K2R w K - 0 1'],
    ['no side to move', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'],
    ['the side that waits is in check', '4k3/8/8/8/8/8/8/4K2r b - - 0 1'],
    ['a rank too short', 'rnbqkbnr/ppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'],
    ['seven ranks', 'rnbqkbnr/pppppppp/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'],
  ])('a FEN that is not a legal position: %s', (_why, text) => {
    expect(refusal(text)).toBe('fen');
  });

  test.each([
    ['an illegal move', '1. e4 e5 2. Ke3'],
    ['a move that is mistyped, behind tags', '[White "Anna"]\n\n1. e4 e9'],
    ['an illegal move without numbers', 'e4 e5 Bb6'],
    ['a FEN tag that is not legal', '[FEN "8/8/8/8/8/8/8/8 w - - 0 1"]\n\n1. e4'],
  ])('a PGN that cannot be played: %s', (_why, text) => {
    expect(refusal(text)).toBe('pgn');
  });

  test.each([
    '1. e4 e5 2. Кf3 Кc6',
    '1. e4 e5 2. Сc4',
    '1. Кf3',
    '1.e4 e5 2.Фh5 Крe7',
    '1. e4 e5 2. Кf3 Кc6 3. Кxe5',
  ])('Russian piece letters are told as what they are: %s', (text) => {
    expect(refusal(text)).toBe('russianLetters');
  });

  test('Russian letters in a comment are not blamed for a wrong move', () => {
    expect(refusal('1. e4 {лучше Кf3} e5 2. Ke3')).toBe('pgn');
    expect(loaded('1. e4 {лучше Кf3} e5').moves).toEqual(['e4', 'e5']);
  });

  test.each([
    'hello',
    'привет, как дела?',
    '12345',
    '*',
    '1-0',
    'https://lichess.org/abcdefgh',
    '{"a": 1}',
    '<b>e</b>',
  ])('rubbish is neither: %s', (text) => {
    expect(refusal(text)).toBe('neither');
  });
});
