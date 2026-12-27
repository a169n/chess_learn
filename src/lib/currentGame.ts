// The game against the computer that is not finished: the play page keeps it, the home page
// says that it waits.
export const CURRENT_GAME_KEY = 'cl.play.current';

/** The level of the game in progress; null when there is none. */
export function levelInPlay(): number | null {
  try {
    const { level, resigned } = JSON.parse(localStorage.getItem(CURRENT_GAME_KEY) ?? 'null') ?? {};
    return typeof level === 'number' && resigned !== true ? level : null;
  } catch {
    return null; // There is no storage, or something that is not JSON.
  }
}
