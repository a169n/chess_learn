import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { getDict } from '@/i18n';
import { I18nProvider } from '@/i18n/react';
import type { StoredGame } from '@/storage';
import { AskedLine } from './AskedLine';

const show = (meta?: StoredGame['meta']) =>
  render(
    <I18nProvider lang="en">
      <AskedLine game={{ meta } as StoredGame} />
    </I18nProvider>,
  );
const words = getDict('en').sure;

test('the review says how often Tai asked, and that the moves taken back are not in it', () => {
  show({ sure: [{ back: true }, { back: false }, { back: true }] });
  expect(screen.getByTestId('asked')).toHaveTextContent(words.review(3, 2));
});

test('of a game without questions it says nothing', () => {
  for (const meta of [undefined, { level: 1 }, { sure: [] }, { sure: 'x' }]) show(meta);
  expect(screen.queryByTestId('asked')).toBeNull();
});
