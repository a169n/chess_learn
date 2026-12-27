import { useId, type ReactNode } from 'react';
import styles from './Choices.module.css';

export interface ChoicesProps<T extends string> {
  /** What is chosen: the name of the group. */
  legend: string;
  value: T;
  options: { value: T; label: string; picture: ReactNode }[];
  onChange: (value: T) => void;
}

/**
 * One choice of a few, each with a picture and its name. They are the browser's own radio
 * buttons, so the arrow keys move between them; what is seen is the picture.
 */
export function Choices<T extends string>({ legend, value, options, onChange }: ChoicesProps<T>) {
  const name = useId();
  const legendId = useId();
  return (
    <div role="radiogroup" aria-labelledby={legendId}>
      <p id={legendId}>{legend}</p>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.face}>
              {option.picture}
              <span className={styles.name}>{option.label}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
