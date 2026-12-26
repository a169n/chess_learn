// The engine page for developers (/en/dev/engine/, /ru/dev/engine/): runs the engine in this
// browser and prints what it finds. It shows that the engine's worker and its .wasm file load
// where the site is served, and what the engine does with any position.
// Its words are plain English in both languages: it is a tool, not a page for learners.
import { useState, type SubmitEvent } from 'react';
import { Engine, formatScore, useAnalysis, type AnalysisResult } from '@/engine';
import type { Lang } from '@/i18n/config';
import { cx } from '@/lib/cx';
import { AppShell, Button, Card } from '@/ui';
import styles from './EngineDemo.module.css';

// Written out here: this page must work without the chess rules module.
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const DEPTH = 10;
const LIVE_DEPTH = 14;
const LIVE_LINES = 2;

/** The position to begin with: the start position, or the one given as `?fen=…` in the address. */
function positionFromAddress(): string {
  return new URLSearchParams(window.location.search).get('fen')?.trim() || START_FEN;
}

type SearchState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'done'; result: AnalysisResult }
  | { status: 'error'; message: string };

const STATUS_TEXT: Record<SearchState['status'], string> = {
  idle: 'Not started',
  running: 'The engine is thinking…',
  done: 'Done',
  error: 'The engine failed',
};

/** One search with an engine of its own, started by a button. */
function OneSearch({ fen }: { fen: string }) {
  const [state, setState] = useState<SearchState>({ status: 'idle' });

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
    <Card title="One search">
      <div className={styles.stack}>
        <p>Searches the position to depth {DEPTH} and prints the best move.</p>
        <Button variant="primary" onClick={analyse} disabled={state.status === 'running'}>
          Analyse
        </Button>
        <dl className={styles.facts}>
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
      </div>
    </Card>
  );
}

/** The engine's lines as they come, from the engine that the whole page shares. */
function LiveSearch({ fen }: { fen: string }) {
  const [enabled, setEnabled] = useState(false);
  const analysis = useAnalysis(fen, { enabled, multipv: LIVE_LINES, depth: LIVE_DEPTH });

  return (
    <Card title="Live analysis">
      <div className={styles.stack}>
        <p>
          Shows the best {LIVE_LINES} lines while the engine thinks, to depth {LIVE_DEPTH}.
        </p>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Live analysis
        </label>
        <dl className={styles.facts}>
          <dt>Status</dt>
          <dd data-testid="live-status">{analysis.status}</dd>
          <dt>Depth</dt>
          <dd data-testid="live-depth">{analysis.depth}</dd>
        </dl>
        <ol data-testid="live-lines">
          {analysis.lines.map((line) => (
            <li key={line.multipv}>
              {formatScore(line.score)} {line.pv.join(' ')}
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}

function Demo() {
  const [fen, setFen] = useState(positionFromAddress);
  const [field, setField] = useState(fen);

  function setPosition(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFen(field.trim() || START_FEN);
  }

  return (
    // The layout has the page's <main>; this is a column of text and cards inside it.
    <div className={cx('container', 'narrow', styles.page)}>
      <h1>Engine demo</h1>
      <p>
        Runs the chess engine in this browser. The position is the start position unless the address
        ends in <code>?fen=…</code> or another one is set here.
      </p>
      <form className={styles.form} onSubmit={setPosition}>
        <label className={styles.label}>
          Position (FEN)
          <input
            type="text"
            value={field}
            onChange={(event) => setField(event.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <Button type="submit">Set position</Button>
      </form>
      <p>
        Position: <code data-testid="fen">{fen}</code>
      </p>
      {/* A new position starts both parts afresh: the last result was for another position. */}
      <OneSearch key={fen} fen={fen} />
      <LiveSearch fen={fen} />
    </div>
  );
}

/** The page component: the demo inside the site's shell, which every page component has. */
export function EngineDemo({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <Demo />
    </AppShell>
  );
}
