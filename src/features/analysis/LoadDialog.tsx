import { CircleAlert } from 'lucide-react';
import { useId, useState } from 'react';
import {
  OpenFile,
  PgnFindings,
  SITE_NAMES,
  SitePanel,
  storedFrom,
  usePgnReader,
  type GameActions,
  type ListedGame,
  type Site,
} from '@/games';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { db } from '@/storage';
import { Button, Modal, Tabs } from '@/ui';
import { readLoadText, type LoadedText, type LoadProblem } from './load';
import styles from './LoadDialog.module.css';

/** Where a game comes from: a text or a file, or one of the two sites. */
export type LoadTab = 'text' | Site;

/** A longer text makes the box crawl: the games in it are listed instead. */
const LONG_TEXT = 100_000;

/**
 * The dialog that takes a FEN or a PGN, or a game from Chess.com or Lichess. It is there
 * while it is open, and empty each time.
 */
export function LoadDialog({
  tab,
  onTab,
  onLoad,
  onClose,
}: {
  tab: LoadTab;
  onTab: (tab: LoadTab) => void;
  /**
   * Called with the game to show and with what was left out of the text. `side` is the one
   * the learner had, where that is known.
   */
  onLoad: (loaded: LoadedText, side?: 'white' | 'black') => void;
  onClose: () => void;
}) {
  const { lang, t } = useI18n();
  const words = t.analysis.load;
  const [text, setText] = useState('');
  const [problem, setProblem] = useState<LoadProblem | null>(null);
  const { reading, readFile, readText, clear } = usePgnReader();
  const field = useId();
  const messages: Record<LoadProblem, string> = {
    empty: words.empty,
    fen: words.badFen,
    pgn: words.badPgn,
    russianLetters: words.russianLetters,
    neither: words.neither,
  };

  function load(): void {
    const result = readLoadText(text);
    if (result.ok) onLoad(result);
    else setProblem(result.problem);
  }

  function openOnBoard({ pgn, learner }: ListedGame): void {
    const result = readLoadText(pgn);
    if (!result.ok) return setProblem(result.problem);
    onLoad(result, learner ? (learner === 'w' ? 'white' : 'black') : undefined);
  }

  /** The review page finds the game among the saved ones, by its id in the address. */
  async function openInReview(game: ListedGame): Promise<void> {
    const stored = storedFrom(game, Date.now());
    if (!stored) return setProblem('pgn');
    // A game that is saved already keeps what is known about it.
    if (!(await db.games.get(stored.id))) await db.games.put(stored);
    const address = `${localePath(lang, 'review')}?game=${encodeURIComponent(stored.id)}`;
    window.location.assign(address);
  }

  const actions: GameActions<ListedGame> = {
    main: 'board',
    onBoard: openOnBoard,
    onReview: (game) => void openInReview(game),
  };

  /** One game needs no list to choose it from. */
  async function take(found: Promise<ListedGame[] | null>): Promise<void> {
    setProblem(null);
    const games = await found;
    if (games?.length === 1) openOnBoard(games[0]);
  }

  const tabs: { id: LoadTab; label: string }[] = [
    { id: 'text', label: t.games.loadTab },
    { id: 'chesscom', label: SITE_NAMES.chesscom },
    { id: 'lichess', label: SITE_NAMES.lichess },
  ];
  function choose(next: string): void {
    setProblem(null);
    onTab(next as LoadTab);
  }

  const said = problem && (
    <p className={styles.problem} role="alert">
      <CircleAlert size={20} aria-hidden="true" />
      <span>{messages[problem]}</span>
    </p>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={words.title}
      // The panels of the sites have their own buttons, and a low window no room for more.
      actions={
        tab === 'text' ? (
          <>
            <Button onClick={onClose}>{t.common.actions.cancel}</Button>
            <Button variant="primary" onClick={load}>
              {t.analysis.actions.load}
            </Button>
          </>
        ) : null
      }
    >
      <Tabs tabs={tabs} active={tab} onChange={choose} />
      <div
        className={styles.form}
        role="tabpanel"
        aria-label={t.games.loadTab}
        hidden={tab !== 'text'}
      >
        <p id={`${field}-help`}>{words.help}</p>
        <label className={styles.label} htmlFor={field}>
          {words.label}
        </label>
        <textarea
          id={field}
          className={styles.text}
          rows={7}
          value={text}
          autoFocus={tab === 'text'}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-describedby={`${field}-help`}
          aria-invalid={problem !== null}
          onPaste={(event) => {
            const content = event.clipboardData.getData('text');
            if (content.length <= LONG_TEXT) return;
            event.preventDefault();
            setText('');
            void take(readText(content));
          }}
          onChange={(event) => {
            setText(event.target.value);
            setProblem(null);
            clear();
          }}
          onKeyDown={(event) => {
            // Enter begins a new line in a game; with Ctrl or Cmd it loads.
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) load();
          }}
        />
        {said}
        <OpenFile label={t.games.openFile} onFile={(file) => void take(readFile(file))} />
        <PgnFindings reading={reading} actions={actions} />
      </div>
      {(['chesscom', 'lichess'] as const).map((site) => (
        <div
          key={site}
          className={styles.site}
          role="tabpanel"
          aria-label={SITE_NAMES[site]}
          hidden={tab !== site}
        >
          {said}
          <SitePanel site={site} actions={actions} onPaste={() => choose('text')} />
        </div>
      ))}
    </Modal>
  );
}
