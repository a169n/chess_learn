// The openings of the site: which there are to be, what each is called, where it begins, and the
// order of the list. It has no texts of its own but a few names, so any page may import it.
//
// An opening is on the site once its file is in ./data: `WRITTEN` knows the files by their names
// alone, and the bundler leaves out what is in them.
import { applyMove, epdOf, START_FEN, turnOf, type Color } from '@/chess';
import type { OpeningText } from './schema';

export type OpeningGroup = 'white' | 'black-e4' | 'black-d4';

export interface CatalogueEntry {
  id: string;
  group: OpeningGroup;
  /** The moves to the position on its card, in SAN. */
  moves: string;
  /**
   * What it is called: the name the opening book has for that position (`openingName` writes it in
   * the language of the page), or a name of our own where the book has none that says it.
   */
  name: string | OpeningText;
  /** 1 easy, 2 takes some learning, 3 sharp or with much to know. */
  level: 1 | 2 | 3;
  /** The one of its group for a beginner. */
  recommended?: true;
  /** Other beginnings after which a game of the learner counts as this opening. */
  meets?: string[];
}

export const CATALOGUE: CatalogueEntry[] = [
  // ---------- White ----------
  {
    id: 'italian-game',
    group: 'white',
    moves: 'e4 e5 Nf3 Nc6 Bc4',
    name: 'Italian Game',
    level: 1,
    recommended: true,
  },
  {
    id: 'london-system',
    group: 'white',
    moves: 'd4 d5 Bf4',
    name: { en: 'London System', ru: 'Лондонская система', kk: 'Лондон жүйесі' },
    level: 1,
    meets: ['d4 Nf6 Bf4', 'd4 d5 Nf3 Nf6 Bf4', 'd4 Nf6 Nf3 e6 Bf4', 'd4 Nf6 Nf3 g6 Bf4'],
  },
  {
    id: 'scotch-game',
    group: 'white',
    moves: 'e4 e5 Nf3 Nc6 d4',
    name: 'Scotch Game',
    level: 1,
  },
  {
    id: 'vienna-game',
    group: 'white',
    moves: 'e4 e5 Nc3',
    name: 'Vienna Game',
    level: 2,
  },
  {
    id: 'ruy-lopez',
    group: 'white',
    moves: 'e4 e5 Nf3 Nc6 Bb5',
    name: 'Ruy Lopez',
    level: 2,
  },
  {
    id: 'kings-gambit',
    group: 'white',
    moves: 'e4 e5 f4',
    name: "King's Gambit",
    level: 3,
  },
  {
    id: 'queens-gambit',
    group: 'white',
    moves: 'd4 d5 c4',
    name: "Queen's Gambit",
    level: 2,
  },
  {
    id: 'english-opening',
    group: 'white',
    moves: 'c4',
    name: 'English Opening',
    level: 2,
  },
  {
    id: 'alapin-sicilian',
    group: 'white',
    moves: 'e4 c5 c3',
    name: {
      en: 'Against the Sicilian: 2. c3',
      ru: 'Против сицилианской: 2. c3',
      kk: 'Сицилия қорғанысына қарсы: 2. c3',
    },
    level: 2,
    meets: ['e4 c5'],
  },
  {
    id: 'french-advance',
    group: 'white',
    moves: 'e4 e6 d4 d5 e5',
    name: {
      en: 'Against the French: 3. e5',
      ru: 'Против французской: 3. e5',
      kk: 'Француз қорғанысына қарсы: 3. e5',
    },
    level: 2,
    meets: ['e4 e6'],
  },
  {
    id: 'caro-kann-advance',
    group: 'white',
    moves: 'e4 c6 d4 d5 e5',
    name: {
      en: 'Against the Caro-Kann: 3. e5',
      ru: 'Против Каро — Канн: 3. e5',
      kk: 'Каро — Канн қорғанысына қарсы: 3. e5',
    },
    level: 2,
    meets: ['e4 c6'],
  },

  // ---------- Black against 1. e4 ----------
  {
    id: 'caro-kann-defence',
    group: 'black-e4',
    moves: 'e4 c6',
    name: 'Caro-Kann Defense',
    level: 1,
    recommended: true,
  },
  {
    id: 'open-game',
    group: 'black-e4',
    moves: 'e4 e5',
    name: { en: 'The open game: 1…e5', ru: 'Открытый дебют: 1…e5', kk: 'Ашық дебют: 1…e5' },
    level: 2,
  },
  {
    id: 'scandinavian-defence',
    group: 'black-e4',
    moves: 'e4 d5',
    name: 'Scandinavian Defense',
    level: 1,
  },
  {
    id: 'petrov-defence',
    group: 'black-e4',
    moves: 'e4 e5 Nf3 Nf6',
    name: "Petrov's Defense",
    level: 2,
  },
  {
    id: 'pirc-defence',
    group: 'black-e4',
    moves: 'e4 d6 d4 Nf6 Nc3 g6',
    name: 'Pirc Defense',
    level: 2,
    meets: ['e4 d6', 'e4 g6'],
  },
  {
    id: 'french-defence',
    group: 'black-e4',
    moves: 'e4 e6',
    name: 'French Defense',
    level: 2,
  },
  {
    id: 'sicilian-defence',
    group: 'black-e4',
    moves: 'e4 c5',
    name: 'Sicilian Defense',
    level: 3,
  },

  // ---------- Black against 1. d4 ----------
  {
    id: 'queens-gambit-declined',
    group: 'black-d4',
    moves: 'd4 d5 c4 e6',
    name: "Queen's Gambit Declined",
    level: 1,
    recommended: true,
    meets: ['d4 d5 c4', 'd4 e6 c4 d5', 'd4 Nf6 c4 e6 Nc3 d5'],
  },
  {
    id: 'against-the-london',
    group: 'black-d4',
    moves: 'd4 d5 Bf4 c5',
    name: {
      en: 'Against the London System',
      ru: 'Против лондонской системы',
      kk: 'Лондон жүйесіне қарсы',
    },
    level: 1,
    meets: ['d4 d5 Bf4', 'd4 Nf6 Bf4', 'd4 d5 Nf3 Nf6 Bf4', 'd4 Nf6 Nf3 d5 Bf4'],
  },
  {
    id: 'slav-defence',
    group: 'black-d4',
    moves: 'd4 d5 c4 c6',
    name: 'Slav Defense',
    level: 2,
  },
  {
    id: 'kings-indian-defence',
    group: 'black-d4',
    moves: 'd4 Nf6 c4 g6 Nc3',
    name: "King's Indian Defense",
    level: 3,
    meets: ['d4 Nf6 c4 g6', 'd4 g6', 'd4 Nf6 Nf3 g6'],
  },
];

export const GROUPS: OpeningGroup[] = ['white', 'black-e4', 'black-d4'];

export const sideOfGroup = (group: OpeningGroup): 'white' | 'black' =>
  group === 'white' ? 'white' : 'black';

export function entryOf(id: string): CatalogueEntry | undefined {
  return CATALOGUE.find((entry) => entry.id === id);
}

/** The ids of the openings that are written. (`Object.keys` has to stand right before the glob.) */
const FILES = Object.keys(import.meta.glob(['./data/*.ts', '!./data/*.test.ts']));
export const WRITTEN: ReadonlySet<string> = new Set(
  FILES.map((path) => path.slice('./data/'.length, -'.ts'.length)),
);

/** The positions after each of these moves. */
export function positionsAfter(moves: string): string[] {
  const fens: string[] = [];
  for (const san of moves.split(' ')) {
    const played = applyMove(fens.at(-1) ?? START_FEN, san);
    if (!played) throw new Error(`Not a legal move: ${san} in "${moves}"`);
    fens.push(played.fen);
  }
  return fens;
}

interface Beginning {
  entry: CatalogueEntry;
  color: Color;
  moves: string;
  ply: number;
}

let beginnings: Map<string, Beginning[]> | undefined;

/** Every position at which an opening begins, worked out on first use. */
function allBeginnings(): Map<string, Beginning[]> {
  if (beginnings) return beginnings;
  beginnings = new Map();
  for (const entry of CATALOGUE) {
    const color: Color = entry.group === 'white' ? 'w' : 'b';
    for (const moves of [entry.moves, ...(entry.meets ?? [])]) {
      const fens = positionsAfter(moves);
      const key = epdOf(fens.at(-1)!);
      const there = beginnings.get(key) ?? [];
      beginnings.set(key, [...there, { entry, color, moves, ply: fens.length }]);
    }
  }
  return beginnings;
}

/**
 * The opening of ours that a game went into, for the learner's side. `fens` are the positions
 * after each move; the latest that begins an opening counts. With `side` null either side may
 * learn it. `known` says which openings may be the answer: those that are written, unless told.
 */
export function openingOfGame(
  fens: string[],
  side: Color | null,
  known: (id: string) => boolean = (id) => WRITTEN.has(id),
): CatalogueEntry | null {
  let found: CatalogueEntry | null = null;
  for (const fen of fens.slice(0, 14)) {
    const here = allBeginnings()
      .get(epdOf(fen))
      ?.find(({ entry, color }) => (side === null || color === side) && known(entry.id));
    if (here) found = here.entry;
  }
  return found;
}

/**
 * The opening of ours that a move of `side` begins, by the position after it: 1… c5 from the page
 * of the Pirc is the Sicilian. For Black only the beginnings that are on the way to the
 * opening itself count: 1… g6 may become a Pirc, and nobody would call it one.
 */
export function openingBegunBy(fen: string, side: 'white' | 'black'): CatalogueEntry | null {
  const color: Color = side === 'white' ? 'w' : 'b';
  if (turnOf(fen) === color) return null;
  const here = allBeginnings().get(epdOf(fen)) ?? [];
  const found = here.find(
    ({ entry, color: whose, moves }) =>
      whose === color &&
      WRITTEN.has(entry.id) &&
      (color === 'w' || entry.moves === moves || entry.moves.startsWith(`${moves} `)),
  );
  return found?.entry ?? null;
}
