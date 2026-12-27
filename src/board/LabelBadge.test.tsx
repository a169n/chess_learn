import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import type { Label } from '@/chess';
import { AppShell } from '@/ui';
import { LabelBadge } from './LabelBadge';

// The table of labels in section 5.4 of the design document: the glyph and the colour of
// each label, and its name in English and in Russian.
const TABLE: [label: Label, glyph: string, color: string, english: string, russian: string][] = [
  ['superb', '!!', '#26a69a', 'Superb', 'Блестящий ход'],
  ['strong', '!', '#4f8fd0', 'Strong', 'Сильный ход'],
  ['best', '★', '#7fb347', 'Best', 'Лучший ход'],
  ['excellent', '✓', '#8fbf5a', 'Excellent', 'Отличный ход'],
  ['good', '✓', '#9bb08a', 'Good', 'Хороший ход'],
  ['theory', '', '#a98a62', 'Theory', 'Теория'],
  ['forced', '→', '#8c8a86', 'Forced', 'Единственный ход'],
  ['inaccuracy', '?!', '#e8b93a', 'Inaccuracy', 'Неточность'],
  ['mistake', '?', '#e8923a', 'Mistake', 'Ошибка'],
  ['blunder', '??', '#d64541', 'Blunder', 'Зевок'],
  ['missed', '×', '#e06c5a', 'Missed chance', 'Упущенная возможность'],
];

function renderBadge(label: Label, lang: 'en' | 'ru' = 'en', size?: number) {
  return render(
    <AppShell lang={lang}>
      <LabelBadge label={label} size={size} />
    </AppShell>,
  );
}

describe('LabelBadge', () => {
  test.each(TABLE)('%s: the glyph "%s" on %s, named "%s"', (label, glyph, color, english) => {
    renderBadge(label);

    const badge = screen.getByRole('img', { name: english });
    expect(badge.textContent).toBe(glyph);
    expect(badge).toHaveStyle({ backgroundColor: color });
  });

  test.each(TABLE)('%s has its Russian name on a Russian page', (label, ...rest) => {
    renderBadge(label, 'ru');

    expect(screen.getByRole('img', { name: rest[3] })).toBeInTheDocument();
  });

  test('theory shows a book as a drawing, not as the word', () => {
    renderBadge('theory');

    const badge = screen.getByRole('img', { name: 'Theory' });
    expect(badge.querySelector('svg')).not.toBeNull();
    expect(badge).not.toHaveTextContent('book');
  });

  test('only theory is drawn with an icon', () => {
    renderBadge('blunder');

    expect(screen.getByRole('img', { name: 'Blunder' }).querySelector('svg')).toBeNull();
  });

  test('is as large as it is asked to be', () => {
    renderBadge('best', 'en', 28);

    expect(screen.getByRole('img', { name: 'Best' }).style.getPropertyValue('--badge-size')).toBe(
      '28px',
    );
  });

  test('leaves its size to the styles when none is given', () => {
    renderBadge('best');

    // A place that sizes its badges itself, such as a square of the board, sets the
    // property on an element round the badge.
    expect(screen.getByRole('img', { name: 'Best' }).style.getPropertyValue('--badge-size')).toBe(
      '',
    );
  });
});
