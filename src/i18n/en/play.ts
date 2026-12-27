/** Strings of the play page: a game against the computer. */
export const play = {
  title: 'Play against the computer',
  /** For search results and link previews. */
  description:
    'Play chess against the computer at eight levels, from first steps to full strength. Free, with hints, take-backs and no clock.',
  /** What the learner chooses before a game. */
  setup: {
    level: 'Level',
    newcomer: 'New to chess? Start with level 1.',
    /** The rating of a level, 'rating ~400', and under the levels what a rating is. */
    rating: (rating: string) => `rating ~${rating}`,
    ratingNote: 'The higher the rating, the stronger the computer plays.',
    color: 'Your colour',
    white: 'White',
    black: 'Black',
    random: 'Random',
    evalBar: 'Evaluation bar',
    evalBarNote: 'Shows during the game who stands better.',
    start: 'Start',
  },
  /** The names of the levels, from 1 to 8. */
  levels: [
    'First steps',
    'Novice',
    'Beginner',
    'Casual',
    'Club player',
    'Strong',
    'Expert',
    'Maximum',
  ],
  /** The heading during a game: 'Level 1: First steps'. */
  levelTitle: (level: number, name: string) => `Level ${level}: ${name}`,
  /** The players, beside the board and in a saved game. */
  players: {
    you: 'You',
    computer: (level: number) => `Computer (level ${level})`,
    /** Both of them, as the title of a game. */
    against: (level: number) => `You against the computer (level ${level})`,
  },
  status: {
    yourMove: 'Your move',
    check: 'Check! Your move',
    thinking: 'Computer is thinking…',
    lookingForHint: 'Looking for a hint…',
    /**
     * The hint in words: the arrow on the board says the same. `piece` is there when a
     * pawn should become something other than a queen.
     */
    hint: (from: string, to: string, piece?: 'r' | 'b' | 'n') => {
      const names = { r: 'rook', b: 'bishop', n: 'knight' };
      return `Hint: from ${from} to ${to}${piece ? `, promoting to a ${names[piece]}` : ''}`;
    },
    /** Beside the button `backToGame`: on a phone there is room for two short lines. */
    earlier: 'An earlier position',
    backToGame: 'Back to the game',
    /** Beside the button "Retry". */
    failed: 'The computer is not answering',
  },
  noMoves: 'The moves of the game will be listed here.',
  actions: {
    takeBack: 'Take back',
    resign: 'Resign',
    newGame: 'New game',
    rematch: 'Rematch',
    review: 'Review this game',
    keepPlaying: 'Keep playing',
  },
  hintFailed: 'No hint could be found. Please try again.',
  confirmResign: {
    title: 'Resign this game?',
    text: 'It will count as a loss.',
  },
  confirmNew: {
    title: 'Start a new game?',
    text: 'This game is not finished and will not be saved.',
  },
  result: {
    won: 'You won',
    lost: 'You lost',
    drawn: 'Draw',
    reasons: {
      mateWon: 'You gave checkmate.',
      mateLost: 'The computer gave checkmate.',
      resignation: 'You resigned.',
      stalemate: 'Stalemate: the side to move has no legal move, and its king is not in check.',
      insufficient: 'Neither side has enough pieces left to give checkmate.',
      threefold: 'The same position has come up three times.',
      'fifty-move': 'Fifty moves have gone by without a capture or a pawn move.',
    },
    hints: (n: number) => (n === 0 ? 'No hints used.' : `Hints used: ${n}.`),
  },
};
