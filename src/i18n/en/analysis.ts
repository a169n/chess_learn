import { plural } from '../plural';

/** Strings of the analysis board. */
export const analysis = {
  /** The title of the page in the browser, and its description for search results. */
  title: 'Analysis board',
  description:
    'A free analysis board: move the pieces of both sides, try variations and see what the chess engine thinks. Load any position or game.',
  heading: 'Analysis',
  /** What is going on in the position on the board. */
  position: {
    white: 'White to move',
    black: 'Black to move',
    whiteInCheck: 'White is in check',
    blackInCheck: 'Black is in check',
    whiteWins: 'Checkmate: White wins',
    blackWins: 'Checkmate: Black wins',
    stalemate: 'Stalemate: a draw',
    material: 'Too few pieces for mate: a draw',
    threefold: 'Same position three times: a draw',
    fiftyMoves: 'Fifty-move rule: a draw',
  },
  engine: 'Engine',
  /**
   * How many lines the engine looks for: the word before the buttons 1, 2 and 3, the name of
   * the group and the names of the buttons for screen readers.
   */
  lineWord: 'Lines',
  lineCount: 'Number of lines',
  lines: (count: number) => `${count} ${plural('en', count, { one: 'line', other: 'lines' })}`,
  /** The name of the opening, for screen readers, and what stands there without one. */
  opening: 'Opening',
  startPosition: 'Starting position',
  ownPosition: 'A position of your own',
  noMoves: 'Move a piece of either colour, or load a position or a game.',
  /** The same place when the position is checkmate or stalemate: no move is possible. */
  noMovePossible: 'Load another position or a game, or press Reset.',
  actions: {
    load: 'Load',
    copyFen: 'Copy FEN',
    copyPgn: 'Copy PGN',
    reset: 'Reset',
    remove: 'Delete from here',
    restore: 'Restore',
    /** Longer explanations, shown when the mouse rests on a button. */
    resetHint: 'Clear the board’s moves and go back to the starting position',
    removeHint: 'Delete the current move and everything after it',
    restoreHint: 'Bring back the game as it was before the last Reset, Load or Delete',
  },
  copied: {
    fen: 'FEN copied',
    pgn: 'PGN copied',
    pgnMainLine: 'PGN of the main line copied. The variations are not in it.',
  },
  /** The dialog for a browser that does not let the page copy. */
  copyByHand: {
    title: 'Copy the text',
    text: 'Your browser did not let the page copy. Select the text and copy it yourself.',
  },
  load: {
    title: 'Load a position or a game',
    label: 'FEN or PGN',
    help: 'Paste a FEN (one position) or a PGN (a whole game).',
    empty: 'Paste a FEN or a PGN first.',
    badFen:
      'This looks like a FEN, but no game can reach this position, or a part is missing. A FEN needs the pieces and the side to move, and each side needs one king.',
    badPgn:
      'This looks like a PGN, but its moves cannot be played. One of them may be mistyped or missing.',
    russianLetters:
      'The pieces are written with Russian letters here. A PGN needs English ones: K for king, Q for queen, R for rook, B for bishop, N for knight.',
    neither: 'This is neither a FEN nor a PGN.',
    firstOf: (count: number) => `The text has ${count} games. The first one is on the board.`,
    mainLineOnly: 'Only the main line was loaded, without the variations.',
  },
  /** Said above the board when the position or the game the page was opened with is no good. */
  problem: {
    fen: 'The position in the link is not a legal one, so the board shows the starting position.',
    pgn: 'The game could not be read, so the board shows the starting position.',
  },
};
