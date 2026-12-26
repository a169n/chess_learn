import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { OpeningBook, epdOf, hashEpd, type OpeningsData } from './openings';
import { START_FEN, applyMove } from './rules';

// 1. e4 e5 2. Nf3 Nc6 3. Bb5 a6, position by position.
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const AFTER_E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const AFTER_NF3 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
const AFTER_NC6 = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
const AFTER_BB5 = 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const AFTER_A6 = 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4';
// 1. e4 e6 2. e5 d5: the pawn on e5 can take the one on d5 in passing.
const FRENCH_EN_PASSANT = 'rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3';
// A position from the middle of some game.
const MIDDLEGAME = '2r3k1/5ppp/p3p3/1p1nP3/3N4/P4P2/1P4PP/2R3K1 w - - 0 25';

/** A small book: the Ruy Lopez line up to 3. Bb5, and one made-up name to test en passant. */
function smallBook(): OpeningsData {
  const line = [START_FEN, AFTER_E4, AFTER_E5, AFTER_NF3, AFTER_NC6, AFTER_BB5, FRENCH_EN_PASSANT];
  return {
    names: {
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': ['B00', "King's Pawn Game"],
      'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['C60', 'Ruy Lopez'],
      'rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6': ['C00', 'Made-up Variation'],
    },
    book: line.map((fen) => hashEpd(epdOf(fen))).sort((a, b) => a - b),
  };
}

describe('epdOf', () => {
  test('keeps the first four fields of a FEN', () => {
    expect(epdOf(START_FEN)).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -');
    expect(epdOf(FRENCH_EN_PASSANT)).toBe(
      'rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6',
    );
    expect(epdOf('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1')).toBe(
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3',
    );
  });

  test('is the same for positions that differ only in their move counters', () => {
    expect(epdOf('4k3/8/8/8/8/8/8/4K3 w - - 12 40')).toBe(epdOf('4k3/8/8/8/8/8/8/4K3 w - - 0 1'));
  });

  test('fills in the fields a short FEN leaves out', () => {
    expect(epdOf('8/8/8/8/3R4/8/8/8')).toBe('8/8/8/8/3R4/8/8/8 w - -');
    expect(epdOf('  4k3/8/8/8/8/8/8/4K3   b  ')).toBe('4k3/8/8/8/8/8/8/4K3 b - -');
  });
});

describe('hashEpd', () => {
  test('is the 32-bit FNV-1a hash of the text', () => {
    // Published test values of the algorithm.
    expect(hashEpd('')).toBe(0x811c9dc5);
    expect(hashEpd('a')).toBe(0xe40c292c);
    expect(hashEpd('foobar')).toBe(0xbf9cf968);
  });

  test('tells the positions of a game apart', () => {
    const hashes = [START_FEN, AFTER_E4, AFTER_E5, AFTER_NF3].map((fen) => hashEpd(epdOf(fen)));
    expect(new Set(hashes).size).toBe(4);
  });
});

describe('OpeningBook', () => {
  test('names a position that ends a named line', () => {
    const book = new OpeningBook(smallBook());
    expect(book.nameAt(AFTER_E4)).toEqual({ eco: 'B00', name: "King's Pawn Game" });
    expect(book.nameAt(AFTER_BB5)).toEqual({ eco: 'C60', name: 'Ruy Lopez' });
  });

  test('has no name for other positions', () => {
    const book = new OpeningBook(smallBook());
    expect(book.nameAt(START_FEN)).toBeNull();
    expect(book.nameAt(AFTER_E5)).toBeNull();
    expect(book.nameAt(MIDDLEGAME)).toBeNull();
    expect(book.nameAt('not a fen')).toBeNull();
  });

  test('knows the positions on its lines', () => {
    const book = new OpeningBook(smallBook());
    expect(book.isBook(START_FEN)).toBe(true);
    expect(book.isBook(AFTER_E4)).toBe(true);
    expect(book.isBook(AFTER_NC6)).toBe(true);
    expect(book.isBook(AFTER_BB5)).toBe(true);
  });

  test('does not know other positions', () => {
    const book = new OpeningBook(smallBook());
    expect(book.isBook(AFTER_A6)).toBe(false);
    expect(book.isBook(MIDDLEGAME)).toBe(false);
    expect(book.isBook('not a fen')).toBe(false);
    expect(book.isBook('')).toBe(false);
  });

  test('finds a position whose FEN names an en passant square that no pawn can take on', () => {
    // FEN written by other programs has the square after every double pawn step.
    const withSquare = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
    const book = new OpeningBook(smallBook());
    expect(book.nameAt(withSquare)).toEqual({ eco: 'B00', name: "King's Pawn Game" });
    expect(book.isBook(withSquare)).toBe(true);
  });

  test('finds a position whose FEN writes the castling rights in another way', () => {
    const book = new OpeningBook(smallBook());
    const otherOrder = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b qkQK - 0 1';
    expect(book.nameAt(otherOrder)).toEqual({ eco: 'B00', name: "King's Pawn Game" });
    expect(book.isBook(otherOrder)).toBe(true);
  });

  test('keeps an en passant square that matters', () => {
    const book = new OpeningBook(smallBook());
    expect(book.nameAt(FRENCH_EN_PASSANT)).toEqual({ eco: 'C00', name: 'Made-up Variation' });
    expect(book.isBook(FRENCH_EN_PASSANT)).toBe(true);
    // The same pieces without the right to take in passing are another position.
    const withoutRight = FRENCH_EN_PASSANT.replace(' d6 ', ' - ');
    expect(book.nameAt(withoutRight)).toBeNull();
    expect(book.isBook(withoutRight)).toBe(false);
  });

  describe('lastNamed', () => {
    const game = [AFTER_E4, AFTER_E5, AFTER_NF3, AFTER_NC6, AFTER_BB5, AFTER_A6];

    test('gives the last name on the way, with the number of moves played to reach it', () => {
      const book = new OpeningBook(smallBook());
      expect(book.lastNamed(game)).toEqual({ eco: 'C60', name: 'Ruy Lopez', ply: 5 });
      expect(book.lastNamed(game.slice(0, 4))).toEqual({
        eco: 'B00',
        name: "King's Pawn Game",
        ply: 1,
      });
    });

    test('is null when no position has a name', () => {
      const book = new OpeningBook(smallBook());
      expect(book.lastNamed([])).toBeNull();
      expect(book.lastNamed([MIDDLEGAME, AFTER_A6])).toBeNull();
    });
  });
});

describe('scripts/build-openings.mjs', () => {
  const HEADER = 'eco\tname\tpgn\n';
  const load = () => import('../../scripts/build-openings.mjs');

  test('names the last position of every line and collects all positions', async () => {
    const { buildOpenings } = await load();
    const data: OpeningsData = buildOpenings([
      `${HEADER}B00\tKing's Pawn Game\t1. e4\n`,
      `${HEADER}C60\tRuy Lopez\t1. e4 e5 2. Nf3 Nc6 3. Bb5\n`,
    ]);
    expect(data.names).toEqual({
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': ['B00', "King's Pawn Game"],
      'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['C60', 'Ruy Lopez'],
    });
    // The starting position and the five positions of the longer line, each once.
    expect(data.book).toHaveLength(6);
    expect(data.book).toEqual([...data.book].sort((a, b) => a - b));
  });

  test('writes data that the opening book reads', async () => {
    const { buildOpenings } = await load();
    const book = new OpeningBook(
      buildOpenings([`${HEADER}C60\tRuy Lopez\t1. e4 e5 2. Nf3 Nc6 3. Bb5\n`]),
    );
    expect(book.nameAt(AFTER_BB5)).toEqual({ eco: 'C60', name: 'Ruy Lopez' });
    for (const fen of [START_FEN, AFTER_E4, AFTER_E5, AFTER_NF3, AFTER_NC6, AFTER_BB5]) {
      expect(book.isBook(fen)).toBe(true);
    }
    expect(book.isBook(AFTER_A6)).toBe(false);
    expect(book.nameAt(AFTER_NC6)).toBeNull();
  });

  test('names an en passant square only when a pawn can take there', async () => {
    const { buildOpenings } = await load();
    const data: OpeningsData = buildOpenings([
      `${HEADER}B00\tNo capture\t1. e4\nC00\tCapture\t1. e4 e6 2. e5 d5\n`,
    ]);
    expect(Object.keys(data.names)).toEqual([
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -',
      'rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6',
    ]);
  });

  test('stops at a line it cannot play through, naming it', async () => {
    const { buildOpenings } = await load();
    expect(() => buildOpenings([`${HEADER}B00\tBroken Line\t1. e4 e5 2. Ke3\n`])).toThrow(
      /Broken Line/,
    );
  });

  test('stops at a table that is not laid out as expected', async () => {
    const { buildOpenings } = await load();
    expect(() => buildOpenings(['name\teco\tpgn\nRuy Lopez\tC60\t1. e4\n'])).toThrow();
    expect(() => buildOpenings([`${HEADER}C60\tRuy Lopez\n`])).toThrow(/Ruy Lopez/);
  });
});

describe('the opening data that the site ships', () => {
  const file = join(dirname(fileURLToPath(import.meta.url)), '../../public/data/openings.json');
  const text = readFileSync(file, 'utf8');
  const data = JSON.parse(text) as OpeningsData;
  const book = new OpeningBook(data);

  /** The positions after each of the moves, played from the starting position. */
  function positionsOf(moves: string[]): string[] {
    let fen = START_FEN;
    return moves.map((move) => (fen = applyMove(fen, move)!.fen));
  }

  test('names well-known openings', () => {
    expect(book.nameAt(AFTER_BB5)?.name.startsWith('Ruy Lopez')).toBe(true);
    expect(book.nameAt(AFTER_BB5)?.eco).toBe('C60');
    const [sicilian] = positionsOf(['e4', 'c5']).slice(-1);
    expect(book.nameAt(sicilian)).toEqual({ eco: 'B20', name: 'Sicilian Defense' });
    const [queensGambit] = positionsOf(['d4', 'd5', 'c4']).slice(-1);
    expect(book.nameAt(queensGambit)).toEqual({ eco: 'D06', name: "Queen's Gambit" });
  });

  test('knows the positions of opening theory, from the first move on', () => {
    expect(book.isBook(START_FEN)).toBe(true);
    expect(book.isBook(AFTER_E4)).toBe(true);
    expect(book.isBook('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1')).toBe(true);
    expect(book.isBook(AFTER_NC6)).toBe(true);
  });

  test('finds a position whose FEN claims castling rights that are gone', () => {
    // 1. e4 e5 2. Ke2: the white king has moved, yet the FEN still says "KQkq".
    const sloppy = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPPKPPP/RNBQ1BNR b KQkq - 1 2';
    expect(book.nameAt(sloppy)).toEqual({ eco: 'C20', name: 'Bongcloud Attack' });
    expect(book.isBook(sloppy)).toBe(true);
  });

  test('does not know a position from the middle of a game', () => {
    expect(book.isBook(MIDDLEGAME)).toBe(false);
    expect(book.nameAt(MIDDLEGAME)).toBeNull();
  });

  test('finds the opening of a game that then leaves theory', () => {
    // An Italian Game in which both kings step forward on move four.
    const game = positionsOf(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'Ke2', 'Ke7']);
    expect(book.isBook(game[5])).toBe(true);
    expect(book.isBook(game[6])).toBe(false);
    const opening = book.lastNamed(game);
    expect(opening).toMatchObject({ eco: 'C50', ply: 6 });
    expect(opening?.name.startsWith('Italian Game')).toBe(true);
  });

  test('lists every opening with an ECO code and a name under its position', () => {
    const entries = Object.entries(data.names);
    expect(entries.length).toBeGreaterThan(3000);
    for (const [epd, value] of entries) {
      expect(epd).toMatch(/^[1-8pnbrqkPNBRQK/]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36])$/);
      expect(value).toHaveLength(2);
      expect(value[0]).toMatch(/^[A-E]\d\d$/);
      expect(value[1].trim()).not.toBe('');
    }
  });

  test('holds the book as rising numbers, each once', () => {
    expect(data.book.length).toBeGreaterThanOrEqual(Object.keys(data.names).length);
    expect(data.book.every((hash) => Number.isInteger(hash) && hash >= 0 && hash < 2 ** 32)).toBe(
      true,
    );
    expect(data.book.every((hash, index) => index === 0 || hash > data.book[index - 1])).toBe(true);
  });

  test('has every named position in the book, hashed as this module hashes', () => {
    const hashes = new Set(data.book);
    const missing = Object.keys(data.names).filter((epd) => !hashes.has(hashEpd(epd)));
    expect(missing).toEqual([]);
  });

  test('stays small enough to fetch on a phone', () => {
    expect(Buffer.byteLength(text)).toBeLessThan(700_000);
  });
});

describe('loadOpeningBook', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  // The book is kept for the life of the page, so every test loads the module afresh.
  async function freshModule(fetch: () => Promise<Response>) {
    const spy = vi.fn(fetch);
    vi.stubGlobal('fetch', spy);
    vi.resetModules();
    return { spy, openings: await import('./openings') };
  }

  test('fetches the book from the data folder', async () => {
    const { spy, openings } = await freshModule(
      async () => new Response(JSON.stringify(smallBook())),
    );
    const book = await openings.loadOpeningBook();
    expect(spy).toHaveBeenCalledWith('/data/openings.json');
    expect(book.nameAt(AFTER_BB5)).toEqual({ eco: 'C60', name: 'Ruy Lopez' });
    expect(book.isBook(AFTER_A6)).toBe(false);
  });

  test('fetches the book from under the path the site is served from', async () => {
    // On GitHub Pages the site, and with it the data folder, lives under /chess_learn/.
    vi.stubEnv('BASE_URL', '/chess_learn/');
    const { spy, openings } = await freshModule(
      async () => new Response(JSON.stringify(smallBook())),
    );
    await openings.loadOpeningBook();
    expect(spy).toHaveBeenCalledWith('/chess_learn/data/openings.json');
  });

  test('fetches only once, however often it is asked', async () => {
    const { spy, openings } = await freshModule(
      async () => new Response(JSON.stringify(smallBook())),
    );
    const [first, second] = await Promise.all([
      openings.loadOpeningBook(),
      openings.loadOpeningBook(),
    ]);
    const third = await openings.loadOpeningBook();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
    expect(third).toBe(first);
  });

  test('fails when the file cannot be fetched, and tries again the next time', async () => {
    let online = false;
    const { spy, openings } = await freshModule(async () =>
      online
        ? new Response(JSON.stringify(smallBook()))
        : new Response('Not found', { status: 404 }),
    );
    await expect(openings.loadOpeningBook()).rejects.toThrow('openings-unavailable');
    online = true;
    const book = await openings.loadOpeningBook();
    expect(book.isBook(AFTER_E4)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  test('fails when the network fails', async () => {
    const { openings } = await freshModule(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(openings.loadOpeningBook()).rejects.toThrow('openings-unavailable');
  });

  test('fails with a rejected promise, not a thrown error, where there is no fetch', async () => {
    vi.stubGlobal('fetch', undefined);
    vi.resetModules();
    const openings = await import('./openings');
    let promise: Promise<unknown> | undefined;
    expect(() => {
      promise = openings.loadOpeningBook();
    }).not.toThrow();
    await expect(promise).rejects.toThrow('openings-unavailable');
  });

  test('fails when the file is not an openings book', async () => {
    const { openings } = await freshModule(async () => new Response('{"names":[1,2,3]}'));
    await expect(openings.loadOpeningBook()).rejects.toThrow('openings-unavailable');
    const html = await freshModule(async () => new Response('<!doctype html><title>404</title>'));
    await expect(html.openings.loadOpeningBook()).rejects.toThrow('openings-unavailable');
  });
});
