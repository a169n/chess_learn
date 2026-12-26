// Reads the two kinds of line a UCI engine prints during a search:
// `info …` (how the search is going) and `bestmove …` (the search is over).

/** An evaluation as the engine reports it: from the side to move, in centipawns or moves to mate. */
export type Score = { type: 'cp'; value: number } | { type: 'mate'; value: number };

/** One line of play the engine has found. */
export interface InfoLine {
  depth: number;
  /** 1 for the best line, 2 for the second best, and so on. */
  multipv: number;
  score: Score;
  /** The moves of the line in UCI notation: `e2e4`, `a7a8q`. */
  pv: string[];
  nodes?: number;
  nps?: number;
  /**
   * Set when the engine has not finished working the score out: the real score is at least
   * (`lower`) or at most (`upper`) the one given, and the line is cut short.
   */
  bound?: 'lower' | 'upper';
}

function toInteger(token: string | undefined): number | null {
  return token !== undefined && /^-?\d+$/.test(token) ? Number(token) : null;
}

/**
 * Reads an `info` line that describes a line of play. Returns null for every other line:
 * `info string …` text, progress lines without a score, and a score without moves.
 */
export function parseInfo(line: string): InfoLine | null {
  const tokens = line.trim().split(/\s+/);
  if (tokens[0] !== 'info') return null;

  let depth = 0;
  let multipv = 1;
  let score: Score | undefined;
  let bound: InfoLine['bound'];
  let nodes: number | undefined;
  let nps: number | undefined;
  let pv: string[] = [];

  let i = 1;
  while (i < tokens.length) {
    const key = tokens[i++];
    if (key === 'string') return null; // The rest of the line is free text.
    if (key === 'pv') {
      pv = tokens.slice(i); // The moves run to the end of the line.
      break;
    }
    if (key === 'score') {
      const type = tokens[i++];
      const value = toInteger(tokens[i++]);
      if ((type !== 'cp' && type !== 'mate') || value === null) return null;
      score = { type, value };
      if (tokens[i] === 'lowerbound' || tokens[i] === 'upperbound') {
        bound = tokens[i++] === 'lowerbound' ? 'lower' : 'upper';
      }
    } else if (key === 'depth' || key === 'multipv' || key === 'nodes' || key === 'nps') {
      const value = toInteger(tokens[i++]);
      if (value === null) return null;
      if (key === 'depth') depth = value;
      else if (key === 'multipv') multipv = value;
      else if (key === 'nodes') nodes = value;
      else nps = value;
    }
    // Anything else (seldepth, time, hashfull, wdl, currmove…) is not needed: the word is
    // skipped here and its values are skipped the same way on the next turns of the loop.
  }

  if (!score || pv.length === 0) return null;
  const info: InfoLine = { depth, multipv, score, pv };
  if (nodes !== undefined) info.nodes = nodes;
  if (nps !== undefined) info.nps = nps;
  if (bound) info.bound = bound;
  return info;
}

/**
 * Reads a `bestmove` line. The move is null when the position has no legal move,
 * which the engine writes as `bestmove (none)`. Returns null for every other line.
 */
export function parseBestMove(line: string): { bestmove: string | null } | null {
  const tokens = line.trim().split(/\s+/);
  if (tokens[0] !== 'bestmove') return null;
  const move = tokens[1];
  return { bestmove: !move || move === '(none)' || move === '0000' ? null : move };
}
