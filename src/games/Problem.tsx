import type { ReactNode } from 'react';
import styles from './SitePanel.module.css';

/** What went wrong, in plain words, with a red edge. */
export function Problem({ children }: { children: ReactNode }) {
  return (
    <div className={styles.problem} role="alert">
      {children}
    </div>
  );
}
