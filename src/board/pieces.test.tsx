import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { boardPieces, figurineSet, PIECE_CODES, PieceIcon, pieceImage } from './pieces';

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

describe('a picture that does not load', () => {
  test('is drawn by the classic set until the connection is back', () => {
    render(<PieceIcon piece="wN" set="standard" label="White knight" />);
    const drawn = () => screen.getByRole('img', { name: 'White knight' });
    fireEvent.error(drawn());
    expect(drawn().querySelector('svg')).not.toBeNull();
    fireEvent.online(window);
    expect(drawn()).toHaveAttribute('src', '/pieces/standard/wN.svg');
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
