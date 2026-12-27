// What a lesson has to get right before a learner sees it. `validateLesson` returns the
// problems of one lesson in plain words; `npm test` runs it over every lesson and
// `npm run lessons:check` shows an author the list.
//
// The rules are the ones of the lesson format (schema.ts) and of the writing guide
// (docs/lessons/writing-guide.md), as far as a program can check them:
//   - the lesson: its id, its title and puzzle theme as the guide fixes them, 5 to 12
//     steps, an explain step first (two at most), no two explain steps in a row later,
//     at least half of the steps exercises, an exercise last, no field the format does
//     not have;
//   - the chess: legal positions written in their normal form, moves that are legal and
//     written exactly as chess.js writes them, no checkmate the step does not accept,
//     stars that can be collected in the moves given, the board turned for Black;
//   - the texts: English and Russian, and Kazakh where it is written (missing.ts counts
//     where it is not), what each may look like and say (textRules.ts), and a
//     term marked in bold once in a lesson.
// What the guide asks for beyond these hard limits is in `lessonNotes`. What shows only
// when a lesson is held against the others (no two lessons set an exercise on the same
// board) is in `repeatedBoards` for the whole course and in `sharedBoards` for one lesson.
//
// A lesson file is checked as it is, without the type checker having seen it, so
// nothing here trusts the shape of what it is given.
import {
  applyMove,
  freeDests,
  isPromotion,
  isPuzzleTheme,
  legalDests,
  movePiece,
  normalizeFen,
  pieceAt,
  turnOf,
  validateFen,
  type MoveResult,
  type Square,
} from '@/chess';
import { LOCALES, type Lang } from '@/i18n/config';
import { LESSON_ORDER, UNITS } from './curriculum';
import type { Lesson, Step } from './schema';
import { parseText } from './text';
import { textProblems } from './textRules';

/** The longest each kind of text may be, in characters as the reader sees them, for each language. */
export const TEXT_LIMITS = {
  title: 48,
  summary: 140,
  explain: 480,
  prompt: 200,
  hint: 180,
  success: 240,
  wrong: 180,
  option: 90,
  choiceExplain: 280,
} as const;

/** A lesson has this many steps. The writing guide asks for 6 to 10. */
const STEPS = { min: 5, max: 12 };
/** The most squares the answer of a select step has, and the most stars of a collect step. */
const MOST_SQUARES = 8;

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SQUARE = /^[a-h][1-8]$/;
const EMPTY_BOARD = '8/8/8/8/8/8/8/8';
const ALL_SQUARES: Square[] = [...'abcdefgh'].flatMap((file) =>
  [...'12345678'].map((rank) => file + rank),
);
const LANGUAGE: Record<Lang, string> = { en: 'English', ru: 'Russian', kk: 'Kazakh' };

/** The fields of each kind of step, for finding the ones that are misspelt. */
const STEP_FIELDS: Record<Step['type'], readonly string[]> = {
  explain: ['type', 'title', 'text', 'board'],
  move: ['type', 'title', 'board', 'prompt', 'accept', 'anyMate', 'wrong', 'hint', 'success'],
  line: ['type', 'title', 'board', 'prompt', 'moves', 'hint', 'success'],
  collect: ['type', 'title', 'board', 'piece', 'targets', 'maxMoves', 'prompt', 'success'],
  select: ['type', 'title', 'board', 'prompt', 'answer', 'hint', 'success'],
  choice: ['type', 'title', 'board', 'prompt', 'options', 'answer', 'explain'],
};
const LESSON_FIELDS = ['id', 'title', 'summary', 'steps', 'puzzleTheme'];
const BOARD_FIELDS = ['fen', 'orientation', 'arrows', 'squares'];

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSquare(value: unknown): value is Square {
  return typeof value === 'string' && SQUARE.test(value);
}

function isStepType(value: unknown): value is Step['type'] {
  return typeof value === 'string' && Object.hasOwn(STEP_FIELDS, value);
}

/** '1 move', '2 moves': a number with its word. */
function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** 'Rd8# gives', 'Rd8# and Re8# give': moves with the verb that follows them. */
function movesThat(moves: string[], verb: string): string {
  return `${moves.join(' and ')} ${moves.length === 1 ? `${verb}s` : verb}`;
}

/** The first field of a FEN: the board. */
function placementOf(fen: string): string {
  return fen.trim().split(/\s+/)[0] ?? '';
}

/**
 * Whether the chess core can read the board of this FEN, whatever stands on it. The core
 * names no function for that, but `pieceAt` finds a piece only on a board it can read,
 * and the one board without any piece is written in one way only.
 */
function isReadable(fen: string): boolean {
  const placement = placementOf(fen);
  return (
    placement === EMPTY_BOARD || ALL_SQUARES.some((square) => pieceAt(placement, square) !== null)
  );
}

/** Every legal move of a legal position, a promotion once for each piece. */
function legalMoves(fen: string): MoveResult[] {
  const moves: MoveResult[] = [];
  for (const [from, squares] of legalDests(fen)) {
    for (const to of squares) {
      for (const promotion of isPromotion(fen, from, to) ? 'qrbn' : ' ') {
        const move = applyMove(fen, from + to + promotion.trim());
        if (move) moves.push(move);
      }
    }
  }
  return moves;
}

/**
 * The most boards the search for a way over the stars looks at. Every enemy piece that
 * can be taken doubles the boards there are, so a drill with many of them and a star
 * that is far away or out of reach would be searched for minutes. The drills of the
 * lessons stay below this number:
 *   - a drill without a way is searched to the end when it has eight stars and nothing to
 *     take, or four stars and four pieces to take (16,384 boards at most);
 *   - a drill with a way of up to four moves is searched however full the board is, and
 *     one of five moves on all but the fullest boards. The boards that the last move of a
 *     way leads to are never looked at, and before that a queen among thirty pawns comes
 *     to 2,300 boards in three moves, a queen among sixteen to 7,100 in four.
 */
const MOST_BOARDS = 20_000;

/** What the search for a way over the stars of a collect step found. */
interface StarSearch {
  /** The fewest moves in which every star is collected; null when no way was found. */
  fewest: number | null;
  /**
   * null when the search looked at every board there is. Otherwise it was given up at
   * `MOST_BOARDS`, and this is the number of moves it had looked through by then: the
   * stars take more moves than that, if they can be collected at all.
   */
  gaveUpAfter: number | null;
}

/** Looks for the fewest moves over the stars: see `minMovesToCollect`. */
function searchStars(placement: string, piece: Square, targets: Square[]): StarSearch {
  const none: StarSearch = { fewest: null, gaveUpAfter: null };
  if (!isSquare(piece) || !Array.isArray(targets) || !targets.every(isSquare)) return none;
  // `movePiece` with nowhere to go gives the board back as its first field alone.
  const start = movePiece(placement, piece, piece);
  if (pieceAt(start, piece) === null) return none;
  const stars = [...new Set(targets)];
  // Which stars are collected is kept as one number, a bit for each star.
  if (stars.length > 30) return none;
  const all = 2 ** stars.length - 1;
  if (all === 0) return { fewest: 0, gaveUpAfter: null };

  /** The stars that are collected once the piece has landed on `to` as well. */
  const collectedWith = (collected: number, to: Square): number => {
    const star = stars.indexOf(to);
    return star === -1 ? collected : collected | (1 << star);
  };

  // Breadth first: every board that one more move leads to, until all stars are in.
  let reached = [{ board: start, square: piece, collected: 0 }];
  const seen = new Set([`${piece} 0 ${start}`]);
  for (let moves = 1; reached.length > 0; moves++) {
    // First the moves themselves: when one of them lands on the last star, that is the
    // answer, and the boards the other moves lead to need not be looked at.
    const ways = reached.map(({ board, square }) => freeDests(board, square));
    const done = reached.some(({ collected }, index) =>
      ways[index].some((to) => collectedWith(collected, to) === all),
    );
    if (done) return { fewest: moves, gaveUpAfter: null };

    const next: typeof reached = [];
    for (const [index, { board, square, collected }] of reached.entries()) {
      for (const to of ways[index]) {
        const now = collectedWith(collected, to);
        const after = movePiece(board, square, to);
        const state = `${to} ${now} ${after}`;
        if (seen.has(state)) continue;
        // No way of this many moves collects them: that much is known.
        if (seen.size >= MOST_BOARDS) return { fewest: null, gaveUpAfter: moves };
        seen.add(state);
        next.push({ board: after, square: to, collected: now });
      }
    }
    reached = next;
  }
  return none;
}

/**
 * The fewest moves in which the piece on `piece` can land on every one of `targets`, by
 * the way its kind moves (`freeDests`): the smallest `maxMoves` a collect step can have.
 * A star counts only when the piece lands on it, enemy pieces may be captured on the
 * way, and nothing else on the board moves. `placement` is a FEN or its first field.
 *
 * null when some star cannot be reached, and when there is nothing to search: no piece
 * on `piece`, a name that is not a square, a board that cannot be read. Also null when
 * the search is given up: it looks at 20,000 boards at most, which is enough for a drill
 * as the lessons have them, and not for a long way among a dozen pieces to take.
 */
export function minMovesToCollect(
  placement: string,
  piece: Square,
  targets: Square[],
): number | null {
  return searchStars(placement, piece, targets).fewest;
}

/** Collects the problems of a lesson; each one is told where it is. */
class Report {
  readonly problems: string[] = [];
  /** The step that is being checked, counted from 1; null while the lesson itself is. */
  step: number | null = null;

  add(problem: string): void {
    this.problems.push(this.step === null ? problem : `step ${this.step}: ${problem}`);
  }
}

function checkFields(report: Report, value: Fields, known: readonly string[], what: string): void {
  for (const field of Object.keys(value)) {
    if (!known.includes(field)) {
      report.add(`unknown field "${field}": ${what} has ${known.join(', ')}`);
    }
  }
}

interface TextKind {
  /** The entry of `TEXT_LIMITS` that applies. */
  limit: number;
  /** One line without bold: a title, a summary, an option. */
  plain?: boolean;
  /** May be left out. */
  optional?: boolean;
}

/** What the texts of one lesson are checked against besides their own kind. */
interface TextContext {
  /** Whether moves may be written in notation: not before the course has taught it. */
  notation: boolean;
  /** The terms marked in bold so far, in each language, with the step that marked them. */
  terms: Record<Lang, Map<string, number | null>>;
}

function checkText(
  report: Report,
  context: TextContext,
  name: string,
  value: unknown,
  kind: TextKind,
): void {
  if (value === undefined && kind.optional) return;
  if (!isFields(value) || typeof value.en !== 'string' || typeof value.ru !== 'string') {
    report.add(
      `the ${name} must be a text in both languages, and in Kazakh once it is translated: { en: '…', ru: '…', kk: '…' }`,
    );
    return;
  }
  checkFields(report, value, LOCALES, 'a text');
  for (const lang of LOCALES) {
    // A text without Kazakh is not translated yet, and nothing is wrong with it.
    if (lang === 'kk' && value.kk === undefined) continue;
    const text = value[lang];
    if (typeof text !== 'string') {
      report.add(`the ${LANGUAGE[lang]} ${name} is not a text`);
      continue;
    }
    const rules = { limit: kind.limit, plain: kind.plain === true, notation: context.notation };
    for (const problem of textProblems(text, lang, rules)) {
      report.add(`the ${LANGUAGE[lang]} ${name} ${problem}`);
    }
    // A new term is explained once and marked in bold once, there. (A plain text has
    // no bold: marks in it were reported above.)
    for (const run of kind.plain ? [] : parseText(text, lang).flat()) {
      if (!run.bold) continue;
      // As it was typed: `parseText` has tied the short Russian words.
      const term = run.text.replaceAll('\u00A0', ' ');
      const first = context.terms[lang].get(term.toLowerCase());
      if (first === undefined) {
        context.terms[lang].set(term.toLowerCase(), report.step);
      } else {
        const place = first === report.step ? 'the same step' : `step ${first}`;
        report.add(
          `the ${LANGUAGE[lang]} ${name} marks "${term}" in bold again (${place} has it already): a term is marked once`,
        );
      }
    }
  }
}

/**
 * Checks the board of a step. `rules` says what it must be: a legal 'position' for the
 * steps that are played by the rules of chess, or any board that is 'readable'.
 * Returns the FEN when the rest of the step can be checked against it.
 */
function checkBoard(report: Report, board: unknown, rules: 'position' | 'readable'): string | null {
  if (!isFields(board)) {
    report.add(`the step has no board: { fen: '…' }`);
    return null;
  }
  checkFields(report, board, BOARD_FIELDS, 'a board');

  const { fen, orientation, arrows, squares } = board;
  let usable: string | null = null;
  if (typeof fen !== 'string' || fen.trim() === '') {
    report.add('the board has no fen');
  } else if (rules === 'readable') {
    if (isReadable(fen)) usable = fen;
    else {
      report.add(
        `the board cannot be read: the first field of a fen describes eight ranks of eight squares, as in '8/8/8/8/3R4/8/8/8'`,
      );
    }
  } else {
    const legal = validateFen(fen);
    if (!legal.ok) {
      report.add(`the board is not a legal position (${legal.error})`);
    } else {
      usable = fen;
      const normal = normalizeFen(fen);
      if (normal !== fen) {
        report.add(`write the position of the board as the chess core writes it: "${normal}"`);
      }
    }
  }

  if (orientation !== undefined && orientation !== 'white' && orientation !== 'black') {
    report.add(`the orientation of the board must be 'white' or 'black'`);
  }
  if (arrows !== undefined) {
    if (!Array.isArray(arrows)) report.add('arrows must be a list of pairs of squares');
    else {
      for (const arrow of arrows as unknown[]) {
        if (!Array.isArray(arrow) || arrow.length !== 2) {
          report.add(`an arrow must be a pair of squares: ['d4', 'd8']`);
          continue;
        }
        const [from, to] = arrow as unknown[];
        for (const square of [from, to]) {
          if (!isSquare(square)) report.add(`"${String(square)}" (arrows) is not a square`);
        }
        if (isSquare(from) && from === to) report.add(`an arrow goes from ${from} to ${to}`);
      }
    }
  }
  if (squares !== undefined) {
    if (!Array.isArray(squares)) report.add('squares must be a list of squares');
    else {
      for (const square of squares as unknown[]) {
        if (!isSquare(square)) report.add(`"${String(square)}" (squares) is not a square`);
      }
    }
  }
  return usable;
}

/** In a step that is played by the rules, the learner has the side to move and sits behind it. */
function checkSide(report: Report, board: unknown, fen: string): void {
  const orientation = isFields(board) ? board.orientation : undefined;
  const turn = turnOf(fen);
  if (turn === 'b' && (orientation === undefined || orientation === 'white')) {
    report.add(
      `Black is to move, so the learner plays Black: set orientation: 'black' on the board`,
    );
  } else if (turn === 'w' && orientation === 'black') {
    report.add(`White is to move, so the learner plays White: leave the orientation out`);
  }
}

/**
 * Reads a move of a lesson in the position it is played in. It has to be legal there and
 * written exactly as chess.js writes it; `label` names it in what is reported.
 * Returns the move when it could be told which move is meant.
 */
function readMove(
  report: Report,
  moves: MoveResult[],
  fen: string,
  text: unknown,
  label: string,
): MoveResult | null {
  if (typeof text !== 'string') {
    report.add(`${label} must be a move in SAN, such as 'Rxd5'`);
    return null;
  }
  // Read strictly, though `+`, `#` and a few other spellings are let through: the
  // comparison below catches those.
  let move = applyMove(fen, text);
  if (!move) {
    // Not a move as it stands. When one legal move takes the same piece to the same
    // square, that is the move the author means, written another way: 'Re5' for 'Rxe5'.
    const piece = /^[KQRBN]/.exec(text)?.[0].toLowerCase() ?? 'p';
    const to = text.match(/[a-h][1-8]/g)?.at(-1);
    const same = moves.filter((each) => each.piece === piece && each.to === to);
    if (same.length !== 1) {
      report.add(`${label} is not a legal move in the position it is played in`);
      return null;
    }
    [move] = same;
  }
  if (move.san !== text) {
    report.add(`${label} must be written "${move.san}", as chess.js writes it`);
  }
  return move;
}

function checkExplain(report: Report, context: TextContext, step: Fields): void {
  checkText(report, context, 'text', step.text, { limit: TEXT_LIMITS.explain });
  if (step.board !== undefined) checkBoard(report, step.board, 'readable');
}

function checkMove(report: Report, context: TextContext, step: Fields): void {
  const fen = checkBoard(report, step.board, 'position');
  checkText(report, context, 'prompt', step.prompt, { limit: TEXT_LIMITS.prompt });
  checkText(report, context, 'hint', step.hint, { limit: TEXT_LIMITS.hint, optional: true });
  checkText(report, context, 'success text', step.success, { limit: TEXT_LIMITS.success });

  const { accept, anyMate, wrong } = step;
  if (anyMate !== undefined && typeof anyMate !== 'boolean') {
    report.add('anyMate must be true or be left out');
  }
  if (!Array.isArray(accept) || accept.length === 0) {
    report.add('the step accepts no move: accept lists at least one');
  }
  if (wrong !== undefined && !Array.isArray(wrong)) {
    report.add('wrong must be a list of { move, text }');
  }
  if (fen === null) return;

  checkSide(report, step.board, fen);
  const moves = legalMoves(fen);
  const mates = moves.filter((move) => move.isCheckmate).map((move) => move.san);
  if (anyMate === true && mates.length === 0) {
    report.add('anyMate is set, but no move gives checkmate in this position');
  } else if (anyMate !== true && mates.length > 0) {
    report.add(
      `${movesThat(mates, 'give')} checkmate here: a step in which the learner can give checkmate sets anyMate: true`,
    );
  }

  const accepted = new Set<string>();
  for (const text of Array.isArray(accept) ? (accept as unknown[]) : []) {
    const move = readMove(report, moves, fen, text, `"${String(text)}" (accept)`);
    if (!move) continue;
    if (accepted.has(move.san)) report.add(`"${move.san}" is in accept twice`);
    accepted.add(move.san);
  }

  const refused = new Set<string>();
  for (const entry of Array.isArray(wrong) ? (wrong as unknown[]) : []) {
    if (!isFields(entry)) {
      report.add('an entry of wrong must be { move, text }');
      continue;
    }
    checkFields(report, entry, ['move', 'text'], 'an entry of wrong');
    const name = `feedback for ${String(entry.move)}`;
    checkText(report, context, name, entry.text, { limit: TEXT_LIMITS.wrong });
    const move = readMove(report, moves, fen, entry.move, `"${String(entry.move)}" (wrong)`);
    if (!move) continue;
    if (accepted.has(move.san)) {
      report.add(`"${move.san}" is listed under wrong, but accept has it too`);
    } else if (anyMate === true && move.isCheckmate) {
      report.add(
        `"${move.san}" is listed under wrong, but it gives checkmate and anyMate accepts every checkmate`,
      );
    }
    if (refused.has(move.san)) report.add(`"${move.san}" is in wrong twice`);
    refused.add(move.san);
  }
}

function checkLine(report: Report, context: TextContext, step: Fields): void {
  const fen = checkBoard(report, step.board, 'position');
  checkText(report, context, 'prompt', step.prompt, { limit: TEXT_LIMITS.prompt });
  checkText(report, context, 'hint', step.hint, { limit: TEXT_LIMITS.hint, optional: true });
  checkText(report, context, 'success text', step.success, { limit: TEXT_LIMITS.success });

  const line = Array.isArray(step.moves) ? (step.moves as unknown[]) : [];
  if (line.length === 0) {
    report.add('the line has no moves');
  } else if (line.length === 1) {
    report.add(`a line of one move is a move step: use type: 'move'`);
  } else if (line.length % 2 === 0) {
    report.add(
      `the line has ${line.length} moves; the learner makes the first and the last one, so the number is odd`,
    );
  }
  if (fen === null) return;

  checkSide(report, step.board, fen);
  let position = fen;
  for (const [index, text] of line.entries()) {
    const moves = legalMoves(position);
    const move = readMove(report, moves, position, text, `move ${index + 1} ("${String(text)}")`);
    if (!move) return; // What follows cannot be played.
    // Where the learner moves, a line takes one answer. Another move that ends the game
    // on the spot would be refused, and nobody can be told that checkmate is wrong.
    const others = moves.filter((each) => each.isCheckmate && each.san !== move.san);
    if (index % 2 === 0 && others.length > 0) {
      const mates = movesThat(
        others.map((each) => each.san),
        'give',
      );
      report.add(
        move.isCheckmate
          ? `at move ${index + 1} ${mates} checkmate as well, and a line takes one answer for each move: change the position`
          : `at move ${index + 1} ${mates} checkmate, but the line goes on with "${move.san}": change the position`,
      );
    }
    position = move.fen;
  }
}

/** What a collect step asks for, once it is sound enough to be searched. */
interface Collect extends StarSearch {
  /**
   * For a pawn: whether it can stand on its last rank within so many moves, before it has
   * every star. There it would have to promote. Never so for another piece.
   */
  promotesWithin(moves: number): boolean;
}

/**
 * Reads a collect step: a board that can be read, a piece, up to eight stars on empty
 * squares. null when the step is not sound; `report`, when given, is told why.
 */
function readCollect(step: Fields, report?: Report): Collect | null {
  const say = (problem: string): void => report?.add(problem);
  const board = isFields(step.board) ? step.board : null;
  const fen = board && typeof board.fen === 'string' && isReadable(board.fen) ? board.fen : null;
  const { piece, targets } = step;
  let sound = fen !== null;

  const mover = fen !== null && isSquare(piece) ? pieceAt(fen, piece) : null;
  if (!isSquare(piece)) {
    say(`"${String(piece)}" (piece) is not a square`);
    sound = false;
  } else if (fen !== null && mover === null) {
    say(`there is no piece on ${piece} (piece)`);
    sound = false;
  }

  if (!Array.isArray(targets) || targets.length === 0) {
    say('the step has no stars: targets lists their squares');
    return null;
  }
  if (targets.length > MOST_SQUARES) {
    say(`the step has ${targets.length} stars; ${MOST_SQUARES} at most`);
    sound = false;
  }
  const lastRank = mover?.color === 'w' ? 8 : 1;
  const stars = new Set<string>();
  for (const target of targets as unknown[]) {
    if (!isSquare(target)) {
      say(`"${String(target)}" (targets) is not a square`);
      sound = false;
      continue;
    }
    if (stars.has(target)) {
      say(`${target} is in targets twice`);
      sound = false;
    }
    stars.add(target);
    if (fen !== null && pieceAt(fen, target) !== null) {
      say(`the star on ${target} stands on an occupied square`);
      sound = false;
    } else if (mover?.type === 'p' && Number(target[1]) === lastRank) {
      say(
        `a pawn cannot collect the star on ${target}: on its last rank a pawn promotes, which is for a move step to show`,
      );
      sound = false;
    }
  }
  if (!sound || fen === null || !isSquare(piece) || mover === null) return null;

  const squares = targets as Square[];
  return {
    ...searchStars(fen, piece, squares),
    promotesWithin: (moves) =>
      mover.type === 'p' && reachesLastRank(fen, piece, lastRank, squares, moves),
  };
}

/**
 * Whether the pawn on `square` can stand on its last rank within `moves` moves while one
 * of the stars in `left` is still to be collected. The step is over with its last star,
 * so where the pawn could go after that does not count.
 */
function reachesLastRank(
  board: string,
  square: Square,
  lastRank: number,
  left: Square[],
  moves: number,
): boolean {
  if (left.length === 0) return false;
  if (Number(square[1]) === lastRank) return true;
  if (moves < 1) return false;
  // A pawn only goes forward, so this ends after six moves at the latest.
  return freeDests(board, square).some((to) =>
    reachesLastRank(
      movePiece(board, square, to),
      to,
      lastRank,
      left.filter((star) => star !== to),
      moves - 1,
    ),
  );
}

function checkCollect(report: Report, context: TextContext, step: Fields): void {
  checkBoard(report, step.board, 'readable');
  checkText(report, context, 'prompt', step.prompt, { limit: TEXT_LIMITS.prompt });
  checkText(report, context, 'success text', step.success, { limit: TEXT_LIMITS.success });

  const { maxMoves } = step;
  const collect = readCollect(step, report);
  if (typeof maxMoves !== 'number' || !Number.isInteger(maxMoves) || maxMoves < 1) {
    report.add('maxMoves must be a whole number of moves, 1 or more');
  } else if (collect === null) {
    // What is wrong with the step has been said.
  } else if (collect.gaveUpAfter !== null) {
    report.add(
      `the stars take more than ${count(collect.gaveUpAfter, 'move')}, if the piece can collect them at all: the search for a way was given up after ${MOST_BOARDS.toLocaleString('en-US')} boards. Put the stars nearer, or leave the piece less to take`,
    );
  } else if (collect.fewest === null) {
    report.add('the stars cannot be collected at all: the piece cannot reach every one of them');
  } else if (maxMoves < collect.fewest) {
    report.add(
      `the stars cannot be collected in ${count(maxMoves, 'move')}; the fewest possible is ${collect.fewest}`,
    );
  } else if (maxMoves > collect.fewest + 1) {
    report.add(
      `maxMoves is ${maxMoves}, but the stars take ${count(collect.fewest, 'move')}: give ${collect.fewest}, or ${collect.fewest + 1} in a first lesson`,
    );
  } else if (collect.promotesWithin(maxMoves)) {
    // A pawn that gets to its last rank has to become a piece, and a collect step has
    // nothing to show that with.
    report.add(
      `the pawn can get to its last rank before it has every star, in the ${count(maxMoves, 'move')} it has: there it would have to promote, so start it further back or give fewer moves`,
    );
  }
}

function checkSelect(report: Report, context: TextContext, step: Fields): void {
  checkBoard(report, step.board, 'readable');
  checkText(report, context, 'prompt', step.prompt, { limit: TEXT_LIMITS.prompt });
  checkText(report, context, 'hint', step.hint, { limit: TEXT_LIMITS.hint, optional: true });
  checkText(report, context, 'success text', step.success, { limit: TEXT_LIMITS.success });

  const { answer } = step;
  if (!Array.isArray(answer) || answer.length === 0) {
    report.add('the answer is empty: it lists the squares to mark');
    return;
  }
  if (answer.length > MOST_SQUARES) {
    report.add(`the answer has ${answer.length} squares; eight at most`);
  }
  const marked = new Set<string>();
  for (const square of answer as unknown[]) {
    if (!isSquare(square)) report.add(`"${String(square)}" (answer) is not a square`);
    else if (marked.has(square)) report.add(`${square} is in the answer twice`);
    else marked.add(square);
  }
}

function checkChoice(report: Report, context: TextContext, step: Fields): void {
  if (step.board !== undefined) checkBoard(report, step.board, 'readable');
  checkText(report, context, 'prompt', step.prompt, { limit: TEXT_LIMITS.prompt });
  checkText(report, context, 'explanation', step.explain, { limit: TEXT_LIMITS.choiceExplain });

  const options = Array.isArray(step.options) ? (step.options as unknown[]) : [];
  if (options.length < 2 || options.length > 4) {
    report.add(`the choice has ${count(options.length, 'option')}; a choice has 2 to 4`);
  }
  for (const [index, option] of options.entries()) {
    const kind = { limit: TEXT_LIMITS.option, plain: true };
    checkText(report, context, `option ${index + 1}`, option, kind);
    for (const lang of LOCALES) {
      const text = isFields(option) ? option[lang] : undefined;
      const twin = options.findIndex((other) => isFields(other) && other[lang] === text);
      if (typeof text === 'string' && twin < index) {
        report.add(`options ${twin + 1} and ${index + 1} are the same in ${LANGUAGE[lang]}`);
      }
    }
  }
  const { answer } = step;
  if (
    options.length > 0 &&
    (typeof answer !== 'number' ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= options.length)
  ) {
    report.add(
      `the answer must be the place of the right option, counted from 0: 0 to ${options.length - 1}`,
    );
  }
}

const STEP_CHECKS: Record<
  Step['type'],
  (report: Report, context: TextContext, step: Fields) => void
> = {
  explain: checkExplain,
  move: checkMove,
  line: checkLine,
  collect: checkCollect,
  select: checkSelect,
  choice: checkChoice,
};

/** The rules about which kinds of step follow each other. `explains[i]` is true for an explain step. */
function checkOrder(report: Report, explains: boolean[]): void {
  const total = explains.length;
  if (total < STEPS.min || total > STEPS.max) {
    report.add(`the lesson has ${count(total, 'step')}; a lesson has ${STEPS.min} to ${STEPS.max}`);
  }
  if (total === 0) return;

  if (!explains[0]) report.add('the first step must be an explain step');
  const opening = explains.indexOf(false) === -1 ? total : explains.indexOf(false);
  if (opening > 2) {
    report.add(`the lesson opens with ${opening} explain steps; two at most`);
  }
  for (let index = opening + 1; index < total; index++) {
    if (explains[index] && explains[index - 1]) {
      report.add(
        `steps ${index} and ${index + 1} are both explain steps: after the opening, an exercise comes between two of them`,
      );
    }
  }
  const exercises = explains.filter((explain) => !explain).length;
  if (exercises * 2 < total) {
    report.add(`only ${exercises} of ${total} steps are exercises; at least half must be`);
  }
  if (explains[total - 1]) {
    report.add('the last step must be an exercise: a lesson ends with its hardest one');
  }
}

/**
 * Everything that is wrong with a lesson, in plain words and in the order of the lesson.
 * A problem of a step starts with its number: "step 3: …". Empty when the lesson is valid.
 */
export function validateLesson(lesson: Lesson): string[] {
  const report = new Report();
  // Seen as a bag of unknown fields from here on: see the note at the top of the file.
  const fields: unknown = lesson;
  if (!isFields(fields)) {
    return ['the file must export `lesson`: a lesson in the format of schema.ts'];
  }
  checkFields(report, fields, LESSON_FIELDS, 'a lesson');

  const { id, title, puzzleTheme, steps } = fields;
  const outline = LESSON_ORDER.find((each) => each.id === id);
  if (typeof id !== 'string' || !KEBAB_CASE.test(id)) {
    report.add(
      `the id "${String(id)}" is not kebab-case: lowercase letters and digits, words joined by single hyphens`,
    );
  } else if (!outline) {
    report.add(`the id "${id}" is not in the curriculum (LESSON_ORDER in curriculum.ts)`);
  }
  const level = UNITS.find((unit) => unit.id === outline?.unit)?.level;
  const context: TextContext = {
    // Moves are described in words until the lesson on notation has been given.
    notation: level !== 0 || id === 'notation',
    terms: { en: new Map(), ru: new Map(), kk: new Map() },
  };

  checkText(report, context, 'title', title, { limit: TEXT_LIMITS.title, plain: true });
  if (outline && isFields(title)) {
    for (const lang of LOCALES) {
      const written = title[lang];
      if (typeof written === 'string' && written.trim() !== '' && written !== outline.title[lang]) {
        const given = outline.title[lang];
        report.add(
          given === undefined
            ? `the ${LANGUAGE[lang]} title is not in the curriculum: add it to kazakhTitles.ts`
            : `the ${LANGUAGE[lang]} title must be "${given}", as ${lang === 'kk' ? 'kazakhTitles.ts' : 'the writing guide'} gives it`,
        );
      }
    }
  }
  checkText(report, context, 'summary', fields.summary, {
    limit: TEXT_LIMITS.summary,
    plain: true,
  });

  if (
    puzzleTheme !== undefined &&
    (typeof puzzleTheme !== 'string' || !isPuzzleTheme(puzzleTheme))
  ) {
    report.add(
      `puzzleTheme "${String(puzzleTheme)}" is not a puzzle theme (PUZZLE_THEMES in src/chess/puzzleThemes.ts lists them)`,
    );
  } else if (outline && puzzleTheme !== outline.puzzleTheme) {
    report.add(
      outline.puzzleTheme
        ? `puzzleTheme must be "${outline.puzzleTheme}", as the writing guide gives it`
        : 'puzzleTheme must be left out: the writing guide gives this lesson none',
    );
  }

  if (!Array.isArray(steps)) {
    report.add('the lesson has no list of steps');
    return report.problems;
  }
  checkOrder(
    report,
    (steps as unknown[]).map((step) => isFields(step) && step.type === 'explain'),
  );

  for (const [index, step] of (steps as unknown[]).entries()) {
    report.step = index + 1;
    if (!isFields(step)) {
      report.add('the step must be an object with a type');
    } else if (!isStepType(step.type)) {
      report.add(
        `"${String(step.type)}" is not a kind of step: ${Object.keys(STEP_FIELDS).join(', ')}`,
      );
    } else {
      checkFields(report, step, STEP_FIELDS[step.type], `a step of type '${step.type}'`);
      const kind = { limit: TEXT_LIMITS.title, plain: true, optional: true };
      checkText(report, context, 'title', step.title, kind);
      STEP_CHECKS[step.type](report, context, step);
    }
  }
  return report.problems;
}

/**
 * Where a valid lesson falls short of what the writing guide asks for. The guide is
 * stricter than `validateLesson` in a few numbers: 6 to 10 steps, at least two thirds
 * of them exercises, collect steps of two to four moves. A lesson may differ for a good
 * reason, so these are notes for the author and the reviewers, and nothing fails on
 * them. A note about a step starts with its number, like a problem.
 */
export function lessonNotes(lesson: Lesson): string[] {
  const fields: unknown = lesson;
  if (!isFields(fields) || !Array.isArray(fields.steps)) return [];
  const steps = fields.steps as unknown[];
  const notes: string[] = [];

  const total = steps.length;
  if (total >= STEPS.min && total <= STEPS.max && (total < 6 || total > 10)) {
    notes.push(`the lesson has ${count(total, 'step')}; the writing guide asks for 6 to 10`);
  }
  const exercises = steps.filter((step) => !isFields(step) || step.type !== 'explain').length;
  if (exercises * 2 >= total && exercises * 3 < total * 2) {
    notes.push(
      `${exercises} of ${total} steps are exercises; the writing guide asks for at least two thirds`,
    );
  }
  for (const [index, step] of steps.entries()) {
    if (!isFields(step) || step.type !== 'collect') continue;
    const fewest = readCollect(step)?.fewest ?? 0;
    if (fewest > 4) {
      notes.push(
        `step ${index + 1}: the stars take ${count(fewest, 'move')}; the writing guide keeps a collect step to two to four moves`,
      );
    }
  }
  return notes;
}

/** The boards that belong to nobody: the empty one and the one every game starts from. */
const COMMON_BOARDS = [EMPTY_BOARD, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'];
/** A board with fewer pieces than this is a drill that two authors set up alike: a lone rook on d4. */
const FEWEST_PIECES_OF_A_POSITION = 3;

/**
 * The boards a lesson sets an exercise on, each with the number of the first step that
 * does. These are the boards no other lesson may set an exercise on.
 *
 * A board is its pieces, whoever is to move. Left out are the boards of explain steps
 * (pictures: two lessons on the opening both show the position after 1. e4), the boards
 * of one or two pieces, the empty board and the starting position.
 */
function exerciseBoards(lesson: unknown): Map<string, number> {
  const boards = new Map<string, number>();
  if (!isFields(lesson) || !Array.isArray(lesson.steps)) return boards;
  for (const [index, step] of (lesson.steps as unknown[]).entries()) {
    if (!isFields(step) || !isStepType(step.type) || step.type === 'explain') continue;
    const fen = isFields(step.board) ? step.board.fen : undefined;
    if (typeof fen !== 'string' || !isReadable(fen)) continue;
    const board = placementOf(fen);
    const pieces = board.replace(/[^A-Za-z]/g, '').length;
    if (pieces < FEWEST_PIECES_OF_A_POSITION || COMMON_BOARDS.includes(board)) continue;
    if (!boards.has(board)) boards.set(board, index + 1);
  }
  return boards;
}

/**
 * The boards on which more than one of these lessons sets an exercise. The writing guide
 * asks that no lesson repeats a position of another one, and two authors cannot see each
 * other's lessons while they write: `npm test` checks it when the lessons come together.
 * Each problem names both lessons and their steps. (`exerciseBoards` says which boards
 * count.)
 */
export function repeatedBoards(lessons: Lesson[]): string[] {
  const problems: string[] = [];
  /** Where each board was first set as an exercise. */
  const first = new Map<string, { id: unknown; step: number }>();
  for (const lesson of lessons as unknown[]) {
    if (!isFields(lesson)) continue;
    for (const [board, step] of exerciseBoards(lesson)) {
      const set = first.get(board);
      if (!set) {
        first.set(board, { id: lesson.id, step });
      } else if (set.id !== lesson.id) {
        problems.push(
          `${String(set.id)} (step ${set.step}) and ${String(lesson.id)} (step ${step}) set an exercise on the same board: ${board}`,
        );
      }
    }
  }
  return problems;
}

/**
 * The same rule from the side of one lesson, for `npm run lessons:check`: the exercises
 * of `lesson` that stand on the board of an exercise in one of `others`. Each is a
 * problem of `lesson` and starts with its step, like the problems of `validateLesson`.
 * The other lesson has the same problem, whichever of the two comes first in the course.
 */
export function sharedBoards(lesson: Lesson, others: Lesson[]): string[] {
  const fields: unknown = lesson;
  if (!isFields(fields) || !Array.isArray(others)) return [];
  const own = exerciseBoards(fields);
  const shared: { step: number; problem: string }[] = [];
  for (const other of others as unknown[]) {
    // A copy of the lesson itself, under its own id, is not another lesson.
    if (!isFields(other) || other === fields || other.id === fields.id) continue;
    for (const [board, theirs] of exerciseBoards(other)) {
      const step = own.get(board);
      if (step === undefined) continue;
      shared.push({
        step,
        problem: `step ${step}: the exercise stands on the same board as step ${theirs} of ${String(other.id)} (${board}): two lessons do not set an exercise on one board, so one of the two has to change`,
      });
    }
  }
  return shared.sort((a, b) => a.step - b.step).map((each) => each.problem);
}
