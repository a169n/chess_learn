// What the settings page does with everything that is saved: a file to keep, reading such a
// file, and starting afresh. The contents of a backup are checked in src/storage/backup.ts.
import {
  db,
  DEFAULT_SETTINGS,
  exportBackup,
  replaceDays,
  replaceMistakes,
  replaceOpeningRows,
  updateSettings,
} from '@/storage';

/** 'tai-chess-2026-12-27.json', by the learner's own clock. A file is known by what is in it, so
    the older ones, 'chess-learn-….json', load as well. */
export function backupFileName(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  return `tai-chess-${day}.json`;
}

/** Hands the browser a file with everything that is saved. Returns the name of the file. */
export async function downloadBackup(): Promise<string> {
  const text = JSON.stringify(await exportBackup(), null, 2);
  const name = backupFileName(new Date());
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers begin to read the file only after this turn.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return name;
}

/**
 * What a file holds, when it is a backup made by this site. null for any other file, before
 * the learner is asked anything about it. `importBackup` then checks all that is in it.
 */
export function readBackupFile(text: string): object | null {
  try {
    const data: unknown = JSON.parse(text.replace(/^\uFEFF/, ''));
    const isBackup =
      typeof data === 'object' && data !== null && 'app' in data && data.app === 'chess-learn';
    return isBackup ? data : null;
  } catch {
    return null;
  }
}

/** Whether something would be lost if what is saved were replaced: lessons, puzzles,
    games, openings, mistakes, days or an analysis. */
export async function hasSavedWork(): Promise<boolean> {
  const { lessons, puzzleAttempts, games, ...others } = await exportBackup();
  if (others.analysis || others.openings || others.mistakes) return true;
  if (Object.keys(others.days ?? {}).length > 0) return true;
  return lessons.length + puzzleAttempts.length + games.length > 0;
}

/** The language is chosen by the links and the header, and is no part of what is saved. Nor is the
    account (src/features/account/auth.ts): one signs out of it on its own page. */
const KEPT = ['cl.lang', 'cl.account'];

function removeOurKeys(storage: Storage): void {
  const ours = Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter(
    (key) => key?.startsWith('cl.') && !KEPT.includes(key),
  );
  for (const key of ours) storage.removeItem(key!);
}

/**
 * Removes everything the site has saved in this browser: settings, progress, puzzle results,
 * games, a game in progress and what single pages remember. All its keys begin with 'cl.'.
 */
export async function resetEverything(): Promise<void> {
  await db.clear();
  updateSettings(DEFAULT_SETTINGS);
  replaceOpeningRows([]);
  replaceMistakes(null);
  replaceDays({});
  try {
    removeOurKeys(localStorage);
    removeOurKeys(sessionStorage);
  } catch {
    // Storage is blocked: nothing was saved there.
  }
}

/** Whether the browser lets the site save anything that outlives the page. */
export function canSave(): boolean {
  try {
    localStorage.setItem('cl.probe', '1');
    localStorage.removeItem('cl.probe');
    return true;
  } catch {
    return false;
  }
}
