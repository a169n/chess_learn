import { useI18n } from '@/i18n/react';
import styles from './Spinner.module.css';

export interface SpinnerProps {
  /** Diameter in pixels. Default 20. */
  size?: number;
  /** Text shown beside the spinner. Without it the spinner says "Loading…" to screen readers only. */
  label?: string;
}

/** A turning ring that says something is in progress. It takes the colour of the text around it. */
export function Spinner({ size = 20, label }: SpinnerProps) {
  const { t } = useI18n();

  return (
    <span role="status" className={styles.spinner}>
      <svg
        className={styles.ring}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle className={styles.track} cx="12" cy="12" r="9" strokeWidth="3" />
        <path
          className={styles.arc}
          d="M12 3a9 9 0 0 1 9 9"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {label ? (
        <span className={styles.label}>{label}</span>
      ) : (
        <span className={styles.hidden}>{t.common.loading}</span>
      )}
    </span>
  );
}
