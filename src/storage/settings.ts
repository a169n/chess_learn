// The learner's settings. They are kept as JSON in localStorage and shared by every component
// on the page without a provider. Where the browser has no storage, blocks it or has it full,
// the settings still work and last until the page is closed.
import { useSyncExternalStore } from 'react';

export interface Settings {
  boardTheme: 'wood' | 'green' | 'brown' | 'blue' | 'grey';
  pieceSet: 'carved' | 'standard' | 'kaneo' | 'classic';
  showCoordinates: boolean;
  showLegalMoves: boolean;
  animation: 'off' | 'fast' | 'normal' | 'slow';
  sound: boolean;
  /** From 0 (silent) to 1. */
  volume: number;
  notation: 'figurine' | 'latin' | 'russian';
  autoQueen: boolean;
  reviewDepth: 'fast' | 'standard' | 'deep';
  /** At the learner's own errors the better move is shown only when it is asked for. */
  hideBetter: boolean;
  analysisLines: 1 | 2 | 3;
  /** The learner can play already: the course goes on after the lessons on the rules. */
  rulesSkipped: boolean;
  /** Tai asks "Are you sure?" after a gross mistake against the computer. It is help: off at first. */
  asksSure: boolean;
}

export const DEFAULT_SETTINGS: Settings = Object.freeze({
  boardTheme: 'wood',
  pieceSet: 'carved',
  showCoordinates: true,
  showLegalMoves: true,
  animation: 'normal',
  sound: true,
  volume: 0.6,
  notation: 'figurine',
  autoQueen: false,
  reviewDepth: 'standard',
  hideBetter: false,
  analysisLines: 1,
  rulesSkipped: false,
  asksSure: false,
});

/** How long a move takes to slide across the board, in milliseconds. */
export const ANIMATION_MS: Record<Settings['animation'], number> = {
  off: 0,
  fast: 120,
  normal: 200,
  slow: 350,
};

/** How deep the engine looks at each position of a game review. */
export const REVIEW_DEPTH: Record<Settings['reviewDepth'], number> = {
  fast: 10,
  standard: 14,
  deep: 18,
};

const STORAGE_KEY = 'cl.settings.v1';

/**
 * Which look of the board stored settings know of. The second one brought the "Carved" pieces,
 * which everybody gets once: pieces that were stored without this number, or with a smaller
 * one, were the default of their day or were chosen when there was nothing like the new ones.
 * Whoever picks others since then has the number stored beside them and keeps them.
 */
export const LOOK = 2;

/** Settings as they are written into the storage and into a backup. */
export type StoredSettings = Settings & { look: typeof LOOK };

export const toStored = (settings: Settings): StoredSettings => ({ ...settings, look: LOOK });

type Check<T> = (value: unknown) => value is T;

function oneOf<const T extends readonly (string | number)[]>(...allowed: T): Check<T[number]> {
  return (value): value is T[number] => allowed.includes(value as T[number]);
}

const isBoolean: Check<boolean> = (value) => typeof value === 'boolean';

/** What each setting accepts. Any other value, in storage or in a patch, is not taken. */
const ALLOWED: { [K in keyof Settings]: Check<Settings[K]> } = {
  boardTheme: oneOf('wood', 'green', 'brown', 'blue', 'grey'),
  pieceSet: oneOf('carved', 'standard', 'kaneo', 'classic'),
  showCoordinates: isBoolean,
  showLegalMoves: isBoolean,
  animation: oneOf('off', 'fast', 'normal', 'slow'),
  sound: isBoolean,
  volume: (value): value is number => typeof value === 'number' && value >= 0 && value <= 1,
  notation: oneOf('figurine', 'latin', 'russian'),
  autoQueen: isBoolean,
  reviewDepth: oneOf('fast', 'standard', 'deep'),
  hideBetter: isBoolean,
  analysisLines: oneOf(1, 2, 3),
  rulesSkipped: isBoolean,
  asksSure: isBoolean,
};

const KEYS = Object.keys(ALLOWED) as (keyof Settings)[];

function takeIfAllowed<K extends keyof Settings>(target: Settings, key: K, value: unknown): void {
  if (ALLOWED[key](value)) target[key] = value;
}

/**
 * `base` with every allowed setting found in `source` laid over it. Whatever else `source`
 * holds is left out. The result is frozen: settings change only through `updateSettings`,
 * which tells the subscribers.
 */
function withAllowed(base: Settings, source: unknown): Settings {
  const result = { ...base };
  if (typeof source === 'object' && source !== null) {
    const found = source as Partial<Record<keyof Settings, unknown>>;
    for (const key of KEYS) takeIfAllowed(result, key, found[key]);
  }
  return Object.freeze(result);
}

/**
 * The settings found in `value`, which may be anything: unknown keys are dropped, and a
 * missing or invalid value takes its default, and so do the pieces of an older look (`LOOK`).
 */
export function settingsFrom(value: unknown): Settings {
  const settings = withAllowed(DEFAULT_SETTINGS, value);
  if (settings.pieceSet === DEFAULT_SETTINGS.pieceSet) return settings;
  const { look } = value as { look?: unknown };
  if (typeof look === 'number' && look >= LOOK) return settings;
  return Object.freeze({ ...settings, pieceSet: DEFAULT_SETTINGS.pieceSet });
}

function sameSettings(a: Settings, b: Settings): boolean {
  return KEYS.every((key) => a[key] === b[key]);
}

/** What is stored; `unreadable` when there is no way to know. */
function readStored(unreadable = DEFAULT_SETTINGS): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return settingsFrom(raw === null ? null : JSON.parse(raw));
  } catch {
    // There is no localStorage, the browser refuses access to it, or what it holds is not JSON.
    return unreadable;
  }
}

function save(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStored(settings)));
  } catch {
    // Storage is missing, blocked or full. The settings stay in memory until the page is closed.
  }
}

// Storage is read on first use and not when this module loads, so that importing it is
// safe anywhere, also where there is no browser.
let current: Settings | undefined;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

/** Another tab has changed the storage. `key` is null when the whole storage was emptied. */
function onStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  take(readStored());
}

/** The browser shows this page again as it was left. Of a change in between it heard nothing. */
function onPageShow(event: PageTransitionEvent): void {
  if (event.persisted) take(readStored(getSettings()));
}

function take(next: Settings): void {
  if (sameSettings(next, getSettings())) return;
  current = next;
  notify();
}

function start(): Settings {
  current = readStored();
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onPageShow);
  }
  return current;
}

/** The current settings. The same object is returned until a setting changes. */
export function getSettings(): Settings {
  return current ?? start();
}

/** Changes the settings named in `patch`, saves them and tells the subscribers. */
export function updateSettings(patch: Partial<Settings>): void {
  const next = withAllowed(getSettings(), patch);
  if (sameSettings(next, getSettings())) return;
  current = next;
  save(next);
  notify();
}

/** Calls `listener` after every change, made here or in another tab. Returns the way to stop. */
export function subscribeSettings(listener: () => void): () => void {
  getSettings();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Where a component is rendered to HTML ahead of the browser, nothing is stored yet.
const getDefaultSettings = (): Settings => DEFAULT_SETTINGS;

/** The settings and the function that changes them, for React components. */
export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const settings = useSyncExternalStore(subscribeSettings, getSettings, getDefaultSettings);
  return [settings, updateSettings];
}
