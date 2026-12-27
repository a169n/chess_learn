import type { Color } from '@/chess';
import type { Who } from '@/review/speech';
import { plural } from '../plural';

const SIDE: Record<Color, string> = { w: 'White', b: 'Black' };

/** Whose moves are reviewed: `you` where they are known to be the learner's own. */
type Whose = Who | 'both';

/** Strings of the game review page. What it says about a move is in `explain`. */
export const review = {
  title: 'Game review',
  description:
    'Free, unlimited game review: paste a PGN or import a game from Lichess or Chess.com, see your accuracy, and find a better move for every mistake.',
  lead: 'The engine looks at every move, shows where the game turned and which move was better, and nearly always why. It is free, with no limit on the number of games.',

  /** The names of the players where a game does not give them. */
  unknownPlayer: SIDE,
  /** Two players: 'Anna – Boris'. */
  players: (white: string, black: string) => `${white} – ${black}`,

  tabs: {
    paste: 'Paste PGN',
    lichess: 'Lichess',
    chesscom: 'Chess.com',
    mine: 'My games',
  },

  depth: {
    label: 'Review depth',
    fast: 'Fast (10)',
    standard: 'Standard (14)',
    deep: 'Deep (18)',
    hint: 'A deeper analysis is more exact and takes longer. It runs on your own device.',
  },

  paste: {
    label: 'The moves of the game (PGN)',
    placeholder: '1. e4 e5 2. Nf3 Nc6 3. Bb5 …',
    file: 'Open a .pgn file',
    /** Under the field: what a PGN is. */
    help: 'A PGN is a game written down as text. You can copy it on any chess site.',
    submit: 'Review the game',
    several: (n: number) => `This PGN holds ${n} games. Choose one:`,
    errors: {
      empty: 'Paste the moves of a game first, or open a file.',
      'too-long':
        'This is too much text to read at once (over 5 million characters). Copy out the game you want.',
      unreadable:
        'This cannot be read as a game. Check that it is PGN and that every move in it is legal.',
      'no-moves': 'This game has no moves, so there is nothing to review.',
      file: 'The file could not be read. Try again, or paste its text.',
    },
  },

  imports: {
    username: { lichess: 'Lichess username', chesscom: 'Chess.com username' },
    submit: 'Find games',
    searching: 'Looking for games…',
    /** Under the field: what the button does. */
    about: {
      lichess:
        'Shows the latest 20 games. Your browser asks lichess.org only when you press the button.',
      chesscom:
        'Shows the latest 20 games. Your browser asks chess.com only when you press the button. The site may be out of reach in some countries.',
    },
    /** `site` is 'Lichess' or 'Chess.com'. */
    errors: {
      'no-such-player': (site: string) => `${site} has no player with this name.`,
      'too-many-requests': (site: string) =>
        `${site} has had too many requests. Wait a minute and try again.`,
      unreachable: (site: string) => `${site} could not be reached.`,
    },
    pasteInstead: 'You can also copy the PGN of the game there and paste it here.',
    pasteButton: 'Paste PGN',
    none: 'This player has no games of standard chess yet.',
    listOf: (name: string) => `Latest games of ${name}`,
  },

  mine: {
    name: 'Saved games',
    empty: 'No games here yet. Play against the computer, or review a game: both are kept here.',
    play: 'Play a game',
    /** When a game was saved: 'added 27 Dec, 14:05'. */
    added: (moment: string) => `added ${moment}`,
    source: { play: 'Played here', pgn: 'PGN', lichess: 'Lichess', chesscom: 'Chess.com' },
  },

  /** A game in a list. */
  game: {
    as: { w: 'as White', b: 'as Black' } satisfies Record<Color, string>,
    outcome: { won: 'Won', lost: 'Lost', draw: 'Draw', unfinished: 'Unfinished' },
    moves: (n: number) => `${n} ${plural('en', n, { one: 'move', other: 'moves' })}`,
    days: (n: number) => `${n} ${plural('en', n, { one: 'day', other: 'days' })} per move`,
    more: 'Show more',
  },

  notices: {
    'not-found': 'This game is not saved in this browser. Paste its moves to review it.',
    unreadable: 'The moves of this game cannot be read.',
    'no-moves': 'This game has no moves, so there is nothing to review.',
  },

  running: {
    title: 'Reviewing the game',
    progress: (n: number, total: number) => `Analysing position ${n} of ${total}`,
    note: 'Keep this page open. The result is saved, so the game opens at once next time.',
    failed: 'The engine stopped before the review was finished.',
  },

  report: {
    /** The heading, for screen readers. */
    title: (players: string) => `Game review: ${players}`,
    another: 'Another game',
    openInAnalysis: 'Open in analysis',
    tabs: { summary: 'Summary', moves: 'Moves' },
    side: SIDE,
    /** Before three buttons: at whose key moments the review stops. */
    whoseMoments: 'Key moments of',
    whose: { ...SIDE, both: 'Both' },
    accuracy: 'Accuracy',
    result: 'Result',
    opening: 'Opening',
    date: 'Date',
    engine: 'Engine',
    engineDepth: (depth: number) => `Depth ${depth}`,
    counts: 'Moves by label',
    /** Before links to a lesson and to puzzles, which are named in the links. */
    whatNext: 'What to do next',
    lesson: (title: string) => `Lesson: ${title}`,
    puzzles: (theme: string) => `Puzzles: ${theme}`,
    brilliant: {
      question: 'When is a move brilliant?',
      answer:
        'A move is called superb (a brilliant move, !!) when it gives up a piece on purpose, is the best move all the same, and does not leave you worse. In a game that is won anyway it does not count, and a trade does not either. Such moves are rare: most games have none.',
    },
  },

  graph: {
    name: 'White’s winning chances',
    start: 'Start of the game',
    chance: (percent: number) => `White ${percent}%`,
  },

  coach: {
    name: 'About this move',
    start: 'Start of the game',
    /** What waits for the learner: errors and good moves of the side that is reviewed. */
    moments: (errors: number, strong: number, superb: number, whose: Whose) => {
      const good = strong + superb;
      const count = (n: number, one: string, other: string) =>
        n === 0 ? [] : [`${n} ${plural('en', n, { one, other })}`];
      const goodMoves = [
        ...count(strong, 'strong move', 'strong moves'),
        ...count(superb, 'brilliant move', 'brilliant moves'),
      ];
      if (errors === 0) {
        const none = {
          you: 'You made no mistakes.',
          opponent: 'The opponent made no mistakes.',
          w: 'White made no mistakes.',
          b: 'Black made no mistakes.',
          both: 'No mistakes were found here.',
        };
        return `${none[whose]} ${good === 0 ? 'Step through the moves to see what was good.' : `Look at ${goodMoves.join(' and ')} instead.`}`;
      }
      const n = errors + good;
      const key = `${n} key ${plural('en', n, { one: 'moment', other: 'moments' })}`;
      const each = [...count(errors, 'mistake', 'mistakes'), ...goodMoves];
      const kinds = `${each.slice(0, -1).join(', ')} and ${each.at(-1)}`;
      const found = {
        you: `You have ${key} to look at`,
        opponent: `The opponent has ${key} to look at`,
        w: `White has ${key} to look at`,
        b: `Black has ${key} to look at`,
        both: `The game has ${key} to look at`,
      };
      return `${found[whose]}${good === 0 ? '' : `: ${kinds}`}. Go to the first one, or step through the moves.`;
    },
    /** Before a rule worth keeping in mind. */
    remember: 'Remember:',
    showLine: 'Show the better line',
    tryAgain: 'Try again',
    next: 'Next key moment',
    firstAgain: 'Back to the first key moment',
    lineTitle: 'The better line',
    lineText: 'This is how the engine would go on:',
    replay: 'Play it again',
    back: 'Back to the game',
    tryTitle: 'Find a better move',
    tryText: (who: Who, played: string) =>
      `${{ w: 'White to move', b: 'Black to move', you: 'Your move', opponent: 'The opponent’s move' }[who]}. In the game ${played} was played. Make a better move on the board.`,
    checking: (san: string) => `Checking ${san}…`,
    showAnswer: 'Show answer',
    verdict: { best: 'The best move!', good: 'Good move!', wrong: 'Not quite' },
    failed: 'The engine did not answer. Try the move again.',
  },
};
