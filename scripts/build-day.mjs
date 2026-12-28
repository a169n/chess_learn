// Builds the list of the puzzles of the day in public/data/day/ from the puzzle database of
// Lichess (CC0): https://database.lichess.org/#puzzles
//
// Usage: node scripts/build-day.mjs [--file <lichess_db_puzzle.csv.zst>] [--out <folder>]
//                                   [--weeks <number>] [--anew]
//
// It downloads about 311 MB unless `--file` names a copy on disk, and plays some hundred thousand
// puzzles through: that takes five to ten minutes. The same table gives the same list.
//
// A week that is out never changes: somebody has solved it, and its address has been sent to a
// friend. So the weeks that are in the folder stay as they are, and only those that are missing up
// to `--weeks` are added behind them. `--anew` makes all of them again, for a list nobody has seen.
//
// What makes a puzzle of the day, and why, is in
// docs/superpowers/specs/2026-12-28-puzzle-of-the-day-design.md. In short: liked and often
// played, two or three moves, an idea in it, never just something that hangs; easy on Monday and
// harder every day; seven different kinds of ideas a week, and the same course of moves (`ideaOf`) at
// most once in three weeks, for a daily visitor soon knows it before looking. None of them is in the files of
// scripts/build-puzzles.mjs at the time of building.
//
// What is written: <n>.json, four weeks each, from 0; an array of days, each
// [id, fen, moves, rating, themes, position]: a row of the other puzzle files with the pieces of the
// position to solve behind it (the first field of its FEN), so that the home page can show it without
// any chess code. src/features/puzzles/day/dayData.ts reads them, src/lib/days.ts says which day
// is which.
import { Chess } from 'chess.js';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { PUZZLE_THEMES } from '../src/chess/puzzleThemes.ts';
import { SOURCE, checkPuzzle, downloadZstd, linesOf, readZstd } from './build-puzzles.mjs';

const OUTPUT = fileURLToPath(new URL('../public/data/day', import.meta.url));
const ORDINARY = fileURLToPath(new URL('../public/data/puzzles', import.meta.url));

export const WEEKS = 156;
export const WEEKS_A_FILE = 4;

const MIN_POPULARITY = 94;
const MIN_PLAYS = 1000;
const MAX_DEVIATION = 90;

/** The ratings of each day of the week, from Monday: from the first number to below the second. */
export const RATINGS = [
  [760, 900],
  [820, 960],
  [880, 1020],
  [940, 1080],
  [1000, 1120],
  [1040, 1190],
  [1120, 1290],
];
const MIN_RATING = RATINGS[0][0];
const MAX_RATING = RATINGS[6][1] - 1;

export const MATES_A_WEEK = 3;
/** The rest is from the middlegame, where there is more to look at. */
export const ENDGAMES_A_WEEK = 4;
/** From one puzzle to the next one with the same course of moves (`ideaOf`) there are three weeks. */
export const DAYS_BETWEEN = 21;

const NAMED_MATES = [
  'smotheredMate',
  'anastasiaMate',
  'arabianMate',
  'bodenMate',
  'hookMate',
  'operaMate',
  'morphysMate',
  'epauletteMate',
  'dovetailMate',
  'swallowstailMate',
  'doubleBishopMate',
  'blindSwineMate',
  'vukovicMate',
  'balestraMate',
  'cornerMate',
];
/** Mates that are a picture also when nothing was given for them. */
const PICTURES = [
  'smotheredMate',
  'bodenMate',
  'arabianMate',
  'doubleBishopMate',
  'anastasiaMate',
  'balestraMate',
];
const MATES = ['gift', 'pattern', 'quiet'];
/**
 * All kinds (`familiesOf`). Of two that are as good for a day the first is taken: another order here
 * is another list.
 */
const FAMILIES = [
  'line',
  'discovered',
  'pattern',
  'gift',
  'invest',
  'pawn',
  'fork',
  'net',
  'quiet',
];

/**
 * The engine went through every move of the list (depth 15, two lines). These lead to an even game only,
 * or have a second move that is as good.
 */
const LEFT_OUT = ['Cne2C', 'jtIcS', 'hGKzl'];

const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** @param {string} uci */
const toMove = (uci) => ({
  from: uci.slice(0, 2),
  to: uci.slice(2, 4),
  promotion: uci.slice(4) || undefined,
});

/** By how much White is ahead, in pawns. */
function balance(chess) {
  let sum = 0;
  for (const piece of chess.board().flat()) {
    if (piece) sum += (piece.color === 'w' ? 1 : -1) * VALUES[piece.type];
  }
  return sum;
}

/**
 * The course of the moves, as somebody remembers it who has solved many: whether a piece is given on the
 * way, and with a check, by taking something or by a calm move, and what comes of it: "a piece given with
 * check, then the queen". Lichess may file one picture under deflection, pin and skewer; here it is one.
 *
 * @param {import('chess.js').Move[]} played Every move, the opponent's first one included.
 */
export function ideaOf(played) {
  const kindOf = ({ captured, san }) => (captured ? 'take' : san.includes('+') ? 'check' : 'calm');
  const own = played.filter((_, i) => i % 2 === 1);
  const given = own.filter((move, i) => played[i * 2 + 2]?.to === move.to).at(-1);
  const last = own.at(-1);
  const taken = own.flatMap(({ captured }) => captured ?? []);
  taken.sort((a, b) => VALUES[b] - VALUES[a]);
  const end = last.san.includes('#')
    ? `mate ${last.piece}`
    : last.promotion
      ? 'promotion'
      : (taken[0] ?? 'nothing');
  return { idea: `${given ? `gives ${kindOf(given)}` : kindOf(own[0])} > ${end}`, end };
}

/**
 * What can be seen of a puzzle by playing it: "ahead" is always the side that solves it.
 *
 * @param {{ fen: string, moves: string }} puzzle
 */
export function lookAt({ fen, moves }) {
  const chess = new Chess(fen);
  const played = [];
  const after = [];
  let start;
  for (const uci of moves.split(' ')) {
    played.push(chess.move(toMove(uci)));
    if (!start) {
      const pieces = chess.board().flat().filter(Boolean);
      const [setup] = played;
      const [, answer] = moves.split(' ').map(toMove);
      const target = chess.get(answer.to);
      start = {
        position: chess.fen().split(' ')[0],
        sign: chess.turn() === 'w' ? 1 : -1,
        balance: balance(chess),
        pieces: pieces.length,
        choices: chess.moves().length,
        isInCheck: chess.inCheck(),
        takesWhatHangs: !!target && chess.attackers(answer.to, setup.color).length === 0,
        takesBack: !!target && answer.to === setup.to,
      };
    }
    after.push(balance(chess));
  }
  const own = played.filter((_, i) => i % 2 === 1);
  const gains = after.map((value) => (value - start.balance) * start.sign);
  return {
    ...start,
    ahead: start.balance * start.sign,
    length: own.length,
    /** The most that was given away on the way, in pawns. */
    given: Math.max(0, ...gains.filter((_, i) => i > 0 && i % 2 === 0).map((gain) => -gain)),
    won: gains.at(-1),
    isMate: chess.isCheckmate(),
    first: own[0],
    startsCalmly: !own[0].captured && !own[0].san.includes('+'),
    quietMoves: own.filter(({ captured, san }) => !captured && !/[+#]/.test(san)).length,
    promotions: own.flatMap(({ promotion }) => promotion ?? []).join(''),
    movers: new Set(own.map(({ piece }) => piece)).size,
    lastPiece: played.at(-1).piece,
    san: played.map(({ san }) => san),
    ...ideaOf(played),
    /** Two puzzles with the same answer are the same puzzle to whoever solves them. */
    answer: own.map(({ san }) => san.replace(/[+#]/g, '')).join(),
  };
}

/** Whether there is something to find: not what hangs, not what is won already, not the only move. */
export function isFair(seen) {
  const { length, pieces, takesWhatHangs, takesBack, ahead, choices, isMate, won } = seen;
  if (length < 2 || length > 3) return false;
  if (pieces < 6 || pieces > 26) return false;
  if (takesWhatHangs || takesBack) return false;
  if (ahead > 3 || ahead < -9) return false;
  if (choices < 12) return false;
  return isMate || won >= 3;
}

/** The kinds of ideas in a puzzle. @param {string[]} themes As Lichess names them. */
export function familiesOf(seen, themes) {
  const has = (...names) => names.some((name) => themes.includes(name));
  const { isMate, given, first, startsCalmly, quietMoves, promotions } = seen;
  const calls = !first.captured;
  const families = [];
  const add = (name, fits) => {
    if (fits) families.push(name);
  };
  if (isMate) {
    // A rook or the queen is given for it.
    add('gift', given >= 5 && has('sacrifice', 'attraction', 'deflection'));
    add('pattern', has(...NAMED_MATES) && (given >= 3 || has(...PICTURES)));
    add('quiet', quietMoves > 0 && startsCalmly);
    return families;
  }
  add('invest', given >= 3 && has('sacrifice', 'attraction', 'deflection', 'clearance'));
  add('discovered', calls && has('discoveredAttack', 'doubleCheck', 'discoveredCheck'));
  add(
    'fork',
    calls &&
      has('fork') &&
      (first.piece !== 'n' || given >= 3) &&
      has(
        'attraction',
        'deflection',
        'quietMove',
        'intermezzo',
        'clearance',
        'pin',
        'skewer',
        'xRayAttack',
        'advancedPawn',
      ),
  );
  add('line', calls && has('skewer', 'pin', 'xRayAttack'));
  add('net', startsCalmly && has('trappedPiece', 'quietMove', 'interference'));
  add(
    'pawn',
    has('promotion', 'underPromotion') &&
      (given >= 3 ||
        promotions.includes('n') ||
        has('deflection', 'attraction', 'interference', 'clearance', 'quietMove')),
  );
  return families;
}

/** How much it is worth telling a friend about. */
function beautyOf(seen, themes, popularity, plays) {
  const has = (...names) => names.some((name) => themes.includes(name));
  const { given, first, isMate, san } = seen;
  const parts = [
    (popularity - 94) * 0.5,
    Math.min(2, Math.log10(plays / 1000) * 1.2),
    given >= 8 ? 3 : given >= 5 ? 2 : given >= 3 ? 1 : 0,
    has(...NAMED_MATES) && 1.5,
    has('smotheredMate') && 2,
    has('doubleCheck') && 2,
    seen.promotions.includes('n') && 4,
    san.some((move) => move.includes('O-O')) && 3,
    isMate && 'nbpk'.includes(seen.lastPiece) && 1,
    seen.quietMoves > 0 && 0.7,
    seen.startsCalmly && 1.2,
    seen.movers >= 3 && 0.7,
    seen.pieces > 22 && -1,
    seen.pieces <= 16 && 0.5,
    first.captured && -0.8,
    (seen.ahead < -5 || seen.ahead >= 2) && -1,
    has('master') && 0.3,
    has('backRankMate') && -1,
  ];
  return parts.reduce((sum, part) => sum + (part || 0), 0);
}

/**
 * @typedef {object} Candidate
 * @property {string} id @property {string} fen @property {string} moves @property {number} rating
 * @property {string[]} themes @property {string[]} families @property {number} beauty
 * @property {boolean} isMate @property {boolean} promotes @property {string} answer
 * @property {string} idea @property {string} end @property {boolean} isEndgame
 */

/**
 * The puzzles of the table that could be one of a day.
 *
 * @param {AsyncIterable<string>} chunks The text of the table, in pieces.
 * @param {ReadonlySet<string>} [except] Ids to leave out.
 * @returns {Promise<Candidate[]>}
 */
export async function readCandidates(chunks, except = new Set()) {
  const found = [];
  /** @type {string[] | undefined} */
  let names;
  for await (const line of linesOf(chunks)) {
    const fields = line.split(',');
    if (!names) {
      names = fields;
      continue;
    }
    const of = Object.fromEntries(names.map((name, i) => [name, fields[i]]));
    const [rating, popularity, plays] = [of.Rating, of.Popularity, of.NbPlays].map(Number);
    if (popularity < MIN_POPULARITY || plays < MIN_PLAYS) continue;
    if (Number(of.RatingDeviation) > MAX_DEVIATION) continue;
    if (rating < MIN_RATING || rating > MAX_RATING || except.has(of.PuzzleId)) continue;
    const { PuzzleId: id, FEN: fen, Moves: moves } = of;
    const themes = of.Themes.split(' ');
    if (themes.includes('hangingPiece') || themes.includes('equality')) continue;
    const length = moves.split(' ').length / 2;
    if (length < 2 || length > 3) continue;
    const seen = lookAt({ fen, moves });
    if (!isFair(seen)) continue;
    const families = familiesOf(seen, themes);
    if (families.length === 0) continue;
    const beauty = beautyOf(seen, themes, popularity, plays);
    const { isMate, promotions, answer, idea, end } = seen;
    const promotes = promotions !== '';
    const isEndgame = themes.includes('endgame');
    const row = { id, fen, moves, rating, themes, families, beauty };
    found.push({ ...row, isMate, promotes, answer, idea, end, isEndgame });
  }
  return found;
}

/**
 * Seven puzzles for each week, Monday first.
 *
 * @param {Candidate[]} candidates
 * @param {number} count How many weeks.
 * @param {Pick<Candidate, 'answer' | 'idea' | 'end'>[]} [before] The days that are in the list already.
 * @returns {Candidate[][]}
 */
export function planWeeks(candidates, count, before = []) {
  /** @type {Map<string, Candidate[]>} The most beautiful first. */
  const pools = new Map(FAMILIES.map((family) => [family, []]));
  for (const candidate of candidates) {
    for (const family of candidate.families) pools.get(family).push(candidate);
  }
  for (const pool of pools.values()) {
    pool.sort((a, b) => b.beauty - a.beauty || (a.id < b.id ? -1 : 1));
  }
  const used = new Set();
  const answered = new Set(before.map(({ answer }) => answer));
  const times = new Map(FAMILIES.map((family) => [family, 0]));
  const days = [...before];

  // The best ones are taken first, so the first year is the best: it is the one that is played. As long as
  // the later ones are not out they can be made again from a newer table.
  const weeks = [];
  for (let week = 0; week < count; week++) {
    /** @type {(Candidate & { family: string })[]} */
    const others = [];
    for (const [weekday, [from, to]] of RATINGS.entries()) {
      const isFullOfMates = others.filter(({ isMate }) => isMate).length >= MATES_A_WEEK;
      const isFullOfEndgames =
        others.filter(({ isEndgame }) => isEndgame).length >= ENDGAMES_A_WEEK;
      const hasPromotion = others.some(({ promotes }) => promotes);
      const known = new Set(days.slice(1 - DAYS_BETWEEN).map(({ idea }) => idea));
      const lastEnd = days.at(-1)?.end;
      // Tai calls Sunday's the hardest one of the week: so it is.
      const above = weekday === 6 ? Math.max(...others.map(({ rating }) => rating)) + 1 : from;
      /** The best of these kinds that fits. */
      const bestOf = (families) => {
        let best = null;
        for (const family of families) {
          if (isFullOfMates && MATES.includes(family)) continue;
          const candidate = pools
            .get(family)
            .find(
              ({ id, rating, promotes, answer, idea, end, isEndgame }) =>
                rating >= Math.max(from, above) &&
                rating < to &&
                !(hasPromotion && promotes) &&
                !(isFullOfEndgames && isEndgame) &&
                !known.has(idea) &&
                end !== lastEnd &&
                !used.has(id) &&
                !answered.has(answer),
            );
          if (!candidate) continue;
          // A kind that has been there often gives way to one that has not.
          const worth = candidate.beauty - (times.get(family) / count) * 9;
          if (!best || worth > best.worth) best = { candidate, family, worth };
        }
        return best;
      };
      // Where the kinds that are left have nothing new, one comes a second time: better than a course of
      // moves that is known.
      const kinds = new Set(others.map(({ family }) => family));
      const best = bestOf(FAMILIES.filter((family) => !kinds.has(family))) ?? bestOf(FAMILIES);
      if (!best) throw new Error(`Week ${week + 1}: nothing is left between ${from} and ${to}.`);
      used.add(best.candidate.id);
      answered.add(best.candidate.answer);
      times.set(best.family, times.get(best.family) + 1);
      others.push({ ...best.candidate, family: best.family });
      days.push(best.candidate);
    }
    weeks.push(days.slice(-7));
  }
  return /** @type {Candidate[][]} */ (weeks);
}

/** A day as a file holds it. */
function toRow({ id, fen, moves, rating, themes }) {
  const known = themes.filter((theme) => PUZZLE_THEMES.includes(theme)).join(' ');
  return [id, fen, moves, rating, known, lookAt({ fen, moves }).position];
}

/** The days that are in the folder. */
export function readDays(folder) {
  const days = [];
  for (let n = 0; existsSync(join(folder, `${n}.json`)); n++) {
    days.push(...JSON.parse(readFileSync(join(folder, `${n}.json`), 'utf8')));
  }
  return days;
}

/** The ids in the ordinary puzzle files. */
function readOrdinaryIds() {
  const ids = new Set();
  for (const path of readdirSync(ORDINARY, { recursive: true, encoding: 'utf8' })) {
    if (!/\d\.json$/.test(path)) continue;
    for (const [id] of JSON.parse(readFileSync(join(ORDINARY, path), 'utf8'))) ids.add(id);
  }
  return ids;
}

async function main() {
  const { values } = parseArgs({
    options: {
      file: { type: 'string' },
      out: { type: 'string', default: OUTPUT },
      weeks: { type: 'string', default: String(WEEKS) },
      anew: { type: 'boolean', default: false },
    },
  });
  const weeks = Number(values.weeks);
  if (!Number.isInteger(weeks) || weeks % WEEKS_A_FILE !== 0) {
    throw new Error(`--weeks has to be a multiple of ${WEEKS_A_FILE}: a file holds that many.`);
  }
  const before = values.anew ? [] : readDays(values.out);
  const missing = weeks - before.length / 7;
  if (missing <= 0) {
    console.log(`${before.length / 7} weeks are there already, and they never change.`);
    return;
  }

  const except = readOrdinaryIds();
  for (const id of LEFT_OUT) except.add(id);
  for (const [id] of before) except.add(id);
  const table = values.file ? readZstd(values.file) : downloadZstd(SOURCE);
  const candidates = await readCandidates(table, except);
  console.log(`${candidates.length} puzzles are good enough for a day`);
  const seen = before.map(([, fen, moves]) => lookAt({ fen, moves }));
  const added = planWeeks(candidates, missing, seen).flat().map(toRow);
  for (const row of added) checkPuzzle(row);

  const days = [...before, ...added];
  const size = WEEKS_A_FILE * 7;
  mkdirSync(values.out, { recursive: true });
  let bytes = 0;
  for (let n = before.length / size; n * size < days.length; n++) {
    const lines = days.slice(n * size, (n + 1) * size).map((row) => JSON.stringify(row));
    const text = `[\n${lines.join(',\n')}\n]\n`;
    writeFileSync(join(values.out, `${n}.json`), text);
    bytes += Buffer.byteLength(text);
  }
  console.log(`${missing} weeks added, ${bytes} bytes, to ${values.out}`);
}

// Run only when started as a script, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
