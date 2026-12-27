import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { MoveText } from './MoveText';

afterEach(() => {
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

function renderMove(san: string) {
  const { container } = render(
    <p>
      <MoveText san={san} />
    </p>,
  );
  const text = container.querySelector('p')!;
  return {
    /** The move as text: what a screen reader says and what is copied. */
    written: () => text.textContent,
    /** The file names of the pictures in it, in their order. */
    pictures: () =>
      Array.from(text.querySelectorAll('img')).map((image) =>
        image.getAttribute('src')?.replace(/^.*\//, ''),
      ),
    /** The text that is on the screen as text: everything but what is hidden behind a picture. */
    shown: () =>
      Array.from(text.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
        .join(''),
    text,
  };
}

describe('MoveText', () => {
  test.each([
    ['Nf3', 'Nf3'],
    ['exd5', 'exd5'],
    ['O-O', 'O-O'],
    ['a8=Q+', 'a8=Q+'],
  ])('writes %s as %s in Latin letters, without a picture', (san, text) => {
    updateSettings({ notation: 'latin' });
    const move = renderMove(san);

    expect(move.written()).toBe(text);
    expect(move.pictures()).toEqual([]);
  });

  test.each([
    ['Nf3', 'Кf3'],
    ['Kxe2', 'Кр:e2'],
    ['O-O-O', '0-0-0'],
    ['a8=Q+', 'a8=Ф+'],
  ])('writes %s as %s in Russian letters, without a picture', (san, text) => {
    updateSettings({ notation: 'russian' });
    const move = renderMove(san);

    expect(move.written()).toBe(text);
    expect(move.pictures()).toEqual([]);
  });

  test.each([
    ['Nf3', '♘f3', 'f3', ['wN.svg']],
    ['Bxc6+', '♗xc6+', 'xc6+', ['wB.svg']],
    ['Qh4#', '♕h4#', 'h4#', ['wQ.svg']],
    ['Rad1', '♖ad1', 'ad1', ['wR.svg']],
    ['Kg2', '♔g2', 'g2', ['wK.svg']],
    ['a8=Q+', 'a8=♕+', 'a8=+', ['wQ.svg']],
    ['exd8=N', 'exd8=♘', 'exd8=', ['wN.svg']],
  ])(
    'draws the piece of %s: the text is %s, of which %s shows beside the picture',
    (san, text, shown, pictures) => {
      // Figurines are the default setting.
      const move = renderMove(san);

      expect(move.written()).toBe(text);
      expect(move.shown()).toBe(shown);
      expect(move.pictures()).toEqual(pictures);
    },
  );

  test.each(['e4', 'exd5', 'O-O', 'O-O-O+'])(
    'a move without a piece letter, %s, has no picture',
    (san) => {
      const move = renderMove(san);

      expect(move.written()).toBe(san);
      expect(move.pictures()).toEqual([]);
    },
  );

  test('the figurine character is there for screen readers and for copying, not for the eye', () => {
    const { text } = renderMove('Nf3');

    const hidden = text.querySelector('.visually-hidden');
    expect(hidden).toHaveTextContent('♘');
    // The picture says nothing itself: the character beside it does.
    expect(text.querySelector('img')).toHaveAttribute('alt', '');
  });

  test('draws the figurine in the piece set of the settings', () => {
    updateSettings({ pieceSet: 'classic' });
    const { text, written } = renderMove('Nf3');

    expect(text.querySelector('img')).toBeNull();
    expect(text.querySelector('svg')).not.toBeNull();
    expect(written()).toBe('♘f3');
  });

  test('follows the settings when they change', () => {
    const move = renderMove('Nf3');
    expect(move.pictures()).toEqual(['wN.svg']);

    act(() => updateSettings({ notation: 'russian' }));

    expect(move.written()).toBe('Кf3');
    expect(move.pictures()).toEqual([]);
  });
});
