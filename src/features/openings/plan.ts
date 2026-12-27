// What to do next in an opening, and how much of it is known.
import { isDue, isKnown, lineKey, type OpeningProgress } from '@/storage';
import type { Way } from './drill';

type Rows = Readonly<Record<string, OpeningProgress>>;

/** What the list knows of an opening. The texts are ready to be shown. */
export interface OpeningCard {
  id: string;
  group: 'white' | 'black-e4' | 'black-d4';
  name: string;
  recommended: boolean;
  /** The ids of its lines, in order. */
  lines: string[];
}

export type LineState = 'new' | 'read' | 'known' | 'missed' | 'due';

export function stateOf(row: OpeningProgress | undefined, now: number): LineState {
  if (isDue(row, now)) return 'due';
  if (isKnown(row)) return 'known';
  if (row && row.tries > 0) return 'missed';
  return row?.seen ? 'read' : 'new';
}

/** How many lines of an opening are known. One that is due counts: it has not been forgotten yet. */
export function knownLines({ id, lines }: Pick<OpeningCard, 'id' | 'lines'>, rows: Rows): number {
  return lines.filter((line) => isKnown(rows[lineKey(id, line)])).length;
}

export interface Task {
  opening: string;
  line: string;
  way: Way;
  /** `again`: it went with mistakes the last time, and its day has not come yet. */
  why: 'due' | 'practise' | 'new' | 'again';
}

/** The address of a task on the page of its opening, after the `#`. */
export const hashOf = (way: Way, line: string): string => `#${way}/${line}`;

/** Every line that is due, the one that has waited longest first. */
export function dueTasks(
  cards: Pick<OpeningCard, 'id' | 'lines'>[],
  rows: Rows,
  now: number,
): Task[] {
  return cards
    .flatMap(({ id, lines }) =>
      lines.flatMap((line) => {
        const row = rows[lineKey(id, line)];
        return row && isDue(row, now) ? [{ id, line, dueAt: row.dueAt! }] : [];
      }),
    )
    .sort((a, b) => a.dueAt - b.dueAt)
    .map(({ id, line }) => ({ opening: id, line, way: 'practise', why: 'due' }));
}

/**
 * What comes next in one opening: what is due, then what was read and never played from memory,
 * then the first line that is new, then one that went with mistakes. null: everything is known
 * and nothing is due. `just` is the line that has just been played: it is not offered once more.
 */
export function nextTask(
  card: Pick<OpeningCard, 'id' | 'lines'>,
  rows: Rows,
  now: number,
  just?: string,
): Task | null {
  const [due] = dueTasks([card], rows, now);
  if (due) return due;
  const find = (state: LineState) =>
    card.lines.find(
      (line) => line !== just && stateOf(rows[lineKey(card.id, line)], now) === state,
    );
  const read = find('read');
  if (read) return { opening: card.id, line: read, way: 'practise', why: 'practise' };
  const fresh = find('new');
  if (fresh) return { opening: card.id, line: fresh, way: 'learn', why: 'new' };
  const missed = find('missed');
  if (missed) return { opening: card.id, line: missed, way: 'practise', why: 'again' };
  return null;
}

/** The opening the learner worked on last, if there is still something to do in it. */
export function openingInWork(cards: OpeningCard[], rows: Rows, now: number): OpeningCard | null {
  const lastOf = ({ id, lines }: OpeningCard) =>
    Math.max(0, ...lines.map((line) => rows[lineKey(id, line)]?.updatedAt ?? 0));
  const [last] = [...cards].sort((a, b) => lastOf(b) - lastOf(a));
  return last && lastOf(last) > 0 && nextTask(last, rows, now) ? last : null;
}
