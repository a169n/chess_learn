// The game review (/en/review/, /ru/review/). It is always in one of four states:
//
//   start    the tabs a game is chosen from
//   opening  a saved game is read from storage (`?game=<id>` in the address)
//   running  the engines look at every position; leaving this state stops them
//   report   the review of the game
//
// The address is the memory of the page. A game that is chosen is saved with the learner's
// games and gets its own address, so a reload, the Back button and the language switch all
// lead to the same game again, and its evaluations are then read from the cache.
//
// The start tabs stay mounted while a game is shown: whoever comes back for the next game
// finds the list of games as it was.
import { useCallback, useEffect, useRef, useState } from 'react';
import { scrollToStart } from '@/board';
import { parseGame } from '@/chess';
import type { ParsedGame } from '@/chess';
import { EnginePool } from '@/engine';
import type { Lang } from '@/i18n/config';
import { useI18n } from '@/i18n/react';
import { handOver } from '@/lib/handOver';
import { localePath } from '@/lib/paths';
import type { GameReview } from '@/review';
import { REVIEW_DEPTH, db, getSettings, learnerOf } from '@/storage';
import type { StoredGame } from '@/storage';
import { AppShell, Spinner, useToast } from '@/ui';
import { Report } from './Report';
import { Running } from './Running';
import { StartTabs } from './StartTabs';
import styles from './ReviewPage.module.css';

export type Notice = 'not-found' | 'unreadable' | 'no-moves';

/** A game that is being reviewed, as it is saved and as it is played through. */
export interface OpenGame {
  stored: StoredGame;
  parsed: ParsedGame;
}

type State =
  | { at: 'start'; notice?: Notice }
  | { at: 'opening' }
  | { at: 'running'; game: OpenGame; depth: number }
  | { at: 'report'; game: OpenGame; review: GameReview };

const gameInAddress = () => new URLSearchParams(window.location.search).get('game');

/** The state for a game: the engines start at once, unless there is nothing to look at. */
function reviewOf(stored: StoredGame): State {
  const parsed = parseGame(stored.pgn);
  if (!parsed) return { at: 'start', notice: 'unreadable' };
  if (parsed.moves.length === 0) return { at: 'start', notice: 'no-moves' };
  const depth = REVIEW_DEPTH[getSettings().reviewDepth];
  return { at: 'running', game: { stored, parsed }, depth };
}

function ReviewScreen() {
  const { lang, t } = useI18n();
  const { show } = useToast();
  const [state, setState] = useState<State>(() => ({ at: gameInAddress() ? 'opening' : 'start' }));
  // The engines are started when a review needs them and stopped when the page is left.
  const [pool] = useState(() => new EnginePool());
  useEffect(() => () => pool.terminate(), [pool]);

  /** Counts what the address was asked to open: only the last one may still change the page. */
  const asked = useRef(0);

  /** The game the page shows, reads or runs, by its id in the address. */
  const showing = useRef<string | null>(null);

  /** Shows what the address says. */
  const follow = useCallback(async () => {
    const mine = ++asked.current;
    const id = gameInAddress();
    showing.current = id;
    let next: State = { at: 'start' };
    if (id) {
      const stored = await db.games.get(id);
      next = stored ? reviewOf(stored) : { at: 'start', notice: 'not-found' };
    }
    if (asked.current === mine) setState(next);
  }, []);

  useEffect(() => {
    if (gameInAddress()) void follow();
    const onPopState = () => {
      // A link inside the page (the skip link) and the way back over it come here too: the
      // address still has the same game then, and whatever is done with it goes on.
      if (gameInAddress() === showing.current) return;
      if (gameInAddress()) setState({ at: 'opening' });
      void follow();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [follow]);

  /** Reviews a game from the start tabs and gives it its own address. */
  async function begin(chosen: StoredGame) {
    const mine = ++asked.current;
    // A game that is saved already keeps what is known about it.
    const stored = (await db.games.get(chosen.id)) ?? chosen;
    if (asked.current !== mine) return;
    const next = reviewOf(stored);
    if (next.at === 'running') {
      // A game that cannot be reviewed is not kept: nothing could ever be done with it.
      void db.games.put(stored);
      showing.current = stored.id;
      const address = `${localePath(lang, 'review')}?game=${encodeURIComponent(stored.id)}`;
      window.history.pushState({ ply: 0 }, '', address);
    }
    setState(next);
  }

  /** Takes a game from the start tabs to the analysis board, seen from the learner's side. */
  function toBoard(game: StoredGame) {
    const orientation = learnerOf(game) === 'b' ? 'black' : 'white';
    if (handOver({ pgn: game.pgn, at: 0, orientation })) {
      window.location.assign(localePath(lang, 'analysis'));
    } else {
      show(t.games.notOnBoard, 'error');
    }
  }

  /** Back to the start tabs. A review that was cancelled leaves no address behind. */
  function toStart(how: 'push' | 'replace') {
    asked.current += 1;
    showing.current = null;
    const address = localePath(lang, 'review');
    if (how === 'push') window.history.pushState(null, '', address);
    else window.history.replaceState(null, '', address);
    setState({ at: 'start' });
  }

  // Another view begins at the top of the page, and the keyboard goes on from its heading.
  const view = useRef<HTMLDivElement>(null);
  const shown = useRef(state.at);
  useEffect(() => {
    if (shown.current === state.at) return;
    shown.current = state.at;
    if (state.at === 'opening') return;
    scrollToStart();
    view.current
      ?.querySelector<HTMLElement>('[data-view]:not([hidden]) h1')
      ?.focus({ preventScroll: true });
  }, [state.at]);

  return (
    <div ref={view}>
      <div data-view="start" hidden={state.at !== 'start'}>
        <StartTabs
          visible={state.at === 'start'}
          notice={state.at === 'start' ? state.notice : undefined}
          choice={{ onReview: (game) => void begin(game), onBoard: toBoard }}
        />
      </div>
      {state.at === 'opening' && (
        <div className={styles.opening}>
          <Spinner size={28} />
        </div>
      )}
      {state.at === 'running' && (
        <div data-view="running">
          <Running
            key={state.game.stored.id}
            game={state.game}
            depth={state.depth}
            pool={pool}
            onDone={(review) => setState({ at: 'report', game: state.game, review })}
            onCancel={() => toStart('replace')}
          />
        </div>
      )}
      {state.at === 'report' && (
        <div data-view="report">
          <Report
            key={state.game.stored.id}
            game={state.game}
            review={state.review}
            pool={pool}
            onLeave={() => toStart('push')}
          />
        </div>
      )}
    </div>
  );
}

export function ReviewPage({ lang }: { lang: Lang }) {
  return (
    <AppShell lang={lang}>
      <ReviewScreen />
    </AppShell>
  );
}
