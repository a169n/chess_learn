import { Fragment } from 'react';
import type { Text } from '@/content/lessons/schema';
import { parseText, textIn } from '@/content/lessons/text';
import { useI18n } from '@/i18n/react';

export interface LessonTextProps {
  text: Text;
  /** Bold words in front of the first paragraph: "Correct!". */
  lead?: string;
}

/** A text of a lesson: a `<p>` for each paragraph, with its terms in bold. */
export function LessonText({ text, lead }: LessonTextProps) {
  const { lang } = useI18n();
  return parseText(textIn(text, lang), lang).map((runs, index) => (
    <p key={index}>
      {lead && index === 0 && (
        <>
          <strong>{lead}</strong>{' '}
        </>
      )}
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
