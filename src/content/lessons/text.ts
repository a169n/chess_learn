// How a lesson text is shown. A text is plain words with two marks an author may type:
// **bold** around a term and a blank line between paragraphs. The lesson player draws
// the runs this file returns; it never puts a text into the page as HTML.
//
// The player imports this file itself ('@/content/lessons/text'): it is small and
// brings no lesson with it, where './index' brings them all.
import type { Lang } from '@/i18n/config';
import { typeset } from '@/lib/typography';
import type { Text } from './schema';

/**
 * A lesson text in the language of the page. A text without its Kazakh is shown in Russian
 * (`missingTexts` in missing.ts lists them).
 */
export function textIn(text: Text, lang: Lang): string {
  return text[lang] ?? text.ru;
}

/** A stretch of text that is all bold or all plain. */
export interface TextRun {
  text: string;
  bold: boolean;
}

const BOLD_MARK = '**';

/** The end of one line, then one or more lines with nothing or only spaces in them. */
const BLANK_LINES = /\n(?:[ \t]*\n)+/;

/**
 * The runs of one paragraph, already on one line. Every second piece between the marks
 * is bold, as long as a mark closes it: a mark without a partner is dropped and what
 * follows it stays plain.
 */
function parseParagraph(line: string, lang: Lang): TextRun[] {
  const pieces = line.split(BOLD_MARK);
  // The typography of a language looks at whole words, so it is applied to the paragraph with the
  // marks taken out and the result is cut into the same pieces again: it changes single
  // characters and never the length.
  const whole = pieces.join('');
  const shown = typeset(whole, lang);

  const runs: TextRun[] = [];
  let start = 0;
  pieces.forEach((piece, index) => {
    const text = shown.slice(start, start + piece.length);
    start += piece.length;
    if (text === '') return;
    const bold = index % 2 === 1 && index < pieces.length - 1;
    const last = runs.at(-1);
    if (last && last.bold === bold) last.text += text;
    else runs.push({ text, bold });
  });
  return runs;
}

/**
 * The paragraphs of a text as its author typed them, bold marks included, each on one
 * line. Paragraphs are parted by blank lines. Inside a paragraph a line break counts as
 * a space, and so does the indentation of a text that was typed over several lines.
 */
export function paragraphsOf(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split(BLANK_LINES)
    .map((block) => block.replace(/[ \t\n]+/g, ' ').trim())
    .filter((line) => line !== '');
}

/**
 * A lesson text as paragraphs of runs, ready to be drawn: one `<p>` for each paragraph,
 * one `<strong>` for each bold run.
 *
 * Russian and Kazakh text goes through `typeset`, so that no line ends with a one-letter
 * Russian word or starts with a dash; English is left as written.
 */
export function parseText(text: string, lang: Lang): TextRun[][] {
  return paragraphsOf(text)
    .map((line) => parseParagraph(line, lang))
    .filter((runs) => runs.length > 0);
}

/**
 * A lesson text as the reader sees it, without the bold marks: its paragraphs, one on
 * each line. For places that take plain text (a page description, a label for screen
 * readers) and for counting how long a text is.
 */
export function plainText(text: string, lang: Lang): string {
  return parseText(text, lang)
    .map((runs) => runs.map((run) => run.text).join(''))
    .join('\n');
}
