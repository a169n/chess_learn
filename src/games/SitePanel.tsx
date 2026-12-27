// Games from Lichess or Chess.com: the field for a name or a link, the list, and what to do
// when the site does not answer. The review and the analysis board both use it.
//
// The site is asked when the form is sent and never before: the page about the site promises
// it. The name is remembered, so that the next time one press brings the newest games.
import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { Ref, SubmitEvent } from 'react';
import { useI18n } from '@/i18n/react';
import { isAbortError } from '@/engine';
import { Button, Spinner } from '@/ui';
import { readAddress, type Address } from './address';
import { MonthByHand, OneByHand } from './ByHand';
import { fetchChesscomGames, findChesscomGame, type GameSearch } from './chesscom';
import type { GameActions } from './GameList';
import { LeftOut } from './LeftOut';
import { fetchLichessGame, fetchLichessGames } from './lichess';
import type { ListedGame } from './listed';
import { ListedGames } from './ListedGames';
import { Problem } from './Problem';
import { ImportError, type GamePage, type ImportFailure } from './shared';
import type { ImportedGame } from './shared';
import styles from './SitePanel.module.css';
import { SITE_NAMES, lastUsername, rememberUsername, type Site } from './usernames';

const FETCH = { lichess: fetchLichessGames, chesscom: fetchChesscomGames };

type Search =
  | { is: 'idle' }
  | { is: 'busy' }
  /** `name`: whose games were asked for; empty for a link to a game on Lichess. */
  | { is: 'failed'; reason: ImportFailure | 'unknown'; site: Site; name: string }
  | {
      is: 'found';
      name: string;
      games: ImportedGame[];
      older: GamePage['older'];
      others: number;
      olderIs: 'idle' | 'busy' | 'failed';
    }
  /** The game of a link. */
  | { is: 'one'; game: ImportedGame }
  | { is: 'not-there'; name: string; looked: number; older: GameSearch['older'] };

/** Why a site gave nothing though it may well have the games, for a visitor who is online. */
const NO_ANSWER: (ImportFailure | 'unknown')[] = ['unreachable', 'too-many-requests'];

const reasonOf = (error: unknown) =>
  error instanceof ImportError ? error.reason : ('unreachable' as const);

export interface SitePanelHandle {
  /** Puts the cursor into the field for the name. */
  focus: () => void;
  /** Asks for the newest games of the name that is remembered. For a button press only. */
  showNewest: () => void;
}

export function SitePanel({
  site,
  actions,
  onPaste,
  withTitle = false,
  ref,
}: {
  site: Site;
  actions: GameActions<ListedGame>;
  /** Leads to the place where a PGN is pasted. */
  onPaste: () => void;
  withTitle?: boolean;
  ref?: Ref<SitePanelHandle>;
}) {
  const { t } = useI18n();
  const words = t.games;
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(() => lastUsername(site));
  /** Who played the game of a link on Chess.com. */
  const [who, setWho] = useState(() => lastUsername('chesscom'));
  const [search, setSearch] = useState<Search>({ is: 'idle' });
  const running = useRef<AbortController>(null);
  useEffect(() => () => running.current?.abort(), []);

  const address = readAddress(text, site);
  const asksWho = address.kind === 'game' && address.site === 'chesscom';

  /** Starts something new; what was going on before is stopped and says nothing any more. */
  function begin(): AbortSignal {
    running.current?.abort();
    return (running.current = new AbortController()).signal;
  }

  async function find(wanted: Address) {
    if (wanted.kind === 'empty') return;
    const signal = begin();
    if (wanted.kind === 'unknown') {
      return setSearch({ is: 'failed', reason: 'unknown', site, name: '' });
    }
    const isLichess = wanted.site === 'lichess';
    const name = wanted.kind === 'player' ? wanted.name : isLichess ? '' : playerIn(who);
    setSearch({ is: 'busy' });
    try {
      if (wanted.kind === 'player') {
        const { games, older, others } = await FETCH[wanted.site](name, {
          signal,
        });
        if (signal.aborted) return;
        rememberUsername(wanted.site, name);
        // The next press brings the newest games, also after a link.
        if (wanted.site === site) setText(name);
        if (wanted.site === 'chesscom') setWho(name);
        setSearch({ is: 'found', name, games, older, others, olderIs: 'idle' });
      } else if (isLichess) {
        const game = await fetchLichessGame(wanted.id, lastUsername('lichess'), { signal });
        if (signal.aborted) return;
        const learner = game.learner ?? wanted.side ?? null;
        setSearch({ is: 'one', game: { ...game, learner } });
      } else {
        showSearch(name, await findChesscomGame(name, wanted.id, { signal }), signal);
      }
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return;
      const reason = reasonOf(error);
      // The name may well be right, and is there again when the page is loaded anew on the way
      // back from a download. One that is known to be right is not given up for it.
      const mayBeRight = reason === 'offline' || NO_ANSWER.includes(reason);
      if (wanted.kind === 'player' && mayBeRight && !lastUsername(wanted.site)) {
        rememberUsername(wanted.site, name);
      }
      setSearch({ is: 'failed', reason, site: wanted.site, name });
    }
  }

  function showSearch(name: string, { game, looked, older }: GameSearch, signal: AbortSignal) {
    if (signal.aborted) return;
    if (!game) return setSearch({ is: 'not-there', name, looked, older });
    rememberUsername('chesscom', name);
    setSearch({ is: 'one', game });
  }

  async function lookFurther({ name, older }: Extract<Search, { is: 'not-there' }>) {
    if (!older) return;
    const signal = begin();
    setSearch({ is: 'busy' });
    try {
      showSearch(name, await older({ signal }), signal);
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return;
      setSearch({ is: 'failed', reason: reasonOf(error), site: 'chesscom', name });
    }
  }

  async function showOlder(found: Extract<Search, { is: 'found' }>) {
    if (!found.older) return;
    const signal = begin();
    setSearch({ ...found, olderIs: 'busy' });
    try {
      const { games, older, others } = await found.older({ signal });
      if (signal.aborted) return;
      const known = new Set(found.games.map((game) => game.id));
      const all = [...found.games, ...games.filter((game) => !known.has(game.id))];
      const left = found.others + others;
      setSearch({ ...found, games: all, older, others: left, olderIs: 'idle' });
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return;
      setSearch({ ...found, olderIs: 'failed' });
    }
  }

  useImperativeHandle(ref, () => ({
    focus: () => field.current?.focus(),
    showNewest: () => {
      const name = lastUsername(site);
      setText(name);
      void find(readAddress(name, site));
    },
  }));

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void find(address);
  }

  const input = {
    type: 'text',
    autoComplete: 'off',
    autoCapitalize: 'off',
    autoCorrect: 'off',
    spellCheck: false,
    required: true,
  } as const;

  return (
    <div className={styles.panel}>
      {withTitle && <h2 className={styles.title}>{words.title(SITE_NAMES[site])}</h2>}
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.label} htmlFor={id}>
          {words.field(SITE_NAMES[site])}
        </label>
        <div className={styles.search}>
          <input
            {...input}
            ref={field}
            id={id}
            value={text}
            aria-describedby={asksWho ? undefined : `${id}-about`}
            onChange={(event) => {
              setText(event.target.value);
              // It may have become known since: on the other tab, say.
              if (!who) setWho(lastUsername('chesscom'));
            }}
          />
          {!asksWho && (
            <Button type="submit" variant="primary" disabled={search.is === 'busy'}>
              {address.kind === 'game' ? words.findOne : words.find}
            </Button>
          )}
        </div>
        {asksWho ? (
          <>
            <label className={styles.label} htmlFor={`${id}-who`}>
              {words.who}
            </label>
            <div className={styles.search}>
              <input
                {...input}
                id={`${id}-who`}
                value={who}
                aria-describedby={`${id}-who-help`}
                onChange={(event) => setWho(event.target.value)}
              />
              <Button type="submit" variant="primary" disabled={search.is === 'busy'}>
                {words.findOne}
              </Button>
            </div>
            <p className={styles.note} id={`${id}-who-help`}>
              {words.whoHelp}
            </p>
          </>
        ) : (
          <p className={styles.note} id={`${id}-about`}>
            {words.about(SITE_NAMES[site])}
          </p>
        )}
      </form>

      {search.is === 'busy' && <Spinner label={words.searching} />}

      {search.is === 'failed' && (
        <>
          <Problem>
            <p>{words.errors[search.reason](SITE_NAMES[search.site])}</p>
            {search.reason === 'offline' && (
              <Button size="sm" onClick={() => void find(address)}>
                {t.common.actions.retry}
              </Button>
            )}
          </Problem>
          {NO_ANSWER.includes(search.reason) && (
            <>
              {search.site === 'chesscom' && search.name !== '' && (
                <MonthByHand key={search.name} name={search.name} actions={actions} />
              )}
              <OneByHand site={search.site} onPaste={onPaste} />
            </>
          )}
        </>
      )}

      {search.is === 'not-there' && (
        <Problem>
          <p>
            {search.older
              ? words.notThere(search.name, search.looked)
              : words.notThereAtAll(search.name)}
          </p>
          {search.older && (
            <Button size="sm" onClick={() => void lookFurther(search)}>
              {words.searchOlder}
            </Button>
          )}
        </Problem>
      )}

      {search.is === 'one' && (
        <>
          <p className={styles.heading} role="status">
            {words.found}
          </p>
          <ListedGames games={[search.game]} label={words.found} actions={actions} />
        </>
      )}

      {search.is === 'found' && search.games.length === 0 && !search.older && (
        <p role="status">{words.none}</p>
      )}
      {search.is === 'found' && (search.games.length > 0 || search.older) && (
        <>
          <p className={styles.heading} role="status">
            {words.listOf(search.name)}
          </p>
          <ListedGames
            games={search.games}
            label={words.listOf(search.name)}
            actions={actions}
            older={<Older search={search} onOlder={() => void showOlder(search)} />}
          />
          <LeftOut others={search.others} />
        </>
      )}
    </div>
  );
}

function Older({
  search: { older, olderIs },
  onOlder,
}: {
  search: Extract<Search, { is: 'found' }>;
  onOlder: () => void;
}) {
  const words = useI18n().t.games;
  if (!older) return null;
  if (olderIs === 'busy') return <Spinner label={words.searching} />;
  return (
    <>
      {olderIs === 'failed' && <Problem>{words.olderFailed}</Problem>}
      <Button onClick={onOlder}>{words.older}</Button>
    </>
  );
}

/** The name in the second field: it, too, may be the address of a player. */
function playerIn(typed: string): string {
  const address = readAddress(typed, 'chesscom');
  return address.kind === 'player' ? address.name : typed;
}
