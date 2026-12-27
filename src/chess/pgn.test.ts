import { describe, expect, test, vi } from 'vitest';
import { parseGame, splitPgn, splitPgnInSteps } from './pgn';
import { START_FEN } from './rules';

const ITALIAN = `[Event "Casual game"]
[Site "Berlin"]
[White "Anderssen"]
[Black "Dufresne"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0`;

const FOOLS_MATE = `[Event "Second game"]
[White "A"]
[Black "B"]
[Result "0-1"]

1. f3 e5 2. g4 Qh4# 0-1`;

const sans = (pgn: string) => parseGame(pgn)?.moves.map((move) => move.san);

describe('splitPgn', () => {
  test('returns one string per game', () => {
    expect(splitPgn(`${ITALIAN}\n\n${FOOLS_MATE}`)).toEqual([ITALIAN, FOOLS_MATE]);
    expect(splitPgn(`${ITALIAN}\n\n${FOOLS_MATE}\n`)).toHaveLength(2);
  });

  test('returns a single game as it is, without the white space around it', () => {
    expect(splitPgn(`\n\n${ITALIAN}\n\n`)).toEqual([ITALIAN]);
  });

  test('returns nothing for empty text', () => {
    expect(splitPgn('')).toEqual([]);
    expect(splitPgn(' \n\t\n')).toEqual([]);
  });

  test('does not need a blank line between games', () => {
    expect(splitPgn(`${ITALIAN}\n${FOOLS_MATE}`)).toEqual([ITALIAN, FOOLS_MATE]);
  });

  test('reads Windows line endings and a byte order mark', () => {
    const windows = `\uFEFF${ITALIAN}\n\n${FOOLS_MATE}`.replaceAll('\n', '\r\n');
    const games = splitPgn(windows);
    expect(games).toHaveLength(2);
    expect(games[0].startsWith('[Event "Casual game"]')).toBe(true);
    expect(games[1].startsWith('[Event "Second game"]')).toBe(true);
  });

  test('splits games that have no tags at their results', () => {
    expect(splitPgn('1. e4 e5 1-0\n\n1. d4 d5 0-1\n\n1. c4 *')).toEqual([
      '1. e4 e5 1-0',
      '1. d4 d5 0-1',
      '1. c4 *',
    ]);
  });

  test('keeps a comment that follows the result with its game', () => {
    expect(splitPgn('1. e4 1-0 {White won on time}\n\n1. d4 *')).toEqual([
      '1. e4 1-0 {White won on time}',
      '1. d4 *',
    ]);
  });

  test('does not split inside a comment or a variation', () => {
    const tagInComment = '[Event "x"]\n\n1. e4 {a note:\n[Event "not a tag"]\n} e5 *';
    expect(splitPgn(tagInComment)).toEqual([tagInComment]);
    const resultInVariation = '1. e4 (1. d4 d5 1-0) e5 *';
    expect(splitPgn(resultInVariation)).toEqual([resultInVariation]);
  });

  test('gives text that is not PGN back as one piece', () => {
    expect(splitPgn('hello world')).toEqual(['hello world']);
  });
});

describe('parseGame', () => {
  test('reads the tags, the moves and the result', () => {
    const game = parseGame(ITALIAN);
    expect(game?.headers).toEqual({
      Event: 'Casual game',
      Site: 'Berlin',
      White: 'Anderssen',
      Black: 'Dufresne',
      Result: '1-0',
    });
    expect(game?.startFen).toBe(START_FEN);
    expect(game?.moves.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']);
    expect(game?.result).toBe('1-0');
  });

  test('gives every move with the position after it', () => {
    const game = parseGame(ITALIAN);
    expect(game?.moves[0]).toEqual({
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
      san: 'e4',
      uci: 'e2e4',
      from: 'e2',
      to: 'e4',
      piece: 'p',
      color: 'w',
      isCapture: false,
      isCastle: false,
      isEnPassant: false,
      isCheck: false,
      isCheckmate: false,
    });
    expect(game?.moves[5]).toMatchObject({
      fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      uci: 'f8c5',
      color: 'b',
    });
    expect(parseGame(FOOLS_MATE)?.moves[3]).toMatchObject({ san: 'Qh4#', isCheckmate: true });
  });

  test('plays through a whole game', () => {
    // Morphy against the Duke of Brunswick and Count Isouard, Paris 1858.
    const game = parseGame(`[Event "A night at the opera"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7
8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7
14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`);
    expect(game?.moves).toHaveLength(33);
    expect(game?.moves[22]).toMatchObject({ san: 'O-O-O', uci: 'e1c1', isCastle: true });
    expect(game?.moves[32]).toMatchObject({
      san: 'Rd8#',
      isCheckmate: true,
      fen: '1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5 b k - 1 17',
    });
  });

  test('takes the result from the Result tag, or else from the end of the moves', () => {
    expect(parseGame(ITALIAN)?.result).toBe('1-0');
    expect(parseGame('1. e4 e5 0-1')?.result).toBe('0-1');
    expect(parseGame('1. e4 e5 1/2-1/2')?.result).toBe('1/2-1/2');
    expect(parseGame('1. e4 e5')?.result).toBe('*');
    expect(parseGame('1. e4 e5 *')?.result).toBe('*');
    expect(parseGame('[Result "*"]\n\n1. e4 e5 1/2-1/2')?.result).toBe('1/2-1/2');
    expect(parseGame('[Result "1-0"]\n\n1. e4 e5 *')?.result).toBe('1-0');
    // A game that is over on the board has its result, whatever is written.
    expect(parseGame('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#')?.result).toBe('1-0');
    expect(parseGame('1. f3 e5 2. g4 Qh4# *')?.result).toBe('0-1');
    expect(parseGame('[FEN "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1"]\n\n1. Qf7 *')?.result).toBe('1/2-1/2');
    expect(parseGame('[Result "1-0"]\n\n1. e4 e5')?.headers.Result).toBe('1-0');
  });

  test('reads a draw written with a fraction sign or a dash', () => {
    expect(parseGame('1. e4 e5 ½-½')?.result).toBe('1/2-1/2');
    expect(parseGame('1. e4 e5 1–0')?.result).toBe('1-0');
  });

  test('starts from the position in the FEN tag', () => {
    const game = parseGame('[SetUp "1"]\n[FEN "8/P7/8/8/8/8/8/k6K w - - 0 1"]\n\n1. a8=Q+ Kb2 *');
    expect(game?.startFen).toBe('8/P7/8/8/8/8/8/k6K w - - 0 1');
    expect(game?.moves.map((move) => move.san)).toEqual(['a8=Q+', 'Kb2']);
    expect(game?.moves[1].fen).toBe('Q7/8/8/8/8/8/1k6/7K w - - 1 2');
    expect(game?.headers.FEN).toBe('8/P7/8/8/8/8/8/k6K w - - 0 1');
  });

  test('starts with Black when the position says so, and writes the start as chess.js does', () => {
    const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
    const game = parseGame(`[FEN "${afterE4}"]\n\n1... e5 2. Nf3 *`);
    // No black pawn can take on e3, so the square is not kept.
    expect(game?.startFen).toBe('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    expect(game?.moves.map((move) => `${move.color} ${move.san}`)).toEqual(['b e5', 'w Nf3']);
  });

  test('skips comments, variations and annotations', () => {
    const pgn = `1. e4 {best by test} e5 $1 (1... c5 2. Nf3 (2. c3 {Alapin}) d6) 2. Nf3! Nc6?!
; a remark that runs to the end of the line: 3. d4
3. Bb5 +=
*`;
    expect(sans(pgn)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
  });

  test('reads games as Lichess and Chess.com write them', () => {
    const lichess =
      '1. e4 { [%eval 0.17] [%clk 0:05:00] } 1... e5 { [%eval 0.19] [%clk 0:04:58] } 2. Nf3 1/2-1/2';
    expect(sans(lichess)).toEqual(['e4', 'e5', 'Nf3']);
    expect(parseGame(lichess)?.result).toBe('1/2-1/2');
    const chessCom =
      '1. e4 {[%clk 0:09:59.9]} 1... e5 {[%clk 0:09:58.5]} 2. Nf3 {[%clk 0:09:57]} 0-1';
    expect(sans(chessCom)).toEqual(['e4', 'e5', 'Nf3']);
  });

  test('reads move numbers written in other ways', () => {
    expect(sans('1.e4 e5 2.Nf3 Nc6')).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(sans('1. e4 1...e5 2. Nf3')).toEqual(['e4', 'e5', 'Nf3']);
    expect(sans('1. e4 1. ... e5')).toEqual(['e4', 'e5']);
    expect(sans('1 e4 e5 2 Nf3')).toEqual(['e4', 'e5', 'Nf3']);
    expect(sans('e4 e5 Nf3')).toEqual(['e4', 'e5', 'Nf3']);
  });

  test('reads moves that are not written in strict SAN', () => {
    expect(sans('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. 0-0 Nf6')).toEqual([
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bc4',
      'Bc5',
      'O-O',
      'Nf6',
    ]);
    expect(sans('1. e2e4 e7-e5 2. Ng1f3')).toEqual(['e4', 'e5', 'Nf3']);
    expect(sans('1. e4 d5 2. exd5 e.p.')).toEqual(['e4', 'd5', 'exd5']);
  });

  test('reads Windows line endings', () => {
    const game = parseGame(ITALIAN.replaceAll('\n', '\r\n'));
    expect(game?.headers.White).toBe('Anderssen');
    expect(game?.moves).toHaveLength(6);
    expect(game?.result).toBe('1-0');
  });

  test('reads quotes inside a tag value, escaped or not', () => {
    expect(parseGame('[Event "The \\"Big\\" Open"]\n\n1. e4 *')?.headers.Event).toBe(
      'The "Big" Open',
    );
    expect(parseGame('[Event "John "The Rock" Doe"]\n\n1. e4 *')?.headers.Event).toBe(
      'John "The Rock" Doe',
    );
    expect(parseGame('[Site "C:\\\\games"]\n\n1. e4 *')?.headers.Site).toBe('C:\\games');
  });

  test('reads a tag whose name is not made of letters and digits only', () => {
    const game = parseGame('[White-Elo "1500"]\n[Black.Elo "1480"]\n\n1. e4 e5 *');
    expect(game?.headers).toEqual({ 'White-Elo': '1500', 'Black.Elo': '1480' });
    expect(game?.moves).toHaveLength(2);
  });

  test('reads two tags on one line', () => {
    expect(parseGame('[White "A"] [Black "B"]\n\n1. e4 *')?.headers).toEqual({
      White: 'A',
      Black: 'B',
    });
  });

  test('reads a game that has tags and no moves', () => {
    const game = parseGame('[White "A"]\n[Black "B"]\n[Result "1-0"]');
    expect(game?.moves).toEqual([]);
    expect(game?.result).toBe('1-0');
    expect(game?.startFen).toBe(START_FEN);
  });

  test('reads only the first of several games', () => {
    const game = parseGame(`${ITALIAN}\n\n${FOOLS_MATE}`);
    expect(game?.headers.White).toBe('Anderssen');
    expect(game?.moves).toHaveLength(6);
  });

  test('skips a line that starts with a percent sign', () => {
    expect(sans('% exported by some program\n1. e4 e5 *')).toEqual(['e4', 'e5']);
  });

  test('is null for text that is not a game', () => {
    expect(parseGame('')).toBeNull();
    expect(parseGame('   \n')).toBeNull();
    expect(parseGame('hello world')).toBeNull();
    expect(parseGame('{only a comment}')).toBeNull();
    expect(parseGame(START_FEN)).toBeNull();
  });

  test('is null when a move is not legal', () => {
    expect(parseGame('1. e4 e9')).toBeNull();
    expect(parseGame('1. e4 e5 2. Ke3')).toBeNull();
    expect(parseGame('1. e4 e5 2. Nf3 Nc6 3. garbage')).toBeNull();
  });

  test('is null when the game passes a move, which chess cannot do', () => {
    // Leaving the pass out would give a game that plays through: 1. e4 e5.
    expect(parseGame('1. e4 -- e5')).toBeNull();
    expect(parseGame('1. e4 Z0 e5')).toBeNull();
    expect(parseGame('1. e4 e5 2. -- Nc6')).toBeNull();
  });

  test('is null when a pawn promotes without saying to what', () => {
    const start = '[FEN "8/P7/8/8/8/8/8/k6K w - - 0 1"]\n\n';
    expect(parseGame(`${start}1. a7a8`)).toBeNull();
    expect(parseGame(`${start}1. a8`)).toBeNull();
    expect(sans(`${start}1. a7a8q`)).toEqual(['a8=Q+']);
    expect(sans(`${start}1. a8Q`)).toEqual(['a8=Q+']);
  });

  test('is null when the FEN tag is not a legal position', () => {
    expect(parseGame('[FEN "8/8/8/8/3R4/8/8/8 w - - 0 1"]\n\n1. Rd5 *')).toBeNull();
    expect(parseGame('[FEN "nonsense"]\n\n1. e4 *')).toBeNull();
  });

  test('is null when a bracket is closed that was never opened', () => {
    expect(parseGame('1. e4 ) e5')).toBeNull();
    expect(parseGame('1. e4 } e5')).toBeNull();
  });

  test('reads what it can of a comment or variation that is never closed', () => {
    expect(sans('1. e4 e5 {the rest is a comment 2. Nf3')).toEqual(['e4', 'e5']);
    expect(sans('1. e4 e5 (2. d4 exd4')).toEqual(['e4', 'e5']);
  });
});

describe('splitPgnInSteps', () => {
  test('gives the same games as splitPgn', async () => {
    const text = `${ITALIAN}\n\n${FOOLS_MATE}\n\n1. e4 (1. d4 d5) e5 *`;
    expect(await splitPgnInSteps(text)).toEqual(splitPgn(text));
    expect(await splitPgnInSteps('')).toEqual([]);
  });

  test('lets the page do other things in between', async () => {
    const text = `${ITALIAN}\n\n`.repeat(3000);
    // Every look at the clock takes a millisecond here, however fast the machine reads.
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += 1));
    let turns = 0;
    const other = setInterval(() => (turns += 1), 0);
    const games = await splitPgnInSteps(text);
    clearInterval(other);
    clock.mockRestore();
    expect(games).toHaveLength(3000);
    expect(turns).toBeGreaterThan(1);
  });

  test('can be stopped', async () => {
    const stopper = new AbortController();
    const games = splitPgnInSteps(`${ITALIAN}\n\n`.repeat(3000), stopper.signal);
    stopper.abort();
    await expect(games).rejects.toMatchObject({ name: 'AbortError' });
  });
});
