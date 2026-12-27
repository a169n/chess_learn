// The learner's rank over the list of themes: its picture, how far the next one is, and where all
// of them are explained.
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import { rankImage, rankOf } from '@/lib/ranks';
import { ProgressBar } from '@/ui';
import styles from './RankCard.module.css';

/** `solved` is null until the learner's figures have been read: the card keeps its place. */
export function RankCard({ solved }: { solved: number | null }) {
  const { lang, t } = useI18n();
  const { rank: words, ranks } = t.brand;
  const { rank, next, left, way } = rankOf(solved ?? 0);
  const { name, years } = ranks[rank];
  const ahead = next ? words.next(ranks[next].name, left) : words.last;
  return (
    <section
      className={styles.card}
      aria-label={words.title}
      data-pending={solved === null || undefined}
      data-testid="rank"
    >
      <img className={styles.picture} src={rankImage(rank)} alt="" width="72" height="72" />
      <div className={styles.words}>
        <p className={styles.title}>{words.title}</p>
        <p className={styles.name}>
          <strong>{name}</strong>, {years}
        </p>
        <ProgressBar value={way} aria-label={ahead} />
        <p className={styles.small}>
          <span>{ahead}</span>
          <a href={`${localePath(lang, 'about')}#ranks`}>{words.more}</a>
        </p>
      </div>
    </section>
  );
}
