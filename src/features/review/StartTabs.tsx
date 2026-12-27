// Where a review begins: four tabs to get a game from, and how deep the engine should look.
// Lichess and Chess.com are asked only from their own tabs, when the button is pressed.
import { FileUp, Swords } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode, SubmitEvent } from 'react';
import { useI18n } from '@/i18n/react';
import { isAbortError } from '@/engine';
import { localePath } from '@/lib/paths';
import { db, learnerOf, useSettings } from '@/storage';
import type { Settings, StoredGame } from '@/storage';
import { Button, Card, LinkButton, Select, Spinner, Tabs, Tai } from '@/ui';
import { GameList } from './GameList';
import {
  dayOf,
  dayText,
  decodePgn,
  momentText,
  moveCountOf,
  readPgnText,
  storedFromImport,
  storedFromPgn,
  tagsOf,
  type PgnText,
} from './games';
import { ImportError, clockText, fetchChesscomGames, fetchLichessGames } from './imports';
import type { ImportFailure, ImportedGame } from './imports';
import type { Notice } from './ReviewPage';
import styles from './StartTabs.module.css';
import { lastUsername, rememberUsername, type Site } from './usernames';

type Tab = 'paste' | Site | 'mine';
type Choose = (game: StoredGame) => void;

function Problem({ children }: { children: ReactNode }) {
  return (
    <div className={styles.problem} role="alert">
      {children}
    </div>
  );
}

function PasteTab({ onChoose }: { onChoose: Choose }) {
  const { lang, t } = useI18n();
  const words = t.review.paste;
  const field = useId();
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<
    Exclude<PgnText['kind'], 'one' | 'several'> | 'file' | null
  >(null);
  const [several, setSeveral] = useState<string[]>([]);

  function change(next: string) {
    setText(next);
    setProblem(null);
    setSeveral([]);
  }

  function choose(pgn: string) {
    const game = storedFromPgn(pgn, Date.now());
    if (!game) return setProblem('unreadable');
    setProblem(null);
    onChoose(game);
  }

  function read(from: string) {
    const found = readPgnText(from);
    setSeveral(found.kind === 'several' ? found.games : []);
    if (found.kind === 'one') choose(found.pgn);
    else setProblem(found.kind === 'several' ? null : found.kind);
  }

  async function open(file: File) {
    try {
      const content = decodePgn(await file.arrayBuffer(), lang);
      // A whole collection would make the text box crawl: its games are listed instead.
      setText(content.length > 100_000 ? '' : content);
      read(content);
    } catch {
      setProblem('file');
    }
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    read(text);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.label} htmlFor={field}>
        {words.label}
      </label>
      <textarea
        id={field}
        className={styles.pgn}
        rows={8}
        value={text}
        placeholder={words.placeholder}
        aria-describedby={`${field}-help`}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        onChange={(event) => change(event.target.value)}
      />
      <p className={styles.note} id={`${field}-help`}>
        {words.help}
      </p>
      {problem && <Problem>{words.errors[problem]}</Problem>}
      <div className={styles.buttons}>
        <Button type="submit" variant="primary">
          {words.submit}
        </Button>
        <Button icon={<FileUp />} onClick={() => picker.current?.click()}>
          {words.file}
        </Button>
        <input
          ref={picker}
          type="file"
          accept=".pgn,.txt,application/x-chess-pgn,text/plain"
          hidden
          aria-label={words.file}
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            event.target.value = ''; // So that the same file can be chosen again.
            if (file) void open(file);
          }}
        />
      </div>
      {several.length > 0 && (
        <>
          <p>{words.several(several.length)}</p>
          <PgnList games={several} label={t.review.tabs.paste} onChoose={choose} />
        </>
      )}
    </form>
  );
}

/** The games of one PGN text. Only their tags are read before one is chosen. */
function PgnList({
  games,
  label,
  onChoose,
}: {
  games: string[];
  label: string;
  onChoose: (pgn: string) => void;
}) {
  const { lang, t } = useI18n();
  const items = useMemo(
    () =>
      games.map((pgn, index) => {
        const { date, event, ...tags } = tagsOf(pgn);
        const known = [dayOf(date, lang), event].filter(Boolean);
        // Without a date or an event the length may be all that tells two games apart.
        const details = known.length > 0 ? known : [t.review.game.moves(moveCountOf(pgn))];
        return { id: String(index), learner: null, details, ...tags };
      }),
    [games, lang, t],
  );
  return <GameList label={label} items={items} onChoose={(index) => onChoose(games[index])} />;
}

const SITES = {
  lichess: { name: 'Lichess', fetch: fetchLichessGames },
  chesscom: { name: 'Chess.com', fetch: fetchChesscomGames },
};

type Search =
  | { is: 'idle' | 'busy' }
  | { is: 'failed'; reason: ImportFailure }
  | { is: 'found'; name: string; games: ImportedGame[] };

function ImportTab({
  site,
  onChoose,
  onPaste,
}: {
  site: Site;
  onChoose: Choose;
  onPaste: () => void;
}) {
  const { lang, t } = useI18n();
  const words = t.review.imports;
  const field = useId();
  const [name, setName] = useState(() => lastUsername(site));
  const [search, setSearch] = useState<Search>({ is: 'idle' });
  const running = useRef<AbortController>(null);
  useEffect(() => () => running.current?.abort(), []);

  async function find(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const wanted = name.trim();
    if (!wanted) return;
    running.current?.abort();
    const stopper = (running.current = new AbortController());
    setSearch({ is: 'busy' });
    try {
      const games = await SITES[site].fetch(wanted, { signal: stopper.signal });
      if (stopper.signal.aborted) return;
      rememberUsername(site, wanted);
      setSearch({ is: 'found', name: wanted, games });
    } catch (error) {
      if (stopper.signal.aborted || isAbortError(error)) return;
      const reason = error instanceof ImportError ? error.reason : 'unreachable';
      setSearch({ is: 'failed', reason });
    }
  }

  const clock = ({ timeControl }: ImportedGame) => {
    if (!timeControl) return null;
    return timeControl.kind === 'clock'
      ? clockText(timeControl)
      : t.review.game.days(timeControl.days);
  };

  return (
    <div className={styles.form}>
      <form className={styles.form} onSubmit={(event) => void find(event)}>
        <label className={styles.label} htmlFor={field}>
          {words.username[site]}
        </label>
        <div className={styles.search}>
          <input
            id={field}
            type="text"
            value={name}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            required
            onChange={(event) => setName(event.target.value)}
          />
          <Button type="submit" variant="primary" disabled={search.is === 'busy'}>
            {words.submit}
          </Button>
        </div>
        <p className={styles.note}>{words.about[site]}</p>
      </form>
      {search.is === 'busy' && <Spinner label={words.searching} />}
      {search.is === 'failed' && (
        <Problem>
          <p>
            {words.errors[search.reason](SITES[site].name)} {words.pasteInstead}
          </p>
          <Button size="sm" onClick={onPaste}>
            {words.pasteButton}
          </Button>
        </Problem>
      )}
      {search.is === 'found' &&
        (search.games.length === 0 ? (
          <p role="status">{words.none}</p>
        ) : (
          <GameList
            key={search.games[0].id}
            label={words.listOf(search.name)}
            items={search.games.map((game) => ({
              ...game,
              details: [dayText(new Date(game.playedAt), lang), clock(game)],
            }))}
            onChoose={(index) => onChoose(storedFromImport(search.games[index], Date.now()))}
          />
        ))}
    </div>
  );
}

/** The games kept in this browser: those played here and those reviewed before. */
function MyGamesTab({ shown, onChoose }: { shown: boolean; onChoose: Choose }) {
  const { lang, t } = useI18n();
  const words = t.review.mine;
  const [games, setGames] = useState<StoredGame[] | null>(null);
  // Read each time the tab comes into view: a review that was just made has added a game.
  useEffect(() => {
    if (!shown) return;
    let current = true;
    void db.games.list().then((list) => {
      if (current) setGames(list);
    });
    return () => {
      current = false;
    };
  }, [shown]);

  const items = useMemo(
    () =>
      (games ?? []).map((game) => {
        const day = dayOf(tagsOf(game.pgn).date, lang);
        // Games pasted without a date often have no names either: the time and the length
        // tell them apart.
        const known = day
          ? [day]
          : [
              words.added(momentText(new Date(game.createdAt), lang)),
              t.review.game.moves(moveCountOf(game.pgn)),
            ];
        return {
          ...game,
          learner: learnerOf(game),
          details: [...known, words.source[game.source]],
        };
      }),
    [games, lang, words, t],
  );

  if (!games) return <Spinner />;
  if (games.length === 0) {
    return (
      <div className={styles.empty}>
        <Tai mood="thinking" className={styles.tai} />
        <div>
          <p>{words.empty}</p>
          <LinkButton href={localePath(lang, 'play')} icon={<Swords />}>
            {words.play}
          </LinkButton>
        </div>
      </div>
    );
  }
  return <GameList label={words.name} items={items} onChoose={(index) => onChoose(games[index])} />;
}

const TABS: Tab[] = ['mine', 'paste', 'lichess', 'chesscom'];
const DEPTHS: Settings['reviewDepth'][] = ['fast', 'standard', 'deep'];

export function StartTabs({
  visible,
  notice,
  onChoose,
}: {
  /** False while a game is shown in place of the tabs. */
  visible: boolean;
  /** Why the game that was asked for is not shown. */
  notice?: Notice;
  onChoose: Choose;
}) {
  const { t } = useI18n();
  const words = t.review;
  const [{ reviewDepth }, updateSettings] = useSettings();
  // Whoever has games here finds them first. Until that is known no panel is seen.
  const [chosen, setTab] = useState<Tab | null>(null);
  useEffect(() => {
    void db.games
      .list()
      .then((games) => setTab((before) => before ?? (games.length > 0 ? 'mine' : 'paste')));
  }, []);
  const tab = chosen ?? 'paste';
  const top = useRef<HTMLDivElement>(null);
  // A game chosen far down a list may turn out to be unreadable: that is said at the top.
  useEffect(() => {
    if (notice) top.current?.scrollIntoView({ block: 'nearest' });
  }, [notice]);

  const panel = (id: Tab, content: ReactNode) => (
    <div role="tabpanel" aria-label={words.tabs[id]} hidden={tab !== id} data-tab={id}>
      {content}
    </div>
  );

  return (
    <div className={`container narrow ${styles.start}`}>
      <div className={styles.intro} ref={top}>
        <h1 tabIndex={-1}>{words.title}</h1>
        <p className={styles.lead}>{words.lead}</p>
        {notice && <Problem>{words.notices[notice]}</Problem>}
      </div>
      <Card padded={false}>
        <Tabs
          tabs={TABS.map((id) => ({ id, label: words.tabs[id] }))}
          active={tab}
          onChange={(id) => setTab(id as Tab)}
        />
        <div className={styles.panels} data-pending={chosen === null ? '' : undefined}>
          {panel('paste', <PasteTab onChoose={onChoose} />)}
          {(['lichess', 'chesscom'] as const).map((site) => (
            <div key={site}>
              {panel(
                site,
                <ImportTab site={site} onChoose={onChoose} onPaste={() => setTab('paste')} />,
              )}
            </div>
          ))}
          {panel('mine', <MyGamesTab shown={visible && tab === 'mine'} onChoose={onChoose} />)}
        </div>
      </Card>
      <div className={styles.depth}>
        <Select
          label={words.depth.label}
          value={reviewDepth}
          options={DEPTHS.map((value) => ({ value, label: words.depth[value] }))}
          onChange={(value) => updateSettings({ reviewDepth: value })}
        />
        <p className={styles.note}>{words.depth.hint}</p>
      </div>
    </div>
  );
}
