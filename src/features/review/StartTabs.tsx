// Where a review begins: four tabs to get a game from, and how deep the engine should look.
// Whoever has games here finds them first; everybody else the way to bring them from the site
// they play on. Lichess and Chess.com are asked only when a button is pressed.
import { Download, Swords } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ClipboardEvent, ReactNode, SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  GameList,
  OpenFile,
  PgnFindings,
  Problem,
  SITE_NAMES,
  SitePanel,
  dayOf,
  dayText,
  lastUsername,
  momentText,
  moveCountOf,
  playedAt,
  storedFrom,
  tagsOf,
  usePgnReader,
  type GameActions,
  type ListedGame,
  type Site,
  type SitePanelHandle,
} from '@/games';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { waitingByGame } from '@/mistakes/plan';
import { useNow } from '@/lib/useNow';
import { db, learnerOf, useMistakes, useSettings } from '@/storage';
import type { Settings, StoredGame } from '@/storage';
import { Button, Card, LinkButton, Select, Spinner, Tabs, Tai } from '@/ui';
import type { Notice } from './ReviewPage';
import styles from './StartTabs.module.css';

type Tab = 'paste' | Site | 'mine';
/** What is done with a game: it is reviewed, or taken to the analysis board. */
export interface GameChoice {
  onReview: (game: StoredGame) => void;
  onBoard: (game: StoredGame) => void;
}

/** A longer text makes the box crawl: the games in it are listed instead. */
const LONG_TEXT = 100_000;

function PasteTab({ actions }: { actions: GameActions<ListedGame> }) {
  const { t } = useI18n();
  const words = t.review.paste;
  const field = useId();
  const [text, setText] = useState('');
  const { reading, readFile, readText, clear } = usePgnReader();

  /** One game needs no list to choose it from. */
  async function take(found: Promise<ListedGame[] | null>) {
    const games = await found;
    if (games?.length !== 1) return;
    clear();
    actions.onReview(games[0]);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void take(readText(text));
  }

  function pasted(event: ClipboardEvent<HTMLTextAreaElement>) {
    const content = event.clipboardData.getData('text');
    if (content.length <= LONG_TEXT) return;
    event.preventDefault();
    setText('');
    void take(readText(content));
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
        onPaste={pasted}
        onChange={(event) => {
          setText(event.target.value);
          clear();
        }}
      />
      <p className={styles.note} id={`${field}-help`}>
        {words.help}
      </p>
      <div className={styles.buttons}>
        <Button type="submit" variant="primary">
          {words.submit}
        </Button>
        <OpenFile label={words.file} onFile={(file) => void take(readFile(file))} />
      </div>
      <PgnFindings reading={reading} actions={actions} />
    </form>
  );
}

/** The way to the games of another site, above the saved ones. */
function MoreGames({ onSite }: { onSite: (site: Site, name: string) => void }) {
  const words = useI18n().t.games.more;
  return (
    <div className={styles.more}>
      <p>{words.text}</p>
      <div className={styles.buttons}>
        {SITES.map((site) => {
          const name = lastUsername(site);
          return (
            <Button key={site} icon={<Download />} onClick={() => onSite(site, name)}>
              {name ? words.newest(SITE_NAMES[site], name) : words.site(SITE_NAMES[site])}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

/** The games kept in this browser: those played here and those reviewed before. */
function MyGamesTab({
  shown,
  choice,
  onSite,
}: {
  shown: boolean;
  choice: GameChoice;
  onSite: (site: Site, name: string) => void;
}) {
  const { lang, t } = useI18n();
  const words = t.review.mine;
  const [games, setGames] = useState<StoredGame[] | null>(null);
  const waiting = waitingByGame(useMistakes().rows, useNow());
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
          <MoreGames onSite={onSite} />
        </div>
      </div>
    );
  }

  function details(game: StoredGame) {
    // The same day as in the list of the site: a game may have been begun days before.
    const moment = playedAt(game.pgn);
    const day =
      moment === null ? dayOf(tagsOf(game.pgn).date, lang) : dayText(new Date(moment), lang);
    // Games pasted without a date often have no names either: the time and the length
    // tell them apart.
    const known = day
      ? [day]
      : [
          words.added(momentText(new Date(game.createdAt), lang)),
          t.review.game.moves(moveCountOf(game.pgn)),
        ];
    const mistakes = waiting.get(game.id);
    return [...known, words.source[game.source], mistakes ? t.mistakes.waiting(mistakes) : null];
  }

  return (
    <div className={styles.form}>
      <MoreGames onSite={onSite} />
      <GameList
        label={words.name}
        games={games.map((game) => ({ ...game, learner: learnerOf(game) }))}
        details={details}
        actions={{ main: 'review', ...choice }}
      />
    </div>
  );
}

const SITES: Site[] = ['chesscom', 'lichess'];
const TABS: Tab[] = [...SITES, 'paste'];

/** The site whose tab the address asks for: `?from=chesscom`. */
function siteInAddress(): Site | null {
  const from = new URLSearchParams(window.location.search).get('from');
  return SITES.find((site) => site === from) ?? null;
}

const DEPTHS: Settings['reviewDepth'][] = ['fast', 'standard', 'deep'];

export function StartTabs({
  visible,
  notice,
  choice,
}: {
  /** False while a game is shown in place of the tabs. */
  visible: boolean;
  /** Why the game that was asked for is not shown. */
  notice?: Notice;
  choice: GameChoice;
}) {
  const { t } = useI18n();
  const words = t.review;
  const [{ reviewDepth }, updateSettings] = useSettings();
  // Whoever has games here finds them first. Until that is known no tab is seen: which one is
  // chosen and where "My games" stands would change before the visitor's eyes.
  const [asked] = useState(siteInAddress);
  const [chosen, setTab] = useState<Tab | null>(null);
  const [order, setOrder] = useState<Tab[]>([...TABS, 'mine']);
  const chesscom = useRef<SitePanelHandle>(null);
  const lichess = useRef<SitePanelHandle>(null);
  const pending = chosen === null;
  useEffect(() => {
    void db.games.list().then((games) => {
      if (games.length > 0) setOrder(['mine', ...TABS]);
      setTab((before) => before ?? asked ?? (games.length > 0 ? 'mine' : 'chesscom'));
    });
  }, [asked]);
  const tab = chosen ?? 'chesscom';

  // Whoever followed a link to one of the sites goes straight on to the name.
  useEffect(() => {
    if (!pending && asked) (asked === 'chesscom' ? chesscom : lichess).current?.focus();
  }, [pending, asked]);

  /** To the tab of a site; where the name is known its newest games are asked for at once. */
  function openSite(site: Site, name: string) {
    flushSync(() => setTab(site));
    const panel = (site === 'chesscom' ? chesscom : lichess).current;
    if (name) panel?.showNewest();
    else panel?.focus();
  }

  const actions: GameActions<ListedGame> = {
    main: 'review',
    onReview: (game) => take(game, choice.onReview),
    onBoard: (game) => take(game, choice.onBoard),
  };
  const [unreadable, setUnreadable] = useState(false);
  function take(game: ListedGame, then: (stored: StoredGame) => void) {
    const stored = storedFrom(game, Date.now());
    setUnreadable(!stored);
    if (stored) then(stored);
  }
  const problem = unreadable ? 'unreadable' : notice;

  const top = useRef<HTMLDivElement>(null);
  // A game chosen far down a list may turn out to be unreadable: that is said at the top.
  useEffect(() => {
    if (problem) top.current?.scrollIntoView({ block: 'nearest' });
  }, [problem]);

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
        {problem && <Problem>{words.notices[problem]}</Problem>}
      </div>
      <Card padded={false}>
        <div data-pending={pending ? '' : undefined} className={styles.tabs}>
          <Tabs
            tabs={order.map((id) => ({ id, label: words.tabs[id] }))}
            active={tab}
            onChange={(id) => setTab(id as Tab)}
          />
          <div className={styles.panels}>
            {SITES.map((site) => (
              <div key={site}>
                {panel(
                  site,
                  <SitePanel
                    ref={site === 'chesscom' ? chesscom : lichess}
                    site={site}
                    actions={actions}
                    onPaste={() => setTab('paste')}
                    withTitle
                  />,
                )}
              </div>
            ))}
            {panel('paste', <PasteTab actions={actions} />)}
            {panel(
              'mine',
              <MyGamesTab shown={visible && tab === 'mine'} choice={choice} onSite={openSite} />,
            )}
          </div>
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
