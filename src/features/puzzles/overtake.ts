// Nothing on the puzzle screen waits for a movement, and none goes on over what comes after it.
// What is still on its way when the learner presses something, or when the screen goes on by
// itself, comes to its end there and then: whoever moves something says here how.
const under = new Set<() => void>();

/** Brings everything that is on its way to its end. */
export function overtake(): void {
  const ends = [...under];
  under.clear();
  listen(false);
  for (const end of ends) end();
}

/** Calls `end` once, at the next press of anything. Returns the way to forget it. */
export function untilOvertaken(end: () => void): () => void {
  under.add(end);
  listen(true);
  return () => {
    under.delete(end);
    if (under.size === 0) listen(false);
  };
}

function listen(isOn: boolean): void {
  // Before the press does anything: what it begins is not ended by it.
  const change = isOn ? window.addEventListener : window.removeEventListener;
  change.call(window, 'pointerdown', overtake, true);
  change.call(window, 'keydown', overtake, true);
}
