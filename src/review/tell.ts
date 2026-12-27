// The review of a whole game in words: one text for every move, each in other words than the
// ones before it, now and then a rule to remember, and a few sentences at the end.
//
// It is told in the order of the game, whatever move the reader looks at first, so the same
// game always reads the same.
import { LABELS, formatSan, moveNumberLabel, positionStatus } from '@/chess';
import type { Color, NotationStyle, PuzzleTheme } from '@/chess';
import type { Lang } from '@/i18n/config';
import { getExplain } from '@/i18n/explain';
import { openingName } from '@/i18n/openingName';
import { typeset } from '@/lib/typography';
import { LESSON_OF_TIP, NEXT_STEP, groupOf, tipFor } from './advice';
import { joined, plainSan, sentencesFor, speakerOf, stateOf, whoIs } from './explain';
import type { TellingOptions } from './explain';
import { isError, isHighlight } from './keyMoments';
import type { ErrorGroup, TipId, Who, Why } from './speech';
import type { GameReview, MoveReview } from './types';
import { gameVoice, hashOf, option } from './voice';

export interface Tip {
  id: TipId;
  text: string;
  /** The lesson that teaches it, by its id in the course. */
  lesson: string | null;
}

export interface Told {
  text: string;
  /** What is said while the learner may still look for the better move: it is not named. */
  hidden: string;
  /**
   * Where the text has the answer in it that the learner is asked for at the next move: what is
   * said until they have found it.
   */
  teaser: string | null;
  tip: Tip | null;
  /** The frames of its sentences: tests count how often each is used. */
  frames: string[];
}

/** Whether a move is written in a text, with or without its signs. */
export function names(text: string, san: string): boolean {
  const words = text.split(/[\s\u00A0]+/).map((word) => word.replace(/[^\p{L}\p{N}]+$/u, ''));
  return words.includes(plainSan(san));
}

/** One text for each move of the game, in order. */
export function tellGame(
  review: GameReview,
  lang: Lang,
  notation: NotationStyle,
  { learner = null }: TellingOptions = {},
): Told[] {
  const t = getExplain(lang);
  const seed = review.moves.map(({ uci }) => uci).join(' ');
  const voice = gameVoice(seed);
  // It speaks instead of the other one, and has a memory of its own.
  const teasing = gameVoice(seed);
  /** The answer to an error, which the learner may be asked for. */
  const answerAt = (i: number) => {
    const move = review.moves[i];
    return move && isError(move) ? (move.best?.san ?? null) : null;
  };
  const told = new Set<TipId>();
  /** Whether the last error of a side came with a rule: not every one does. */
  const hadTip = { w: false, b: false };
  let opening: string | null = null;

  // The name of an opening as the site writes it, without a colon in the middle of a sentence.
  const nameOf = (name: string | null) => name && openingName(name, lang).replace(': ', ', ');

  return review.moves.map((move, i) => {
    const isKey = isError(move) || isHighlight(move);
    voice.begin(['all', ...(isKey ? ['key', `key ${move.color}`] : [])]);
    // The book has several positions of one name: it is told once.
    const isNew = move.opening !== opening;
    const asked = answerAt(i + 1);
    const secrets = new Set([asked, answerAt(i + 2), answerAt(i + 4)].flatMap((san) => san ?? []));
    const mentioned = new Set<string>();
    const said = sentencesFor(
      { ...move, opening: isNew ? nameOf(move.opening) : null },
      t,
      notation,
      voice,
      { learner, secrets: new Set([...secrets].map(plainSan)), mentioned },
    );
    opening = move.opening ?? opening;

    let tip: Tip | null = null;
    // The learner is told what helps them, and nothing about the opponent.
    if (isError(move) && (learner === null || learner === move.color)) {
      const id = tipFor(move, positionStatus(move.fenAfter).isStalemate);
      if (id && !told.has(id) && !hadTip[move.color]) {
        told.add(id);
        const rules = t.tips[id];
        const rule = rules[hashOf(seed + id) % rules.length];
        tip = { id, text: typeset(rule, lang), lesson: LESSON_OF_TIP[id] };
      }
      hadTip[move.color] = tip !== null;
    }
    const { shown, hidden } = joined(said, lang);
    let teaser: string | null = null;
    // «d4» is a square as well: only a move that was to be written counts. Where the answer has
    // the name of the move itself, an error names it as the answer.
    const isSame = asked !== null && plainSan(asked) === plainSan(move.san);
    const isTold =
      asked !== null &&
      mentioned.has(plainSan(asked)) &&
      (!isSame || isError(move)) &&
      names(shown, formatSan(asked, notation));
    if (isTold) {
      teasing.begin(['all']);
      const about = { isError: isError(move) };
      const speaker = speakerOf(move, notation, learner);
      // The move cannot be named where it is called like the answer.
      const frames = t.teaser.filter(
        (frame) => !isSame || !names(frame(speaker, about) ?? '', speaker.san),
      );
      const sentence = teasing.say([
        option(`teaser${isSame ? '.same' : ''}`, frames, speaker, about),
      ]);
      teaser = sentence && typeset(sentence.shown, lang);
    }
    return { text: shown, hidden, teaser, tip, frames: said.map(({ frame }) => frame ?? '') };
  });
}

export interface SumUp {
  sentences: string[];
  /** What to do next; null where there was no error. */
  next: { lesson: string; theme: PuzzleTheme } | null;
}

/** An error that costs less than this many points of the chances is not "what cost most". */
const COSTLY = 10;

/** So many moves are named, the rest is counted. */
const NAMED = 2;

/** Why an error was dear: from its facts, then from the answer to it, then from its figures. */
function whyDear(move: MoveReview, learner: Color | null): Why {
  const [fact] = move.facts;
  switch (fact?.kind) {
    case 'allows-mate':
      return { kind: 'mate-allowed', n: fact.n };
    case 'missed-mate':
      return { kind: 'mate-missed', n: fact.n };
    case 'hangs-piece':
    case 'loses-material':
      return { kind: 'lost', piece: fact.piece };
    case 'loses-next':
      return fact.attackedOn
        ? { kind: 'lost', piece: fact.piece }
        : { kind: 'blow', piece: fact.piece, isSoon: true };
    case 'loses-later':
      return fact.n === 1
        ? { kind: 'lost', piece: fact.piece }
        : { kind: 'blow', piece: fact.piece, isSoon: fact.n === 2 };
    case 'missed-capture':
    case 'missed-win':
    case 'missed-later':
      return { kind: 'missed', piece: fact.piece };
    default:
      break;
  }
  if (move.answer) return { kind: 'answer', reply: move.answer.san };
  const group = groupOf(move);
  if (group === 'opening' || group === 'king' || group === 'pawns') return { kind: group };
  const foe = whoIs(move.color === 'w' ? 'b' : 'w', learner);
  return { kind: 'turned', to: stateOf(move.winAfter), foe };
}

/** Two or three sentences on the game of one side, or of both. */
export function sumUp(
  review: GameReview,
  side: Color | 'both',
  lang: Lang,
  notation: NotationStyle,
  { learner = null }: TellingOptions = {},
): SumUp {
  const { sum } = getExplain(lang);
  const moves = review.moves.filter(({ color }) => side === 'both' || color === side);
  if (moves.length === 0) return { sentences: [], next: null };
  const written = ({ ply, san }: MoveReview) =>
    `${moveNumberLabel(ply)}\u00A0${formatSan(san, notation)}`;
  const who: Who | 'both' = side === 'both' ? side : whoIs(side, learner);
  const errors = moves.filter(isError);
  const sentences: string[] = [];

  let next: SumUp['next'] = null;
  if (errors.length === 0) {
    sentences.push(sum.noErrors(who));
  } else {
    const dearest = errors.reduce((most, move) => (move.loss > most.loss ? move : most));
    if (dearest.loss >= COSTLY) {
      const why = whyDear(dearest, learner);
      const reply = why.kind === 'answer' ? { reply: formatSan(why.reply, notation) } : {};
      sentences.push(sum.cost(written(dearest), { ...why, ...reply }));
    } else if (errors.every(({ label }) => label === 'inaccuracy')) {
      sentences.push(sum.onlySmall(errors.length));
    }

    const counts = new Map<ErrorGroup, number>();
    for (const move of errors) counts.set(groupOf(move), (counts.get(groupOf(move)) ?? 0) + 1);
    // Of kinds that are equally frequent the one of the dearest error counts, then the first.
    const first = groupOf(dearest);
    type Told = [Exclude<ErrorGroup, 'other'>, number];
    const named = [...counts].filter((each): each is Told => each[0] !== 'other' && each[1] >= 2);
    const often = named.reduce<Told | null>((most, each) => {
      const isMore = !most || each[1] > most[1] || (each[1] === most[1] && each[0] === first);
      return isMore ? each : most;
    }, null);
    // Two of nine errors are no habit yet.
    if (often && often[1] * 3 >= errors.length) {
      const [group, n] = often;
      const isMost = n >= 3 && [...counts].every(([other, m]) => other === group || m < n);
      sentences.push(sum.often[group]({ n, isMost, who }));
    }
    next = NEXT_STEP[often ? often[0] : first];
  }

  const praise = (label: MoveReview['label'], say: (moves: string[], more: number) => string) => {
    const best = moves.filter((move) => move.label === label);
    const named = best.slice(0, NAMED).map(written);
    if (best.length > 0) sentences.push(say(named, best.length - named.length));
    return best.length > 0;
  };
  if (!praise('superb', sum.superb)) praise('strong', sum.strong);
  const fine = moves.filter(({ label }) => !LABELS[label].isError && label !== 'good');
  // Two sentences at least, where there is something good to say. In a game that was lost the
  // count of good moves is little comfort: it only stands where there is nothing else.
  const isLost = side !== 'both' && stateOf(moves.at(-1)!.winAfter) === 'lost';
  const isPraised = fine.length * 2 >= moves.length;
  if (isPraised && sentences.length < (isLost ? 2 : 3))
    sentences.push(sum.share(fine.length, moves.length));
  return { sentences: sentences.map((sentence) => typeset(sentence, lang)), next };
}
