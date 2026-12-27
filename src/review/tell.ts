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
import { joined, sentencesFor } from './explain';
import type { TellingOptions } from './explain';
import { isError, isHighlight } from './keyMoments';
import type { ErrorGroup, TipId } from './speech';
import type { GameReview, MoveReview } from './types';
import { gameVoice } from './voice';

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
  tip: Tip | null;
  /** The frames of its sentences: tests count how often each is used. */
  frames: string[];
}

/** One text for each move of the game, in order. */
export function tellGame(
  review: GameReview,
  lang: Lang,
  notation: NotationStyle,
  { learner = null }: TellingOptions = {},
): Told[] {
  const t = getExplain(lang);
  const voice = gameVoice(review.moves.map(({ uci }) => uci).join(' '));
  const told = new Set<TipId>();
  /** Whether the last error of a side came with a rule: not every one does. */
  const hadTip = { w: false, b: false };
  let opening: string | null = null;

  // The name of an opening as the site writes it, without a colon in the middle of a sentence.
  const nameOf = (name: string | null) => name && openingName(name, lang).replace(': ', ', ');

  return review.moves.map((move) => {
    const isKey = isError(move) || isHighlight(move);
    voice.begin(['all', ...(isKey ? ['key', `key ${move.color}`] : [])]);
    // The book has several positions of one name: it is told once.
    const isNew = move.opening !== opening;
    const said = sentencesFor(
      { ...move, opening: isNew ? nameOf(move.opening) : null },
      t,
      notation,
      voice,
      { learner },
    );
    opening = move.opening ?? opening;

    let tip: Tip | null = null;
    // The learner is told what helps them, and nothing about the opponent.
    if (isError(move) && (learner === null || learner === move.color)) {
      const id = tipFor(move, positionStatus(move.fenAfter).isStalemate);
      if (id && !told.has(id) && !hadTip[move.color]) {
        told.add(id);
        tip = { id, text: typeset(t.tips[id], lang), lesson: LESSON_OF_TIP[id] };
      }
      hadTip[move.color] = tip !== null;
    }
    const { shown, hidden } = joined(said, lang);
    return { text: shown, hidden, tip, frames: said.map(({ frame }) => frame ?? '') };
  });
}

export interface SumUp {
  sentences: string[];
  /** What to do next; null where there was no error. */
  next: { lesson: string; theme: PuzzleTheme } | null;
}

/** An error that costs less than this many points of the chances is not "what cost most". */
const COSTLY = 10;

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
  const errors = moves.filter(isError);
  const sentences: string[] = [];

  let next: SumUp['next'] = null;
  if (errors.length === 0) {
    const who = side === 'both' ? side : learner ? (learner === side ? 'you' : 'opponent') : side;
    sentences.push(sum.noErrors(who));
  } else {
    const dearest = errors.reduce((most, move) => (move.loss > most.loss ? move : most));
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
    // Where the next sentence is about the same kind, this one only names the move.
    const reason = often?.[0] === first ? 'other' : first;
    if (dearest.loss >= COSTLY) sentences.push(sum.cost[reason](written(dearest)));
    else if (errors.every(({ label }) => label === 'inaccuracy')) {
      sentences.push(sum.onlySmall(errors.length));
    }
    if (often) sentences.push(sum.often[often[0]](often[1]));
    next = NEXT_STEP[often ? often[0] : first];
  }

  const best = (label: MoveReview['label']) => moves.filter((move) => move.label === label);
  const [superb, strong] = [best('superb'), best('strong')];
  const fine = moves.filter(({ label }) => !LABELS[label].isError && label !== 'good');
  if (superb.length > 0) sentences.push(sum.superb(superb.length, written(superb[0])));
  else if (strong.length > 0) {
    sentences.push(sum.strong(strong.length, written(strong[0])));
  }
  // Two sentences at least, where there is something good to say.
  if (sentences.length < 3 && fine.length * 2 >= moves.length) {
    sentences.push(sum.share(fine.length, moves.length));
  }
  return { sentences: sentences.map((sentence) => typeset(sentence, lang)), next };
}
