// The coach, pleased, beside the words on a brilliant move. This is the only place of the review
// that draws the coach: whoever moves or renames the picture changes it here.
import { Coach } from '@/features/puzzles/Coach';
import styles from './Glad.module.css';

export function Glad() {
  return (
    <span className={styles.glad} aria-hidden="true">
      <Coach mood="pleased" />
    </span>
  );
}
