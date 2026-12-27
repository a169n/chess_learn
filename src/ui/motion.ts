// Whether things on the page move, and the one way they are made to. Everything that moves to
// answer or to explain something goes through `play`: a short animation of `transform` and
// `opacity` that leaves nothing behind. The page is drawn as it is in the end from the first
// moment; the animation only shows the way there. So whatever overtakes it, stops it or switches
// it off leaves the same page, and a screen reader never knows of it.
//
// Nothing moves for a visitor whose system asks for less motion, nor for one who has switched the
// movement of the pieces off in the settings.
import { getSettings, subscribeSettings } from '@/storage/settings';

const LESS_MOTION = '(prefers-reduced-motion: reduce)';

/** Every one of them comes to rest without swinging. `pop` goes a little too far, once. */
export const EASE = {
  settle: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
  both: 'cubic-bezier(0.45, 0, 0.3, 1)',
  pop: 'cubic-bezier(0.3, 1.5, 0.55, 1)',
} as const;

export function moves(): boolean {
  if (typeof window === 'undefined' || getSettings().animation === 'off') return false;
  return !(window.matchMedia?.(LESS_MOTION).matches ?? false);
}

/** Calls `listener` when the answer of `moves` may have changed. Returns the way to stop. */
export function watchMoves(listener: () => void): () => void {
  const query = window.matchMedia?.(LESS_MOTION);
  query?.addEventListener('change', listener);
  const stop = subscribeSettings(listener);
  return () => {
    query?.removeEventListener('change', listener);
    stop();
  };
}

export interface PlayOptions extends Omit<KeyframeAnimationOptions, 'easing'> {
  /** How it goes from each frame to the next; a frame may have its own. */
  easing?: string;
  /** How it goes from the first frame to the last, for something that flies past all of them. */
  flow?: string;
}

/**
 * Plays an animation on an element, if there is one and if things move. One with an `id` takes
 * the place of the one before it with the same id. null when nothing is played.
 */
export function play(
  element: Element | null | undefined,
  frames: Keyframe[],
  { easing, flow = 'linear', ...options }: PlayOptions,
): Animation | null {
  if (!element || typeof element.animate !== 'function' || !moves()) return null;
  // What happens in a tab nobody looks at is not caught up on.
  if (document.visibilityState === 'hidden') return null;
  if (options.id) stop(element, options.id);
  return element.animate(eased(frames, easing, flow), { ...options, easing: flow });
}

/** From one place to another things settle; from pose to pose they are slow at both ends. */
export function eased(frames: Keyframe[], easing?: string, flow = 'linear'): Keyframe[] {
  const own = flow !== 'linear' ? 'linear' : frames.length > 2 ? EASE.both : EASE.settle;
  return frames.map((frame) => ({ easing: easing ?? own, ...frame }));
}

/**
 * Brings an animation to its end within `ms`, by the way that is left: something else has begun.
 * One that still waits for its turn does not wait any more.
 */
export function hurry(animation: Animation | null | undefined, ms = 140): void {
  if (!animation?.effect || animation.playState !== 'running') return;
  const { delay = 0, endTime } = animation.effect.getComputedTiming();
  const now = Math.max(delay, Number(animation.currentTime ?? 0));
  if (now !== animation.currentTime && now === delay) animation.currentTime = now;
  const left = Number(endTime) - now;
  if (left > ms) animation.updatePlaybackRate(left / ms);
}

/** Ends an animation that `play` was given an id for. */
export function stop(element: Element, id: string): void {
  for (const animation of element.getAnimations?.() ?? []) {
    if (animation.id === id) animation.cancel();
  }
}
