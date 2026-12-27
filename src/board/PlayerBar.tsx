// The bar above or below the board that says who plays that side: a chip in the colour
// of the side, the name, and how far ahead in material the side is.
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import styles from './PlayerBar.module.css';

export interface PlayerBarProps {
  name: string;
  /** Stands after the name and is never cut off. */
  rating?: string;
  /** The side the player has. */
  color: 'white' | 'black';
  /**
   * How many points of material the player is ahead (`materialBalance` gives White's
   * lead; Black's is its negative). Shown as '+3' when it is above zero.
   */
  advantage?: number;
  /** Whether it is this player's move: the bar then stands out. Default false. */
  active?: boolean;
}

/**
 * One player's bar. A screen with a board puts one into the `above` slot of `BoardLayout`
 * and one into `below`, the player at the bottom of the board below it.
 */
export function PlayerBar({ name, rating, color, advantage = 0, active = false }: PlayerBarProps) {
  const { t } = useI18n();

  return (
    <div className={cx(styles.bar, active && styles.active)}>
      <span
        className={cx(styles.chip, styles[color])}
        role="img"
        aria-label={t.board.player[color]}
      />
      <span className={styles.name}>{name}</span>
      {rating && <span className={styles.rating}>({rating})</span>}
      {active && <span className="visually-hidden">{t.board.player.toMove}</span>}
      {advantage > 0 && (
        <span className={styles.advantage}>
          <span aria-hidden="true">+{advantage}</span>
          <span className="visually-hidden">{t.board.player.advantage(advantage)}</span>
        </span>
      )}
    </div>
  );
}
