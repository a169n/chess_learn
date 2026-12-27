import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import type { Label } from '@/chess';
import { AppShell } from '@/ui';
import { LabelBadge } from './LabelBadge';

// The table of labels in section 5.4 of the design document: the colour of each label, and
// its name in English and in Russian.
const TABLE: [label: Label, color: string, english: string, russian: string][] = [
  ['superb', '#0fc4b4', 'Superb', 'Блестящий ход'],
  ['strong', '#3489ec', 'Strong', 'Сильный ход'],
  ['best', '#63b52f', 'Best', 'Лучший ход'],
  ['excellent', '#63b52f', 'Excellent', 'Отличный ход'],
  ['good', '#8fc451', 'Good', 'Хороший ход'],
  ['theory', '#c28e54', 'Theory', 'Теория'],
  ['forced', '#7f91a7', 'Forced', 'Единственный ход'],
  ['inaccuracy', '#fcc419', 'Inaccuracy', 'Неточность'],
  ['mistake', '#f98b1c', 'Mistake', 'Ошибка'],
  ['blunder', '#ea2f2c', 'Blunder', 'Зевок'],
  ['missed', '#fa7260', 'Missed chance', 'Упущенная возможность'],
];

function renderBadge(label: Label, lang: 'en' | 'ru' = 'en', size?: number) {
  return render(
    <AppShell lang={lang}>
      <LabelBadge label={label} size={size} />
    </AppShell>,
  );
}

describe('LabelBadge', () => {
  // A brilliant move has a gem in place of the disc.
  const discs = TABLE.filter(([label]) => label !== 'superb');

  test.each(discs)('%s: a sign on %s, named "%s"', (label, color, english) => {
    renderBadge(label);

    const badge = screen.getByRole('img', { name: english });
    // A drawing, not a letter: it looks the same with every font.
    expect(badge.textContent).toBe('');
    expect(badge.querySelector('path')).not.toBeNull();
    expect(badge).toHaveStyle({ backgroundColor: color });
  });

  test.each(TABLE)('%s has its Russian name on a Russian page', (label, ...rest) => {
    renderBadge(label, 'ru');

    expect(screen.getByRole('img', { name: rest[2] })).toBeInTheDocument();
  });

  test('superb is a gem in its colour, and gleams only where it is told to', () => {
    const { container, unmount } = renderBadge('superb');
    const badge = screen.getByRole('img', { name: 'Superb' });
    expect(badge).toHaveAttribute('data-shape', 'gem');
    expect(badge.querySelector('path[fill="#0fc4b4"]')).not.toBeNull();
    expect(container.querySelector('clipPath')).toBeNull();
    unmount();

    const gleaming = render(
      <AppShell lang="en">
        <LabelBadge label="superb" gleams />
      </AppShell>,
    );
    expect(gleaming.container.querySelector('clipPath')).not.toBeNull();
  });

  test('no two labels have the same sign', () => {
    const signs = TABLE.map(([label]) => {
      const { container, unmount } = renderBadge(label);
      const drawn = [...container.querySelectorAll('path')].map((path) => path.getAttribute('d'));
      unmount();
      return drawn.join();
    });
    expect(new Set(signs).size).toBe(TABLE.length);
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
