// How far the search for mistakes is. It stands by itself: the page knows it before the search
// (collect.ts, with the review behind it) is loaded.
import type { ImportFailure, Site } from '@/games';

export interface Request {
  /** `here`: the games that are kept in this browser. */
  from: 'here' | Site;
  /** The name of the player there. */
  name: string;
  /** How many of the newest games. */
  count: number;
}

export interface Progress {
  at: 'idle' | 'asking' | 'running' | 'stopped' | 'done' | 'failed';
  /** What was asked for; while it is stopped or has failed: what is left of it. */
  request: Request | null;
  /** How many games have been looked at, and how many it will be. */
  done: number;
  of: number;
  /** How much of the present game is done, 0 to 1. */
  part: number;
  /** How many puzzles have come of them. */
  found: number;
  /** Games that cannot be used: nobody knows whose they are, other variants, very short ones. */
  leftOut: number;
  why: ImportFailure | 'engine' | null;
  /** There are older games that were not looked at. */
  hasMore: boolean;
}

export const NOTHING_YET: Progress = {
  ...{ at: 'idle', request: null, done: 0, of: 0, part: 0, found: 0, leftOut: 0 },
  ...{ why: null, hasMore: false },
};

export interface Collector {
  getState(): Progress;
  subscribe(listener: () => void): () => void;
  start(request: Request): void;
  /** What is done stays. */
  stop(): void;
}
