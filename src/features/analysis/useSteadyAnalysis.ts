import { useState } from 'react';
import { useAnalysis, type LiveAnalysis } from '@/engine';
import { bestMove, holdSteady, type Shown } from './steady';

/** How deep the engine looks at a position on the analysis board. */
export const ANALYSIS_DEPTH = 22;

export interface SteadyAnalysis {
  /** For `EngineLines`: what the engine is doing now, with the lines to show. */
  analysis: LiveAnalysis;
  /** The position those lines belong to. For a moment after a move that is the last one. */
  linesFen: string;
  /** The best move of the position on the board, as UCI text, once it is known. */
  best: string | null;
}

/** The live analysis of a legal position, without the blinking of a search that begins. */
export function useSteadyAnalysis(fen: string, enabled: boolean, multipv: number): SteadyAnalysis {
  const live = useAnalysis(fen, { enabled, multipv, depth: ANALYSIS_DEPTH });
  const [kept, setKept] = useState<Shown | null>(null);
  const shown = holdSteady(kept, live, fen);
  if (shown !== kept) setKept(shown);

  const lines = shown?.lines.slice(0, multipv) ?? [];
  return {
    // The depth said is that of the lines on the screen; without any, that of the search.
    analysis: { ...live, lines, depth: lines.length > 0 && shown ? shown.depth : live.depth },
    linesFen: shown?.fen ?? fen,
    best: bestMove(shown, fen),
  };
}
