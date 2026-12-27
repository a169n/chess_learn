import { Fragment } from 'react';
import type { Text } from '@/content/lessons/schema';
import { parseText } from '@/content/lessons/text';
import { useI18n } from '@/i18n/react';

/** A text of a lesson: a `<p>` for each paragraph, with its terms in bold. */
export function LessonText({ text }: { text: Text }) {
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
