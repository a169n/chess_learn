// What the review says, in English: the frames of src/review/speech.ts. Read the top of that
// file first. The number and the order of the frames are the same in every language.
import type { PieceSymbol, Square } from '@/chess';
import type { Explain, State, Who, Why } from '@/review/speech';
import type { Deed } from '@/review/types';
import { plural } from '../plural';

const PIECE: Record<PieceSymbol, string> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};

const NAME: Record<Who, string> = { w: 'White', b: 'Black', you: 'you', opponent: 'the opponent' };
const OWN: Record<Who, string> = {
  w: 'White’s',
  b: 'Black’s',
  you: 'your',
  opponent: 'the opponent’s',
};

const cap = (text: string) => text[0].toUpperCase() + text.slice(1);
const Name = (who: Who) => cap(NAME[who]);
const Own = (who: Who) => cap(OWN[who]);

/** `v(who, 'take', 'takes')`: "you take", "White takes". */
const v = (who: Who, you: string, other: string) => (who === 'you' ? you : other);

/** `does(who, 'take')`: "you take", "White takes". For regular verbs. */
const does = (who: Who, verb: string) => `${NAME[who]} ${verb}${who === 'you' ? '' : 's'}`;
const Does = (who: Who, verb: string) => cap(does(who, verb));

/** There are many pawns, and seldom more than one piece that can be meant. */
const thePiece = (piece: PieceSymbol) => `${piece === 'p' ? 'a' : 'the'} ${PIECE[piece]}`;

/** "Black’s knight", but "a pawn". */
const owned = (who: Who, piece: PieceSymbol) =>
  piece === 'p' ? 'a pawn' : `${OWN[who]} ${PIECE[piece]}`;

/** What was won or lost: a piece, or no piece's worth exactly. */
const theGain = (piece: PieceSymbol | null) => (piece ? thePiece(piece) : 'material');

const the = ({ piece, square }: { piece: PieceSymbol; square: Square }) =>
  `the ${PIECE[piece]} on ${square}`;
const The = (target: { piece: PieceSymbol; square: Square }) => cap(the(target));

/** A pawn that is taken may be won back one day; a piece that is taken is won. */
const winsIt = (piece: PieceSymbol) => (piece === 'p' ? 'takes it' : 'wins it');

const inMoves = (n: number) => `${n} ${plural('en', n, { one: 'move', other: 'moves' })}`;
const mateIn = (n: number) => `checkmate in ${inMoves(n)}`;

/** `checkmate in 1 move: Qxf7#`, `checkmate in 3 moves, starting with Qg7+`. */
const mateWith = (n: number, san: string | null) =>
  san === null
    ? mateIn(n)
    : n === 1
      ? `${mateIn(n)}: ${san}`
      : `${mateIn(n)}, starting with ${san}`;

/** What stands behind a sentence once the move may be named: `: Nf3`. */
const colon = (san: string | null) => (san === null ? '' : `: ${san}`);
const starting = (san: string | null) => (san === null ? '' : `, starting with ${san}`);

/** `Qxd4`, or `Nxc7+, and then gxf5`. */
const row = ([first, then]: string[]) => (then ? `${first}, and then ${then}` : first);

/**
 * What a move does, to go on with after «it» and after «to»: `develops`, `develop` (a piece), and
 * what would be so after it: `one more piece would be out`.
 */
function deed(done: Deed): [does: string, to: string, would: string] {
  /** A verb with an -s, and what follows. */
  const verb = (word: string, rest: string, would: string): [string, string, string] => [
    `${word}s ${rest}`,
    `${word} ${rest}`,
    would,
  ];
  switch (done.kind) {
    case 'castles':
      return ['brings the king to safety', 'castle', 'the king would be safe'];
    case 'other-taker':
      return verb('take', 'in another way', 'the capture would be a better one');
    case 'other-promotion':
    case 'promotes':
      return verb(
        'make',
        `a ${PIECE[done.piece]} of the pawn`,
        `there would be a new ${PIECE[done.piece]}`,
      );
    case 'saves':
      if (done.how === 'moves') {
        return verb(
          'take',
          `the ${PIECE[done.piece]} out of danger`,
          `the ${PIECE[done.piece]} would be out of danger`,
        );
      }
      return done.how === 'defends'
        ? verb('defend', the(done), `${the(done)} would be defended`)
        : verb('save', the(done), `${the(done)} would be safe`);
    case 'takes':
      return verb('take', the(done), `${the(done)} would be gone`);
    case 'takes-back':
      return verb(
        'take',
        `back on ${done.square}`,
        `the capture on ${done.square} would be answered`,
      );
    case 'trades':
      return verb(
        'trade',
        traded(done),
        done.own === done.piece
          ? `the ${PIECE[done.own]}s would come off`
          : `the ${PIECE[done.own]} would go for the ${PIECE[done.piece]}`,
      );
    case 'attacks':
      return verb(
        'attack',
        targets(done) + (done.targets.length > 1 ? ' at once' : ''),
        `${targets(done)} would be under attack`,
      );
    case 'pins':
      return verb('pin', `${the(done)} to the king`, `${the(done)} would be pinned to the king`);
    case 'answers-check':
      return done.how === 'king'
        ? verb('move', 'the king out of check', 'the king would be out of check')
        : verb('cover', 'the king from the check', 'the check would be blocked');
    case 'develops':
      return verb('develop', 'a piece', 'one more piece would be out');
    case 'centre':
      return verb('put', 'a pawn in the centre', 'a pawn would stand in the centre');
    case 'controls':
      return verb(
        'take',
        `control of ${done.square} with a pawn`,
        `a pawn would hold ${done.square}`,
      );
    case 'opens-way':
      return verb('open', `the way for ${the(done)}`, `${the(done)} would have a way out`);
    case 'pushes-passed':
      return ['pushes a passed pawn', 'push a passed pawn', 'the passed pawn would be a step on'];
    case 'stops-pawn':
      return verb(
        'stop',
        `the passed pawn on ${done.square}`,
        `the passed pawn on ${done.square} would get no further`,
      );
    case 'nears-pawn':
      return verb(
        'bring',
        `the king closer to the passed pawn on ${done.square}`,
        `the king would be closer to the passed pawn on ${done.square}`,
      );
    case 'king-to-centre':
      return verb(
        'bring',
        'the king closer to the centre',
        'the king would be closer to the centre',
      );
    case 'rook-to-file': {
      const file = done.isOpen ? 'an open file' : 'a file free of its own pawns';
      return verb('put', `the rook on ${file}`, `the rook would have ${file}`);
    }
    case 'checks':
      return verb('give', 'check', 'there would be a check');
    case 'frees':
      return done.piece === 'n'
        ? verb(
            'bring',
            'the knight closer to the action',
            'the knight would be closer to the action',
          )
        : verb(
            'give',
            `the ${PIECE[done.piece]} more room`,
            `the ${PIECE[done.piece]} would have more room`,
          );
    case 'prevents':
      return [
        `does not allow ${done.san}`,
        `prevent ${done.san}`,
        `${done.san} would not be possible`,
      ];
    case 'guards':
      return verb('defend', the(done), `${the(done)} would be defended`);
    case 'presses':
      return verb('put', `pressure on ${the(done)}`, `${the(done)} would be under pressure`);
    case 'connects-rooks':
      return verb('connect', 'the rooks', 'the rooks would defend each other');
    case 'gives-air':
      return verb('give', 'the king a square to step out to', 'the king would have a way out');
  }
}

const doing = (deeds: Deed[]) => deeds.map((done) => deed(done)[0]).join(' and ');
const toDo = (deeds: Deed[]) => deeds.map((done) => deed(done)[1]).join(' and ');
const would = (deeds: Deed[]) => deeds.map((done) => deed(done)[2]).join(' and ');

/** `: Bxd4`, `: Nc7+, and then Nxa8` */
const pair = (san: string | null, then: string | null) =>
  san === null ? '' : `: ${then ? row([san, then]) : san}`;

const forA = (piece: PieceSymbol | null) => (piece ? ` for a ${PIECE[piece]}` : '');

const traded = ({ own, piece }: { own: PieceSymbol; piece: PieceSymbol }) =>
  own === piece ? `${PIECE[own]}s` : `the ${PIECE[own]} for the ${PIECE[piece]}`;

type Target = { piece: PieceSymbol; square: Square };
const targets = (done: { targets: Target[] }) => done.targets.map(the).join(' and ');
const areUnder = ({ targets }: { targets: Target[] }) => (targets.length > 1 ? 'are' : 'is');

/** How the game stands for a side, as half a sentence. */
const stands = (who: Who, state: State) =>
  ({
    winning: `${NAME[who]} ${v(who, 'are', 'is')} winning`,
    better: `${NAME[who]} ${v(who, 'are', 'is')} better`,
    level: 'the game is level',
    worse: `${NAME[who]} ${v(who, 'are', 'is')} worse`,
    lost: `the game is lost for ${NAME[who]}`,
  })[state];

const stood = (who: Who, state: State) =>
  ({
    winning: `${NAME[who]} ${v(who, 'were', 'was')} winning`,
    better: `${NAME[who]} ${v(who, 'were', 'was')} better`,
    level: 'the game was level',
    worse: `${NAME[who]} ${v(who, 'were', 'was')} already worse`,
    lost: `the game was lost for ${NAME[who]}`,
  })[state];

/** The same state on both sides of the move, only less of it. */
const slipping = (me: Who, foe: Who, state: State) =>
  ({
    winning: `${NAME[me]} still ${v(me, 'have', 'has')} the upper hand, but by less`,
    better: `part of ${OWN[me]} advantage is gone`,
    level: `the balance tips towards ${NAME[foe]}`,
    worse: `a hard position gets harder for ${NAME[me]}`,
    lost: `there is even less to hold on to for ${NAME[me]}`,
  })[state];

const isBad = (state: State) => state === 'worse' || state === 'lost';

/** The state a move leads to, behind the one it began with. */
const now = (me: Who, foe: Who, state: State) =>
  ({
    winning: 'the win is still close',
    better: `${OWN[me]} lead is not what it was`,
    level: 'the game is level',
    worse: `${NAME[foe]} ${v(foe, 'are', 'is')} better`,
    lost: `${NAME[foe]} ${v(foe, 'are', 'is')} close to winning`,
  })[state];

const change = (me: Who, foe: Who, from: State, to: State) =>
  from === to ? slipping(me, foe, from) : `${stood(me, from)}, and now ${now(me, foe, to)}`;

/** The same as something that has happened: to an advantage, and to whom it goes. */
const shift = (me: Who, foe: Who, from: State, to: State) => {
  if (from === to) return slipping(me, foe, from);
  switch (to) {
    case 'winning':
    case 'better':
      return `only a part of ${OWN[me]} advantage is left`;
    case 'level':
      return `${OWN[me]} advantage is gone`;
    case 'worse':
      return `the advantage goes over to ${NAME[foe]}`;
    case 'lost':
      return `the game turns ${OWN[foe]} way`;
  }
};

/** `Most often, 3 times,`, `Twice` */
const often = (n: number, isMost: boolean) =>
  isMost ? `Most often, ${n} times,` : n === 2 ? 'Twice' : `${n} times`;

/** `13.Rxd7 and 16.Qb8+`, `13.Rxd7, 16.Qb8+ and 2 more` */
const andMore = (named: string[], more: number) =>
  more > 0 ? `${named.join(', ')} and ${more} more` : named.join(' and ');

/** Why a move was the dearest of the game. */
function reasonOf(why: Why): string {
  switch (why.kind) {
    case 'lost':
      return `it gave away ${theGain(why.piece)}`;
    case 'missed':
      return `there was ${why.piece ? `a ${PIECE[why.piece]}` : 'material'} to win`;
    case 'blow':
      return why.isSoon
        ? `${theGain(why.piece)} fell one move later`
        : `some moves later it cost ${theGain(why.piece)}`;
    case 'mate-allowed':
      return `it allowed ${mateIn(why.n)}`;
    case 'mate-missed':
      return `there was ${mateIn(why.n)}`;
    case 'opening':
      return 'it was still about the opening';
    case 'king':
      return 'it left the king less safe';
    case 'pawns':
      return 'it was about a passed pawn';
    case 'answer':
      return `it has a strong answer, ${why.reply}`;
    case 'turned':
      if (why.to === 'winning' || why.to === 'better') return 'only part of the lead was left';
      if (why.to === 'level') return 'after it the game was level';
      return `the advantage went over to ${NAME[why.foe]}`;
  }
}

export const explain: Explain = {
  checkmate: [
    () => 'Checkmate: the game is over.',
    (s) => `${s.san} is checkmate. There is no way out.`,
    (s) => `Checkmate. ${Own(s.foe)} king has nowhere to go.`,
    (s) => `The last word: ${s.san}, checkmate.`,
  ],
  stalemate: [
    (s) =>
      `This is stalemate: ${NAME[s.foe]} ${v(s.foe, 'have', 'has')} no legal move, and the game is a draw.`,
    (s) =>
      `Stalemate, so a draw: ${NAME[s.foe]} cannot move, and ${OWN[s.foe]} king is not in check.`,
    (s) =>
      `A draw by stalemate: after ${s.san} ${NAME[s.foe]} ${v(s.foe, 'have', 'has')} no move left.`,
    (s) => `No legal move for ${NAME[s.foe]} and no check either: that is stalemate, a draw.`,
  ],
  deadDraw: [
    () => 'This move changes nothing: neither side has enough pieces left to give checkmate.',
    () => 'The game is a draw already: with so few pieces nobody can give checkmate.',
    () => 'Whatever is played here, it stays a draw: there is nothing left to give checkmate with.',
    () => 'No checkmate is possible any more, for either side.',
  ],

  theory: [
    (_s, { name }) => (name ? `A known opening: ${name}.` : null),
    (_s, { name }) => (name ? `This opening has a name: ${name}.` : null),
    (_s, { name }) => (name ? `With this move it becomes the ${name}.` : null),
    (_s, { name }) => (name ? `The opening book calls this ${name}.` : null),
    (_s, { name }) => (name ? `${name}: many games begin this way.` : null),
    (_s, { name }) => (name ? null : 'A known opening move.'),
    (_s, { name }) => (name ? null : 'This is still in the opening book.'),
    (_s, { name }) => (name ? null : 'Many players have gone this way before.'),
    (s, { name }) => (name ? null : `The book knows ${s.san} well.`),
    (_s, { name }) => (name ? null : 'Nothing new so far: a move from the opening book.'),
  ],
  forced: [
    () => 'This was the only legal move.',
    () => 'There was no choice: one legal move, and this is it.',
    (s) => `${Name(s.me)} had nothing else to play.`,
    () => 'Every other move is against the rules here.',
    (s) => `Only ${s.san} was possible.`,
  ],

  allowsMate: [
    (s, { n }) => `${Name(s.foe)} can now give ${mateIn(n)}.`,
    (s, { n }) => `${s.san} lets ${NAME[s.foe]} give ${mateIn(n)}.`,
    (s, { n }) => `${Own(s.me)} king is in real danger now: it is ${mateIn(n)}.`,
    (_s, { n }) => `What is the threat now? Nothing less than ${mateIn(n)}.`,
    (s, { n }) => `Now there is ${mateIn(n)} on the board, and it is ${OWN[s.foe]} turn.`,
  ],
  missedMate: [
    (s, { n, san }) => `${Name(s.me)} had ${mateWith(n, san)}.`,
    (_s, { n, san }) => `The game could have been over, with ${mateWith(n, san)}.`,
    (s, { n, san }) => `${Own(s.foe)} king was caught, with ${mateWith(n, san)}.`,
    (_s, { n, san }) => `There was ${mateWith(n, san)}.`,
    (s, { n, san }) => `${s.san} passes over the best chance of the game, ${mateWith(n, san)}.`,
  ],
  hangs: [
    (s, { piece, square, reply }) =>
      `After ${s.san} the ${PIECE[piece]} on ${square} is undefended, and ${reply} ${winsIt(piece)}.`,
    (s, f) =>
      `${Own(s.me)} ${PIECE[f.piece]} on ${f.square} has no defender: ${does(s.foe, 'take')} it with ${f.reply}.`,
    (s, f) =>
      f.square === s.to
        ? `On ${f.square} the ${PIECE[f.piece]} can simply be taken: ${f.reply}.`
        : `Nobody looks after ${the(f)} now, and ${f.reply} takes it.`,
    (_s, f) => `What can be taken now? ${The(f)}: nothing protects it, and ${f.reply} comes.`,
    (s, f) => `${s.san} leaves ${the(f)} to its fate: ${f.reply}.`,
    (_s, f) => `${f.reply} is the trouble: ${the(f)} is attacked and stands there alone.`,
    (s, f) =>
      s.takes && f.square === s.to
        ? null
        : `${The(f)} goes for nothing: ${does(s.foe, 'play')} ${f.reply}.`,
    (_s, f) => `One look at ${the(f)} shows it: no defender, and ${f.reply} is possible.`,
  ],
  leaves: [
    (s, { piece, square, reply }) =>
      `After ${s.san} nothing defends the ${PIECE[piece]} on ${square} any more, and ${reply} ${winsIt(piece)}.`,
    (s, f) => `The ${PIECE[s.piece]} was guarding ${the(f)}. Now nobody is: ${f.reply}.`,
    (s, f) => `${The(f)} needed the ${PIECE[s.piece]} where it was. Now ${f.reply} takes it.`,
    (s, f) => `${s.san} takes the last guard away from ${the(f)}: ${f.reply}.`,
    (s, f) => `The ${PIECE[s.piece]} had a job, ${the(f)}, and it has left it: ${f.reply}.`,
  ],
  notSaved: [
    (s, { line, ...f }) =>
      `${The(f)} was under attack, and ${s.san} does not save it: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${Own(s.me)} ${PIECE[f.piece]} on ${f.square} was in danger, and it still is: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${s.san} looks the other way while ${the(f)} is attacked: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `First ${the(f)} had to be brought to safety. Now it falls: ${row(line)}.`,
    (s, { line, ...f }) =>
      `${Name(s.foe)} ${v(s.foe, 'were', 'was')} after ${the(f)} and ${v(s.foe, 'get', 'gets')} it: ${row(line)}.`,
    (_s, { line, ...f }) =>
      `What was already attacked before this move? ${The(f)}. It is still there: ${row(line)}.`,
  ],
  losesPiece: [
    (s, { piece, reply }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}: ${does(s.me, 'lose')} the ${PIECE[piece]} and ${v(s.me, 'do', 'does')} not get enough for it.`,
    (_s, { piece, reply }) =>
      `${reply} takes the ${PIECE[piece]}, and what comes back is worth less.`,
    (_s, { piece, reply }) =>
      `The ${PIECE[piece]} has a defender, but that is not enough here: ${reply}.`,
    (s, { piece, reply }) =>
      `${s.san} costs the ${PIECE[piece]}: after ${reply} too little comes back for it.`,
    (s, { piece, reply }) =>
      `${Does(s.foe, 'take')} the ${PIECE[piece]} with ${reply} and ${v(s.foe, 'come', 'comes')} out ahead.`,
    (s, { piece, reply }) =>
      `Count what is taken after ${reply}: the ${PIECE[piece]} is worth more than what ${does(s.me, 'get')}.`,
    (_s, { piece, reply }) =>
      `Is it a fair trade after ${reply}? No, the ${PIECE[piece]} goes too cheaply.`,
    (_s, { piece, reply }) =>
      `Defended is not always safe: ${reply} wins the ${PIECE[piece]} for something cheaper.`,
  ],
  walksInto: [
    (_s, { piece, square, by, reply }) =>
      by.length > 1
        ? `On ${square} both a ${PIECE[by[0]]} and a ${PIECE[by[1]]} can take the ${PIECE[piece]}: ${reply}.`
        : `On ${square} a ${PIECE[by[0]]} takes the ${PIECE[piece]}: ${reply}.`,
    (s, { piece, square, by, reply }) =>
      `${Own(s.me)} ${PIECE[piece]} walks into a ${PIECE[by[0]]} on ${square}: next comes ${reply}.`,
    (s, { piece, by, reply }) =>
      `${reply}, and the ${PIECE[piece]} is gone, while ${NAME[s.foe]} ${v(s.foe, 'risk', 'risks')} only a ${PIECE[by[0]]}.`,
    (_s, { piece, square, by }) =>
      `A ${PIECE[by[0]]} covers ${square}, so that is no place for a ${PIECE[piece]}.`,
    (_s, { piece, by, reply }) =>
      `A ${PIECE[by[0]]} is cheaper than a ${PIECE[piece]}, so ${reply} pays, defended or not.`,
  ],
  losesPawn: [
    (s, { reply }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}: ${does(s.me, 'lose')} a pawn.`,
    (s, { reply }) => `${s.san} costs a pawn: ${reply}.`,
    (s, { reply }) => `${Does(s.foe, 'pick')} up a pawn with ${reply}.`,
    (_s, { reply }) => `A pawn is gone after ${reply}, and it does not come back.`,
    (_s, { reply }) => `It is only a pawn, but it counts: ${reply}.`,
  ],
  losesMaterial: [
    (s, { reply }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}: ${does(s.me, 'lose')} material.`,
    (s, { reply }) => `The captures that begin with ${reply} end in ${OWN[s.foe]} favour.`,
    (s, { reply }) => `${s.san} costs material. It starts with ${reply}.`,
    (s, { reply }) =>
      `${reply} starts a row of captures, and ${does(s.me, 'come')} out of it with less.`,
  ],
  losesNext: [
    (s, { reply, piece, then }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply} and then ${v(s.foe, 'take', 'takes')} the ${PIECE[piece]}: ${then}.`,
    (_s, { reply, piece, then }) =>
      `The danger is one move deeper: ${reply}, and then ${then} takes the ${PIECE[piece]}.`,
    (s, { reply, piece, then }) =>
      `${reply} comes first, and ${OWN[s.me]} ${PIECE[piece]} falls next: ${then}.`,
    (s, { reply, piece, then }) =>
      `${Name(s.foe)} ${v(s.foe, 'have', 'has')} a blow in two steps: ${reply}, then ${then}, and the ${PIECE[piece]} is gone.`,
    (s, { reply, piece, then }) =>
      `${s.san} does not reckon with ${reply}: next comes ${then}, and it costs the ${PIECE[piece]}.`,
  ],
  losesToFork: [
    (s, { reply, piece, then }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}, a fork, and then ${v(s.foe, 'take', 'takes')} the ${PIECE[piece]}: ${then}.`,
    (_s, { reply, piece, then }) =>
      `${reply} is a fork: two targets at once, and the ${PIECE[piece]} is the one that falls, ${then}.`,
    (s, { reply, piece, then }) =>
      `${s.san} allows a fork, ${reply}. Not everything can be saved: ${then} takes the ${PIECE[piece]}.`,
    (s, { reply, piece, then }) =>
      `One piece, two targets: ${does(s.foe, 'fork')} with ${reply} and ${v(s.foe, 'take', 'takes')} the ${PIECE[piece]}, ${then}.`,
  ],
  losesLater: [
    (s, { piece, n, line }) => {
      const wins = `After ${s.san} ${does(s.foe, 'win')} ${theGain(piece)}`;
      if (n === 1) return `${wins}: ${line[0]}.`;
      return `${wins} in ${inMoves(n)}${line.length > 1 ? ': ' : ', starting with '}${line.join(' ')}.`;
    },
    (s, { piece, n, line }) =>
      n === 1
        ? `${line[0]} wins ${theGain(piece)} for ${NAME[s.foe]}.`
        : `${s.san} costs ${theGain(piece)}, only not at once: it takes ${inMoves(n)}, and ${line[0]} is the first.`,
    (_s, { piece, n, line }) =>
      n > 1 && line.length > 1
        ? `Follow the line ${line.join(' ')}: at the end of it ${piece ? `${thePiece(piece)} is gone` : 'material is lost'}.`
        : null,
    (s, { piece, n, line }) =>
      n === 1
        ? `${s.san} gives ${piece ? thePiece(piece) : 'material'} away: ${line[0]}.`
        : `It begins with ${line[0]}, and by the ${n === 2 ? 'second' : n === 3 ? 'third' : 'last'} move ${NAME[s.me]} ${v(s.me, 'are', 'is')} ${piece ? `a ${PIECE[piece]} down` : 'down in material'}.`,
    (s, { piece, n, line }) =>
      `${Name(s.foe)} now ${v(s.foe, 'have', 'has')} ${line[0]}, and it wins ${theGain(piece)}${n === 1 ? '' : ` in ${inMoves(n)}`}.`,
  ],
  letsThrough: [
    (s, { square }) =>
      `After ${s.san} the pawn on ${square} can no longer be stopped without a loss.`,
    (s, { square }) => `${Own(s.foe)} pawn on ${square} runs now, and stopping it costs material.`,
    (s, { square }) =>
      `${s.san} loses sight of the pawn on ${square}: it is on its way to becoming a queen.`,
    (_s, { square }) =>
      `How far is the pawn on ${square} from the last rank? Too close: it gets through.`,
  ],

  losesTime: [
    (s, { reply, piece, square }) =>
      `After ${s.san} ${does(s.foe, 'gain')} time with ${reply}, which attacks ${square ? the({ piece, square }) : `the ${PIECE[piece]}`}.`,
    (_s, { reply, piece, square }) =>
      `${reply} attacks ${square ? the({ piece, square }) : `the ${PIECE[piece]}`}, and the next move is spent on running away.`,
    (s, { reply, piece, square }) =>
      `${square ? The({ piece, square }) : `The ${PIECE[piece]}`} can be chased: with ${reply} ${does(s.foe, 'win')} a move.`,
    (s, { reply, piece, square }) =>
      `Where will ${square ? the({ piece, square }) : `the ${PIECE[piece]}`} be hit next? ${reply} does it, and ${NAME[s.me]} must move it again.`,
    (s, { reply, piece, square }) =>
      `${reply} comes with an attack on ${square ? the({ piece, square }) : `the ${PIECE[piece]}`}: a useful move for ${NAME[s.foe]}, a lost one for ${NAME[s.me]}.`,
  ],
  earlyQueen: [
    (s, { reply }) =>
      `The queen came out early: ${does(s.foe, 'gain')} time with ${reply}, which attacks it.`,
    (_s, { reply }) =>
      `So early the queen only gets chased about: ${reply} attacks it, and it has to move again.`,
    (s, { reply }) =>
      `${Does(s.foe, 'play')} ${reply} with an attack on the queen, and that is a move for free.`,
    (_s, { reply }) =>
      `The queen could have waited at home. Now ${reply} attacks it, and it needs a new square.`,
  ],
  opensKing: [
    (s, { reply }) =>
      `The move ${s.san} opens a line to ${OWN[s.me]} own king: ${does(s.foe, 'play')} ${reply}.`,
    (s, { reply }) => `The ${PIECE[s.piece]} was shielding the king. Now ${reply} is check.`,
    (s, { reply }) =>
      `Behind the ${PIECE[s.piece]} stood ${OWN[s.me]} king, and ${reply} hits it at once.`,
    (s, { reply }) => `${s.san} leaves the king in the draught: ${reply} is check.`,
  ],
  noCastling: [
    (s) => `After ${s.san} ${NAME[s.me]} can no longer castle.`,
    () => `The king has moved, so castling is gone for good.`,
    (s) => `With queens on the board the king wants to castle, and ${s.san} gives that up.`,
    (s) => `${s.san} costs the right to castle: once the king has moved, it is too late.`,
  ],
  checkedOut: [
    (s, { reply }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}: the king moves out of check and can no longer castle.`,
    (_s, { reply }) => `${reply} drives the king out of its place, and castling is over.`,
    (s, { reply }) =>
      `${s.san} allows the check ${reply}. The king has to walk, so it will not castle any more.`,
    (_s, { reply }) => `One check, ${reply}, and the king moves before it could castle.`,
  ],
  getsPinned: [
    (s, { reply, piece, square }) =>
      `After ${s.san} ${does(s.foe, 'play')} ${reply}, and the ${PIECE[piece]} on ${square} is pinned to the king.`,
    (_s, { reply, ...f }) =>
      `${reply} pins ${the(f)}: with the king behind it, it cannot leave the line.`,
    (_s, { reply, ...f }) => `${The(f)} is stuck after ${reply}: behind it stands the king.`,
    (s, { reply, ...f }) => `${s.san} lets ${NAME[s.foe]} pin ${the(f)}: ${reply}.`,
  ],
  samePiece: [
    (s) => `The ${PIECE[s.piece]} moves again before all the knights and bishops are out.`,
    (s) => `The same ${PIECE[s.piece]} again, while other pieces have not moved at all.`,
    (s) => `A second trip for the ${PIECE[s.piece]} costs a move that a piece at home could use.`,
    (s) =>
      `Which pieces are still at home? They need this move more than the ${PIECE[s.piece]} does.`,
  ],
  tooEarly: [
    (s) => `It is early to move the ${PIECE[s.piece]}: most knights and bishops are still at home.`,
    (s) => `The ${PIECE[s.piece]} can wait. First the knights and bishops come out.`,
    (s) => `The other order is better: knights and bishops first, the ${PIECE[s.piece]} later.`,
    (s) => `The ${PIECE[s.piece]} is on its way, and the knights and bishops are still asleep.`,
  ],
  edgePawn: [
    () => 'A pawn move on the edge neither develops a piece nor takes a place in the centre.',
    (s) => `${s.san} spends a move on the edge of the board, while pieces wait at home.`,
    () => 'In the opening the fight is about the centre, and this pawn is far away from it.',
    () => 'An edge pawn does little this early: no piece came out, and the centre is as it was.',
  ],
  edgeKnight: [
    (_s, { square, squares }) =>
      `On the edge a knight controls few squares: only ${squares} from ${square}.`,
    (_s, { square, squares }) =>
      `From ${square} the knight reaches ${squares} squares, from the middle of the board eight.`,
    (_s, { square, squares }) =>
      `A knight likes the centre. On ${square} it has just ${squares} squares.`,
    (_s, { square, squares }) =>
      `Half of what a knight can do is lost on ${square}: it looks at ${squares} squares only.`,
  ],

  missedCapture: [
    (s, { piece, san }) =>
      `${Name(s.me)} missed a chance to take ${thePiece(piece)}${san === null ? '.' : piece === 'p' ? `: ${san}.` : `: ${san} was winning material.`}`,
    (_s, { piece, san }) => `${cap(thePiece(piece))} could be taken with gain${colon(san)}.`,
    (s, { piece, san }) => `${cap(owned(s.foe, piece))} was there for the taking${colon(san)}.`,
    (s, { piece, san }) =>
      `${Name(s.me)} walked past ${owned(s.foe, piece)}${san === null ? '' : `, and ${san} takes it`}.`,
    (s, { piece, san }) =>
      `What could be taken here? ${cap(owned(s.foe, piece))}${san === null ? ', and with gain' : `, with ${san}`}.`,
    (s, { piece, san }) =>
      san === null
        ? `There was material to win: ${owned(s.foe, piece)}.`
        : `${san} was winning material: it takes ${owned(s.foe, piece)}.`,
    (s, { piece, san }) =>
      `${s.san} leaves ${owned(s.foe, piece)} alone, though it could be taken${san === null ? '' : ` with ${san}`}.`,
    (s, { piece, san }) =>
      `One capture was worth more than ${s.san}: ${san === null ? `that of ${owned(s.foe, piece)}` : `${san} wins ${owned(s.foe, piece)}`}.`,
  ],
  missedWin: [
    (s, { piece, san, then }) =>
      `${Name(s.me)} could have won the ${PIECE[piece]}${san === null ? '.' : `: ${san}, and then ${then}.`}`,
    (_s, { piece, san, then }) =>
      `The ${PIECE[piece]} could be won in two moves${san === null ? '.' : `: ${san}, then ${then}.`}`,
    (s, { piece, san, then }) =>
      san === null
        ? `There was a way to get at ${OWN[s.foe]} ${PIECE[piece]}: one move first, and the next one takes it.`
        : `${san} first, and then ${then} takes ${OWN[s.foe]} ${PIECE[piece]}.`,
    (s, { piece, san, then }) =>
      `${Own(s.foe)} ${PIECE[piece]} was within reach${san === null ? ', one move ahead.' : `: ${san} and next ${then}.`}`,
    (_s, { piece, san, then }) =>
      san === null
        ? `Look one move further: there the ${PIECE[piece]} can be won.`
        : `Look one move further than ${san}: there comes ${then}, and the ${PIECE[piece]} is won.`,
  ],
  missedLater: [
    (s, { piece, n, san }) => {
      const won = `${Name(s.me)} could have won ${theGain(piece)}`;
      return n === 1 ? `${won}${colon(san)}.` : `${won} in ${inMoves(n)}${starting(san)}.`;
    },
    (_s, { piece, n, san }) =>
      n === 1
        ? `${cap(theGain(piece))} could be won${colon(san)}.`
        : `${cap(theGain(piece))} could be won in ${inMoves(n)}${san === null ? '' : `, and ${san} begins it`}.`,
    (_s, { piece, n, san }) =>
      n === 1
        ? `${san ?? 'The right move'} wins ${theGain(piece)}.`
        : `${san ?? 'The right move'} sets something going: ${inMoves(n)}, and ${theGain(piece)} is won.`,
    (_s, { piece, n, san }) =>
      n === 1
        ? `${cap(theGain(piece))} was within reach${colon(san)}.`
        : `A longer look pays here: ${theGain(piece)} can be won in ${inMoves(n)}${starting(san)}.`,
    (s, { piece, n, san }) =>
      `${s.san} lets ${theGain(piece)} go that could be won${n === 1 ? '' : ` in ${inMoves(n)}`}${n === 1 ? colon(san) : starting(san)}.`,
  ],
  missedPromotion: [
    (_s, { square, san }) =>
      `The pawn on ${square} could have become a queen${san === null ? '.' : `: the first move was ${san}.`}`,
    (s, { square, san }) =>
      `${Own(s.me)} pawn on ${square} could get through to the last rank${starting(san)}.`,
    (s, { square, san }) =>
      `${s.san} forgets the pawn on ${square}: it had a queen in it${starting(san)}.`,
    (_s, { square, san }) =>
      `A new queen was possible: the pawn on ${square} gets there${san === null ? '' : ` after ${san}`}.`,
  ],

  better: [
    (_s, { san, deeds }) =>
      san === null ? `Look for a move that ${doing(deeds)}.` : `Instead, ${san} ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      `${san === null ? 'There is a move after which' : `After ${san}`} ${would(deeds)}.`,
    (_s, { san, deeds }) => `It was better to ${toDo(deeds)}${colon(san)}.`,
    (_s, { san, deeds }) =>
      `${san === null ? 'Something stronger was there' : `${san} was stronger`}: ${would(deeds)}.`,
    (s, { san, deeds }) => `${Name(s.me)} could ${toDo(deeds)}${colon(san)}.`,
    (_s, { san, deeds }) => `Why not ${toDo(deeds)}?${san === null ? '' : ` ${san} does it.`}`,
    (_s, { san, deeds }) =>
      san === null ? `Another move does more: it ${doing(deeds)}.` : `${san} ${doing(deeds)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `The engine sees a move that ${doing(deeds)}.`
        : `The engine prefers ${san}, which ${doing(deeds)}.`,
    (_s, { san, deeds }) => `There was time to ${toDo(deeds)}${colon(san)}.`,
    (s, { san, deeds }) => `With ${san ?? 'the right move'} ${NAME[s.me]} would ${toDo(deeds)}.`,
    (_s, { san, deeds }) =>
      san === null
        ? `The move to find ${doing(deeds)}.`
        : `The move to find was ${san}: ${would(deeds)}.`,
    (_s, { san, deeds }) => `The moment was right to ${toDo(deeds)}${colon(san)}.`,
  ],
  betterPlain: [
    (_s, { san }) =>
      san === null ? 'There was a better move: try to find it.' : `The better move was ${san}.`,
    (_s, { san }) =>
      san === null ? 'Something stronger was there. Can you see it?' : `${san} was stronger.`,
    (_s, { san }) => (san === null ? 'Another move does more: look for it.' : `${san} does more.`),
    (_s, { san }) =>
      san === null ? 'What would you play instead?' : `Instead, ${san} was the move.`,
    (_s, { san }) =>
      san === null ? 'The engine has another idea. Which one?' : `The engine’s choice is ${san}.`,
    (_s, { san }) =>
      san === null ? 'Take another look: there is a better one.' : `Better was ${san}.`,
  ],
  savesFromMate: [
    (_s, { san }) => `${san ?? 'Another move'} kept the mate away.`,
    (_s, { san }) => `What saved the king was ${san ?? 'another move'}.`,
    (_s, { san }) => `After ${san ?? 'another move'} there would be no mate.`,
    (_s, { san }) => `The defence was ${san ?? 'another move'}.`,
  ],
  betterToCastle: [
    (_s, { san }) => `It was better to castle${colon(san)}.`,
    (_s, { san }) =>
      `The king wanted to go to safety: castling${san === null ? '' : `, ${san},`} was better.`,
    (s, { san }) => `${Name(s.me)} could castle here, and it was the right moment${colon(san)}.`,
    (_s, { san }) => `Castling first${san === null ? '' : `, ${san}`}, then everything else.`,
  ],
  betterToTakeWith: [
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'It was better to take in another way.'
        : `It was better to take with ${isOtherKind ? 'the' : 'the other'} ${PIECE[piece]}: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'Taking was right, but there was a better way to do it.'
        : `Taking was right, only with ${isOtherKind ? 'the' : 'the other'} ${PIECE[piece]}: ${san}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'There is more than one way to take here. Which is best?'
        : `Of the ways to take here ${san} was best, with ${isOtherKind ? 'the' : 'the other'} ${PIECE[piece]}.`,
    (_s, { san, piece, isOtherKind }) =>
      san === null
        ? 'The right capture, but not in the best way.'
        : `The right capture with the wrong piece: ${isOtherKind ? 'the' : 'the other'} ${PIECE[piece]} takes, ${san}.`,
  ],

  slight: [
    () => 'A small inaccuracy, no more.',
    () => 'This can be played, too.',
    () => 'Nothing bad has happened.',
    () => 'The difference is small.',
    () => 'Not bad, only not the most exact move.',
  ],
  small: [
    (_s, { san }) =>
      san === null
        ? 'A small inaccuracy: this can be played, but there is a more exact move.'
        : `A small inaccuracy: both moves can be played, and ${san} is a little more exact.`,
    (_s, { san }) => `Nothing bad has happened. ${san ?? 'Another move'} is only a shade better.`,
    (s, { san }) =>
      `${s.san} can be played, but ${san === null ? 'there is something a little finer' : `${san} keeps a little more`}.`,
    (_s, { san }) =>
      san === null
        ? 'The difference is small, but there is one: look for the finer move.'
        : `The difference is small, and it speaks for ${san}.`,
    (_s, { san }) =>
      `Between good and best there is one step here${san === null ? '. Can you take it?' : `: ${san}.`}`,
  ],
  lostAnyway: [
    (_s, { san }) =>
      `The position was lost already, so this changes little.${san === null ? '' : ` The engine would try ${san}.`}`,
    (s, { san }) =>
      `Hard to blame this move: ${NAME[s.foe]} ${v(s.foe, 'were', 'was')} winning anyway.${san === null ? '' : ` A little more stubborn was ${san}.`}`,
    (_s, { san }) =>
      `The game was decided earlier.${san === null ? ' One move still made it a little harder.' : ` ${san} would have made it a little harder.`}`,
    (s, { san }) =>
      `It was lost before ${s.san} too.${san === null ? ' There was only a more stubborn move.' : ` ${san} held out better.`}`,
  ],
  wonAnyway: [
    (s, { san }) =>
      `${Name(s.me)} still ${v(s.me, 'win', 'wins')}, so this changes little.${san === null ? '' : ` Simpler was ${san}.`}`,
    (_s, { san }) => `The win is still there. ${san ?? 'One move'} was only more exact.`,
    (s, { san }) =>
      `No harm done: ${NAME[s.me]} ${v(s.me, 'are', 'is')} far ahead.${san === null ? ' There was a more exact move, though.' : ` The engine would play ${san}.`}`,
    (_s, { san }) =>
      `With such an advantage many moves win.${san === null ? ' One was more exact.' : ` The most exact was ${san}.`}`,
  ],
  swing: [
    (s, { from, to }) => `${cap(change(s.me, s.foe, from, to))}.`,
    (s, { from, to }) => `This move matters: ${shift(s.me, s.foe, from, to)}.`,
    (s, { from, to }) =>
      from === to
        ? `After ${s.san} ${slipping(s.me, s.foe, from)}.`
        : `After ${s.san} ${now(s.me, s.foe, to)}.`,
    (s, { from, to }) => `${s.san} changes things: ${shift(s.me, s.foe, from, to)}.`,
    (s, { from, to }) =>
      from === to || isBad(from)
        ? null
        : `The price of ${s.san} is ${from === 'level' ? 'the balance' : to === 'better' ? 'part of the lead' : 'the lead'}.`,
  ],
  answer: [
    (s, { reply, from, to }) =>
      `There is ${reply} against it, and ${shift(s.me, s.foe, from, to)}.`,
    (s, { reply, takes, from, to }) =>
      `The strong answer is ${reply}${takes ? `, which takes the ${PIECE[takes]}` : ''}: ${shift(s.me, s.foe, from, to)}.`,
    (s, { reply, from, to }) => `${s.san} allows ${reply}, and ${shift(s.me, s.foe, from, to)}.`,
    (s, { reply, takes }) =>
      `What will ${NAME[s.foe]} answer? ${reply}, and that is strong${takes ? `: it takes the ${PIECE[takes]}` : ''}.`,
    (s, { reply, takes }) =>
      `${s.san} does not reckon with ${reply}${takes ? `, which takes the ${PIECE[takes]}` : ''}.`,
  ],
  aim: [
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `The better move has a follow-up, one that ${doing([done])}.`
        : `The idea of ${san}: ${isSoon ? 'next' : 'soon'} comes ${next}, which ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `There was a plan here: a better move now, and ${isSoon ? 'the next one' : 'a later one'} ${doing([done])}.`
        : `${san} was part of a plan: ${isSoon ? 'then' : 'later'} ${next} ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `The engine thinks further: ${isSoon ? 'its next move' : 'its line'} ${doing([done])}.`
        : `The engine plays ${san} and ${isSoon ? 'then' : 'soon'} ${next}: that ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `Think ${isSoon ? 'two moves' : 'a few moves'} ahead: it is about a way to ${toDo([done])}.`
        : `Better was ${san}, with an eye on ${next}: ${isSoon ? 'it' : 'a little later it'} ${doing([done])}.`,
    (_s, { san, next, isSoon, deed: done }) =>
      san === null
        ? `The best line ${isSoon ? 'soon' : 'in the end'} ${doing([done])}.`
        : `After ${san} there is ${next} to look forward to: it ${doing([done])}.`,
  ],

  aimAfter: [
    (_s, { san, reply, next, deed: done }) =>
      san === null
        ? `The best move prepares the next one, and that one ${doing([done])}.`
        : `Better was ${san}: if ${reply}, then ${next} ${doing([done])}.`,
    (_s, { san, reply, next, deed: done }) =>
      san === null
        ? `The engine counts two moves ahead: the second one ${doing([done])}.`
        : `The engine plays ${san} and has an answer to ${reply}: ${next} ${doing([done])}.`,
    (_s, { san, reply, next, deed: done }) =>
      san === null
        ? `Picture the answer to the best move: after it one can ${toDo([done])}.`
        : `${san} was stronger. ${reply} is met by ${next}: ${would([done])}.`,
    (_s, { san, reply, next, deed: done }) =>
      san === null
        ? `How to ${toDo([done])} one move from now? The first step belongs here.`
        : `${san} looks ahead: ${next} waits for ${reply}, and ${would([done])}.`,
  ],
  tooSoon: [
    (s, { san }) =>
      san === null
        ? 'The idea is right, but another move comes first.'
        : `${s.san} is the right idea, but first ${san}.`,
    (s, { san }) =>
      san === null
        ? `The time for ${s.san} will come. What has to be done before it?`
        : `The order matters: first ${san}, and ${s.san} a little later.`,
    (s, { san }) =>
      san === null
        ? `${s.san} comes a little early: something else is more urgent.`
        : `${s.san} comes a little early. The engine begins with ${san} and gets to the same move.`,
    (_s, { san }) =>
      san === null
        ? 'A good plan in the wrong order. What comes first?'
        : `A good plan in the wrong order: ${san} was the way to begin.`,
  ],

  done: {
    castles: [
      () => 'The king goes to safety, and the rook comes into play.',
      () => 'Castling improves two pieces in one move, the king and the rook.',
      (s) => `${Does(s.me, 'castle')}: the king leaves the centre before it gets hot there.`,
      () => 'The king is tucked away, and the rook has woken up.',
    ],
    takes: [
      (s, f) => `${Does(s.me, 'take')} ${the(f)}.`,
      (s, f) =>
        f.isWon
          ? `${Own(s.foe)} ${PIECE[f.piece]} is won: ${s.san}.`
          : `The ${PIECE[s.piece]} takes on ${f.square}, and ${OWN[s.foe]} ${PIECE[f.piece]} is gone.`,
      (s, f) =>
        `${Own(s.foe)} ${PIECE[f.piece]} on ${f.square} could be taken, and ${NAME[s.me]} saw it.`,
      (_s, f) => `${The(f)} ${f.isWon ? 'comes for free' : 'leaves the board'}.`,
      (s, f) => `One ${PIECE[f.piece]} fewer for ${NAME[s.foe]}.`,
      (s, f) => `${s.san} picks up ${the(f)}.`,
      (_s, f) => `A capture to look at first, and a good one: ${the(f)}.`,
      (s, f) =>
        s.piece === 'p' && f.piece === 'p' ? null : `${The(f)} falls to the ${PIECE[s.piece]}.`,
    ],
    'takes-back': [
      (s, f) => `${Does(s.me, 'take')} back on ${f.square}.`,
      (s, f) => `Nothing stays unanswered: the ${PIECE[s.piece]} takes back on ${f.square}.`,
      (s, f) =>
        `${Name(s.foe)} took on ${f.square}, and ${NAME[s.me]} ${v(s.me, 'take', 'takes')} back.`,
      (s, f) => `${s.san} settles the account on ${f.square}.`,
      (s, f) => `The ${PIECE[s.piece]} recaptures on ${f.square}.`,
    ],
    trades: [
      (s, f) => `${Does(s.me, 'trade')} ${traded(f)}.`,
      (_s, f) => `An even trade: ${traded(f)}.`,
      (s, f) => `${s.san} offers a fair trade, ${traded(f)}.`,
      (s, f) => `Fewer pieces on both sides: ${does(s.me, 'trade')} ${traded(f)}.`,
    ],
    saves: [
      (_s, f) =>
        f.how === 'moves'
          ? `The ${PIECE[f.piece]} was attacked, and it leaves in time.`
          : `${The(f)} was in danger, and now it is not.`,
      (s, f) =>
        f.how === 'moves'
          ? `${s.san} brings the ${PIECE[f.piece]} to safety.`
          : `${s.san} ${f.how === 'defends' ? 'defends' : 'saves'} ${the(f)}.`,
      (s, f) =>
        `${Name(s.me)} noticed the attack on ${f.how === 'moves' ? `the ${PIECE[f.piece]}` : the(f)} and ${v(s.me, 'answer', 'answers')} it.`,
      (s, f) =>
        `${Name(s.foe)} wanted ${the(f)}. ${f.how === 'moves' ? 'It is not there any more' : 'It is not to be had now'}.`,
      (_s, f) =>
        f.how === 'moves'
          ? `Out of danger: the ${PIECE[f.piece]} could be taken on ${f.square}.`
          : `Help comes in time for ${the(f)}.`,
      (s, f) =>
        f.how === 'moves'
          ? `The ${PIECE[f.piece]} steps aside to ${s.to}, where it is safe.`
          : `First things first: ${the(f)} was under attack.`,
      (_s, f) =>
        `What was attacked here? ${f.how === 'moves' ? `The ${PIECE[f.piece]}` : The(f)}, and it is ${f.how === 'moves' ? 'gone from there' : 'safe'} now.`,
    ],
    attacks: [
      (s, f) => `${s.san} attacks ${targets(f)}.`,
      (_s, f) => `Now ${targets(f)} ${areUnder(f)} under attack.`,
      (s, f) => `${Name(s.foe)} ${v(s.foe, 'have', 'has')} to think about ${targets(f)} now.`,
      (_s, f) => `This move has a threat: to take ${f.targets.map(the).join(' or ')}.`,
      (s, f) => `The ${PIECE[s.piece]} takes aim at ${targets(f)}.`,
      (_s, f) =>
        f.targets.length > 1
          ? `Two targets at once: ${targets(f)}.`
          : `A new target: ${targets(f)}.`,
      (s, f) => `${Name(s.me)} ${v(s.me, 'go', 'goes')} after ${targets(f)}.`,
    ],
    pins: [
      (s, f) => `${s.san} pins ${the(f)} to the king.`,
      (_s, f) => `${The(f)} cannot leave the line now: the king stands behind it.`,
      (s, f) => `A pin: ${the(f)} is caught between the ${PIECE[s.piece]} and the king.`,
      (s, f) => `The ${PIECE[s.piece]} holds ${the(f)} fast: behind it is the king.`,
    ],
    'answers-check': [
      (_s, f) => (f.how === 'king' ? 'The king steps out of check.' : 'The check is blocked.'),
      (s, f) =>
        f.how === 'king'
          ? `A check has to be answered: the king goes to ${s.to}.`
          : `The ${PIECE[s.piece]} steps between the king and the check.`,
      (s, f) =>
        f.how === 'king'
          ? `On ${s.to} the king is out of check.`
          : `The ${PIECE[s.piece]} shields the king from the check.`,
      (s, f) =>
        f.how === 'king'
          ? `${s.san} gets the king out of the check.`
          : `${s.san} covers the king, and it can stay where it is.`,
      (s, f) =>
        f.how === 'king'
          ? `The king chooses ${s.to}.`
          : `The king need not run: the ${PIECE[s.piece]} takes the check on itself.`,
      (_s, f) =>
        f.how === 'king'
          ? 'The king leaves the check behind.'
          : 'Something in between, and the check is over.',
    ],
    develops: [
      (s) => `The ${PIECE[s.piece]} comes out to ${s.to}.`,
      (s) => `One more piece is in the game: the ${PIECE[s.piece]}.`,
      (s) => `${s.san} brings the ${PIECE[s.piece]} into play.`,
      (s) => `The ${PIECE[s.piece]} leaves its first square, and has something to do on ${s.to}.`,
      (s) => `The army grows: the ${PIECE[s.piece]} joins in from ${s.to}.`,
      (s) => `A ${PIECE[s.piece]} at home does little. On ${s.to} it takes part.`,
    ],
    centre: [
      (s) => `A pawn takes its place in the centre, on ${s.to}.`,
      (s) => `${s.san} claims a share of the centre.`,
      (s) => `The pawn on ${s.to} takes squares in the centre away from ${NAME[s.foe]}.`,
      (s) => `The centre is worth a pawn move: ${s.san}.`,
    ],
    controls: [
      (s, f) => `${s.san} takes control of ${f.square} with a pawn.`,
      (_s, f) => `From the side the pawn keeps an eye on ${f.square}.`,
      (_s, f) => `The pawn watches ${f.square}, a square in the centre.`,
      (_s, f) => `The centre can be held from beside it, too: the pawn guards ${f.square}.`,
    ],
    'opens-way': [
      (s, f) => `${s.san} opens the way for ${the(f)}.`,
      (_s, f) => `Now ${the(f)} can come out.`,
      (_s, f) => `${The(f)} was shut in. Not any more.`,
      (_s, f) => `Room for ${the(f)}: its way out is open.`,
    ],
    'pushes-passed': [
      (s) => `The passed pawn goes on, to ${s.to}.`,
      (s) => `None of ${OWN[s.foe]} pawns can stop the one on ${s.to}.`,
      (_s, { left }) =>
        left > 1
          ? `The pawn has ${left} steps to go, and then it is a queen.`
          : 'One more step, and the pawn is a queen.',
      (s) => `A passed pawn wants to run, and ${s.san} lets it.`,
      (s) => `${Name(s.foe)} ${v(s.foe, 'have', 'has')} to keep an eye on the pawn on ${s.to}.`,
      (s) => `The pawn is on ${s.to} now, and the last rank is closer.`,
    ],
    'nears-pawn': [
      (_s, f) => `The king comes closer to the passed pawn on ${f.square}.`,
      (_s, f) => `In the endgame the king works too: it heads for the pawn on ${f.square}.`,
      (_s, f) => `Every step counts, and this one goes towards the pawn on ${f.square}.`,
      (s, f) => `From ${s.to} the king is nearer to the pawn on ${f.square}.`,
    ],
    'king-to-centre': [
      () => 'The king heads for the centre, where it belongs in the endgame.',
      () => 'With so few pieces left the king may come out, and it does.',
      () => 'In the endgame the king is a strong piece, and here it is on its way.',
      (s) => `On ${s.to} the king is closer to the middle of the board.`,
    ],
    'rook-to-file': [
      (_s, f) =>
        `The rook goes to ${f.isOpen ? 'an open file' : 'a file without pawns of its own'}.`,
      (s) => `No pawn of its own is in the rook’s way on the ${s.to[0]}-file.`,
      () => 'A rook needs a free road, and here it has one.',
      (s) => `The rook takes the ${s.to[0]}-file.`,
    ],
    checks: [
      (s) => `Check: ${NAME[s.foe]} must answer it before anything else.`,
      (s) => `${s.san} gives check, and ${OWN[s.foe]} king has to react.`,
      (s) =>
        `A check cannot be ignored: ${NAME[s.foe]} ${v(s.foe, 'have', 'has')} to see to the king.`,
      (s) => `${Own(s.foe)} king gets no rest: check.`,
      (s) => `A check leaves ${NAME[s.foe]} little choice.`,
      (s) => `Check. Whatever ${NAME[s.foe]} had in mind has to wait.`,
    ],
    frees: [
      (s, f) =>
        f.piece === 'n'
          ? `On ${s.to} the knight is closer to the action.`
          : `The ${PIECE[f.piece]} comes out into the open.`,
      (s, f) => `The ${PIECE[f.piece]} stands better on ${s.to} than before.`,
      (s, f) => `${s.san} gives the ${PIECE[f.piece]} room to move.`,
      (s, f) => `The ${PIECE[f.piece]} was cramped. On ${s.to} it can breathe.`,
      (s, f) => `On ${s.to} the ${PIECE[f.piece]} has more to do than before.`,
    ],
    promotes: [
      (_s, f) => `The pawn has made it: it is a ${PIECE[f.piece]} now.`,
      (s, f) => `${s.san}: from now on it is a ${PIECE[f.piece]}.`,
      (_s, f) => `The last rank, and the pawn becomes a ${PIECE[f.piece]}.`,
      (s, f) => `${Does(s.me, 'get')} a new ${PIECE[f.piece]}.`,
    ],
    guards: [
      (s, f) => `${s.san} gives ${the(f)} a defender.`,
      (s, f) => `${The(f)} stood alone. Now the ${PIECE[s.piece]} is behind it.`,
      (s, f) => `The ${PIECE[s.piece]} now looks after ${the(f)}.`,
      (_s, f) =>
        f.wasAttacked ? null : `Better before the attack than after it: ${the(f)} is covered.`,
      (_s, f) => `${The(f)} had no defender, and now it has one.`,
    ],
    presses: [
      (s, f) => `The ${PIECE[s.piece]} now looks at ${the(f)}.`,
      (s, f) => `${s.san} puts pressure on ${the(f)}.`,
      (s, f) =>
        f.isLoose
          ? null
          : `${Name(s.foe)} ${v(s.foe, 'have', 'has')} to keep ${the(f)} defended from now on.`,
      (_s, f) => (f.isLoose ? null : `${The(f)} is defended, but now it has to stay so.`),
      (s, f) =>
        s.piece === 'p' ? null : `One more piece bears on ${the(f)}: the ${PIECE[s.piece]}.`,
    ],
    'connects-rooks': [
      () => 'The rooks now see each other, and each defends the other.',
      (s) => `${s.san} clears the way between the rooks.`,
      () => 'Nothing stands between the two rooks any more: they work together.',
      () => 'The two rooks are connected.',
    ],
    'gives-air': [
      () => 'The king gets a square to step out to, in case of a check along the back rank.',
      (s) => `${s.san} opens a window for the king.`,
      () => 'A small move with a purpose: the king has a way out now.',
      () => 'Behind its own pawns the king was shut in. Now it has a square to go to.',
    ],
  },
  doneAny: [
    (s, { deeds }) => `${s.san} ${doing(deeds)}.`,
    (_s, { deeds }) => `A useful move: it ${doing(deeds)}.`,
    (_s, { deeds }) => `What does it do? It ${doing(deeds)}.`,
    (s, { deeds }) => `${Does(s.me, 'play')} ${s.san}, which ${doing(deeds)}.`,
    (_s, { deeds }) => `Good to see: the move ${doing(deeds)}.`,
    (s, { deeds }) => `The point of ${s.san}: it ${doing(deeds)}.`,
    (_s, { deeds }) =>
      `The ${deeds.length > 1 ? 'move does two things: it' : 'move has its use: it'} ${doing(deeds)}.`,
    (s, { deeds }) => `There is a reason for ${s.san}: it ${doing(deeds)}.`,
  ],
  next: [
    (_s, { next, deed: done }) => `A follow-up is ready: ${next} ${doing([done])}.`,
    (s, { next, deed: done }) => `${s.san} first, and next ${next}, which ${doing([done])}.`,
    (_s, { next, deed: done }) => `The engine would go on with ${next}: that ${doing([done])}.`,
    (_s, { next, deed: done }) => `It fits what comes next: ${next} ${doing([done])}.`,
    (s, { next, deed: done }) => `After this ${NAME[s.me]} can ${toDo([done])}: ${next}.`,
    (_s, { next, deed: done }) => `One step of a plan. The next one, ${next}, ${doing([done])}.`,
  ],
  nextAfter: [
    (_s, { reply, next, deed: done }) => `${reply} is met by ${next}, which ${doing([done])}.`,
    (s, { reply, next, deed: done }) =>
      `If ${does(s.foe, 'answer')} ${reply}, ${next} ${doing([done])}.`,
    (_s, { reply, next, deed: done }) => `Ready for ${reply}: then ${next} ${doing([done])}.`,
    (_s, { reply, next, deed: done }) =>
      `The strongest answer is ${reply}, and then ${next} ${doing([done])}.`,
    (_s, { reply, next, deed: done }) => `And after ${reply}? Then ${next} ${doing([done])}.`,
  ],
  state: [
    (s, { state }) => `A calm move: ${stands(s.me, state)}, as before.`,
    (s, { state }) => `Nothing big has changed: ${stands(s.me, state)}.`,
    (s, { state }) => `${s.san} keeps things as they were: ${stands(s.me, state)}.`,
    (s, { state }) => `${cap(stands(s.me, state))}, and this move leaves it so.`,
    (s, { state }) =>
      state === 'level' ? 'The balance holds.' : `The verdict is the same: ${stands(s.me, state)}.`,
    (s, { state }) => `After ${s.san} it is the same picture: ${stands(s.me, state)}.`,
  ],
  quiet: [
    () => 'A move without consequences.',
    (s) => `${s.san} does no harm.`,
    () => 'A quiet move.',
    () => 'This will do.',
    () => 'The evaluation has hardly moved.',
    (s) =>
      s.takes || s.piece === 'p' ? null : `The ${PIECE[s.piece]} changes its place, no more.`,
    () => 'Nothing lost and nothing found.',
    () => 'An ordinary working move.',
  ],
  givesAnyway: [
    (_s, { piece, got, line, isLost, isBare }) =>
      `${got ? `${cap(theGain(piece))} for a ${PIECE[got]} is dear` : `This gives away ${theGain(piece)}`}: ${row(line)}.${isBare ? '' : isLost ? ' The game was lost before.' : ' The lead is still huge.'}`,
    (_s, { piece, line, isLost, isBare }) =>
      `${cap(theGain(piece))} goes: ${row(line)}.${isBare ? '' : isLost ? ' There was little left to save.' : ' There is enough left to win.'}`,
    (s, { piece, line, isLost, isBare }) =>
      `${s.san} costs ${theGain(piece)}: ${row(line)}.${isBare ? '' : isLost ? ' It hardly changes how this ends.' : ' It hardly makes the win harder.'}`,
    (s, { piece, line, isLost, isBare }) =>
      `${row(line)}, and ${piece ? `${OWN[s.me]} ${PIECE[piece]}` : 'material'} is gone.${isBare ? '' : isLost ? ' It was decided earlier.' : ' The win does not run away.'}`,
    (_s, { piece, line, isLost, isBare }) =>
      `${cap(theGain(piece))} could have been kept: now ${row(line)}.${isBare ? '' : isLost ? ' It would not have saved the game, though.' : ' The lead is big enough even so.'}`,
  ],
  missedAnyway: [
    (_s, { piece, san, then, isLost, isBare }) =>
      `The ${PIECE[piece]} could be ${then ? 'won' : 'taken'}${pair(san, then)}.${isBare ? '' : isLost ? ' The game was lost already, but this is always worth a look.' : ' The win is close without it, too.'}`,
    (s, { piece, san, then, isLost, isBare }) =>
      `${Own(s.foe)} ${PIECE[piece]} got away, and it need not have${pair(san, then)}.${isBare ? '' : isLost ? ' It was a chance to get back into the game.' : ' It would have been simpler still.'}`,
    (s, { piece, san, then, isBare }) =>
      `${s.san} walks past ${OWN[s.foe]} ${PIECE[piece]}${pair(san, then)}.${isBare ? '' : ' The end is the same, but the habit counts.'}`,
    (s, { piece, san, then }) =>
      `What was worth most here? ${Own(s.foe)} ${PIECE[piece]}${pair(san, then)}.`,
    (s, { piece, san, then }) =>
      `${Name(s.me)} left the ${PIECE[piece]} in peace, and it was ${then ? 'to be won' : 'free to take'}${pair(san, then)}.`,
  ],
  mating: [
    (_s, { n }) => `Checkmate can no longer be stopped: at most ${inMoves(n)} more.`,
    (s, { n }) => `${Own(s.foe)} king is in the net: mate in ${n}.`,
    (_s, { n }) => `It leads to mate in ${n}, whatever is played.`,
    (s, { n }) => `${s.san} does not let the king out: mate in ${n}.`,
    (s, { n }) => `${Name(s.foe)} can only play for time: mate in ${n}.`,
  ],
  matingOffer: [
    (_s, { n, piece, reply, then, isForced }) =>
      n === 1
        ? `The ${PIECE[piece]} is given, and ${isForced ? 'it has to be taken' : 'taking it is fatal'}: ${reply} is met by ${then}, mate.`
        : `The ${PIECE[piece]} is given for mate in ${n}: ${reply} is met by ${then}.`,
    (s, { n, piece, reply, then }) =>
      `${Does(s.me, 'sacrifice')} the ${PIECE[piece]} for the king: ${reply}, and ${then} ${n === 1 ? 'is mate' : `leads to mate in ${n}`}.`,
    (_s, { n, piece, reply, then }) =>
      `Why give the ${PIECE[piece]}? After ${reply} comes ${then}, ${n === 1 ? 'and that is mate' : `and it is mate in ${n}`}.`,
    (s, { n, piece, reply, then }) =>
      `${s.san} lets the ${PIECE[piece]} be taken, and it is the best way: ${reply}, then ${then}, ${n === 1 ? 'mate' : `mate in ${n}`}.`,
  ],
  mated: [
    () => 'Checkmate can no longer be avoided.',
    (_s, { n }) => `There is no way out any more: mate in ${n}. The move only holds it up.`,
    (s, { n }) => `${Does(s.foe, 'mate')} in ${n} whatever is played here.`,
    (s) => `No move helps ${v(s.me, 'you', NAME[s.me])} now: the mate is coming.`,
    (_s, { n }) => `The king is in the net: at most ${inMoves(n)} left.`,
  ],
  hastens: [
    (_s, { n, was: had }) =>
      `The mate has come closer: ${inMoves(n)} now, where ${had} were possible.`,
    (s, { n }) => `${s.san} makes it end sooner: mate in ${n}.`,
    (_s, { n, was: had }) => `Now it is mate in ${n}. The best defence held out for ${had} moves.`,
    (s, { n }) => `${Own(s.me)} king has little time left: mate in ${n}, and it could be longer.`,
  ],
  only: [
    () => 'Every other move was clearly worse.',
    () => 'Nothing else was nearly as good.',
    (_s, { state }) =>
      ({
        winning: 'Only this move keeps the win so close.',
        better: 'No other move keeps the advantage like this one.',
        level: 'Without it the balance would be gone.',
        worse: 'Anything else was harder still.',
        lost: 'Anything else was worse still.',
      })[state],
    () => 'It had to be found: the other moves give much away.',
    () => 'A single good move, and here it is.',
    () => 'That took a good eye: the rest is much weaker.',
  ],
  touchBetter: [
    (_s, { san, deeds }) => `A touch better was ${san}: ${would(deeds)}.`,
    (_s, { san, deeds }) => `One could also ${toDo(deeds)}: ${san}.`,
    (_s, { san, deeds }) => `The engine likes ${san} a shade more: it ${doing(deeds)}.`,
    (_s, { san, deeds }) => `There was also ${san}, which ${doing(deeds)}.`,
  ],
  wonButMissedMate: [
    (s, { n, san }) =>
      `${Name(s.me)} ${v(s.me, 'are', 'is')} still winning, but there was ${mateWith(n, san)}.`,
    (_s, { n, san }) => `The win is safe. Quicker was ${mateWith(n, san)}.`,
    (_s, { n, san }) => `Good enough, though it could end sooner, with ${mateWith(n, san)}.`,
    (s, { n, san }) => `${s.san} wins too, only more slowly. There was ${mateWith(n, san)}.`,
  ],
  lostAndAllowsMate: [
    (s, { n }) =>
      `${Name(s.me)} ${v(s.me, 'were', 'was')} already losing, and now ${NAME[s.foe]} can give ${mateIn(n)}.`,
    (_s, { n }) => `The game was lost before. Now it is ${mateIn(n)}.`,
    (s, { n }) => `There was not much left to save, and ${s.san} allows ${mateIn(n)}.`,
    (s, { n }) =>
      `${Name(s.foe)} ${v(s.foe, 'were', 'was')} winning anyway. Now it goes quickly: ${mateIn(n)}.`,
  ],

  superb: {
    gives: [
      (s, { gives, got }) =>
        `A brilliant move! ${Does(s.me, 'give')} up the ${PIECE[gives]}${forA(got)}.`,
      (s, { gives, got }) =>
        `A sacrifice, and a brilliant one: ${does(s.me, 'let')} the ${PIECE[gives]} go${forA(got)}.`,
      (s, { gives, got }) =>
        got
          ? `The ${PIECE[gives]} for a ${PIECE[got]}? Yes, and ${s.san} is brilliant!`
          : `${s.san} gives the ${PIECE[gives]} away, and that is brilliant!`,
      (s, { gives, got }) =>
        `${Name(s.me)} ${v(s.me, 'part', 'parts')} with the ${PIECE[gives]}${forA(got)} on purpose. Brilliant!`,
    ],
    offers: [
      (s, { gives }) => `A brilliant move! ${s.san} leaves the ${PIECE[gives]} to be taken.`,
      (s, { gives }) =>
        `${Does(s.me, 'offer')} the ${PIECE[gives]}: take it who dares. A brilliant move!`,
      (s, { gives }) => `The ${PIECE[gives]} can be taken, and still ${s.san} is brilliant!`,
      (_s, { gives }) => `The ${PIECE[gives]} stands there on purpose. Brilliant!`,
    ],
    mate: [
      (_s, { n }) => `Whatever comes now, it is ${mateIn(n)} at the latest.`,
      (s, { n }) => `${Own(s.foe)} king does not get away any more: ${mateIn(n)}.`,
      (s, { n }) => `Taking it does not help ${NAME[s.foe]}: ${mateIn(n)}.`,
      (_s, { n }) => `The reward is the king itself: ${mateIn(n)}.`,
    ],
    punishes: [
      (_s, { gives, n }) => `Whoever takes the ${PIECE[gives]} gets ${mateIn(n)}.`,
      (_s, { gives, n }) => `Taking the ${PIECE[gives]} loses at once: ${mateIn(n)}.`,
      (s, { gives, n }) =>
        `${Name(s.foe)} had better leave the ${PIECE[gives]} alone: taking it means ${mateIn(n)}.`,
      (_s, { n }) => `It is a trap: the price of taking is ${mateIn(n)}.`,
    ],
    declined: [
      (_s, { gives, reply }) =>
        `But taking the ${PIECE[gives]} does not pay: the best answer is ${reply}.`,
      (_s, { gives, reply }) =>
        `The strongest is ${reply}, which leaves the ${PIECE[gives]} alone.`,
      (_s, { reply }) => `Greed does not pay here: the engine answers ${reply}.`,
      (s, { reply }) => `${Name(s.foe)} must say no: ${reply} is better than taking.`,
    ],
    winsBack: [
      (_s, { san, piece, isMore }) =>
        `Then ${san} takes the ${PIECE[piece]}, and ${isMore ? 'more comes back than was given' : 'the material is back'}.`,
      (s, { san, piece, isMore }) =>
        `${Name(s.me)} ${v(s.me, 'get', 'gets')} it back with ${san}: the ${PIECE[piece]}${isMore ? ', and more in all' : ''}.`,
      (_s, { san, piece }) => `It is a loan: ${san} takes the ${PIECE[piece]} later on.`,
      (_s, { san, piece }) => `The point comes later: ${san} wins the ${PIECE[piece]}.`,
    ],
    promotes: [
      (_s, { san }) => `In return a pawn gets through: ${san}.`,
      (_s, { san }) => `The point is a pawn: it becomes a new piece with ${san}.`,
      (s, { san }) => `${Name(s.foe)} ${v(s.foe, 'are', 'is')} busy, and the pawn runs: ${san}.`,
      (_s, { san }) => `What comes back is a new piece: ${san}.`,
    ],
    checks: [
      (s, { sans }) => `In return ${OWN[s.foe]} king gets no rest: ${sans.join(', ')}.`,
      (s, { sans }) => `What it buys is an attack on ${OWN[s.foe]} king: ${sans.join(', ')}.`,
      (s, { sans }) => `Now ${does(s.me, 'chase')} the king: ${sans.join(', ')}.`,
      (_s, { sans }) => `The checks that follow are worth it: ${sans.join(', ')}.`,
    ],
    keeps: [
      (s, { state }) => `And it works: ${stands(s.me, state)}.`,
      (s, { state, isBehind }) =>
        isBehind ? `Fewer pieces, and still ${stands(s.me, state)}.` : null,
      (s, { state }) => `The pieces that are left do the work: ${stands(s.me, state)}.`,
      (s, { state, isBehind }) =>
        isBehind
          ? `By the count it is a loss, on the board it is not: ${stands(s.me, state)}.`
          : null,
    ],
  },
  teaser: [
    (s, { isError }) =>
      isError
        ? `${Name(s.me)} went wrong here. How can ${NAME[s.foe]} use it?`
        : `${Own(s.foe)} turn. What is strongest here?`,
    (s, { isError }) =>
      isError
        ? `${s.san} gives ${NAME[s.foe]} a chance. Can you find it before you go on?`
        : `Stop for a second: what would you answer to ${s.san}?`,
    (s) => `What has changed after ${s.san}? The answer is worth finding by yourself.`,
    (s, { isError }) =>
      isError
        ? 'This is a mistake. The best answer shows what kind: look for it.'
        : `There is a good answer to ${s.san}. Do you see it?`,
    (_s, { isError }) =>
      isError
        ? 'Something is wrong with this move. Look at what can be taken and where the checks lead.'
        : 'Look at the captures and the checks there are now.',
    (s) => `A moment for ${NAME[s.foe]}. Which move suggests itself after ${s.san}?`,
  ],

  tryBest: [
    (s) => `${s.san} is the engine’s first choice in this position.`,
    (s) => `That is it: ${s.san} is what the engine plays, too.`,
    (s) => `${s.san}, exactly. The engine has nothing better.`,
  ],
  tryAsGood: [
    (s, { best }) => `${s.san} is as good as the best move, ${best}.`,
    (s, { best }) => `Another good way: ${s.san} is worth as much as ${best}.`,
    (s, { best }) => `The engine chose ${best}, but ${s.san} is no worse.`,
  ],
  tryGood: [
    (s, { best }) =>
      `${s.san} is a good answer. The best move, ${best}, is only a little stronger.`,
    (s, { best }) => `Yes, ${s.san} can be played. A shade better is ${best}.`,
    (s, { best }) =>
      `${s.san} does the job. The engine would choose ${best}, but the difference is small.`,
  ],
  tryWorse: [
    (s, { reply, state }) =>
      reply
        ? `After ${s.san} ${does(s.foe, 'answer')} ${reply}, and ${stands(s.me, state)}.`
        : `This is the move from the game. After it ${stands(s.me, state)}.`,
    (s, { reply, state }) =>
      reply
        ? `Look at the answer to ${s.san}: ${reply}. Then ${stands(s.me, state)}.`
        : `${s.san} was played in the game. Look for something else.`,
    (s, { reply }) =>
      reply
        ? `${s.san} runs into ${reply}. There is something better.`
        : `That is ${s.san} once more, the move from the game. There is a better one.`,
    (s, { reply, state }) =>
      reply
        ? `${reply} is a strong answer to ${s.san}: ${stands(s.me, state)}.`
        : `The game went this way too, and ${stands(s.me, state)} after it.`,
  ],

  tips: {
    hanging: [
      'Before you move, ask yourself: what can be taken now?',
      'You have placed a piece? Check who defends it.',
      'After every move of your opponent, look for your loose pieces.',
    ],
    guard: [
      'A piece that leaves stops guarding. What did it hold?',
      'Before a defender moves away, look at what it protects.',
    ],
    attacked: [
      'When something of yours is attacked, see to that first.',
      'What does your opponent’s last move want? Begin with that.',
    ],
    cheaper: [
      'Before you move, ask yourself: what can be taken now?',
      'Keep big pieces off squares that a pawn or a knight covers.',
    ],
    count: [
      'Before a trade, count who takes last.',
      'Count attackers and defenders first, and trade afterwards.',
    ],
    fork: ['Look for squares from which one piece attacks two.'],
    'two-steps': [
      'Look one move further: what comes after the reply?',
      'Picture the most unpleasant reply, and only then move.',
      'First your opponent’s checks and captures, then your own plans.',
    ],
    captures: [
      'Your opponent has moved. What is no longer defended?',
      'Before you choose a move, look at every capture.',
      'Look for pieces of your opponent that nobody defends.',
      'Which of their pieces stands alone? Begin with that question.',
    ],
    'their-checks': [
      'Before you move, look at the checks your opponent has.',
      'Where would your king go after a check? Find out in time.',
    ],
    'your-checks': [
      'Look at every check first: one of them may be mate.',
      'Is their king short of squares? Follow every check to its end.',
    ],
    'quiet-mate': ['Not every mate begins with a check: take squares away first.'],
    tempo: ['Before you place a piece, ask what can attack it there.'],
    'early-queen': ['First knights and bishops, then the queen.'],
    develop: [
      'In the opening, bring out a new piece with each move.',
      'No idea what to play? Bring out a piece that is still at home.',
    ],
    'king-safety': ['Castle early: the king is safer, and the rook joins in.'],
    pin: ['A piece in front of your king can be pinned: watch those lines.'],
    centre: ['In the opening, fight for the centre: d4, e4, d5, e5.'],
    'passed-pawn': ['Push your own passed pawn, and stop the other one in time.'],
    stalemate: ['When you are winning, leave your opponent a move.'],
    'king-endgame': ['In the endgame the king is a strong piece: use it.'],
    'rook-file': ['Rooks need files without pawns.'],
  },

  sum: {
    noErrors: (who) =>
      who === 'both'
        ? 'No mistakes were found in this game.'
        : `${Name(who)} made no mistakes in this game.`,
    onlySmall: (n) =>
      `No big mistakes, only ${n === 1 ? 'one small inaccuracy' : `${n} small inaccuracies`}.`,
    cost: (move, why) => `What cost most was ${move}: ${reasonOf(why)}.`,
    often: {
      left: ({ n, isMost, who }) =>
        `${often(n, isMost)} ${who === 'both' ? '' : `${OWN[who]} `}pieces were left where they could be taken.`,
      missed: ({ n, isMost, who }) =>
        who === 'both'
          ? `${often(n, isMost)} a chance to win material went by.`
          : `${often(n, isMost)} ${NAME[who]} did not see that material could be won.`,
      'mate-allowed': ({ n, isMost, who }) =>
        who === 'both'
          ? `${often(n, isMost)} a checkmate was allowed.`
          : `${often(n, isMost)} ${NAME[who]} allowed a checkmate.`,
      'mate-missed': ({ n, isMost, who }) =>
        who === 'both'
          ? `${often(n, isMost)} a checkmate was not seen.`
          : `${often(n, isMost)} ${NAME[who]} did not see a checkmate.`,
      blow: ({ n, isMost }) => `${often(n, isMost)} the danger was hidden behind the reply.`,
      opening: ({ n, isMost }) =>
        `${often(n, isMost)} it was about the first moves: pieces, centre, time.`,
      king: ({ n, isMost }) => `${often(n, isMost)} it was about the safety of the king.`,
      pawns: ({ n, isMost }) => `${often(n, isMost)} it was about passed pawns.`,
    },
    superb: (named, more) =>
      named.length === 1
        ? `What went best: the brilliant move ${named[0]}.`
        : `What went best: the brilliant moves ${andMore(named, more)}.`,
    strong: (named, more) =>
      named.length === 1
        ? `What went well: the strong move ${named[0]}.`
        : `What went well: the strong moves ${andMore(named, more)}.`,
    share: (good, all) => `${good} of ${all} moves were the best ones or close to it.`,
  },
};
