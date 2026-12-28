// The print of a hoof, its wall and the frog in the middle of it: one for each day on which its puzzle
// was solved. Heavy for the first try, light for help, small for a puzzle that was solved later than its
// day.
import { cx } from '@/lib/cx';
import type { DaySolved } from '@/storage';
import styles from './Print.module.css';

const LOOK: Record<DaySolved, string> = { c: styles.whole, s: styles.light, l: styles.late };

export function Print({ how }: { how: DaySolved }) {
  return (
    <svg className={cx(styles.print, LOOK[how])} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.600 20C4.700 18 4 15.300 4 12.700 4 7.500 7.400 4 12 4s8 3.500 8 8.700c0 2.600-.7 5.300-2.600 7.300" />
      <path className={styles.frog} d="M12 10.400l2.200 8.800H9.800z" />
    </svg>
  );
}
