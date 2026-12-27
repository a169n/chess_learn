import type { Color, PieceSymbol, PuzzleTheme } from '@/chess';

/** Numbers as words, as far as a mate is likely to be away. */
const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Strings of the puzzles page: the panel beside the board, the theme picker, the themes. */
export const puzzles = {
  title: 'Puzzles',
  metaTitle: 'Chess puzzles',
  description:
    'Free chess puzzles that adapt to your rating: forks, pins, sacrifices, mates and more, on 32 themes. No limit and no account.',
  /** The learner's level, on the badge in the first line; read by screen readers only. */
  level: (level: number) => `Your level: ${level}`,
  /** The link that says which theme the puzzles have, and leads to the picker. */
  theme: 'Theme',
  /** What the coach says about the puzzle: a heading and a sentence of two lines at most. */
  status: {
    loading: 'Choosing a puzzle…',
    toMove: { w: 'White to move', b: 'Black to move' } satisfies Record<Color, string>,
    watch: 'Watch your opponent’s move.',
    /** What there is to do in the puzzle: see goal.ts. */
    goal: {
      mate: (moves: number) => `Can you find mate in ${NUMBERS[moves - 1] ?? moves}?`,
      win: {
        p: 'Can you find a way to win a pawn?',
        n: 'Can you find a way to win a knight?',
        b: 'Can you find a way to win a bishop?',
        r: 'Can you find a way to win a rook?',
        q: 'Can you find a way to win a queen?',
      } satisfies Record<Exclude<PieceSymbol, 'k'>, string>,
      promote: 'Can you promote a pawn?',
      material: 'Can you win material?',
      best: 'Can you find the best move?',
    },
    goOn: 'Right so far. Find the next move.',
    hint: (square: string) => `Hint: move the piece on ${square}.`,
    /** Said after the task when a puzzle that has its result is tried again. */
    practice: 'This is just for practice.',
    /** The learner is looking at an earlier position of the puzzle. */
    lookingBack: 'An earlier position. Go forward to move.',
    right: 'Correct!',
    reply: 'Watch your opponent’s reply.',
    wrong: 'Not the right move',
    wrongText: 'Try again, or look at the solution.',
    solved: 'Solved!',
    solvedText: 'You found it without a mistake.',
    solvedWithHint: 'With a hint you earn half the points.',
    /** The puzzle has brought the learner to a new level. */
    levelReached: (level: number) => `You have reached level ${level}!`,
    /** Solved in a practice try, after the one that was counted. */
    solvedLate: 'You found it',
    solvedLateText: 'Only the first try counts.',
    showing: 'The solution',
    showingText: 'Watch the moves on the board.',
    shown: 'That was the solution',
    shownText: 'Try it yourself, or go on to the next puzzle.',
    unavailable: 'The puzzles did not load',
    unavailableText: 'Check your connection and try again.',
    usedUp: 'No new puzzles here',
    usedUpText: 'You have tried them all. Choose another theme.',
  },
  actions: {
    /** Takes the wrong move back, or begins the puzzle again. */
    again: 'Try again',
    next: 'Next puzzle',
    analyse: 'Analyse',
    /** One position back and one forward, through the moves that have been played. */
    back: 'Back',
    forward: 'Forward',
    /** Leads to the list of themes when the puzzles of this one are used up. */
    themes: 'Choose a theme',
  },
  stats: {
    name: 'Your results',
    rating: 'Rating',
    streak: 'Streak',
    solved: 'Solved',
    failed: 'Failed',
    bestStreak: 'Best streak',
    time: 'Time',
    /** The name of the bar that fills up to the next level, and what it says. */
    toLevel: (level: number) => `To level ${level}`,
    solvedOf: (done: number, needed: number) => `${done} of ${needed} puzzles solved`,
    /** What '+16' beside a result means, for screen readers. */
    change: 'Rating change:',
  },
  /** What is told about a puzzle once it has ended. */
  about: {
    name: 'About this puzzle',
    themes: 'Themes',
    rating: 'Puzzle rating',
    lichess: 'On Lichess',
    /** Said after the link, for screen readers. */
    newTab: 'opens in a new tab',
  },
  picker: {
    title: 'Choose a theme',
    lead: 'Whatever you choose, the puzzles adapt to your rating.',
    back: 'Back to the puzzle',
  },
  all: {
    name: 'All themes',
    text: 'A mix of everything: mates, forks, pins and other tactics.',
  },
  themes: {
    mateIn1: { name: 'Mate in 1', text: 'Give checkmate with a single move.' },
    mateIn2: { name: 'Mate in 2', text: 'Force checkmate in two moves.' },
    mateIn3: { name: 'Mate in 3', text: 'Force checkmate in three moves.' },
    fork: { name: 'Fork', text: 'One piece attacks two or more at the same time.' },
    pin: {
      name: 'Pin',
      text: 'A piece cannot move away without giving up a more valuable one behind it.',
    },
    skewer: {
      name: 'Skewer',
      text: 'A valuable piece has to step aside, and the one behind it is lost.',
    },
    discoveredAttack: {
      name: 'Discovered attack',
      text: 'A piece moves off a line and opens the attack of the piece behind it.',
    },
    doubleCheck: {
      name: 'Double check',
      text: 'Two pieces give check at once, so the king itself has to move.',
    },
    hangingPiece: { name: 'Hanging piece', text: 'A piece without enough defence can be taken.' },
    trappedPiece: {
      name: 'Trapped piece',
      text: 'A piece is attacked and has no safe square to go to.',
    },
    deflection: { name: 'Deflection', text: 'A defender is drawn away from what it guards.' },
    attraction: {
      name: 'Attraction',
      text: 'A piece, often the king, is lured to a square where it comes to harm.',
    },
    sacrifice: {
      name: 'Sacrifice',
      text: 'Give up material to win back more, or to give checkmate.',
    },
    backRankMate: {
      name: 'Back-rank mate',
      text: 'A rook or a queen mates a king shut in behind its own pawns.',
    },
    smotheredMate: {
      name: 'Smothered mate',
      text: 'A knight mates a king that its own pieces leave no way out.',
    },
    promotion: {
      name: 'Promotion',
      text: 'A pawn reaches the last rank and becomes a stronger piece.',
    },
    advancedPawn: {
      name: 'Advanced pawn',
      text: 'A pawn deep in the enemy camp threatens to promote.',
    },
    capturingDefender: {
      name: 'Removing the defender',
      text: 'Take the piece that protects another one, then win what it protected.',
    },
    intermezzo: {
      name: 'In-between move',
      text: 'Before the move everyone expects comes a threat that must be answered first.',
    },
    xRayAttack: {
      name: 'X-ray attack',
      text: 'A piece attacks or defends a square through an enemy piece.',
    },
    quietMove: {
      name: 'Quiet move',
      text: 'No check and no capture, but a threat that is hard to meet.',
    },
    defensiveMove: {
      name: 'Defensive move',
      text: 'One exact move keeps your material or saves the game.',
    },
    zugzwang: {
      name: 'Zugzwang',
      text: 'Every move makes the position worse, and passing is not allowed.',
    },
    clearance: {
      name: 'Clearance',
      text: 'A piece moves away to free a square or a line for another one.',
    },
    interference: {
      name: 'Interference',
      text: 'A piece steps between two enemy pieces and cuts one off from the other.',
    },
    exposedKing: {
      name: 'Exposed king',
      text: 'A king with few defenders around it comes under attack.',
    },
    kingsideAttack: {
      name: 'Kingside attack',
      text: 'An attack on a king that has castled short.',
    },
    endgame: { name: 'Endgame', text: 'The last part of a game, with few pieces left.' },
    pawnEndgame: { name: 'Pawn endgame', text: 'Only kings and pawns are left.' },
    rookEndgame: { name: 'Rook endgame', text: 'Only kings, rooks and pawns are left.' },
    opening: { name: 'Opening', text: 'Tactics from the first moves of a game.' },
    middlegame: {
      name: 'Middlegame',
      text: 'Tactics from the middle of a game, with most pieces still on the board.',
    },
  } satisfies Record<PuzzleTheme, { name: string; text: string }>,
};
