// Where the pieces of a position are drawn on a small board.

export interface Placed {
  /** 'wN' */
  piece: string;
  /** From the left and from the top, from 0, as the board is turned. */
  column: number;
  row: number;
}

export function readPosition(fen: string, orientation: 'white' | 'black'): Placed[] {
  const turn = (place: number) => (orientation === 'white' ? place : 7 - place);
  return fen
    .split(' ')[0]
    .split('/')
    .flatMap((rank, row) => {
      let column = 0;
      return [...rank].flatMap((sign) => {
        if (/\d/.test(sign)) {
          column += Number(sign);
          return [];
        }
        const isWhite = sign === sign.toUpperCase();
        const placed = {
          piece: (isWhite ? 'w' : 'b') + sign.toUpperCase(),
          column: turn(column),
          row: turn(row),
        };
        column += 1;
        return [placed];
      });
    });
}
