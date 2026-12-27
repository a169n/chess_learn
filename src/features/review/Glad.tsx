// Tai, pleased, beside the words on a brilliant move. This is the only place of the review
// that draws the coach.
import { Tai } from '@/ui';
import styles from './Glad.module.css';

export function Glad() {
  return (
    <span className={styles.glad} aria-hidden="true">
      <Tai mood="pleased" />
    </span>
  );
}
