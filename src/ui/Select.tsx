import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Select.module.css';

export interface SelectProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Shown at the left of the list. Without it, give the list a name with `aria-label`. */
  label?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
}

/**
 * A drop-down list of a few fixed choices, on the browser's own `<select>`. It is as wide
 * as its longest choice; where there is less room than that, the choice shown is cut short.
 */
export function Select<T extends string>({
  value,
  options,
  onChange,
  label,
  'aria-label': ariaLabel,
  disabled = false,
}: SelectProps<T>) {
  const control = (
    <span className={styles.control}>
      <select
        className={styles.select}
        value={value}
        aria-label={ariaLabel}
        disabled={disabled}
        onChange={(event) => {
          const chosen = options.find((option) => option.value === event.target.value);
          if (chosen) onChange(chosen.value);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
    </span>
  );

  if (label == null) return control;
  return (
    <label className={cx(styles.field, disabled && styles.disabled)}>
      <span className={styles.label}>{label}</span>
      {control}
    </label>
  );
}
