// Builds the puzzle files in public/data/puzzles/ from the puzzle database of Lichess (CC0):
// https://database.lichess.org/#puzzles
//
// Usage: node scripts/build-puzzles.mjs [--file <lichess_db_puzzle.csv.zst>] [--out <folder>]
//
// It downloads about 311 MB; behind a proxy run it with NODE_USE_ENV_PROXY=1. `--file` reads a
// copy on disk instead. The table (some 6 million rows) is unpacked and read as it comes in
// and is never held in memory: all that is kept is the best puzzles seen so far.
//
// A row is taken when players rate the puzzle well (popularity), when it has been played often
// and when its rating is settled. It goes into a band of 100 rating points, once for the mix
// and once for each of its themes that the site offers (src/chess/puzzleThemes.ts). Each file
// holds the best of its band: highest popularity, then most plays, then id.
//
// What is written:
//   <source>/<band>.json   source is `mixed` or a theme; an array of puzzles, best first, each
//                          [id, fen, moves, rating, themes]. `fen` is the position before the
//                          opponent's move that sets the puzzle up, `moves` are UCI moves with
//                          a space between them and that move first, `themes` are the themes
//                          the site offers with a space between them. No file for an empty band.
//   index.json             { bands, counts, total }: the lower ends of the bands; the number
//                          of puzzles in each band for every source, in the order of `bands`;
//                          the number of different puzzles in all files.
// The site reads them with src/features/puzzles/puzzleData.ts.
//
// Every puzzle is played through with chess.js before anything is written. The same table
// always gives the same files; Lichess publishes a new table every month.
import { Chess } from 'chess.js';
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { createZstdDecompress } from 'node:zlib';
import { PUZZLE_THEMES } from '../src/chess/puzzleThemes.ts';

export const SOURCE = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const OUTPUT = fileURLToPath(new URL('../public/data/puzzles', import.meta.url));

const MIN_POPULARITY = 80;
const MIN_PLAYS = 500;
const MAX_DEVIATION = 90;
const BAND_WIDTH = 100;

/** The lower end of every band: 400 to 2300. */
export const BANDS = Array.from({ length: 20 }, (_, i) => 400 + i * BAND_WIDTH);
const MIN_RATING = BANDS[0];
const MAX_RATING = BANDS[BANDS.length - 1] + BAND_WIDTH - 1;

/** How many puzzles a file holds at most. */
export const LIMITS = { mixed: 400, theme: 80 };

/** The files together. The repository and the site carry them, so the script holds to it. */
const MAX_BYTES = 8_000_000;

const COLUMNS = [
  'PuzzleId',
  'FEN',
  'Moves',
  'Rating',
  'RatingDeviation',
  'Popularity',
  'NbPlays',
  'Themes',
];

/** @typedef {[id: string, fen: string, moves: string, rating: number, themes: string]} PuzzleRow */
/** @typedef {{ row: PuzzleRow, popularity: number, plays: number }} Candidate */

/** @param {Candidate} a @param {Candidate} b The better puzzle first. No two are equal. */
function byQuality(a, b) {
  return b.popularity - a.popularity || b.plays - a.plays || (a.row[0] < b.row[0] ? -1 : 1);
}

/** Keeps the best `limit` of the candidates it is given. */
class Best {
  /** @type {Candidate[]} */
  #candidates = [];
  #limit;

  /** @param {number} limit */
  constructor(limit) {
    this.#limit = limit;
  }

  /** @param {Candidate} candidate */
  add(candidate) {
    this.#candidates.push(candidate);
    // Sorted only now and then: cheap, and never more than a few times the limit in memory.
    if (this.#candidates.length >= this.#limit * 4) this.#cut();
  }

  /** @returns {PuzzleRow[]} */
  rows() {
    this.#cut();
    return this.#candidates.map(({ row }) => row);
  }

  #cut() {
    this.#candidates.sort(byQuality);
    this.#candidates.length = Math.min(this.#candidates.length, this.#limit);
  }
}

/** @param {AsyncIterable<string>} chunks Text cut anywhere. Yields its lines. */
export async function* linesOf(chunks) {
  let rest = '';
  for await (const chunk of chunks) {
    const lines = (rest + chunk).split('\n');
    rest = lines.pop() ?? '';
    for (const line of lines) yield line.endsWith('\r') ? line.slice(0, -1) : line;
  }
  if (rest !== '') yield rest;
}

/**
 * Reads the table and keeps the best puzzles of every source and band.
 *
 * @param {AsyncIterable<string>} chunks The text of the table, in pieces.
 * @param {{ mixed: number, theme: number }} [limits]
 * @returns {Promise<{ read: number, eligible: number, shards: Map<string, Map<number, PuzzleRow[]>> }>}
 *   `shards` has every source, in the order of the site, with the bands that have puzzles.
 */
export async function selectPuzzles(chunks, limits = LIMITS) {
  /** @type {Map<string, Map<number, Best>>} */
  const best = new Map(['mixed', ...PUZZLE_THEMES].map((source) => [source, new Map()]));
  /** @type {number[] | undefined} Where each of COLUMNS stands in a row. */
  let places;
  let width = 0;
  let lineNumber = 0;
  let read = 0;
  let eligible = 0;

  for await (const line of linesOf(chunks)) {
    lineNumber += 1;
    // No field of this table holds a comma or a quotation mark.
    const fields = line.split(',');
    if (!places) {
      places = COLUMNS.map((name) => fields.indexOf(name));
      const missing = COLUMNS.filter((name) => !fields.includes(name));
      if (missing.length > 0) {
        throw new Error(`The table has no column ${missing.join(', ')}. Its first line: ${line}`);
      }
      width = fields.length;
      continue;
    }
    if (fields.length !== width) {
      throw new Error(`Line ${lineNumber} has ${fields.length} fields, not ${width}: ${line}`);
    }
    const [id, fen, moves, ...rest] = places.map((place) => fields[place]);
    const [rating, deviation, popularity, plays] = rest.slice(0, 4).map(Number);
    const themes = rest[4].split(' ');
    if (!id || !fen || !moves || ![rating, deviation, popularity, plays].every(Number.isInteger)) {
      throw new Error(`Line ${lineNumber} is not a puzzle: ${line}`);
    }
    read += 1;

    if (popularity < MIN_POPULARITY || plays < MIN_PLAYS || deviation > MAX_DEVIATION) continue;
    if (rating < MIN_RATING || rating > MAX_RATING) continue;
    eligible += 1;

    const known = themes.filter((theme) => theme !== 'mixed' && best.has(theme));
    const band = rating - (rating % BAND_WIDTH);
    /** @type {Candidate} */
    const candidate = { row: [id, fen, moves, rating, known.join(' ')], popularity, plays };
    for (const source of ['mixed', ...known]) {
      const bands = best.get(source);
      if (!bands.has(band)) {
        bands.set(band, new Best(source === 'mixed' ? limits.mixed : limits.theme));
      }
      bands.get(band).add(candidate);
    }
  }
  if (!places) throw new Error('The table is empty.');

  const shards = new Map();
  for (const [source, bands] of best) {
    shards.set(
      source,
      new Map([...bands].sort(([a], [b]) => a - b).map(([band, kept]) => [band, kept.rows()])),
    );
  }
  return { read, eligible, shards };
}

/**
 * Plays a puzzle through and throws when it cannot be played: the opponent's move first, then
 * the learner's and the opponent's in turn, the learner's last.
 *
 * @param {PuzzleRow} puzzle
 */
export function checkPuzzle([id, fen, moves]) {
  const played = moves.split(' ');
  if (played.length < 2 || played.length % 2 !== 0) {
    throw new Error(`Puzzle ${id} does not end with a move of the learner: ${moves}`);
  }
  try {
    const chess = new Chess(fen);
    for (const uci of played) {
      const move = chess.move(
        { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined },
        { strict: true },
      );
      // The site compares the learner's move with this text.
      if (move.lan !== uci) throw new Error(`${uci} is written ${move.lan} here`);
    }
  } catch (error) {
    throw new Error(`Puzzle ${id} cannot be played (${fen}, ${moves}): ${error.message}`, {
      cause: error,
    });
  }
}

/** @param {Map<string, Map<number, PuzzleRow[]>>} shards @returns {Map<string, PuzzleRow>} */
function differentPuzzles(shards) {
  const puzzles = new Map();
  for (const bands of shards.values()) {
    for (const rows of bands.values()) for (const row of rows) puzzles.set(row[0], row);
  }
  return puzzles;
}

/**
 * The text of every file, by its path below the output folder.
 *
 * @param {Map<string, Map<number, PuzzleRow[]>>} shards
 * @returns {Map<string, string>}
 */
export function toFiles(shards) {
  const files = new Map();
  /** @type {Record<string, number[]>} */
  const counts = {};
  for (const [source, bands] of shards) {
    counts[source] = BANDS.map((band) => bands.get(band)?.length ?? 0);
    for (const [band, rows] of bands) {
      // One puzzle a line, so that a refresh shows in Git which ones have changed.
      const lines = rows.map((row) => JSON.stringify(row)).join(',\n');
      files.set(`${source}/${band}.json`, `[\n${lines}\n]\n`);
    }
  }
  const index = { bands: BANDS, counts, total: differentPuzzles(shards).size };
  files.set('index.json', `${JSON.stringify(index)}\n`);
  return files;
}

/** Removes what an earlier run has written to the folder, and nothing else. */
function clearOutput(folder) {
  if (!existsSync(folder)) return;
  rmSync(join(folder, 'index.json'), { force: true });
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(folder, entry.name);
    const shards = readdirSync(path).filter((name) => /^\d+\.json$/.test(name));
    if (shards.length === 0) continue;
    for (const name of shards) rmSync(join(path, name));
    if (readdirSync(path).length === 0) rmdirSync(path);
  }
}

/** Hands out the bytes of a stream in pieces of the size that is asked for. */
class ByteReader {
  #chunks;
  #rest = Buffer.alloc(0);

  /** @param {AsyncIterable<Uint8Array>} source */
  constructor(source) {
    this.#chunks = source[Symbol.asyncIterator]();
  }

  /** The next `size` bytes, or null when the stream has ended before the first of them. */
  async next(size) {
    const parts = [this.#rest];
    let length = this.#rest.length;
    while (length < size) {
      const { done, value } = await this.#chunks.next();
      if (done) {
        if (length === 0) return null;
        throw new Error('The packed table breaks off.');
      }
      parts.push(value);
      length += value.length;
    }
    const bytes = parts.length === 1 ? parts[0] : Buffer.concat(parts);
    this.#rest = bytes.subarray(size);
    return bytes.subarray(0, size);
  }

  /** The next `size` bytes, which must be there. */
  async take(size) {
    const bytes = await this.next(size);
    if (!bytes) throw new Error('The packed table breaks off.');
    return bytes;
  }
}

const FRAME = 0xfd2fb528;
const SKIPPABLE_FRAME = 0x184d2a5; // without its last hexadecimal digit, which may be any

/**
 * The bytes of one zstd frame, whose first four have been read already (RFC 8878, 3.1.1).
 *
 * @param {ByteReader} reader @param {Buffer} magic
 */
async function* frameBytes(reader, magic) {
  yield magic;
  const descriptor = await reader.take(1);
  yield descriptor;
  const bits = descriptor[0];
  const singleSegment = (bits >> 5) & 1;
  const windowSize = singleSegment ? 0 : 1;
  const dictionaryId = [0, 1, 2, 4][bits & 3];
  const contentSize = [singleSegment, 2, 4, 8][bits >> 6];
  const header = windowSize + dictionaryId + contentSize;
  if (header > 0) yield await reader.take(header);
  for (let isLast = false; !isLast;) {
    const block = await reader.take(3);
    yield block;
    const value = block.readUIntLE(0, 3);
    isLast = (value & 1) === 1;
    const isOneByteRepeated = ((value >> 1) & 3) === 1;
    const size = isOneByteRepeated ? 1 : value >> 3;
    if (size > 0) yield await reader.take(size);
  }
  if ((bits >> 2) & 1) yield await reader.take(4); // the checksum
}

/**
 * Unpacks a table as it is read. Lichess packs it in parts, one zstd frame after another, and
 * Node's decompressor stops after the first frame without a word. So the frames are taken
 * apart here and each gets a decompressor of its own.
 *
 * @param {AsyncIterable<Uint8Array>} source Yields the text in pieces.
 */
async function* unpack(source) {
  const reader = new ByteReader(source);
  const decoder = new TextDecoder();
  for (;;) {
    const magic = await reader.next(4);
    if (!magic) return;
    const number = magic.readUInt32LE();
    if (number >>> 4 === SKIPPABLE_FRAME) {
      await reader.take((await reader.take(4)).readUInt32LE());
      continue;
    }
    if (number !== FRAME) throw new Error('The table is not packed with zstd.');
    const bytes = createZstdDecompress();
    // The pipeline destroys `bytes` with the error of whatever fails, and the loop throws it.
    const done = pipeline(frameBytes(reader, magic), bytes).catch(() => {});
    for await (const chunk of bytes) yield decoder.decode(chunk, { stream: true });
    await done;
  }
}

/** @param {string} path A file packed with zstd. Yields its text in pieces. */
export async function* readZstd(path) {
  yield* unpack(createReadStream(path));
}

/** @param {string} url Yields the text of a file on the web packed with zstd, in pieces. */
export async function* downloadZstd(url) {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download ${url}: HTTP ${response.status}`);
  }
  const size = Number(response.headers.get('content-length'));
  console.log(`${url}: ${size} bytes, last changed ${response.headers.get('last-modified')}`);
  yield* unpack(response.body);
}

function printSummary({ read, eligible, shards }, files) {
  const width = 5;
  const cell = (value) => String(value).padStart(width);
  console.log(`\n${'puzzles per band'.padEnd(18)}${BANDS.map(cell).join('')}${cell('all')}`);
  for (const [source, bands] of shards) {
    const counts = BANDS.map((band) => bands.get(band)?.length ?? 0);
    const sum = counts.reduce((a, b) => a + b, 0);
    console.log(`${source.padEnd(18)}${counts.map(cell).join('')}${cell(sum)}`);
  }
  console.log(`\n${read} puzzles read, ${eligible} of them good enough`);
  console.log(`${differentPuzzles(shards).size} different puzzles in ${files.size} files`);
}

async function main() {
  const { values } = parseArgs({
    options: { file: { type: 'string' }, out: { type: 'string', default: OUTPUT } },
  });
  const selection = await selectPuzzles(values.file ? readZstd(values.file) : downloadZstd(SOURCE));
  for (const puzzle of differentPuzzles(selection.shards).values()) checkPuzzle(puzzle);

  const files = toFiles(selection.shards);
  printSummary(selection, files);
  const bytes = [...files.values()].reduce((sum, text) => sum + Buffer.byteLength(text), 0);
  console.log(`${bytes} bytes`);
  if (bytes > MAX_BYTES) throw new Error(`More than ${MAX_BYTES} bytes: nothing is written.`);

  clearOutput(values.out);
  for (const [path, text] of files) {
    const target = join(values.out, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  console.log(`written to ${values.out}`);
}

// Run only when started as a script, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
