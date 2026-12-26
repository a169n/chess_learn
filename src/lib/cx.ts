/**
 * Joins class names, leaving out everything that is not one:
 * `cx(styles.tab, active && styles.active, className)`.
 */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
