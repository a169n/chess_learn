import type { Color, PieceSymbol } from '@/chess';
import { plural } from '../plural';

/** A piece that stands somewhere or is taken. The king is there for the type alone. */
type Pieces = Record<PieceSymbol, string>;

const PIECES: Pieces = {
  ...{ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' },
};
const NUMBERS = ['one', 'two', 'three'];

const puzzlesCount = (n: number) => `${n} ${plural('en', n, { one: 'puzzle', other: 'puzzles' })}`;
const gamesCount = (n: number) => `${n} ${plural('en', n, { one: 'game', other: 'games' })}`;

/**
 * Puzzles from the learner's own mistakes. Moves come as they are to be read. In `punish` the
 * learner has the opponent's side.
 */
export const mistakes = {
  name: 'My mistakes',
  card: 'Puzzles from your own games: the places where you went wrong, to be played again.',
  /** In the list of games, on the home page and in the list of themes. */
  waiting: (n: number) => plural('en', n, { one: '1 mistake waits', other: `${n} mistakes wait` }),
  /** Which of today's puzzles it is, for screen readers. */
  place: (n: number, of: number) => `${n} of ${of} today`,

  task: {
    find: {
      mate: (moves: number) => `There was a mate in ${NUMBERS[moves - 1] ?? moves} here. Find it.`,
      /** One of them, by the puzzle: so that not every question sounds alike. */
      win: [
        (piece: PieceSymbol) => `You could have won a ${PIECES[piece]} here. How?`,
        (piece: PieceSymbol) =>
          `You walked past a ${PIECES[piece]} in this game. How do you win it?`,
        (piece: PieceSymbol) => `Your opponent lost sight of a ${PIECES[piece]}. Your move!`,
      ],
      /** The opponent has just put it where it can be taken. */
      given: (piece: PieceSymbol) =>
        `Your opponent has just given a ${PIECES[piece]} away. Do you see it?`,
      /** The opponent has just taken it, and as much can be had for it. */
      retake: [
        (piece: PieceSymbol) => `Your ${PIECES[piece]} has just been taken. What is your answer?`,
        (piece: PieceSymbol) => `Your opponent took your ${PIECES[piece]}. What now?`,
      ],
      piece: 'You could have won a piece here. How?',
      exchange: 'You could have won a rook for a minor piece here. How?',
      material: 'You could have won material here. How?',
      promote: 'You could have promoted a pawn here. How?',
      save: [
        (piece: PieceSymbol, square: string) =>
          `Your ${PIECES[piece]} on ${square} is under attack. Save it.`,
        (piece: PieceSymbol, square: string) =>
          `Your ${PIECES[piece]} on ${square} is in danger. What do you do?`,
      ],
      saveMany: (piece: PieceSymbol, square: string) =>
        `Your ${PIECES[piece]} on ${square} is attacked, and not alone. What now?`,
      stopMate: 'You are about to be mated. How do you stop it?',
    },
    punish: [
      (played: string) => `You played\u00A0${played}. Now answer for your opponent.`,
      (played: string) => `What is wrong with\u00A0${played}? Move for your opponent.`,
      (played: string) => `${played} was a mistake. Punish it for your opponent.`,
      (played: string) => `Now you are your opponent. How do you answer\u00A0${played}?`,
    ],
    punishMate: (played: string) => `You played\u00A0${played}. Give the mate for your opponent.`,
  },
  /** While the learner's own move plays itself. */
  yourMove: 'This is what you played.',
  near: 'A good move',
  nearText: (move: string) => `${move} is not bad, but there is better. Keep looking.`,
  asInGame: 'Just as in the game',
  wrongText: 'Think of the answer to it.',
  /** Why a wrong move was wrong: `move` is the best answer to it. */
  answer: {
    mate: (move: string) => `The answer is\u00A0${move}, and that is mate.`,
    mateSoon: (move: string) => `After\u00A0${move} there is no way out of mate.`,
    noMate: (move: string) => `This is not mate: the answer is\u00A0${move}.`,
    /** For good. */
    takes: [
      (piece: PieceSymbol, move: string) => `Now the ${PIECES[piece]} is taken:\u00A0${move}.`,
      (piece: PieceSymbol, move: string) => `This costs a ${PIECES[piece]}:\u00A0${move}.`,
    ],
    /** Some moves later. */
    loses: (piece: PieceSymbol, move: string) => `After\u00A0${move} you lose a ${PIECES[piece]}.`,
    material: (move: string) => `After\u00A0${move} you lose more than you take.`,
    promotes: (move: string) => `After\u00A0${move} a pawn becomes a queen.`,
    /** What was to be won. */
    leaves: [
      (piece: PieceSymbol, move: string) => `The ${PIECES[piece]} gets away:\u00A0${move}.`,
      (piece: PieceSymbol, move: string) => `You let the ${PIECES[piece]} go:\u00A0${move}.`,
    ],
    stays: [
      (piece: PieceSymbol, move: string) =>
        `The ${PIECES[piece]} is still there. The answer:\u00A0${move}.`,
      (piece: PieceSymbol, move: string) => `This does not get the ${PIECES[piece]}:\u00A0${move}.`,
    ],
    trade: (move: string) => `This is only an exchange:\u00A0${move}.`,
    /** `move` is the one behind the exchange. */
    afterTrade: (move: string) => `First an exchange, and then comes\u00A0${move}.`,
    check: (move: string) => `The answer is a check:\u00A0${move}.`,
    quiet: (move: string) => `There is a good answer to it:\u00A0${move}.`,
    nothingWon: (move: string) => `This wins nothing: the answer is\u00A0${move}.`,
  },
  solved: 'Correct!',
  /** What was played in the game. The first is taken in turn, so that not every puzzle ends alike. */
  inGame: [
    (move: string) => `In the game it was\u00A0${move}.`,
    (move: string) => `You played\u00A0${move} then.`,
    (move: string) => `Better than\u00A0${move}!`,
  ],
  opponent: {
    saw: 'Your opponent saw it, too.',
    /** Another move that was as good. */
    other: (move: string) => `The game had\u00A0${move}: good, too.`,
    missed: 'Your opponent did not see it.',
  },
  comes: (days: number) =>
    days <= 1 ? 'It comes back tomorrow.' : `It comes back in ${days} days.`,
  learnt: 'This one is learnt.',
  again: 'Repeat it, or go on.',

  /** Nothing to solve at the moment. */
  rest: {
    day: 'Enough for today',
    dayText: 'The others can wait until tomorrow. Or solve some more.',
    game: 'This game is done',
    gameText: (days: number | null) =>
      days === null
        ? 'You can go on with your other mistakes.'
        : `Its mistakes come back ${days <= 1 ? 'tomorrow' : `in ${days} days`}.`,
    later: 'All solved',
    laterText: (days: number) =>
      days <= 1 ? 'The next one comes back tomorrow.' : `The next one comes back in ${days} days.`,
    learnt: 'All mistakes corrected!',
    learntText: 'Play some more, and I will look for new ones.',
    nothing: 'Nothing left to solve',
    nothingText: 'New puzzles come from new games.',
  },
  actions: {
    more: 'Solve more',
    all: 'All my mistakes',
    collect: 'Look for more',
    usual: 'Other puzzles',
    game: 'See the game',
    play: 'Play a game',
    away: 'Put away',
    back: 'Bring it back',
  },
  awayText: 'You will not see this puzzle again.',

  collect: {
    title: 'Where are your games?',
    lead: 'I will look through them and make puzzles of your mistakes.',
    leadMore: 'I will look through more of them and add to your puzzles.',
    from: 'Where from',
    here: (n: number) => `This site: ${n}`,
    name: (site: string) => `Your name on ${site}`,
    count: 'How many of the latest games',
    start: 'Find my mistakes',
    note: 'Everything is worked out on your device. On a phone ten games take a few minutes.',
    noneHere:
      'There is no new game of yours on this site. Play one, or take them from another site.',
    asking: (site: string) => `Fetching your games from ${site}…`,
    reading: 'Looking for your games…',
    progress: (n: number, of: number) => `Game ${n} of ${of}`,
    foundSoFar: (n: number) =>
      n === 0 ? 'Nothing found yet.' : `Found so far: ${puzzlesCount(n)}.`,
    stay: 'You can solve them already. Just keep this page open.',
    wait: 'Keep this page open.',
    solve: 'Solve',
    stop: 'Stop',
    stopped: 'We stopped',
    left: (n: number) => `Still to be looked at: ${gamesCount(n)}.`,
    goOn: 'Go on',
    done: (found: number, games: number) =>
      found === 0
        ? `No good puzzle came out of ${plural('en', games, { one: 'this game', other: `these ${games} games` })}: no mistake with one clear answer.`
        : `${puzzlesCount(found)} came out of ${gamesCount(games)}.`,
    doneTitle: 'Done',
    nothingNew: 'There are no new games there: all have been looked at.',
    leftOut: (n: number) =>
      `${gamesCount(n)} left out: too short, another kind of chess, or it is not known which side was yours.`,
    more: (n: number) => `Look at ${n} more`,
    other: 'Take other games',
    /** Beside a puzzle, while games are looked through. */
    line: (n: number, of: number) => `Looking for mistakes: game ${n} of ${of}`,
    /** The same place, when the search has stopped. */
    lineLeft: (n: number) => `Looking for mistakes: ${gamesCount(n)} left`,
  },

  /** At the end of a review. */
  review: {
    looking: 'Making puzzles of your mistakes…',
    solve: (n: number) => `Solve your mistakes: ${n}`,
    whose: 'Which side was yours? Your mistakes can become puzzles.',
    side: { w: 'I had White', b: 'I had Black' } satisfies Record<Color, string>,
    /** Behind the answer, for whoever has pressed the wrong one: this side was theirs. */
    otherSide: { w: 'No, I had White', b: 'No, I had Black' } satisfies Record<Color, string>,
    none: 'No mistake of this game makes a good puzzle.',
    later: 'You have solved the puzzles of this game. They come back on their day.',
  },
};
