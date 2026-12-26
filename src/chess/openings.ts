// Opening names and the opening book, from the data file that scripts/build-openings.mjs
// writes. The script has its own copies of `epdOf` and `hashEpd`: keep them the same.
import { withBase } from '@/lib/paths';
import { fenFields, normalizeFen } from './rules';

/** The content of public/data/openings.json. */
export interface OpeningsData {
  /** The position that ends each named line (as an EPD) with its ECO code and name. */
  names: Record<string, [eco: string, name: string]>;
  /** The hash of every position on every named line, in rising order. */
  book: number[];
}

/**
 * The first four fields of a FEN: the pieces, the side to move, the castling rights and
 * the en passant square. Two positions with the same EPD are the same position, whatever
 * their move counters say.
 */
export function epdOf(fen: string): string {
  return fenFields(fen).slice(0, 4).join(' ');
}

/** The FNV-1a hash of a text as an unsigned 32-bit number. */
export function hashEpd(epd: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < epd.length; i++) {
    hash ^= epd.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * The position as the book writes it, which is how chess.js writes it: the castling rights
 * in the order KQkq and only those the pieces allow, the en passant square only when a
 * pawn can take there. FEN from elsewhere names that square after every double step.
 */
function bookKey(fen: string): string {
  return epdOf(normalizeFen(fen) ?? fen);
}

export class OpeningBook {
  private readonly names: OpeningsData['names'];
  private readonly book: Set<number>;

  constructor(data: OpeningsData) {
    this.names = data.names;
    this.book = new Set(data.book);
  }

  /** The opening whose line ends in exactly this position. */
  nameAt(fen: string): { eco: string; name: string } | null {
    const key = bookKey(fen);
    if (!Object.hasOwn(this.names, key)) return null;
    const [eco, name] = this.names[key];
    return { eco, name };
  }

  /** Whether the position lies on a named opening line: the game is still "in theory". */
  isBook(fen: string): boolean {
    return this.book.has(hashEpd(bookKey(fen)));
  }

  /**
   * The opening a game went into. `fens` are the positions after each move, in order;
   * the answer is the last of them that has a name. `ply` is its place in the list,
   * counted from 1: the number of moves that had been played.
   */
  lastNamed(fens: string[]): { eco: string; name: string; ply: number } | null {
    for (let index = fens.length - 1; index >= 0; index--) {
      const opening = this.nameAt(fens[index]);
      if (opening) return { ...opening, ply: index + 1 };
    }
    return null;
  }
}

function isOpeningsData(data: unknown): data is OpeningsData {
  if (typeof data !== 'object' || data === null) return false;
  const { names, book } = data as Partial<OpeningsData>;
  return (
    typeof names === 'object' && names !== null && !Array.isArray(names) && Array.isArray(book)
  );
}

let loading: Promise<OpeningBook> | null = null;

/**
 * Fetches the opening book. The file is fetched once for the life of the page; if that
 * fails the promise rejects with Error('openings-unavailable') and the next call tries again.
 */
export function loadOpeningBook(): Promise<OpeningBook> {
  // Starting inside a promise turns anything `fetch` throws at once into a rejection too.
  loading ??= Promise.resolve()
    .then(() => fetch(withBase('data/openings.json')))
    .then((response) => (response.ok ? response.json() : null))
    .then((data: unknown) => {
      if (!isOpeningsData(data)) throw new Error('not an openings book');
      return new OpeningBook(data);
    })
    .catch(() => {
      loading = null;
      throw new Error('openings-unavailable');
    });
  return loading;
}
