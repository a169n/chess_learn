// A page for developers: runs the engine once in this browser and prints what it found.
// It shows that the engine's worker and its .wasm file load where the site is served.
import { useState } from 'react';
import { Engine, formatScore, type AnalysisResult } from '@/engine';

// Written out here: this page must work without the chess rules module.
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const DEPTH = 10;

/** The position to analyse: the start position, or the one given as `?fen=…` in the address. */
function positionToAnalyse(): string {
  return new URLSearchParams(window.location.search).get('fen')?.trim() || START_FEN;
}

type State =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'done'; result: AnalysisResult }
  | { status: 'error'; message: string };

const STATUS_TEXT: Record<State['status'], string> = {
  idle: 'Not started',
  running: 'The engine is thinking…',
  done: 'Done',
  error: 'The engine failed',
};

export function EngineDemo() {
  const [fen] = useState(positionToAnalyse);
  const [state, setState] = useState<State>({ status: 'idle' });

  async function analyse(): Promise<void> {
    setState({ status: 'running' });
    let engine: Engine | undefined;
    try {
      engine = await Engine.create();
      const result = await engine.analyse(fen, { depth: DEPTH });
      setState({ status: 'done', result });
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      engine?.terminate();
    }
  }

  const result = state.status === 'done' ? state.result : null;
  const best = result?.lines[0];

  return (
    <main>
      <h1>Engine demo</h1>
      <p>
        Runs the chess engine in this browser on the position below, to depth {DEPTH}, and prints
        its best move. It is the start position unless the address ends in <code>?fen=…</code>.
      </p>
      <button type="button" onClick={analyse} disabled={state.status === 'running'}>
        Analyse
      </button>
      <dl>
        <dt>Position</dt>
        <dd data-testid="fen">{fen}</dd>
        <dt>Status</dt>
        <dd data-testid="status">{STATUS_TEXT[state.status]}</dd>
        <dt>Best move</dt>
        <dd>
          {/* A position with no legal move has no best move. */}
          <output data-testid="bestmove">{result ? (result.bestmove ?? 'none') : ''}</output>
        </dd>
        <dt>Score</dt>
        <dd data-testid="score">{best ? formatScore(best.score) : ''}</dd>
        <dt>Depth</dt>
        <dd data-testid="depth">{result ? result.depth : ''}</dd>
        <dt>Line</dt>
        <dd data-testid="line">{best?.pv.join(' ')}</dd>
      </dl>
      {state.status === 'error' && <p role="alert">{state.message}</p>}
    </main>
  );
}
