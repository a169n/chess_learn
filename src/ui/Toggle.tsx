import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Toggle.module.css';

export interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
}

/**
 * An on/off switch with its label. In a column it takes the full width, with the label
 * at the left and the switch at the right; in a row it is as wide as its content.
 */
export function Toggle({ checked, onChange, label, disabled = false }: ToggleProps) {
  return (
    <label className={cx(styles.toggle, disabled && styles.disabled)}>
      <span className={styles.label}>{label}</span>
      <span className={styles.control}>
        <input
          type="checkbox"
          role="switch"
          className={styles.input}
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb} />
        </span>
      </span>
    </label>
  );
}
