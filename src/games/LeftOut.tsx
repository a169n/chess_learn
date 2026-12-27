import { useI18n } from '@/i18n/react';
import styles from './SitePanel.module.css';

/** Under a list: that it lacks the games of other variants of chess, and how many they are. */
export function LeftOut({ others }: { others: number }) {
  const { t } = useI18n();
  return others > 0 ? <p className={styles.note}>{t.games.leftOut(others)}</p> : null;
}
