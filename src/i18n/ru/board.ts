import type { board as en } from '../en/board';

export const board: typeof en = {
  name: 'Шахматная доска',
  pieces: {
    wK: 'Белый король',
    wQ: 'Белый ферзь',
    wR: 'Белая ладья',
    wB: 'Белый слон',
    wN: 'Белый конь',
    wP: 'Белая пешка',
    bK: 'Чёрный король',
    bQ: 'Чёрный ферзь',
    bR: 'Чёрная ладья',
    bB: 'Чёрный слон',
    bN: 'Чёрный конь',
    bP: 'Чёрная пешка',
  },
  pieceOn: (piece, square) => `${piece}, ${square}`,
  promotion: {
    title: 'Превращение пешки',
    q: 'Ферзь',
    r: 'Ладья',
    b: 'Слон',
    n: 'Конь',
    cancel: 'Отмена',
  },
};
