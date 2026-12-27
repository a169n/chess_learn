import { useEffect, useMemo, useState } from 'react';
import type { GameTreeState } from '@/board';
import { loadOpeningBook, START_FEN, type OpeningBook } from '@/chess';

/**
 * The opening the current line went into: the last position on the way to the current move
 * that has a name. null while the book is on its way, when it cannot be had, and where no
 * position has a name. The book is fetched when the first move asks for it.
 */
export function useOpening(game: GameTreeState): { eco: string; name: string } | null {
  const [book, setBook] = useState<OpeningBook | null>(null);
  const wanted = book === null && game.fen !== START_FEN;

  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    loadOpeningBook().then(
      (loaded) => {
        if (!gone) setBook(loaded);
      },
      () => undefined, // The board does without names.
    );
    return () => {
      gone = true;
    };
  }, [wanted]);

  return useMemo(() => {
    const { tree, currentId } = game;
    const path = [tree.get(tree.rootId), ...tree.pathTo(currentId)];
    return book?.lastNamed(path.map(({ fen }) => fen)) ?? null;
  }, [book, game]);
}
