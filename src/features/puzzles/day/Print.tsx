// The print of a hoof: one for each day on which its puzzle was solved. Whole for the first try, an
// outline for help, small for a puzzle that was solved later than its day.
import { cx } from '@/lib/cx';
import type { DaySolved } from '@/storage';
import styles from './Print.module.css';

const LOOK: Record<DaySolved, string> = { c: styles.whole, s: styles.outline, l: styles.late };

export function Print({ how }: { how: DaySolved }) {
  return (
    <svg className={cx(styles.print, LOOK[how])} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.300C6.400 2.300 3 7.300 3 12.900c0 3.400 1.700 6.800 4.500 7.900 1.100.4 2.100-.2 2.500-1.500L12 12.400l2 6.900c.4 1.300 1.400 1.900 2.500 1.500 2.800-1.100 4.500-4.500 4.500-7.900 0-5.600-3.400-10.600-9-10.600z" />
    </svg>
  );
}
