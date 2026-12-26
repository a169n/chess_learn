import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '@/lib/cx';
import styles from './Button.module.css';

interface Look {
  /** `primary` for the one main action of a screen, `danger` for destructive ones. Default `secondary`. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Default `md`. On phones every size is at least 44px high. */
  size?: 'sm' | 'md' | 'lg';
  /** An icon before the label, for example `<Lightbulb />` from lucide-react. It is sized to the text. */
  icon?: ReactNode;
  fullWidth?: boolean;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Look {
  ref?: Ref<HTMLButtonElement>;
}

export interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement>, Look {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
}

function lookClass({ variant = 'secondary', size = 'md', fullWidth = false }: Look) {
  return cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth);
}

function Icon({ icon }: { icon: ReactNode }) {
  if (!icon) return null;
  return (
    <span className={styles.icon} aria-hidden="true">
      {icon}
    </span>
  );
}

/**
 * A button with a text label. It is `type="button"` unless told otherwise, so it never
 * submits a form by accident. For a toggle, pass `aria-pressed`.
 */
export function Button({
  variant,
  size,
  icon,
  fullWidth,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(lookClass({ variant, size, fullWidth }), className)}
      {...rest}
    >
      <Icon icon={icon} />
      {children}
    </button>
  );
}

/**
 * A link that looks like a button, for actions that lead to another page:
 * `<LinkButton href={localePath(lang, 'learn')} variant="primary">…</LinkButton>`.
 * It has no state of its own, so an .astro page can use it without a client directive.
 */
export function LinkButton({
  variant,
  size,
  icon,
  fullWidth,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <a className={cx(lookClass({ variant, size, fullWidth }), className)} {...rest}>
      <Icon icon={icon} />
      {children}
    </a>
  );
}
