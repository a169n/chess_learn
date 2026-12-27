// Says what a review found out about a move, in one or two sentences. The words are in the
// `explain` dictionaries (@/i18n/explain); here it is decided which of them are said. Every
// statement comes from a fact of the review or from the rules of chess. The chances of winning
// are never told as figures: the bar beside the board shows them.
//
// `explain` tells one move by itself; `tellGame` in ./tell.ts all moves of a game, in words
// that change from one to the next.
import { LABELS, PIECE_VALUE, formatSan, pieceAt, positionStatus } from '@/chess';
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

/** A move without the signs for check and mate. */
export const plainSan = (san: string) => san.replace(/[+#]/g, '');

/**
 * What a sentence says of the game as a whole, in whatever words: «you are winning» and «the
 * opponent's position is lost» are one verdict.
 */
function verdictOf(color: Color, state: State): string {
  const other = color === 'w' ? 'b' : 'w';
  switch (state) {
    case 'level':
      return state;
    case 'winning':
      return `won ${color}`;
    case 'lost':
      return `won ${other}`;
    default:
      return `ahead ${state === 'better' ? color : other}`;
  }
}

export const whoIs = (color: Color, learner: Color | null | undefined): Who =>
  learner ? (color === learner ? 'you' : 'opponent') : color;

/** Who made a move, who answers it, and what it was. */
export function speakerOf(
  { color, uci, san }: Pick<MoveReview, 'color' | 'uci' | 'san'>,
  notation: NotationStyle,
  learner: Color | null | undefined,
): Speaker {
  return {
    me: whoIs(color, learner),
    foe: whoIs(color === 'w' ? 'b' : 'w', learner),
    color,
    san: formatSan(san, notation),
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
 *
 * `secrets`: moves (`plainSan`) that the learner is asked to find next. A good move is told
 * without them. `mentioned` takes up every move that may stand in the sentences.
 */
export function sentencesFor(
  move: MoveReview,
  t: Explain,
  notation: NotationStyle,
  voice: Voice,
  {
    learner,
    secrets,
    mentioned,
  }: TellingOptions & { secrets?: ReadonlySet<string>; mentioned?: Set<string> } = {},
): Said[] {
  const text = (san: string) => {
    mentioned?.add(plainSan(san));
    return formatSan(san, notation);
  };
  const s = speakerOf(move, notation, learner);
  const { best, facts, label, deeds, later } = move;
  const [before, after] = [stateOf(move.winBefore), stateOf(move.winAfter)];

  const plain = plainSan;
  const isSecret = (san: string) => !LABELS[label].isError && secrets?.has(plain(san)) === true;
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
    clause?: string,
  ) => {
    const hidden = { ...about, san: null };
    const shown = isSecret(san) ? hidden : { ...about, san: text(san) };
    return option(slot, frames, s, shown as About & { san: string | null }, {
      ...{ hidden, cost, clause },
    });
  };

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
        if (fact.on && fact.by) {
          const about = { piece, square: fact.on, by: fact.by, reply };
          return option('walksInto', t.walksInto, s, about);
        }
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

  const swing = option(
    'swing',
    t.swing,
    s,
    { from: before, to: after },
    { clause: verdictOf(move.color, after) },
  );

  /** An error of which nothing is certain but that another move was better. */
  const withoutReason = (san: string) => {
    // More squares for a piece are a small thing: they are named where there is nothing else.
    const known = deeds.filter(({ kind }) => kind !== 'checks' && kind !== 'frees');
    const freed = deeds.filter(({ kind }) => kind === 'frees');
    const isSmall = label === 'inaccuracy';
    const { answer } = move;
    if (answer && before !== 'lost' && after !== 'winning') {
      const about = { reply: text(answer.san), takes: answer.takes, from: before, to: after };
      begin(option('answer', t.answer, s, about));
      say(...better(san, known.slice(0, 1)));
    } else if (known.length > 0) {
      if (!isSmall && before !== after) add(swing, 80);
      say(
        ...better(
          san,
          deeds.filter(({ kind }) => kind !== 'frees'),
        ),
      );
    } else if (before === 'lost') {
      const clause = verdictOf(move.color, before);
      say(naming('lostAnyway', t.lostAnyway, san, {}, 0, clause), ...better(san, []));
    } else if (after === 'winning') {
      const clause = verdictOf(move.color, after);
      say(naming('wonAnyway', t.wonAnyway, san, {}, 0, clause), ...better(san, []));
    } else if (move.tooSoon) {
      if (!isSmall) add(swing, 80);
      say(naming('tooSoon', t.tooSoon, san, {}));
    } else if (later) {
      if (isSmall) begin(option('slight', t.slight, s, {}));
      else add(swing, 80);
      const { isSoon, deed, reply } = later;
      const next = text(later.san);
      if (reply) say(naming('aimAfter', t.aimAfter, san, { next, deed, reply: text(reply) }));
      else say(naming('aim', t.aim, san, { next, isSoon, deed }));
    } else if (isSmall) {
      say(freed.length > 0 ? better(san, freed)[0] : naming('small', t.small, san, {}));
    } else {
      begin(swing);
      say(...better(san, []));
    }
    // How the game has changed is shown on the bar, too: the better move is worth more room.
    if (said.length > 1 && taken() > ROOM + 10) said.shift();
  };

  const error = () => {
    if (!best) {
      if (facts.length === 0) say(swing);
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
    if (facts[0].kind === 'allows-mate') {
      say(naming('savesFromMate', t.savesFromMate, best.san, {}));
    } else {
      say(...better(best.san, deeds.filter(weighs).slice(0, 1)));
    }
    if (LOSSES.includes(facts[0].kind)) said[said.length - 1] = { ...said.at(-1)!, hidden: null };
  };

  /** What there is to say of a move that ends, or cannot stop, a forced mate. */
  const mates = (): Option[] => {
    const { mateIn, mateBefore, mateOffer } = move;
    if (mateIn === null) return [];
    if (mateIn > 0) {
      const plainly = option('mating', t.mating, s, { n: mateIn }, { cost: mateOffer ? 9 : 0 });
      if (!mateOffer || isSecret(mateOffer.then)) return [{ ...plainly, cost: 0 }];
      const { piece, isForced } = mateOffer;
      const [reply, then] = [mateOffer.reply, mateOffer.then].map(text);
      const about = { n: mateIn, piece, isForced, reply, then };
      return [option('matingOffer', t.matingOffer, s, about), plainly];
    }
    const n = -mateIn;
    if (mateBefore === null || mateBefore > 0)
      return [option('allowsMate', t.allowsMate, s, { n })];
    // It was coming already. A move that brings it closer is not one that nothing depends on.
    const was = -mateBefore;
    // Nothing is held against the best move there was.
    return was <= n + 1 || best?.uci === move.uci
      ? [option('mated', t.mated, s, { n })]
      : [option('hastens', t.hastens, s, { n, was })];
  };

  /** What a move that was no error does, or at least what it is for. */
  const doing = (cost = 0, hasState = true): Option[] => {
    const { done } = move;
    const options = mates().map((each) => ({ ...each, cost: each.cost + cost }));
    // Beside a checkmate everything else matters less.
    const hasMate = options.length > 0;
    const base = cost + (hasMate ? 1 : 0);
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
    if (later && !isSecret(later.san) && !(later.reply && isSecret(later.reply))) {
      const about = { next: text(later.san), deed: later.deed };
      const cost = base + (done.length > 0 ? 4 : 0);
      options.push(
        later.reply
          ? option('nextAfter', t.nextAfter, s, { ...about, reply: text(later.reply) }, { cost })
          : option('next', t.next, s, about, { cost }),
      );
    }
    if (!hasState) return options;
    const rest = base + (done.length > 0 ? 7 : 2) + (hasMate ? 10 : 0);
    // So little is lost that the game stands as it did, even where the words would change.
    const clause = verdictOf(move.color, before);
    options.push(
      option('state', t.state, s, { state: before }, { cost: rest, clause }),
      option('quiet', t.quiet, s, {}, { cost: rest + 3 }),
    );
    return options;
  };

  /** A piece that is given away or left standing in a game that is decided. */
  const inPassing = (fact: Fact): Option[] => {
    const isLost = before === 'lost';
    if (!isLost && before !== 'winning') return [];
    const isPiece = 'piece' in fact && fact.piece !== null && PIECE_VALUE[fact.piece] >= 3;
    const clause = verdictOf(move.color, before);
    const gone = (piece: PieceSymbol | null, line: string[]) => {
      const got = s.takes ? (pieceAt(move.fenBefore, s.to)?.type ?? 'p') : null;
      const about = { piece, got, line: line.map(text), isLost };
      const frames = t.givesAnyway;
      return [
        option('givesAnyway', frames, s, { ...about, isBare: false }, { clause }),
        option('givesAnyway', frames, s, { ...about, isBare: true }, { cost: 4 }),
      ];
    };
    if (fact.kind === 'loses-material' && fact.piece === null) return gone(null, [fact.after]);
    if (!isPiece) return [];
    switch (fact.kind) {
      case 'hangs-piece':
        return gone(fact.piece, [fact.capturedBy]);
      case 'loses-material':
        return gone(fact.piece, [fact.after]);
      case 'loses-next':
        return gone(fact.piece, [fact.after, fact.then]);
      case 'missed-capture':
      case 'missed-win': {
        const then = fact.kind === 'missed-win' ? text(fact.then) : null;
        const about = { piece: fact.piece, then, isLost };
        const frames = t.missedAnyway;
        return [
          naming('missedAnyway', frames, fact.san, { ...about, isBare: false }, 0, clause),
          naming('missedAnyway', frames, fact.san, { ...about, isBare: true }, 4),
        ];
      }
      default:
        return [];
    }
  };

  const good = () => {
    // Next to a mate a loss is this small only where the game was as good as decided, and
    // then nothing is "good" about the move: the mate is what there is to say.
    for (const fact of facts) {
      if (fact.kind === 'allows-mate') {
        const about = { n: fact.n };
        const clause = verdictOf(move.color, 'lost');
        say(
          option('lostAndAllowsMate', t.lostAndAllowsMate, s, about, { clause }),
          option('allowsMate', t.allowsMate, s, about, { cost: 6 }),
          ...doing(15, false),
        );
        if (best && !isSecret(best.san)) {
          add(naming('savesFromMate', t.savesFromMate, best.san, {}), ROOM - taken());
        }
        return;
      }
      if (fact.kind === 'missed-mate') {
        const about = { n: fact.n };
        const clause = verdictOf(move.color, 'winning');
        say(
          naming('wonButMissedMate', t.wonButMissedMate, fact.san, about, 0, clause),
          naming('missedMate', t.missedMate, fact.san, about, 6),
          ...doing(15, false),
        );
        return;
      }
    }
    const passing = move.mateIn === null ? facts.map(inPassing) : [];
    const [first] = passing.filter((options) => options.length > 0);
    // In a game where this happens again and again it is enough at some time.
    if (first) return say(...first, ...doing(15, false));
    // What the move gives away has cost next to nothing: only what was missed is named, and
    // then it is not said that nothing has changed.
    const missed = facts.find(({ kind }) => kind === 'missed-capture' || kind === 'missed-win');
    say(...doing(0, !missed));
    const taught = deeds.filter(({ kind }) => TEACHES.includes(kind)).slice(0, 1);
    const room = ROOM - taken();
    if (missed) say(factOption(missed));
    else if (
      best &&
      best.san !== later?.san &&
      !isSecret(best.san) &&
      move.loss >= 2.5 &&
      taught.length > 0
    ) {
      add(option('touchBetter', t.touchBetter, s, { san: text(best.san), deeds: taught }), room);
    }
  };

  const brilliant = () => {
    const { gift } = move;
    if (!gift) return say(...doing());
    const { gives, got, isTaken, gain } = gift;
    const { superb } = t;
    say(
      isTaken
        ? option('superb.gives', superb.gives, s, { gives, got })
        : option('superb.offers', superb.offers, s, { gives, got }),
    );
    switch (gain.kind) {
      case 'mate':
        return say(option('superb.mate', superb.mate, s, gain));
      case 'punishes':
        return say(option('superb.punishes', superb.punishes, s, { gives, n: gain.n }));
      case 'winsBack':
        return say(option('superb.winsBack', superb.winsBack, s, { ...gain, san: text(gain.san) }));
      case 'promotes':
        return say(option('superb.promotes', superb.promotes, s, { san: text(gain.san) }));
      case 'checks':
        return say(option('superb.checks', superb.checks, s, { sans: gain.sans.map(text) }));
      case 'declined':
        return say(
          option('superb.declined', superb.declined, s, { gives, reply: text(gain.reply) }),
        );
      case 'keeps': {
        const about = { state: after, isBehind: gain.isBehind };
        return say(option('superb.keeps', superb.keeps, s, about));
      }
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
    // That it changes nothing would not go with what follows.
    const what = doing(0, false);
    if (what.length > 0) say(...what);
    // To take a piece for nothing needs no sharp eye.
    const [deed] = move.done;
    if (deed?.kind !== 'takes' || !deed.isWon) say(option('only', t.only, s, { state: after }));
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
  const s = speakerOf(move, notation, learner);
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
