import { describe, expect, test } from 'vitest';
import { parseText, plainText, textIn } from './text';

describe('parseText', () => {
  test('splits a text into paragraphs at blank lines and into runs at **bold**', () => {
    expect(parseText('A **rook** moves in straight lines.\n\nIt cannot jump.', 'en')).toEqual([
      [
        { text: 'A ', bold: false },
        { text: 'rook', bold: true },
        { text: ' moves in straight lines.', bold: false },
      ],
      [{ text: 'It cannot jump.', bold: false }],
    ]);
  });

  test('a single line break counts as a space, and Russian short words are tied', () => {
    expect(parseText('Ладья ходит\nв любую сторону.', 'ru')).toEqual([
      [{ text: 'Ладья ходит в\u00A0любую сторону.', bold: false }],
    ]);
  });

  test('English is left as written', () => {
    expect(parseText('A rook.', 'en')).toEqual([[{ text: 'A rook.', bold: false }]]);
    expect(parseText('A rook — a tower. I see a rook.', 'en')).toEqual([
      [{ text: 'A rook — a tower. I see a rook.', bold: false }],
    ]);
  });

  test('gives nothing for a text without words', () => {
    expect(parseText('', 'en')).toEqual([]);
    expect(parseText('  \n\n \n ', 'ru')).toEqual([]);
  });

  test('lines with only spaces in them part paragraphs too, however many there are', () => {
    expect(parseText('One.\n  \n\n\t\nTwo.\n\n\n\nThree.', 'en')).toEqual([
      [{ text: 'One.', bold: false }],
      [{ text: 'Two.', bold: false }],
      [{ text: 'Three.', bold: false }],
    ]);
  });

  test('reads line ends as Windows writes them', () => {
    expect(parseText('One\r\nline.\r\n\r\nTwo.', 'en')).toEqual([
      [{ text: 'One line.', bold: false }],
      [{ text: 'Two.', bold: false }],
    ]);
  });

  test('takes the indentation of a text typed over several lines for one space', () => {
    const typed = `
      The rook moves
      in straight lines.

      It cannot jump.
    `;
    expect(parseText(typed, 'en')).toEqual([
      [{ text: 'The rook moves in straight lines.', bold: false }],
      [{ text: 'It cannot jump.', bold: false }],
    ]);
  });

  test('bold may open or close a paragraph, come twice and run over a line break', () => {
    expect(parseText('**Check** is not **mate**', 'en')).toEqual([
      [
        { text: 'Check', bold: true },
        { text: ' is not ', bold: false },
        { text: 'mate', bold: true },
      ],
    ]);
    expect(parseText('**straight\nlines**', 'en')).toEqual([
      [{ text: 'straight lines', bold: true }],
    ]);
  });

  test('never gives an empty run', () => {
    expect(parseText('a **** b', 'en')).toEqual([[{ text: 'a  b', bold: false }]]);
    expect(parseText('**a****b**', 'en')).toEqual([[{ text: 'ab', bold: true }]]);
  });

  test('a ** without a partner is dropped and makes nothing bold', () => {
    expect(parseText('a **b', 'en')).toEqual([[{ text: 'a b', bold: false }]]);
    expect(parseText('a **b** c **d', 'en')).toEqual([
      [
        { text: 'a ', bold: false },
        { text: 'b', bold: true },
        { text: ' c d', bold: false },
      ],
    ]);
    // Bold does not run from one paragraph into the next.
    expect(parseText('a **b\n\nc** d', 'en')).toEqual([
      [{ text: 'a b', bold: false }],
      [{ text: 'c d', bold: false }],
    ]);
  });

  test('ties Russian short words and dashes across the edge of a bold run', () => {
    expect(parseText('ход **в** центр', 'ru')).toEqual([
      [
        { text: 'ход ', bold: false },
        { text: 'в', bold: true },
        { text: '\u00A0центр', bold: false },
      ],
    ]);
    expect(parseText('**Ладья** — тяжёлая фигура, и **слон** ей не ровня.', 'ru')).toEqual([
      [
        { text: 'Ладья', bold: true },
        { text: '\u00A0— тяжёлая фигура, и\u00A0', bold: false },
        { text: 'слон', bold: true },
        { text: ' ей не ровня.', bold: false },
      ],
    ]);
  });

  test('keeps a no-break space that is in the text already', () => {
    expect(parseText('в\u00A0центре\nдоски', 'ru')).toEqual([
      [{ text: 'в\u00A0центре доски', bold: false }],
    ]);
  });
});

describe('plainText', () => {
  test('is the text as the reader sees it: no bold marks, one line for each paragraph', () => {
    expect(plainText('A **rook** moves\nin straight lines.\n\nIt cannot jump.', 'en')).toBe(
      'A rook moves in straight lines.\nIt cannot jump.',
    );
  });

  test('ties Russian short words as parseText does', () => {
    expect(plainText('Ладья ходит **в** любую сторону.', 'ru')).toBe(
      'Ладья ходит в\u00A0любую сторону.',
    );
  });

  test('is empty for a text without words', () => {
    expect(plainText(' \n ', 'en')).toBe('');
  });
});

describe('Kazakh', () => {
  test('textIn gives the language asked for, and Russian where there is no Kazakh yet', () => {
    expect(textIn({ en: 'Rook', ru: 'Ладья', kk: 'Тура' }, 'kk')).toBe('Тура');
    expect(textIn({ en: 'Rook', ru: 'Ладья' }, 'kk')).toBe('Ладья');
    expect(textIn({ en: 'Rook', ru: 'Ладья' }, 'en')).toBe('Rook');
  });

  test('a dash is tied to the word before it, and nothing else is', () => {
    expect(plainText('Мат — ойынның с мақсаты', 'kk')).toBe('Мат\u00A0— ойынның с мақсаты');
  });
});
