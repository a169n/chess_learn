// The texts of the section: those of an opening, and sentences of the dictionary with moves in them.
import { Fragment, type ReactNode } from 'react';
import { MoveText } from '@/board';
import { parseText } from '@/content/lessons/text';
import type { OpeningText } from '@/content/openings/schema';
import { useI18n } from '@/i18n/react';
import { typeset } from '@/lib/typography';
import styles from './Prose.module.css';

/** A text of an opening, a `<p>` for each paragraph. */
export function Prose({ text }: { text: OpeningText }) {
  const { lang } = useI18n();
  return parseText(text[lang], lang).map((runs, index) => (
    <p key={index}>
      {runs.map((run, place) =>
        run.bold ? (
          <strong key={place}>{run.text}</strong>
        ) : (
          <Fragment key={place}>{run.text}</Fragment>
        ),
      )}
    </p>
  ));
}

/** A sentence in which {move} and {reply} stand for moves, given in SAN. */
export function Sentence({
  text,
  name = '',
  ...moves
}: {
  text: string;
  move?: string;
  reply?: string;
  /** What stands for {name}: words, not a move. */
  name?: string;
}): ReactNode {
  const { lang } = useI18n();
  return typeset(text.replace('{name}', name), lang)
    .split(/\{(move|reply)\}/)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      const san = moves[part as 'move' | 'reply'];
      return san ? (
        <strong key={index} className={styles.move}>
          <MoveText san={san} />
        </strong>
      ) : null;
    });
}
