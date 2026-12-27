// Chooses how something is said. What is said comes in as options, the most telling first; each
// is a list of frames that say the same thing in different words (./speech.ts).
//
// `plainVoice` takes the first frame of the first option: one sentence by itself. `gameVoice`
// remembers what it has said in a game: a frame does not come back before the others of its
// list have been used, and sentences next to each other do not all begin alike. It draws no
// lots: the same game always reads the same.
import type { Frames, Speaker } from './speech';

/** A sentence, and the same while the better move is hidden; null: then nothing is said. */
export interface Said {
  shown: string;
  hidden: string | null;
  /** Which frame it is: `<slot>/<place in the list>`. Only `gameVoice` says so. */
  frame?: string;
}

export interface Option {
  /** Names the list of frames. */
  slot: string;
  /** Renders every frame; null where a frame does not fit. */
  frames: (() => Said | null)[];
  /** How much less than the best option it is worth saying. 0 for the best. */
  cost: number;
  /** What every frame of the list says, in whatever words: «the opponent is winning». */
  clause?: string;
}

/** An option from the frames of a dictionary. `hidden`: what may be said while the answer is. */
export function option<About>(
  slot: string,
  frames: Frames<About>,
  speaker: Speaker,
  about: About,
  {
    hidden = about,
    cost = 0,
    clause,
  }: { hidden?: About | null; cost?: number; clause?: string } = {},
): Option {
  return {
    slot,
    cost,
    clause,
    frames: frames.map((frame) => () => {
      const shown = frame(speaker, about);
      if (shown === null) return null;
      if (hidden === about) return { shown, hidden: shown };
      return { shown, hidden: hidden === null ? null : frame(speaker, hidden) };
    }),
  };
}

export interface Voice {
  /**
   * Says one of the options. `room` is for how many characters there is room; a longer
   * sentence is taken only where there is no other.
   */
  say: (options: Option[], room?: number) => Said | null;
  /** Something that need not be said: only a frame that is new in the game and fits. */
  add: (option: Option, room: number) => Said | null;
}

export const plainVoice: Voice = {
  say(options) {
    for (const { frames } of options) {
      for (const frame of frames) {
        const said = frame();
        if (said) return said;
      }
    }
    return null;
  },
  add: () => null,
};

/** An article says nothing about how a sentence begins: the word behind it counts as well. */
const ARTICLES = ['the', 'a', 'an'];

/** The words a sentence begins with, as the ear hears them. A move is a move, whichever. */
export function openingWords(text: string): string {
  const words = text.toLowerCase().split(/[\s\u00A0]+/, 2);
  const [first, second = ''] = words.map((word) => word.replace(/[^\p{L}\p{N}’♔♕♖♗♘]/gu, ''));
  if (/\d/.test(first) || /^o(o|oo)$/.test(first)) return '§';
  return ARTICLES.includes(first) ? `${first} ${second}` : first;
}

/** A number that depends on the text alone. */
export function hashOf(text: string): number {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)!) % 1_000_003;
  return hash;
}

/** More often than this a frame is said only where nothing else is left. */
const MOST = 2;

export interface GameVoice extends Voice {
  /** The next sentence begins the text of another move. `lists`: in which rows it stands. */
  begin: (lists: string[]) => void;
}

export function gameVoice(seed: string): GameVoice {
  const count = new Map<string, number>();
  const lastTurn = new Map<string, number>();
  const clauses = new Map<string, number>();
  const timesSaid = (clause?: string) => (clause ? (clauses.get(clause) ?? 0) : 0);
  /** How the texts in a row began: all the moves, the key moments of a side. */
  const rows = new Map<string, string[]>();
  /** What the text before this one said, in each of its rows, and what this one has said. */
  const spoken = new Map<string, string[]>();
  let neighbours: string[] = [];
  let current: string[] = [];
  let lists: string[] = [];
  let turn = 0;
  let isFirst = true;
  let before = '';

  const openings = ({ shown, hidden }: Said) =>
    [shown, hidden].flatMap((text) => (text === null ? [] : [openingWords(text)]));

  /** Sentences that begin like the ones before them are heard as one long list. */
  function sameness(said: Said): number {
    const words = openings(said);
    if (!isFirst) return words.includes(before) ? 1 : 0;
    return Math.max(
      0,
      ...lists.map((list) => {
        const [last, earlier] = rows.get(list) ?? [];
        if (!words.includes(last)) return 0;
        return last === earlier ? 200 : 2;
      }),
    );
  }

  function take(slot: string, at: number, said: Said, clause?: string) {
    const frame = `${slot}/${at}`;
    if (clause) clauses.set(clause, timesSaid(clause) + 1);
    count.set(frame, (count.get(frame) ?? 0) + 1);
    lastTurn.set(frame, turn);
    current.push(frame);
    if (isFirst) {
      const word = openingWords(said.hidden ?? said.shown);
      for (const list of lists) rows.set(list, [word, ...(rows.get(list) ?? [])].slice(0, 2));
    }
    before = openingWords(said.shown);
    isFirst = false;
    return { ...said, frame };
  }

  return {
    begin(next) {
      turn += 1;
      for (const list of lists) spoken.set(list, current);
      lists = next;
      neighbours = lists.flatMap((list) => spoken.get(list) ?? []);
      current = [];
      isFirst = true;
      before = '';
    },

    say(options, room = Infinity) {
      let best: { slot: string; at: number; said: Said; clause?: string; price: number } | null =
        null;
      for (const { slot, frames, cost, clause } of options) {
        // Said once, it is known; said more than twice, it is rubbed in.
        const known = timesSaid(clause);
        const worn = known >= MOST ? 100 + known * 10 : known * 6;
        // Another game begins with another frame of the list.
        const start = hashOf(seed + slot) % frames.length;
        frames.forEach((frame, at) => {
          const said = frame();
          if (!said) return;
          const used = count.get(`${slot}/${at}`) ?? 0;
          const place = (at - start + frames.length) % frames.length;
          const price =
            cost +
            worn +
            used * 5 +
            (used >= MOST ? 100 * used : 0) +
            sameness(said) +
            (neighbours.includes(`${slot}/${at}`) ? 60 : 0) +
            Math.max(0, said.shown.length - room, (said.hidden?.length ?? 0) - room) * 0.8 +
            (used ? (0.9 * (lastTurn.get(`${slot}/${at}`) ?? 0)) / turn : 0) +
            place * 0.01;
          if (!best || price < best.price) best = { slot, at, said, clause, price };
        });
      }
      // The compiler does not see what the callback does.
      const found = best as { slot: string; at: number; said: Said; clause?: string } | null;
      return found && take(found.slot, found.at, found.said, found.clause);
    },

    add({ slot, frames, clause }, room) {
      if (timesSaid(clause) >= MOST) return null;
      const start = hashOf(seed + slot) % frames.length;
      for (let step = 0; step < frames.length; step++) {
        const at = (start + step) % frames.length;
        const said = count.has(`${slot}/${at}`) ? null : frames[at]();
        if (said && said.shown.length <= room) return take(slot, at, said, clause);
      }
      return null;
    },
  };
}
