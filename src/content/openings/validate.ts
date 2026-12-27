// What an opening has to get right before a learner sees it, as far as a program can tell without
// the engine (that part is in engineCheck.ts). `npm test` runs it over every opening and
// `npm run openings:check` shows its author the list. Rules: docs/openings/writing-guide.md.
//
// A file may be half-written when it is checked, but it has passed the type checker's shape in
// the author's editor: this trusts the types and looks at what they cannot say.
import { applyMove, epdOf, pieceAt, type Square } from '@/chess';
import { textProblems } from '@/content/lessons/textRules';
import { LOCALES } from '@/i18n/config';
import { entryOf, positionsAfter, sideOfGroup } from './catalogue';
import { LineError, placeOf, playLine, positionAt, type PlayedLine } from './lines';
import type { Arrow, Drawn, Opening, OpeningLine, OpeningText, Thought } from './schema';

/** The most characters of each kind of text, in each language. */
export const OPENING_LIMITS = {
  summary: 110,
  recommended: 220,
  idea: 220,
  plan: 320,
  title: 48,
  about: 360,
  lead: 130,
  move: 280,
  remark: 200,
  end: 380,
} as const;

/** A text about a move that is shorter than this has nothing to say about the position. */
const SHORTEST_MOVE_TEXT = 40;
/** How many moves of the learner a line has, counted from the first move of the game. */
const LEARNER_MOVES = { min: 5, max: 12 };
const LINES = { min: 3, max: 6 };
const THOUGHTS = { min: 3, max: 4 };
const MOST_ARROWS = 4;
const MOST_SQUARES = 6;

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SQUARE = /^[a-h][1-8]$/;
const GIVES = /gambit|sacrific|giv|offer|cost|pawn down/i;
const ADMITS = /mistake|wrong|error|bad|los[et]|trap|greed|careless/i;

class Report {
  readonly problems: string[] = [];
  /** Every text about a move, to find the ones that are used twice. */
  readonly said = new Map<string, string>();

  add(where: string, what: string): void {
    this.problems.push(where ? `${where}: ${what}` : what);
  }

  text(
    where: string,
    text: OpeningText | undefined,
    limit: number,
    kind: { plain?: boolean; min?: number } = {},
  ): void {
    if (!text) return this.add(where, 'is missing');
    for (const lang of LOCALES) {
      const written = text[lang] ?? '';
      const rules = { limit, plain: kind.plain ?? false, notation: true };
      for (const problem of textProblems(written, lang, rules)) {
        this.add(where, `the text in "${lang}" ${problem}`);
      }
      if (/\d\s?%/.test(written)) {
        this.add(where, `the text in "${lang}" speaks in per cent: say what happens on the board`);
      }
      if (kind.min && written.trim() && written.trim().length < kind.min) {
        this.add(where, `the text in "${lang}" is too short to say anything about this position`);
      }
      const key = `${lang} ${written.trim()}`;
      const before = this.said.get(key);
      if (written.trim() && before) this.add(where, `says in "${lang}" the same as ${before}`);
      else this.said.set(key, where);
    }
  }

  drawn(
    where: string,
    { arrows = [], squares = [] }: Pick<Drawn, 'arrows' | 'squares'>,
    fen: string,
  ): void {
    if (arrows.length > MOST_ARROWS) this.add(where, `more than ${MOST_ARROWS} arrows`);
    if (squares.length > MOST_SQUARES) this.add(where, `more than ${MOST_SQUARES} squares`);
    for (const square of squares) {
      if (!SQUARE.test(square)) this.add(where, `"${square}" is not a square`);
    }
    const ends = new Set<Square>(arrows.map(([, to]) => to));
    for (const arrow of arrows) {
      const name = arrow.join('-');
      if (!arrow.every((square) => SQUARE.test(square))) {
        this.add(where, `the arrow ${name} is not from a square to a square`);
      } else if (!isPath(arrow)) {
        this.add(where, `the arrow ${name} is not the way of any piece`);
      } else if (!pieceAt(fen, arrow[0]) && !ends.has(arrow[0])) {
        this.add(where, `the arrow ${name} begins on an empty square`);
      }
    }
  }
}

/** A straight line, a diagonal or the jump of a knight. */
function isPath([from, to]: Arrow): boolean {
  const files = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
  const ranks = Math.abs(Number(from[1]) - Number(to[1]));
  if (files + ranks === 0) return false;
  return files === 0 || ranks === 0 || files === ranks || files + ranks === 3;
}

/** The lines of an opening that can be played. The others are left out: `validateOpening` names them. */
export function playableLines(opening: Opening): PlayedLine[] {
  const entry = entryOf(opening.id);
  if (!entry) return [];
  return opening.lines.flatMap((line) => {
    try {
      return playLine(opening, line, sideOfGroup(entry.group));
    } catch {
      return [];
    }
  });
}

/** What is wrong with an opening, each as "line main, 3. Bc4: …". Empty when nothing is. */
export function validateOpening(opening: Opening): string[] {
  const report = new Report();
  const entry = entryOf(opening.id);
  if (!entry) return [`"${opening.id}" is not in the catalogue (catalogue.ts)`];
  const side = sideOfGroup(entry.group);
  const cardFens = positionsAfter(entry.moves);
  const cardFen = cardFens.at(-1)!;

  report.text('summary', opening.summary, OPENING_LIMITS.summary, { plain: true });
  if (entry.recommended) {
    report.text('recommended', opening.recommended, OPENING_LIMITS.recommended);
  } else if (opening.recommended) {
    report.add('recommended', 'the catalogue recommends another opening of this group');
  }

  const thought = (where: string, each: Thought | undefined, limit: number) => {
    if (!each) return report.add(where, 'is missing');
    report.text(where, each.text, limit);
    try {
      const fen = each.at ? positionAt(opening, each.at, side) : cardFen;
      report.drawn(where, each, fen);
    } catch (error) {
      if (!(error instanceof LineError)) throw error;
      report.add(where, `at: ${error.message}`);
    }
    if (!each.arrows?.length && !each.squares?.length) {
      report.add(where, 'draws nothing on the board: the board has to answer');
    }
  };
  if (opening.idea.length < THOUGHTS.min || opening.idea.length > THOUGHTS.max) {
    report.add('idea', `has ${THOUGHTS.min} to ${THOUGHTS.max} thoughts`);
  }
  opening.idea.forEach((each, at) => thought(`idea ${at + 1}`, each, OPENING_LIMITS.idea));
  thought('plan of White', opening.plans.white, OPENING_LIMITS.plan);
  thought('plan of Black', opening.plans.black, OPENING_LIMITS.plan);

  checkLines(report, opening, side, epdOf(cardFen));
  return report.problems;
}

function checkLines(
  report: Report,
  opening: Opening,
  side: 'white' | 'black',
  cardEpd: string,
): void {
  const { lines } = opening;
  if (lines.length < LINES.min || lines.length > LINES.max) {
    report.add(
      'lines',
      `an opening has ${LINES.min} to ${LINES.max} lines, the main one with them`,
    );
  }
  const teaches = lines.some(
    ({ kind, moves }) => kind === 'trap' || moves.some(({ mistake }) => mistake),
  );
  if (!teaches) report.add('lines', 'one of them has to show a trap or a typical mistake');

  /** The learner's move in each position, with where it stands. */
  const chosen = new Map<string, { san: string; where: string }>();
  /** The moves by which lines go on from a position, the opponent's. */
  const branches = new Map<string, string>();

  for (const [index, line] of lines.entries()) {
    const name = `line ${line.id}`;
    if (!ID.test(line.id)) report.add(name, 'the id is lowercase words with hyphens');
    if (lines.findIndex(({ id }) => id === line.id) !== index) {
      report.add(name, 'another line has this id');
    }
    if ((line.kind === 'main') !== (index === 0)) {
      report.add(name, 'the first line is the main one, and no other');
    }
    if (index === 0 && line.from) report.add(name, 'the main line begins at the start');
    if (line.from && !lines.slice(0, index).some(({ id }) => id === line.from!.line)) {
      report.add(name, 'leaves a line that does not stand before it');
    }
    report.text(`${name}, title`, line.title, OPENING_LIMITS.title, { plain: true });
    report.text(`${name}, about`, line.about, OPENING_LIMITS.about);
    report.text(`${name}, end`, line.end?.text, OPENING_LIMITS.end);

    let played: PlayedLine;
    try {
      played = playLine(opening, line, side);
    } catch (error) {
      if (!(error instanceof LineError)) throw error;
      report.add(name, error.message);
      continue;
    }
    checkMoves(report, name, played, line, chosen, branches);
    if (line.kind === 'main' && !played.plies.some((ply) => epdOf(ply.played.fen) === cardEpd)) {
      report.add(name, 'does not come to the position of the catalogue');
    }
    if (line.end) {
      report.drawn(`${name}, end`, line.end, played.plies.at(-1)!.played.fen);
      if (!line.end.arrows?.length && !line.end.squares?.length) {
        report.add(`${name}, end`, 'draws nothing on the board: show what to aim for');
      }
    }
  }
}

function checkMoves(
  report: Report,
  name: string,
  { plies, start }: PlayedLine,
  line: OpeningLine,
  chosen: Map<string, { san: string; where: string }>,
  branches: Map<string, string>,
): void {
  const own = plies.slice(start);
  if (own.length === 0) return report.add(name, 'has no moves of its own');
  const count = plies.filter(({ byLearner }) => byLearner).length;
  if (count < LEARNER_MOVES.min || count > LEARNER_MOVES.max) {
    const { min, max } = LEARNER_MOVES;
    report.add(
      name,
      `has ${count} moves of the learner from the first move on; ${min} to ${max} are right`,
    );
  }
  if (line.from && own[0].byLearner) {
    report.add(name, "goes its own way with a move of the learner's: only the opponent chooses");
  }
  if (!plies.at(-1)!.byLearner) report.add(name, "the last move is the learner's");

  for (const { ply, before, played, byLearner, move } of own) {
    const where = `${name}, ${placeOf(ply, move.san)}`;
    report.text(where, move.text, OPENING_LIMITS.move, { min: SHORTEST_MOVE_TEXT });
    report.drawn(where, move, played.fen);
    const key = epdOf(before);

    if (!byLearner) {
      if (move.lead || move.also || move.wrong || move.offer) {
        report.add(where, "lead, also, wrong and offer belong to the learner's moves");
      }
      if (move.mistake && !ADMITS.test(move.text.en)) {
        report.add(where, 'is marked as a mistake, and the text does not say so');
      }
      const branch = `${key} ${move.san}`;
      const other = branches.get(branch);
      if (other) report.add(where, `${other} goes on with the same move from here: begin after it`);
      else branches.set(branch, name);
      continue;
    }

    if (move.mistake) report.add(where, "a mistake of the learner's belongs under wrong");
    report.text(`${where}, lead`, move.lead, OPENING_LIMITS.lead);
    for (const lang of LOCALES) {
      if (move.lead?.[lang]?.includes(played.to) || move.lead?.[lang]?.includes(move.san)) {
        report.add(`${where}, lead`, `the text in "${lang}" gives the move away`);
      }
    }
    if (move.offer && !GIVES.test(move.text.en)) {
      report.add(where, 'gives something up (offer), and the text does not say so');
    }
    const before_ = chosen.get(key);
    if (before_ && before_.san !== move.san) {
      report.add(
        where,
        `in this position ${before_.where} plays ${before_.san}: one move for each position`,
      );
    }
    if (!before_) chosen.set(key, { san: move.san, where });

    const remarks = [...(move.also ?? []), ...(move.wrong ?? [])];
    for (const [at, { san, text, risky }] of remarks.entries()) {
      const place = `${where}, the remark on ${san}`;
      const result = applyMove(before, san);
      if (!result) report.add(place, 'is not a legal move');
      else if (result.san !== san) report.add(place, `is written "${result.san}"`);
      if (san === move.san) report.add(place, 'is the move of the line itself');
      if (remarks.findIndex((each) => each.san === san) !== at) report.add(place, 'stands twice');
      report.text(place, text, OPENING_LIMITS.remark);
      if (risky && at < (move.also ?? []).length) report.add(place, 'risky belongs under wrong');
    }
  }
}
