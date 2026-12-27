import { BoardLayout } from '@/board';
import styles from './Panel.module.css';

/** The place of an opening while its script is on its way: a board and a panel of the same size. */
export function OpeningSkeleton() {
  return (
    <div aria-hidden="true">
      <BoardLayout
        board={<div className={styles.emptyBoard} />}
        side={<div className={styles.panel} />}
      />
    </div>
  );
}
