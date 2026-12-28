import type { Settings } from '@/storage';

/** The settings page. */
export const settings = {
  title: 'Settings',
  lead: 'Every change takes effect at once.',
  description:
    'Board colours, pieces, sounds, move notation and engine settings of Tai Chess, and a copy of your progress to keep.',
  /** Shown where the browser blocks storage, as some do in a private window. */
  notSaved:
    'This browser does not let the site save anything. Your settings and progress last until you close the page.',
  language: {
    title: 'Language',
  },
  preview: {
    title: 'Preview',
    hint: 'Move the pieces to try your settings.',
    reset: 'Put the pieces back',
    /** Before a few moves written in the chosen notation. */
    notation: 'How moves are written',
  },
  board: {
    title: 'Board',
    theme: 'Board colours',
    themes: {
      wood: 'Wood',
      green: 'Green',
      brown: 'Brown',
      blue: 'Blue',
      grey: 'Grey',
    } satisfies Record<Settings['boardTheme'], string>,
    pieces: 'Pieces',
    pieceSets: {
      carved: 'Carved',
      standard: 'Standard',
      kaneo: 'Kaneo',
      classic: 'Classic',
    } satisfies Record<Settings['pieceSet'], string>,
    coordinates: 'Letters and numbers on the board',
    legalMoves: 'Show where a piece can go',
    animation: 'Piece movement',
    animations: {
      off: 'No animation',
      fast: 'Fast',
      normal: 'Normal',
      slow: 'Slow',
    } satisfies Record<Settings['animation'], string>,
  },
  sound: {
    title: 'Sound',
    on: 'Sounds',
    volume: 'Volume',
  },
  moves: {
    title: 'Moves',
    notation: 'Move notation',
    notations: {
      figurine: 'Piece pictures',
      latin: 'English letters (Nf3)',
      russian: 'Russian letters (Кf3)',
    } satisfies Record<Settings['notation'], string>,
    notationHint: 'Lessons always use letters.',
    autoQueen: 'Always promote to a queen',
    autoQueenHint: 'Off: the board asks which piece you want. Lessons and puzzles always ask.',
  },
  play: {
    title: 'Playing the computer',
  },
  engine: {
    title: 'Review and analysis',
    depth: 'Review depth',
    depths: {
      fast: 'Fast',
      standard: 'Standard',
      deep: 'Deep',
    } satisfies Record<Settings['reviewDepth'], string>,
    depthHint: 'A deeper review finds more and takes longer.',
    hideBetter: 'Hide the better move at my mistakes',
    hideBetterHint: 'You look for it first and see the answer when you ask for it.',
    lines: 'Engine lines in analysis',
  },
  data: {
    title: 'Your data',
    text: 'Your settings, lesson progress, puzzle results, the calendar of the daily puzzle, learnt openings, games and last analysis are kept in this browser only. Export them to a file to have a copy, or to move them to another device.',
    export: 'Export to a file',
    exported: (file: string) => `Saved to the file ${file}`,
    exportFailed: 'The file could not be created. Please try again.',
    import: 'Import from a file',
    imported: 'Your data has been imported',
    invalid: (file: string) =>
      `“${file}” is not a Tai Chess backup, or it is damaged. Nothing has been changed.`,
    replace: {
      title: 'Replace what is saved here?',
      text: 'The settings, lesson progress, puzzle results, the calendar of the daily puzzle, learnt openings, games and last analysis in this browser will be replaced with the ones in the file.',
      confirm: 'Replace',
    },
    reset: 'Reset everything',
    resetDone: 'Everything has been reset',
    resetQuestion: {
      title: 'Reset everything?',
      text: 'Your settings, lesson progress, puzzle results, the calendar of the daily puzzle, learnt openings, games and last analysis will be removed from this browser. This cannot be undone. If you may want them back, export them first.',
    },
  },
};
