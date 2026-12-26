import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Badge.module.css';

export interface BadgeProps {
  /** The colour: `ok` green, `warn` orange, `danger` red, `info` blue. Default `neutral`. */
  tone?: 'neutral' | 'ok' | 'warn' | 'danger' | 'info';
  children: ReactNode;
}

/** A small label for a state or a count: "Done", "New", "+12". */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx(styles.badge, styles[tone])}>{children}</span>;
}
