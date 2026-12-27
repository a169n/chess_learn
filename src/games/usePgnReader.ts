// Reads a PGN file or a pasted text and keeps the games found in it for a list.
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError } from '@/engine';
import { useI18n } from '@/i18n/react';
import { listGames, nameInFile, type ListedGame } from './listed';
import { MAX_PGN_LENGTH, decodePgn, readPgnText, type PgnText } from './pgnGames';
import { lastUsername } from './usernames';

/**
 * Why there is no game: `file` is one that could not be opened, `empty-file` one without a
 * word in it (Chess.com gives that for a month without games), `variants` a text with games
 * of other variants only.
 */
export type PgnProblem =
  Exclude<PgnText['kind'], 'one' | 'several'> | 'file' | 'empty-file' | 'variants';

export type PgnReading =
  | { is: 'empty' }
  | { is: 'busy' }
  | { is: 'problem'; problem: PgnProblem }
  /**
   * `learner` is the name of the one whose games they are, where that is known; `others`
   * says how many games of other variants were left out.
   */
  | { is: 'read'; games: ListedGame[]; learner: string | null; others: number };

const EMPTY: PgnReading = { is: 'empty' };
const TOO_LONG: PgnText = { kind: 'too-long' };

export interface PgnReader {
  reading: PgnReading;
  /**
   * Reads a file; `name` is the player it was asked for. Gives the games, or `null` when there
   * is a problem or something else was read in the meantime.
   */
  readFile: (file: File, name?: string) => Promise<ListedGame[] | null>;
  readText: (text: string) => Promise<ListedGame[] | null>;
  clear: () => void;
}

export function usePgnReader(): PgnReader {
  const { lang } = useI18n();
  const [reading, setReading] = useState<PgnReading>(EMPTY);
  const running = useRef<AbortController>(null);
  useEffect(() => () => running.current?.abort(), []);

  const read = useCallback(
    async (
      textOf: () => Promise<string | null>,
      names: string[],
      /** What it means that there is no text at all. */
      nothing: 'empty' | 'empty-file',
    ) => {
      running.current?.abort();
      const { signal } = (running.current = new AbortController());
      setReading({ is: 'busy' });
      try {
        const text = await textOf();
        const found = text === null ? TOO_LONG : await readPgnText(text, signal);
        if (signal.aborted) return null;
        const isRead = found.kind === 'one' || found.kind === 'several';
        const pgns = found.kind === 'one' ? [found.pgn] : isRead ? found.games : [];
        const known = [...names, lastUsername('chesscom'), lastUsername('lichess')];
        const { games, learner, others } = listGames(pgns, known);
        if (games.length === 0) {
          const kind = isRead ? 'variants' : found.kind;
          setReading({ is: 'problem', problem: kind === 'empty' ? nothing : kind });
          return null;
        }
        setReading({ is: 'read', games, learner, others });
        return games;
      } catch (error) {
        if (signal.aborted || isAbortError(error)) return null;
        setReading({ is: 'problem', problem: 'file' });
        return null;
      }
    },
    [],
  );

  const readFile = useCallback(
    (file: File, name = '') =>
      read(
        // A film chosen by mistake is not even opened.
        async () => (file.size > MAX_PGN_LENGTH ? null : decodePgn(await file.arrayBuffer(), lang)),
        [name, nameInFile(file.name)],
        'empty-file',
      ),
    [read, lang],
  );

  const readText = useCallback((text: string) => read(async () => text, [], 'empty'), [read]);

  const clear = useCallback(() => {
    running.current?.abort();
    setReading(EMPTY);
  }, []);

  return { reading, readFile, readText, clear };
}
