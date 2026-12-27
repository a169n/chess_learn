// When Chess.com does not answer the page: the visitor's own browser can still open the file
// of a month there (it passes the check that stops a page of another site), and the file is
// opened here. The two are links and buttons to press; the page itself asks nobody.
import { Download } from 'lucide-react';
import { useState } from 'react';
import { monthText } from '@/i18n/format';
import { useI18n } from '@/i18n/react';
import { Button, LinkButton } from '@/ui';
import { chesscomFile } from './chesscom';
import type { GameActions } from './GameList';
import type { ListedGame } from './listed';
import { OpenFile } from './OpenFile';
import { PgnFindings } from './PgnFindings';
import { sideOf } from './shared';
import styles from './SitePanel.module.css';
import { usePgnReader } from './usePgnReader';
import { SITE_NAMES, rememberUsername, type Site } from './usernames';

export function MonthByHand({ name, actions }: { name: string; actions: GameActions<ListedGame> }) {
  const { lang, t } = useI18n();
  const words = t.games.byHand;
  const { reading, readFile } = usePgnReader();
  const [months] = useState(() => {
    const now = new Date();
    return [0, 1].map((before) => new Date(now.getFullYear(), now.getMonth() - before, 1));
  });

  async function open(file: File) {
    const games = await readFile(file, name);
    // Chess.com could not say that there is such a player; the games do.
    if (games?.some((game) => sideOf(name, game.white, game.black))) {
      rememberUsername('chesscom', name);
    }
  }

  return (
    <section className={styles.byHand}>
      <h3>{words.title}</h3>
      <ol className={styles.steps}>
        <li>
          <p>{words.download}</p>
          <div className={styles.buttons}>
            {months.map((month) => (
              <LinkButton
                key={month.getTime()}
                href={chesscomFile(name, month)}
                target="_blank"
                rel="noopener noreferrer"
                icon={<Download />}
              >
                {words.month(monthText(month, lang))}
              </LinkButton>
            ))}
          </div>
        </li>
        <li>
          <p>{words.open}</p>
          <OpenFile label={words.openButton} onFile={(file) => void open(file)} />
        </li>
      </ol>
      <PgnFindings reading={reading} actions={actions} />
    </section>
  );
}

/** How to take one game along: copied on the site or in its app, and pasted here. */
export function OneByHand({ site, onPaste }: { site: Site; onPaste: () => void }) {
  const words = useI18n().t.games.oneGame;
  return (
    <section className={styles.byHand}>
      <h3>{words.title}</h3>
      <ol className={styles.steps}>
        <li>
          <p>{words.copy(SITE_NAMES[site])}</p>
        </li>
        <li>
          <p>{words.paste}</p>
          <Button onClick={onPaste}>{words.button}</Button>
        </li>
      </ol>
    </section>
  );
}
