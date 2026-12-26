import type { ButtonHTMLAttributes, Ref } from 'react';
import { cx } from '@/lib/cx';
import styles from './IconButton.module.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** What the button does. It becomes the accessible name and the tooltip. */
  label: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A square button that shows only an icon: `<IconButton label="Flip board"><Repeat /></IconButton>`.
 * The icon is drawn 20px wide. For a toggle, pass `aria-pressed`.
 */
export function IconButton({
  label,
  type = 'button',
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(styles.iconButton, className)}
      {...rest}
    >
      {children}
    </button>
  );
}
