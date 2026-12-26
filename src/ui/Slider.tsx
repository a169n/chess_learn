import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Slider.module.css';

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  /** Default 1. */
  step?: number;
  onChange: (value: number) => void;
  /** Shown at the left of the slider. Without it, give the slider a name with `aria-label`. */
  label?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
}

/** A slider for a number in a range, on the browser's own range input. */
export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  'aria-label': ariaLabel,
  disabled = false,
}: SliderProps) {
  // How much of the track is filled, for the gradient that draws it.
  const share = max > min ? (value - min) / (max - min) : 0;
  const fill = `${Math.min(1, Math.max(0, share)) * 100}%`;

  const input = (
    <input
      type="range"
      className={styles.slider}
      style={{ '--fill': fill } as CSSProperties}
      value={value}
      min={min}
      max={max}
      step={step}
      aria-label={ariaLabel}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );

  if (label == null) return input;
  return (
    <label className={cx(styles.field, disabled && styles.disabled)}>
      <span className={styles.label}>{label}</span>
      {input}
    </label>
  );
}
