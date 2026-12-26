// Builds public/data/openings.json, the opening names and the opening book of the site,
// from the names collected by Lichess: https://github.com/lichess-org/chess-openings (CC0).
//
// Usage: node scripts/build-openings.mjs
//
// It downloads a.tsv … e.tsv, plays every line through with chess.js and writes
//   names: the position that ends each line, as an EPD, with its ECO code and name;
//   book:  the hash of every position on every line, in rising order.
// The site reads the file with src/chess/openings.ts. `epdOf` and `hashEpd` below must stay
// the same as there; src/chess/openings.test.ts checks that the two agree.
//
// The same input always gives the same file: running the script again leaves `git status`
// clean until the data set itself changes.
import { Chess } from 'chess.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const SOURCE = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master/';
const FILES = ['a.tsv', 'b.tsv', 'c.tsv', 'd.tsv', 'e.tsv'];

/** The first four fields of a FEN: the position without its move counters. */
function epdOf(fen) {
  return fen.split(' ').slice(0, 4).join(' ');
}

/** The FNV-1a hash of a text as an unsigned 32-bit number. */
function hashEpd(epd) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < epd.length; i++) {
    hash ^= epd.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Turns the tables into the data of the site.
 *
 * @param {string[]} tables The text of each file: a header line, then one line per opening
 *   with the ECO code, the name and the moves, separated by tabs.
 * @returns {{ names: Record<string, [string, string]>, book: number[] }}
 */
export function buildOpenings(tables) {
  /** @type {Record<string, [string, string]>} */
  const names = {};
  const book = new Set([hashEpd(epdOf(new Chess().fen()))]);

  for (const table of tables) {
    const [header, ...rows] = table.split(/\r?\n/).filter((line) => line !== '');
    if (header !== 'eco\tname\tpgn') {
      throw new Error(`Expected the columns eco, name, pgn but found: ${header}`);
    }
    for (const row of rows) {
      const [eco, name, pgn, ...rest] = row.split('\t');
      if (!eco || !name || !pgn || rest.length > 0) {
        throw new Error(`Expected an ECO code, a name and the moves but found: ${row}`);
      }
      const chess = new Chess();
      // The moves are written '1. e4 e5 2. Nf3': everything but the move numbers is a move.
      for (const san of pgn.split(/\s+/).filter((word) => !/^\d+\.$/.test(word))) {
        try {
          // chess.js writes the en passant square only when a pawn can take there, which is
          // also how the site writes the positions it looks up.
          book.add(hashEpd(epdOf(chess.move(san, { strict: true }).after)));
        } catch {
          throw new Error(`Cannot play ${san} in "${name}" (${eco}): ${pgn}`);
        }
      }
      const epd = epdOf(chess.fen());
      if (names[epd] && names[epd][1] !== name) {
        // Two names for one position: the first one stays, as the files list them.
        console.warn(`"${name}" ends in the same position as "${names[epd][1]}"`);
      }
      names[epd] ??= [eco, name];
    }
  }
  return { names, book: [...book].sort((a, b) => a - b) };
}

async function main() {
  const tables = [];
  for (const file of FILES) {
    const response = await fetch(SOURCE + file);
    if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
    tables.push(await response.text());
  }
  const data = buildOpenings(tables);
  const json = `${JSON.stringify(data)}\n`;
  const output = fileURLToPath(new URL('../public/data/openings.json', import.meta.url));
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, json);
  console.log(`${Object.keys(data.names).length} named positions`);
  console.log(`${data.book.length} positions in the book`);
  console.log(`${Buffer.byteLength(json)} bytes, ${gzipSync(json).length} bytes compressed`);
  console.log('written to public/data/openings.json');
}

// Run only when started as a script, not when a test imports `buildOpenings`.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
