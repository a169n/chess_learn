import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Card.module.css';

export interface CardProps {
  /** Shown as a heading at the top of the card. */
  title?: ReactNode;
  /** Buttons or other controls at the right of the title. */
  actions?: ReactNode;
  /** Padding around the content. Default true; turn it off for lists and tables that reach the edges. */
  padded?: boolean;
  children: ReactNode;
}

/** A panel on the `--surface` colour with an optional title bar. */
export function Card({ title, actions, padded = true, children }: CardProps) {
  const hasHeader = title != null || actions != null;
  return (
    <section className={styles.card}>
      {hasHeader ? (
        <header className={styles.header}>
          {title != null ? <h2 className={styles.title}>{title}</h2> : null}
          {actions != null ? <div className={styles.actions}>{actions}</div> : null}
        </header>
      ) : null}
      <div className={cx(styles.body, padded && styles.padded)}>{children}</div>
    </section>
  );
}
