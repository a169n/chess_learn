// "Play on against the computer from here": the address of the play page with the moves that have
// been made. They are the beginning of the game, so that the whole of it can be reviewed later.
//
//     /play/?moves=e2e4.e7e5.g1f3&side=white
import type { Lang } from '@/i18n/config';
import { localePath } from './paths';

export interface PlayFrom {
  /** From the first move of a game, in UCI. */
  moves: string[];
  /** The learner's side. */
  side: 'white' | 'black';
}

export function playFromPath(lang: Lang, { moves, side }: PlayFrom): string {
  return `${localePath(lang, 'play')}?moves=${moves.join('.')}&side=${side}`;
}

/** What the address asks for; null when it asks for nothing or for something that cannot be. */
export function readPlayFrom(search: string): PlayFrom | null {
  const query = new URLSearchParams(search);
  const moves = (query.get('moves') ?? '').split('.').filter(Boolean);
  const isRight =
    moves.length > 0 && moves.every((move) => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move));
  return isRight ? { moves, side: query.get('side') === 'black' ? 'black' : 'white' } : null;
}
