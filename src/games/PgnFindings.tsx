// What came of a file or a text: it is still being read, it is no game, or the list of the
// games in it.
import { useI18n } from '@/i18n/react';
import { Spinner } from '@/ui';
import type { GameActions } from './GameList';
import { LeftOut } from './LeftOut';
import type { ListedGame } from './listed';
import { ListedGames } from './ListedGames';
import { Problem } from './Problem';
import styles from './SitePanel.module.css';
import type { PgnReading } from './usePgnReader';

export function PgnFindings({
  reading,
  actions,
}: {
  reading: PgnReading;
  actions: GameActions<ListedGame>;
}) {
  const { t } = useI18n();
  if (reading.is === 'empty') return null;
  if (reading.is === 'busy') return <Spinner label={t.games.reading} />;
  if (reading.is === 'problem') {
    const words = { ...t.review.paste.errors, ...t.games.noGames };
    return <Problem>{words[reading.problem]}</Problem>;
  }
  const label = t.games.inFile(reading.learner ?? '', reading.games.length);
  return (
    <>
      <p className={styles.heading} role="status">
        {label}
      </p>
      <ListedGames
        key={reading.games[0].id + reading.games.length}
        games={reading.games}
        label={label}
        actions={actions}
      />
      <LeftOut others={reading.others} />
    </>
  );
}
