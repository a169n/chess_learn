// Reads a PGN file or a pasted text and keeps the games found in it for a list.
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbortError } from '@/engine';
import { useI18n } from '@/i18n/react';
import { listGames, nameInFile, type ListedGame } from './listed';
import { MAX_PGN_LENGTH, decodePgn, readPgnText, type PgnText } from './pgnGames';
import { lastUsername } from './usernames';

/** Why there is no game: `file` is one that could not be opened. The words: `review.paste.errors`. */
export type PgnProblem = Exclude<PgnText['kind'], 'one' | 'several'> | 'file';

export type PgnReading =
  | { is: 'empty' }
  | { is: 'busy' }
  | { is: 'problem'; problem: PgnProblem }
  /** `learner` is the name of the one whose games they are, where that is known. */
  | { is: 'read'; games: ListedGame[]; learner: string | null };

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

  const read = useCallback(async (textOf: () => Promise<string | null>, names: string[]) => {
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
      const { games, learner } = listGames(pgns, known);
      if (games.length === 0) {
        // Games of other variants only are none that can be read here.
        setReading({ is: 'problem', problem: isRead ? 'unreadable' : found.kind });
        return null;
      }
      setReading({ is: 'read', games, learner });
      return games;
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return null;
      setReading({ is: 'problem', problem: 'file' });
      return null;
    }
  }, []);

  const readFile = useCallback(
    (file: File, name = '') =>
      read(
        // A film chosen by mistake is not even opened.
        async () => (file.size > MAX_PGN_LENGTH ? null : decodePgn(await file.arrayBuffer(), lang)),
        [name, nameInFile(file.name)],
      ),
    [read, lang],
  );

  const readText = useCallback((text: string) => read(async () => text, []), [read]);

  const clear = useCallback(() => {
    running.current?.abort();
    setReading(EMPTY);
  }, []);

  return { reading, readFile, readText, clear };
}
