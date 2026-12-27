// Says what a review found out about a move, in one or two sentences. The words are in the
// `explain` dictionaries (@/i18n/explain); here it is decided which of them are said. Every
// statement comes from a fact of the review or from the rules of chess. The chances of winning
// are never told as figures: the bar beside the board shows them.
//
// `explain` tells one move by itself; `tellGame` in ./tell.ts all moves of a game, in words
// that change from one to the next.
import { LABELS, formatSan, positionStatus } from '@/chess';
import type { Color, NotationStyle, PieceSymbol } from '@/chess';
import type { Lang } from '@/i18n/config';
import { getExplain } from '@/i18n/explain';
import { typeset } from '@/lib/typography';
import { getSettings } from '@/storage';
import type { Explain, Speaker, State, Who } from './speech';
import type { TryResult } from './tryAgain';
import type { Deed, Fact, MoveReview } from './types';
import { hashOf, option, plainVoice } from './voice';
import type { Option, Said, Voice } from './voice';

/** So many moves of a line can be read in a sentence. A longer one is only begun. */
const READABLE_LINE = 5;

/** So many characters fit the four lines of the card on a phone, five on a small one. */
const ROOM = 138;
/** Beside the picture of the coach, which a brilliant move has. */
const ROOM_BESIDE = 105;
/** As much of it for the first of two sentences. */
const HALF = 70;

/** Whether a deed is worth a word beside something that was wrong with the played move. */
const weighs = ({ kind }: Deed) => kind !== 'checks' && kind !== 'frees';

/** The facts that say by themselves what a move has cost. */
const LOSSES: Fact['kind'][] = [
  'allows-mate',
  'hangs-piece',
  'loses-material',
  'loses-next',
  'loses-later',
  'lets-through',
];

/** What a better move than a good one has to do to be worth a word. */
const TEACHES: Deed['kind'][] = ['takes', 'saves', 'castles', 'attacks', 'develops'];

/** How the game stands for a side with this chance of winning, 0 to 100. */
export function stateOf(win: number): State {
  if (win >= 85) return 'winning';
  if (win >= 60) return 'better';
  if (win > 40) return 'level';
  return win > 15 ? 'worse' : 'lost';
}

const PIECE_LETTERS: Record<string, PieceSymbol> = {
  ...{ K: 'k', Q: 'q', R: 'r', B: 'b', N: 'n', O: 'k' },
};

export interface TellingOptions {
  /** The learner's side: they are spoken to, and the other side is the opponent. */
  learner?: Color | null;
}

const whoIs = (color: Color, learner: Color | null | undefined): Who =>
  learner ? (color === learner ? 'you' : 'opponent') : color;

function speakerOf(
  { color, uci, san }: Pick<MoveReview, 'color' | 'uci' | 'san'>,
  written: string,
  learner: Color | null | undefined,
): Speaker {
  return {
    me: whoIs(color, learner),
    foe: whoIs(color === 'w' ? 'b' : 'w', learner),
    color,
    san: written,
    piece: PIECE_LETTERS[san[0]] ?? 'p',
    to: uci.slice(2, 4),
    takes: san.includes('x'),
  };
}

/** How many steps a pawn has to its last rank. */
const stepsLeft = (square: string, color: Color) =>
  color === 'w' ? 8 - Number(square[1]) : Number(square[1]) - 1;

/**
 * The sentences about a move, chosen and worded by `voice`. Each comes with what is said while
 * the learner may still look for the better move: that never names it.
 */
export function sentencesFor(
  move: MoveReview,
  t: Explain,
  notation: NotationStyle,
  voice: Voice,
  { learner }: TellingOptions = {},
): Said[] {
  const text = (san: string) => formatSan(san, notation);
  const s = speakerOf(move, text(move.san), learner);
  const { best, facts, label, deeds, later } = move;
  const [before, after] = [stateOf(move.winBefore), stateOf(move.winAfter)];

  const plain = (san: string) => san.replace(/[+#]/g, '');
  /** Whether the mover plays the best move in this line, which the opponent begins. */
  const givesAway = (line: string[]) =>
    line.some((san, i) => i % 2 === 1 && best && plain(san) === plain(best.san));

  const written = (deed: Deed): Deed =>
    deed.kind === 'prevents' ? { ...deed, san: text(deed.san) } : deed;

  /** A sentence that names the better move, and does not while that is hidden. */
  const naming = <About extends object>(
    slot: string,
    frames: ((s: Speaker, about: About & { san: string | null }) => string | null)[],
    san: string,
    about: About,
    cost = 0,
  ) =>
    option(slot, frames, s, { ...about, san: text(san) } as About & { san: string | null }, {
      hidden: { ...about, san: null },
      cost,
    });

  /** Names the best move and says what it does. */
  const better = (san: string, said: Deed[]): Option[] => {
    const [first] = said;
    if (!first) return [naming('betterPlain', t.betterPlain, san, {})];
    if (first.kind === 'castles') return [naming('betterToCastle', t.betterToCastle, san, {})];
    if (first.kind === 'other-taker') {
      const { piece, isOtherKind } = first;
      return [naming('betterToTakeWith', t.betterToTakeWith, san, { piece, isOtherKind })];
    }
    const all = naming('better', t.better, san, { deeds: said.map(written) });
    // One deed is shorter, where two are too long to read. The plain sentence is for a game
    // with so many errors that all the others have been used.
    return [
      all,
      ...(said.length > 1 ? [naming('better', t.better, san, { deeds: [written(first)] }, 2)] : []),
      naming('betterPlain', t.betterPlain, san, {}, 40),
    ];
  };

  const factOption = (fact: Fact): Option => {
    switch (fact.kind) {
      case 'allows-mate':
        return option('allowsMate', t.allowsMate, s, { n: fact.n });
      case 'missed-mate':
        return naming('missedMate', t.missedMate, fact.san, { n: fact.n });
      case 'hangs-piece': {
        const { piece, square } = fact;
        const reply = text(fact.capturedBy);
        if (fact.why === 'attacked') {
          return option('notSaved', t.notSaved, s, { piece, square, line: [reply] });
        }
        return fact.why === 'left'
          ? option('leaves', t.leaves, s, { piece, square, reply })
          : option('hangs', t.hangs, s, { piece, square, reply });
      }
      case 'loses-material': {
        const { piece } = fact;
        const reply = text(fact.after);
        if (fact.attackedOn && piece) {
          return option('notSaved', t.notSaved, s, {
            piece,
            square: fact.attackedOn,
            line: [reply],
          });
        }
        if (piece === null) return option('losesMaterial', t.losesMaterial, s, { reply });
        return piece === 'p'
          ? option('losesPawn', t.losesPawn, s, { reply })
          : option('losesPiece', t.losesPiece, s, { piece, reply });
      }
      case 'loses-next': {
        const { piece } = fact;
        const [reply, then] = [fact.after, fact.then].map(text);
        if (fact.attackedOn) {
          return option('notSaved', t.notSaved, s, {
            ...{ piece, square: fact.attackedOn, line: [reply, then] },
          });
        }
        return fact.isFork
          ? option('losesToFork', t.losesToFork, s, { piece, reply, then })
          : option('losesNext', t.losesNext, s, { piece, reply, then });
      }
      case 'loses-later': {
        const { piece, n, line } = fact;
        const about = (isWhole: boolean) => ({
          ...{ piece, n, line: (isWhole ? line : line.slice(0, 1)).map(text) },
        });
        const isShort = line.length <= READABLE_LINE;
        const hidden = about(isShort && !givesAway(line));
        return option('losesLater', t.losesLater, s, about(isShort), { hidden });
      }
      case 'lets-through':
        return option('letsThrough', t.letsThrough, s, { square: fact.square });
      case 'missed-later':
        return naming('missedLater', t.missedLater, fact.san, { piece: fact.piece, n: fact.n });
      case 'missed-promotion':
        return naming('missedPromotion', t.missedPromotion, fact.san, { square: fact.square });
      case 'loses-time': {
        const { piece, square = null } = fact;
        return option('losesTime', t.losesTime, s, { piece, square, reply: text(fact.after) });
      }
      case 'early-queen':
        return option('earlyQueen', t.earlyQueen, s, { reply: text(fact.after) });
      case 'opens-king':
        return option('opensKing', t.opensKing, s, { reply: text(fact.after) });
      case 'no-castling':
        return fact.after
          ? option('checkedOut', t.checkedOut, s, { reply: text(fact.after) })
          : option('noCastling', t.noCastling, s, {});
      case 'gets-pinned': {
        const { piece, square } = fact;
        return option('getsPinned', t.getsPinned, s, { piece, square, reply: text(fact.after) });
      }
      case 'same-piece':
        return option('samePiece', t.samePiece, s, {});
      case 'too-early':
        return option('tooEarly', t.tooEarly, s, {});
      case 'edge-pawn':
        return option('edgePawn', t.edgePawn, s, {});
      case 'edge-knight':
        return option('edgeKnight', t.edgeKnight, s, fact);
      case 'missed-win':
        return naming('missedWin', t.missedWin, fact.san, {
          ...{ piece: fact.piece, then: text(fact.then) },
        });
      case 'missed-capture':
        return naming('missedCapture', t.missedCapture, fact.san, { piece: fact.piece });
      case 'better-move':
        return better(fact.san, deeds)[0];
    }
  };

  const said: Said[] = [];
  const lengthOf = ({ shown, hidden }: Said) => Math.max(shown.length, hidden?.length ?? 0);
  const taken = () => said.reduce((sum, sentence) => sum + lengthOf(sentence) + 1, 0);
  const say = (...options: Option[]) => {
    const room = label === 'superb' ? ROOM_BESIDE : ROOM;
    const sentence = voice.say(options, Math.max(40, room - taken()));
    if (sentence) said.push(sentence);
  };
  /** The first of two sentences: it leaves room for the second. */
  const begin = (...options: Option[]) => {
    const sentence = voice.say(options, HALF);
    if (sentence) said.push(sentence);
  };
  /** Something that is said only where it is new and there is room for what follows. */
  const add = (extra: Option, room: number) => {
    const sentence = voice.add(extra, room);
    if (sentence) said.push(sentence);
  };

  /** An error of which nothing is certain but that another move was better. */
  const withoutReason = (san: string) => {
    const known = deeds.filter(({ kind }) => kind !== 'checks');
    const isSmall = label === 'inaccuracy';
    const swing = option('swing', t.swing, s, { from: before, to: after });
    if (known.length > 0) {
      if (!isSmall && before !== after) add(swing, 80);
      say(...better(san, deeds));
    } else if (before === 'lost') {
      say(naming('lostAnyway', t.lostAnyway, san, {}));
    } else if (after === 'winning') {
      say(naming('wonAnyway', t.wonAnyway, san, {}));
    } else if (later) {
      begin(isSmall ? option('slight', t.slight, s, {}) : swing);
      const { isSoon, deed } = later;
      say(naming('aim', t.aim, san, { next: text(later.san), isSoon, deed }));
    } else if (isSmall) {
      say(naming('small', t.small, san, {}));
    } else {
      begin(swing);
      say(...better(san, deeds));
    }
    // How the game has changed is shown on the bar, too: the better move is worth more room.
    if (said.length > 1 && taken() > ROOM + 10) said.shift();
  };

  const error = () => {
    if (!best) {
      if (facts.length === 0) say(option('swing', t.swing, s, { from: before, to: after }));
      facts.forEach((fact) => say(factOption(fact)));
      return;
    }
    if (facts.length === 0 || facts[0].kind === 'better-move') return withoutReason(best.san);
    facts.forEach((fact) => {
      const options = [factOption(fact)];
      // The same seen from the other side, for a game in which this comes up again and again.
      if (fact.kind === 'missed-capture' && deeds[0]?.kind === 'takes') {
        options.push({ ...better(best.san, deeds.slice(0, 1))[0], cost: 9 });
      }
      begin(...options);
    });
    // A single fact about the played move leaves room for the move that avoided it. While
    // that is hidden, what the played move loses is enough to go by.
    const namesBest = facts.some((fact) => 'san' in fact);
    if (facts.length > 1 || namesBest) return;
    say(...better(best.san, deeds.filter(weighs).slice(0, 1)));
    if (LOSSES.includes(facts[0].kind)) said[said.length - 1] = { ...said.at(-1)!, hidden: null };
  };

  /** What a move that was no error does, or at least what it is for. */
  const doing = (cost = 0, hasState = true): Option[] => {
    const { done, mateIn } = move;
    const options: Option[] = [];
    if (mateIn !== null && mateIn > 0) options.push(option('mating', t.mating, s, { n: mateIn }));
    if (mateIn !== null && mateIn < 0) options.push(option('mated', t.mated, s, { n: -mateIn }));
    // Beside a checkmate everything else matters less.
    const base = cost + options.length;
    done.forEach((deed, at) => {
      const frames = t.done[deed.kind as keyof Explain['done']] as
        ((s: Speaker, about: object) => string | null)[] | undefined;
      const about = { ...deed, left: stepsLeft(s.to, s.color) };
      if (frames) {
        options.push(option(`done.${deed.kind}`, frames, s, about, { cost: base + at * 2 }));
      }
    });
    if (done.length > 1)
      options.push(option('doneAny', t.doneAny, s, { deeds: done }, { cost: base + 1 }));
    if (done.length > 0) {
      options.push(
        option('doneAny', t.doneAny, s, { deeds: done.slice(0, 1) }, { cost: base + 3 }),
      );
    }
    if (later) {
      const about = { next: text(later.san), deed: later.deed };
      options.push(option('next', t.next, s, about, { cost: base + (done.length > 0 ? 4 : 0) }));
    }
    if (!hasState) return options;
    const rest = base + (done.length > 0 ? 7 : 2) + (mateIn === null ? 0 : 10);
    // So little is lost that the game stands as it did, even where the words would change.
    options.push(option('state', t.state, s, { state: before }, { cost: rest }));
    return options;
  };

  const good = () => {
    // Next to a mate a loss is this small only where the game was as good as decided, and
    // then nothing is "good" about the move: the mate is what there is to say.
    for (const fact of facts) {
      if (fact.kind === 'allows-mate') {
        const about = { n: fact.n };
        say(option('lostAndAllowsMate', t.lostAndAllowsMate, s, about), ...doing(8));
        if (best) add(naming('betterPlain', t.betterPlain, best.san, {}), ROOM - taken());
        return;
      }
      if (fact.kind === 'missed-mate') {
        const about = { n: fact.n, san: text(fact.san) };
        say(option('wonButMissedMate', t.wonButMissedMate, s, about), ...doing(8));
        return;
      }
    }
    // What the move gives away has cost next to nothing: only what was missed is named, and
    // then it is not said that nothing has changed.
    const missed = facts.find(({ kind }) => kind === 'missed-capture' || kind === 'missed-win');
    say(...doing(0, !missed));
    const taught = deeds.filter(({ kind }) => TEACHES.includes(kind)).slice(0, 1);
    const room = ROOM - taken();
    if (missed) say(factOption(missed));
    else if (best && best.san !== later?.san && move.loss >= 2.5 && taught.length > 0) {
      add(option('touchBetter', t.touchBetter, s, { san: text(best.san), deeds: taught }), room);
    }
  };

  const brilliant = () => {
    const { gift } = move;
    if (!gift) return say(...doing());
    const { gives, got, gain } = gift;
    say(option('superb.gives', t.superb.gives, s, { gives, got }));
    switch (gain.kind) {
      case 'mate':
        return say(option('superb.mate', t.superb.mate, s, gain));
      case 'winsBack':
        return say(
          option('superb.winsBack', t.superb.winsBack, s, { ...gain, san: text(gain.san) }),
        );
      case 'promotes':
        return say(option('superb.promotes', t.superb.promotes, s, { san: text(gain.san) }));
      case 'checks':
        return say(option('superb.checks', t.superb.checks, s, { sans: gain.sans.map(text) }));
      case 'keeps':
        return say(option('superb.keeps', t.superb.keeps, s, { state: after }));
    }
  };

  if (move.san.endsWith('#')) {
    say(option('checkmate', t.checkmate, s, {}));
  } else if (positionStatus(move.fenAfter).isStalemate) {
    say(option('stalemate', t.stalemate, s, {}));
    if (LABELS[label].isError && best) {
      const mate = facts.find((fact) => fact.kind === 'missed-mate');
      if (mate) say(factOption(mate));
      else say(...better(best.san, deeds.filter(weighs).slice(0, 1)));
    }
  } else if (LABELS[label].isError) {
    error();
  } else if (label === 'theory') {
    say(
      option('theory', t.theory, s, { name: move.opening }),
      option('theory', t.theory, s, { name: null }, { cost: 20 }),
    );
  } else if (label === 'forced') {
    say(option('forced', t.forced, s, {}));
  } else if (!best) {
    say(option('deadDraw', t.deadDraw, s, {}));
  } else if (label === 'superb') {
    brilliant();
  } else if (label === 'strong') {
    say(...doing());
    say(option('only', t.only, s, { state: after }));
  } else {
    good();
  }
  return said;
}

/** The sentences as one text, and as it reads while the better move is hidden. */
export const joined = (said: Said[], lang: Lang): { shown: string; hidden: string } => ({
  shown: typeset(said.map(({ shown }) => shown).join(' '), lang),
  hidden: typeset(said.flatMap(({ hidden }) => hidden ?? []).join(' '), lang),
});

/**
 * The explanation of a single move, always in the same words.
 *
 * Moves are written in `notation`, by default as the reader's settings say. A component
 * passes `settings.notation` from `useSettings`, so that it is drawn again when that changes.
 *
 * `hidesBetter`: of an error it says what went wrong and not which move was better, so that
 * the learner can look for it.
 */
export function explain(
  move: MoveReview,
  lang: Lang,
  notation: NotationStyle = getSettings().notation,
  { hidesBetter = false, ...options }: TellingOptions & { hidesBetter?: boolean } = {},
): string {
  const text = joined(sentencesFor(move, getExplain(lang), notation, plainVoice, options), lang);
  return hidesBetter ? text.hidden : text.shown;
}

/**
 * What came of a move that was tried in place of a reviewed one, in one or two sentences. A
 * move that was not accepted is not told what the best one is: the learner may want to go on
 * looking.
 */
export function explainTry(
  reviewed: MoveReview,
  { move, accepted, isBest, winAfter, reply }: TryResult,
  lang: Lang,
  notation: NotationStyle = getSettings().notation,
  { learner }: TellingOptions = {},
): string {
  const t = getExplain(lang);
  const text = (san: string) => formatSan(san, notation);
  const s = speakerOf(move, text(move.san), learner);
  // The same try always reads the same; another one, in other words.
  const one = <About>(frames: ((s: Speaker, about: About) => string | null)[], about: About) =>
    typeset(frames[hashOf(`${reviewed.ply} ${move.san}`) % frames.length](s, about) ?? '', lang);
  if (move.isCheckmate) return one(t.checkmate, {});
  if (isBest) return one(t.tryBest, {});
  if (!accepted) {
    if (!reply && move.uci !== reviewed.uci) {
      // It ended the game, and not with checkmate.
      const { isStalemate, isInsufficientMaterial } = positionStatus(move.fen);
      if (isStalemate) return one(t.stalemate, {});
      return isInsufficientMaterial ? one(t.deadDraw, {}) : one(t.betterPlain, { san: null });
    }
    return one(t.tryWorse, { reply: reply && text(reply), state: stateOf(winAfter) });
  }
  const best = text(reviewed.best?.san ?? move.san);
  // What the bar beside the board shows as the same is the same.
  return Math.round(winAfter) >= Math.round(reviewed.winBefore)
    ? one(t.tryAsGood, { best })
    : one(t.tryGood, { best });
}
