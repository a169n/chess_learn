import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { boardPieces, figurineSet, holdPieces, PIECE_CODES, PieceIcon, pieceImage } from './pieces';

test('in a line of text plain drawings of the same shapes stand for the carved pieces', () => {
  expect(figurineSet('carved')).toBe('figurines');
  expect(pieceImage('wN', 'figurines')).toBe('/pieces/figurines/wN.svg');
  expect(figurineSet('kaneo')).toBe('kaneo');
  expect(figurineSet('classic')).toBe('classic');
});

describe('pieceImage', () => {
  test('is the address of the image of a piece in its set, below the base path', () => {
    // Under Vitest the site is served from '/'.
    expect(pieceImage('wN', 'standard')).toBe('/pieces/standard/wN.svg');
    expect(pieceImage('wN', 'carved')).toBe('/pieces/carved/wN.webp');
    expect(pieceImage('bQ', 'kaneo')).toBe('/pieces/kaneo/bQ.svg');
  });
});

describe('PieceIcon', () => {
  test('draws a Kaneo piece as its image', () => {
    render(<PieceIcon piece="wN" set="kaneo" label="White knight" />);

    const image = screen.getByRole('img', { name: 'White knight' });
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveAttribute('src', '/pieces/kaneo/wN.svg');
  });

  test('keeps the browser from dragging the image away as a picture', () => {
    render(<PieceIcon piece="bR" set="kaneo" label="Black rook" />);

    expect(screen.getByRole('img', { name: 'Black rook' })).toHaveAttribute('draggable', 'false');
  });

  test('draws a classic piece as a drawing of its own, without fetching an image', () => {
    const { container } = render(<PieceIcon piece="wN" set="classic" label="White knight" />);

    const image = screen.getByRole('img', { name: 'White knight' });
    expect(image.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  test('the two colours of a classic piece are different drawings', () => {
    const white = render(<PieceIcon piece="wQ" set="classic" />).container.innerHTML;
    const black = render(<PieceIcon piece="bQ" set="classic" />).container.innerHTML;

    expect(white).toContain('<svg');
    expect(white).not.toBe(black);
  });

  test.each(['carved', 'standard', 'kaneo', 'classic'] as const)(
    'without a label a %s piece is decoration and has no name',
    (set) => {
      const { container } = render(<PieceIcon piece="bK" set={set} />);

      expect(screen.queryByRole('img')).toBeNull();
      expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    },
  );

  test('takes a class for its size', () => {
    const { container } = render(<PieceIcon piece="wP" set="kaneo" className="figurine" />);

    expect(container.firstElementChild).toHaveClass('figurine');
  });
});

// A square whose piece cannot be seen is a wrong position: "Your king is in check", and nothing
// gives check. So a piece is there from the first moment on, whatever becomes of its picture.
describe('a picture that does not come', () => {
  const drawn = () => screen.getByRole('img', { name: 'White rook' });
  const isDrawing = () => drawn().querySelector('svg') !== null;
  /** What the page asks for behind the drawing. */
  const asked = () => drawn().querySelector('img');
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  let isComplete = false;
  beforeEach(() => {
    vi.useFakeTimers();
    isComplete = false;
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockImplementation(() => isComplete);
    render(<PieceIcon piece="wR" set="carved" label="White rook" />);
  });
  afterEach(() => vi.restoreAllMocks());

  test('is waited for a moment, and nothing flickers where it comes in time', () => {
    wait(300);
    expect(isDrawing()).toBe(false);

    isComplete = true;
    fireEvent.load(drawn());
    wait(60_000);

    expect(drawn()).toHaveAttribute('src', '/pieces/carved/wR.webp');
  });

  test('is drawn while its request hangs, and shown when it comes after all', () => {
    wait(500);
    expect(isDrawing()).toBe(true);
    expect(asked()).toHaveAttribute('src', '/pieces/carved/wR.webp');
    expect(asked()).not.toBeVisible();

    fireEvent.load(asked()!);

    expect(isDrawing()).toBe(false);
    expect(drawn()).toHaveAttribute('src', '/pieces/carved/wR.webp');
  });

  test('is asked for once more: a request that hangs can hang for minutes', () => {
    wait(500);
    wait(4000);
    // Another address, or the browser would wait for the first request again.
    expect(asked()).toHaveAttribute('src', '/pieces/carved/wR.webp?1');

    fireEvent.load(asked()!);

    expect(isDrawing()).toBe(false);
    expect(drawn()).toHaveAttribute('src', '/pieces/carved/wR.webp?1');
  });

  test('is asked for a few times and not for ever', () => {
    wait(500);
    const seen = new Set<string>();
    for (let second = 0; second < 600; second++) {
      wait(1000);
      const src = asked()?.getAttribute('src');
      if (src) seen.add(src);
    }

    expect(seen.size).toBe(5);
    expect(isDrawing()).toBe(true);
  });

  test('one that failed is drawn at once and asked for again after a while', () => {
    fireEvent.error(drawn());
    expect(isDrawing()).toBe(true);
    expect(asked()).toBeNull();

    wait(4000);
    expect(asked()).toHaveAttribute('src', '/pieces/carved/wR.webp?1');
    fireEvent.load(asked()!);

    expect(isDrawing()).toBe(false);
  });

  test('and at once when the connection is back', () => {
    fireEvent.error(drawn());

    fireEvent.online(window);

    expect(asked()).toHaveAttribute('src', '/pieces/carved/wR.webp?1');
  });
});

describe('the pictures of a board', () => {
  test('are asked for all together, once, and kept', () => {
    const made: string[] = [];
    vi.stubGlobal(
      'Image',
      class {
        onerror: (() => void) | null = null;
        set src(url: string) {
          made.push(url);
          // One that did not come is asked for again the next time.
          if (url.endsWith('bN.svg')) this.onerror?.();
        }
      },
    );

    holdPieces('kaneo');
    holdPieces('kaneo');
    holdPieces('classic');
    vi.unstubAllGlobals();

    const all = PIECE_CODES.map((piece) => pieceImage(piece, 'kaneo'));
    expect(made).toEqual([...all, pieceImage('bN', 'kaneo')]);
  });
});

describe('boardPieces', () => {
  test.each(['carved', 'standard', 'kaneo', 'classic'] as const)(
    'has all twelve pieces of the %s set',
    (set) => {
      const pieces = boardPieces(set, (code) => code);

      expect(Object.keys(pieces).sort()).toEqual([...PIECE_CODES].sort());
      expect(PIECE_CODES).toHaveLength(12);
    },
  );

  test('names each piece with the square it stands on', () => {
    const pieces = boardPieces('kaneo', (code, square) => `${code} on ${square}`);

    render(pieces.wR({ square: 'd4' }));

    expect(screen.getByRole('img', { name: 'wR on d4' })).toHaveAttribute(
      'src',
      '/pieces/kaneo/wR.svg',
    );
  });

  test('draws the classic set when that is the one asked for', () => {
    const pieces = boardPieces('classic', (code, square) => `${code} on ${square}`);

    const { container } = render(pieces.bN({ square: 'g8' }));

    expect(screen.getByRole('img', { name: 'bN on g8' }).querySelector('svg')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });
});
