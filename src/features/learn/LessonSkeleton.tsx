import { BoardLayout } from '@/board';
import styles from './LessonSkeleton.module.css';

/**
 * The place of a lesson while its script and its saved progress are on their way: a board
 * and a panel of the size they will have, so that nothing moves when they come. It is also
 * drawn into the page when the site is built.
 */
export function LessonSkeleton() {
  return (
    <div aria-hidden="true">
      <BoardLayout
        board={<div className={styles.board} />}
        side={<div className={styles.panel} />}
      />
    </div>
  );
}
