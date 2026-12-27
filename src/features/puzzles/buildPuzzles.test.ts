// @vitest-environment node
// The script that builds the puzzle files, on small tables. What it has written for the site
// is checked in puzzleFiles.test.ts.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants, zstdCompressSync } from 'node:zlib';
import { afterEach, describe, expect, test } from 'vitest';
import {
  BANDS,
  LIMITS,
  checkPuzzle,
  readZstd,
  selectPuzzles,
  toFiles,
} from '../../../scripts/build-puzzles.mjs';
import type { PuzzleRow } from './puzzleData';

const HEADER =
  'PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags';

interface Row {
  id: string;
  fen?: string;
  moves?: string;
  rating?: number;
  deviation?: number;
  popularity?: number;
  plays?: number;
  themes?: string;
}

// Black brings the king to h8, White mates on the last rank.
const FEN = '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1';
const MOVES = 'g8h8 a1a8';

function line(row: Row): string {
  return [
    row.id,
    row.fen ?? FEN,
    row.moves ?? MOVES,
    row.rating ?? 1000,
    row.deviation ?? 80,
    row.popularity ?? 90,
    row.plays ?? 1000,
    row.themes ?? 'mateIn1 oneMove',
    'https://lichess.org/abcdefgh#40',
    '',
  ].join(',');
}

const table = (...rows: Row[]) => `${[HEADER, ...rows.map(line)].join('\n')}\n`;

/** The text in pieces of `size` characters, as a stream delivers it. */
async function* pieces(text: string, size = text.length) {
  for (let at = 0; at < text.length; at += size) yield text.slice(at, at + size);
}

/** The ids in one file of the selection, best first. */
async function idsIn(source: string, band: number, rows: Row[], limits = LIMITS) {
  const { shards } = await selectPuzzles(pieces(table(...rows)), limits);
  return (shards.get(source)?.get(band) ?? []).map(([id]) => id);
}

describe('the filter', () => {
  test.each<[string, Omit<Row, 'id'>, boolean]>([
    ['popularity 80', { popularity: 80 }, true],
    ['popularity 79', { popularity: 79 }, false],
    ['a negative popularity', { popularity: -20 }, false],
    ['500 plays', { plays: 500 }, true],
    ['499 plays', { plays: 499 }, false],
    ['deviation 90', { deviation: 90 }, true],
    ['deviation 91', { deviation: 91 }, false],
    ['rating 400', { rating: 400 }, true],
    ['rating 399', { rating: 399 }, false],
    ['rating 2399', { rating: 2399 }, true],
    ['rating 2400', { rating: 2400 }, false],
  ])('%s: %s', async (_, row, kept) => {
    const result = await selectPuzzles(pieces(table({ id: 'aaaaa', ...row })));
    expect(result.read).toBe(1);
    expect(result.eligible).toBe(kept ? 1 : 0);
    expect(result.shards.get('mixed')!.size).toBe(kept ? 1 : 0);
  });
});

describe('the bands', () => {
  test('there are 20, from 400 to 2300', () => {
    expect(BANDS).toHaveLength(20);
    expect(BANDS[0]).toBe(400);
    expect(BANDS.at(-1)).toBe(2300);
  });

  test.each([
    [400, 400],
    [499, 400],
    [500, 500],
    [1234, 1200],
    [2399, 2300],
  ])('rating %i goes into band %i', async (rating, band) => {
    expect(await idsIn('mixed', band, [{ id: 'aaaaa', rating }])).toEqual(['aaaaa']);
  });
});

describe('the selection', () => {
  test('keeps 400 puzzles per band for the mix and 80 per band for a theme', async () => {
    expect(LIMITS).toEqual({ mixed: 400, theme: 80 });
    const rows = Array.from({ length: 1500 }, (_, i) => ({
      id: `p${String(i).padStart(4, '0')}`,
      plays: 1000 + ((i * 7) % 1500), // every number of plays once, in no order
      themes: 'fork',
    }));
    const best = [...rows].sort((a, b) => b.plays - a.plays).map((row) => row.id);
    expect(await idsIn('mixed', 1000, rows)).toEqual(best.slice(0, 400));
    expect(await idsIn('fork', 1000, rows)).toEqual(best.slice(0, 80));
  });

  test('the best have the highest popularity, then the most plays, then the first id', async () => {
    const rows = [
      { id: 'ccccc', popularity: 90, plays: 2000 },
      { id: 'bbbbb', popularity: 90, plays: 2000 },
      { id: 'aaaaa', popularity: 90, plays: 1000 },
      { id: 'zzzzz', popularity: 95, plays: 500 },
      { id: 'BBBBB', popularity: 90, plays: 2000 },
    ];
    const order = ['zzzzz', 'BBBBB', 'bbbbb', 'ccccc', 'aaaaa'];
    expect(await idsIn('mixed', 1000, rows)).toEqual(order);
    expect(await idsIn('mixed', 1000, [...rows].reverse())).toEqual(order);
    expect(await idsIn('mixed', 1000, rows, { mixed: 3, theme: 3 })).toEqual(order.slice(0, 3));
  });

  test('a puzzle goes into the file of each of its themes that the site offers', async () => {
    const { shards } = await selectPuzzles(
      pieces(table({ id: 'aaaaa', themes: 'crushing endgame fork short' })),
    );
    expect([...shards.keys()].slice(0, 3)).toEqual(['mixed', 'mateIn1', 'mateIn2']);
    const filled = [...shards].filter(([, bands]) => bands.size > 0).map(([source]) => source);
    expect(filled).toEqual(['mixed', 'fork', 'endgame']);
  });

  test('a puzzle is [id, fen, moves, rating, themes], with the themes the site offers', async () => {
    const { shards } = await selectPuzzles(
      pieces(table({ id: 'aaaaa', rating: 1234, themes: 'crushing endgame fork short' })),
    );
    expect(shards.get('mixed')!.get(1200)).toEqual([['aaaaa', FEN, MOVES, 1234, 'endgame fork']]);
  });
});

describe('reading the table', () => {
  const rows = [
    { id: 'aaaaa', plays: 3000 },
    { id: 'bbbbb', plays: 2000 },
    { id: 'ccccc', plays: 1000 },
  ];

  test.each([1, 7, 100])('lines may be cut anywhere (pieces of %i)', async (size) => {
    const result = await selectPuzzles(pieces(table(...rows), size));
    expect(result.read).toBe(3);
    expect(
      result.shards
        .get('mixed')!
        .get(1000)!
        .map(([id]) => id),
    ).toEqual(['aaaaa', 'bbbbb', 'ccccc']);
  });

  test('the last line may end without a line break, and lines may end as on Windows', async () => {
    expect((await selectPuzzles(pieces(table(...rows).trimEnd()))).read).toBe(3);
    const windows = await selectPuzzles(pieces(table(...rows).replaceAll('\n', '\r\n'), 5));
    expect(windows.read).toBe(3);
  });

  test('columns are found by name, so a new column does no harm', async () => {
    const text = `New,${HEADER},DailyDate\nx,${line({ id: 'aaaaa' })},\n`;
    const { shards } = await selectPuzzles(pieces(text));
    expect(shards.get('mixed')!.get(1000)![0][0]).toBe('aaaaa');
  });

  test('a table that is not the expected one stops the script', async () => {
    await expect(selectPuzzles(pieces('PuzzleId,FEN\na,b\n'))).rejects.toThrow(/Moves/);
    await expect(selectPuzzles(pieces(''))).rejects.toThrow(/empty/i);
    await expect(selectPuzzles(pieces(`${HEADER}\naaaaa,only,three\n`))).rejects.toThrow(/line 2/i);
    await expect(
      selectPuzzles(pieces(table({ id: 'aaaaa' }).replace(',1000,', ',many,'))),
    ).rejects.toThrow(/line 2/i);
  });
});

describe('checkPuzzle', () => {
  const puzzle = (fen: string, moves: string): PuzzleRow => ['aaaaa', fen, moves, 1000, 'fork'];

  test('accepts a puzzle whose moves can be played', () => {
    expect(() => checkPuzzle(puzzle(FEN, MOVES))).not.toThrow();
  });

  test.each([
    ['a move that is not legal', FEN, 'g8h8 a1b8'],
    ['a position that is not legal', '8/8/8/8/8/8/8/R5K1 b - - 0 1', 'g8h8 a1a8'],
    ["no move of the learner's", FEN, 'g8h8'],
    ["a last move of the opponent's", FEN, 'g8h8 a1a7 h8g8'],
  ])('refuses %s', (_, fen, moves) => {
    expect(() => checkPuzzle(puzzle(fen, moves))).toThrow(/aaaaa/);
  });
});

describe('toFiles', () => {
  test('writes one file per source and band that has puzzles, and an index', async () => {
    const { shards } = await selectPuzzles(
      pieces(
        table(
          { id: 'aaaaa', rating: 450, themes: 'fork' },
          { id: 'bbbbb', rating: 1210, themes: 'fork pin' },
          { id: 'ccccc', rating: 1220, themes: 'short' },
        ),
      ),
    );
    const files: Map<string, string> = toFiles(shards);
    expect([...files.keys()]).toEqual([
      'mixed/400.json',
      'mixed/1200.json',
      'fork/400.json',
      'fork/1200.json',
      'pin/1200.json',
      'index.json',
    ]);
    expect(JSON.parse(files.get('mixed/1200.json')!)).toEqual([
      ['bbbbb', FEN, MOVES, 1210, 'fork pin'],
      ['ccccc', FEN, MOVES, 1220, ''],
    ]);
    const index = JSON.parse(files.get('index.json')!);
    expect(index.bands).toEqual(BANDS);
    expect(index.total).toBe(3); // each puzzle once, however many files hold it
    expect(Object.keys(index.counts)).toHaveLength(33);
    expect(index.counts.mixed).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 2, ...Array(11).fill(0)]);
    expect(index.counts.fork).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 1, ...Array(11).fill(0)]);
    expect(index.counts.zugzwang).toEqual(Array(20).fill(0));
  });
});

describe('the script', () => {
  const folders: string[] = [];
  function folder() {
    const path = mkdtempSync(join(tmpdir(), 'puzzles-'));
    folders.push(path);
    return path;
  }
  afterEach(() => {
    for (const path of folders.splice(0)) rmSync(path, { recursive: true, force: true });
  });

  async function unpacked(packed: Buffer): Promise<string> {
    const path = join(folder(), 'packed.zst');
    writeFileSync(path, packed);
    let text = '';
    for await (const chunk of readZstd(path)) text += chunk;
    return text;
  }

  // A frame that says nothing, before a part: the database has one before each of its parts.
  const LABEL = Buffer.from([0x50, 0x2a, 0x4d, 0x18, 4, 0, 0, 0, 1, 2, 3, 4]);
  const LONG = Array.from({ length: 60_000 }, (_, i) => `${i * 7919},`).join('');

  test('reads a file of several packed parts to its end', async () => {
    // Node's decompressor stops after the first part, and most puzzles would be lost.
    const parts = ['one ', 'a'.repeat(300_000), LONG, '', 'ход '.repeat(9), 'three'];
    const packed = parts.flatMap((text) => [LABEL, zstdCompressSync(text)]);
    expect(await unpacked(Buffer.concat(packed))).toBe(parts.join(''));
    const checksum = { params: { [constants.ZSTD_c_checksumFlag]: 1 } };
    const checked = parts.map((text) => zstdCompressSync(text, checksum));
    expect(await unpacked(Buffer.concat(checked))).toBe(parts.join(''));
  });

  test('a file that breaks off or is not packed is an error', async () => {
    const packed = Buffer.concat([zstdCompressSync('one '), zstdCompressSync(LONG)]);
    await expect(unpacked(packed.subarray(0, -20))).rejects.toThrow(/breaks off/);
    await expect(unpacked(packed.subarray(0, 15))).rejects.toThrow(/breaks off/);
    await expect(unpacked(Buffer.from(HEADER))).rejects.toThrow(/not packed/);
  });

  test('builds the files from a local copy, the same each time, and clears old ones', () => {
    const script = fileURLToPath(new URL('../../../scripts/build-puzzles.mjs', import.meta.url));
    const work = folder();
    const source = join(work, 'table.csv.zst');
    const out = join(work, 'out');
    writeFileSync(source, zstdCompressSync(table({ id: 'aaaaa', themes: 'fork' })));
    mkdirSync(join(out, 'pin'), { recursive: true });
    writeFileSync(join(out, 'pin', '900.json'), '[]');
    mkdirSync(join(out, 'empty'));
    writeFileSync(join(out, 'notes.txt'), 'not ours');

    const run = () =>
      spawnSync(process.execPath, [script, '--file', source, '--out', out], { encoding: 'utf8' });
    const first = run();
    expect(first.stderr).not.toMatch(/Error/);
    expect(first.status).toBe(0);
    expect(first.stdout).toMatch(/fork/);
    expect(existsSync(join(out, 'pin'))).toBe(false);
    expect(existsSync(join(out, 'empty'))).toBe(true);
    expect(existsSync(join(out, 'notes.txt'))).toBe(true);
    const written = readFileSync(join(out, 'fork', '1000.json'), 'utf8');
    expect(JSON.parse(written)).toHaveLength(1);
    expect(run().status).toBe(0);
    expect(readFileSync(join(out, 'fork', '1000.json'), 'utf8')).toBe(written);
  });

  test('leaves the old files alone when the table is broken', () => {
    const script = fileURLToPath(new URL('../../../scripts/build-puzzles.mjs', import.meta.url));
    const work = folder();
    const source = join(work, 'table.csv.zst');
    const out = join(work, 'out');
    writeFileSync(source, zstdCompressSync(table({ id: 'aaaaa', moves: 'g8h8 a1b8' })));
    mkdirSync(out);
    writeFileSync(join(out, 'index.json'), 'old');
    const result = spawnSync(process.execPath, [script, '--file', source, '--out', out], {
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/aaaaa/);
    expect(readFileSync(join(out, 'index.json'), 'utf8')).toBe('old');
  });
});
