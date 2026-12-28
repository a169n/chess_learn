// How often Tai asked "Are you sure?" in a game against the computer, and how many moves were taken
// back then: the review does not know those, and its figures are better for them.
import { useI18n } from '@/i18n/react';
import type { StoredGame } from '@/storage';

export function AskedLine({ game, className }: { game: StoredGame; className?: string }) {
  const { t } = useI18n();
  const asked: unknown = game.meta?.sure;
  if (!Array.isArray(asked) || asked.length === 0) return null;
  const back = asked.filter((each) => each?.back === true).length;
  return (
    <p className={className} data-testid="asked">
      {t.sure.review(asked.length, back)}
    </p>
  );
}
