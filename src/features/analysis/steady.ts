// Keeps the engine panel, the evaluation bar and the arrow still while the engine works.
// Every new position starts the search again: for a moment it has no line at all, and then
// for a moment lines so shallow that they change their mind several times. Shown as they
// come, they would make the screen blink with every move. So the lines of the last
// position stay until the search of the new one has something worth showing.
import type { InfoLine, LiveAnalysis } from '@/engine';

/** From this depth on, reached within a blink on any device, the lines are shown. */
export const SETTLED_DEPTH = 8;

/** The lines on the screen and the position they belong to, which may be the last one. */
export interface Shown {
  fen: string;
  /** How deep the search was that found them. */
  depth: number;
  lines: InfoLine[];
}

/** What to show next, given what is shown now and what the engine says about `fen`. */
export function holdSteady(shown: Shown | null, live: LiveAnalysis, fen: string): Shown | null {
  if (live.status === 'off' || live.status === 'error') return null;
  if (live.status !== 'done' && live.depth < SETTLED_DEPTH) return shown;
  const { depth, lines } = live;
  if (shown?.fen === fen && shown.depth === depth && shown.lines === lines) return shown;
  return { fen, depth, lines };
}

/** The first move of the best line, as UCI text, if the lines shown are those of `fen`. */
export function bestMove(shown: Shown | null, fen: string): string | null {
  return (shown?.fen === fen && shown.lines[0]?.pv[0]) || null;
}
