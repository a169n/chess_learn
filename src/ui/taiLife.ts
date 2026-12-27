// Brings a drawing of Tai (Tai.tsx) to life: plays what taiActs.ts says, now and then by itself
// and when it is told to. Between two of these there is one timer and nothing else: no frame is
// drawn. In a tab that is hidden, for a Tai that is out of view, and where nothing is to move
// (motion.ts) there is not even that.
//
// It needs no React: the pages without scripts of their own use it through LivingTai.astro.
import { moves, play, watchMoves } from './motion';
import {
  type Act,
  ACTS,
  anotherOf,
  gazeTo,
  type Glad,
  GLAD,
  type Mood,
  moodTakes,
  nextAct,
  type Part,
  type Sorry,
  SORRY,
  type Take,
} from './taiActs';

export interface TaiLife {
  /**
   * The mood that is drawn now, by a movement from the one before; from null into the first one.
   * `much`: glad about more than a move.
   */
  feel(mood: Mood, from: Mood | null, much?: boolean): void;
  /** The mood that is drawn, as nothing new. */
  settle(mood: Mood): void;
  /** The pupils go to an element of the page; null: to the bubble, or to the learner. */
  look(at: Element | null): void;
  /** Something has happened: the time for the glasses and the clock begins anew. */
  notice(): void;
  end(): void;
}

export interface TaiLifeOptions {
  mood: Mood;
  /** A number from 0 up to 1. */
  chance?: () => number;
  /** What Tai looks at after a long wait. */
  clock?: () => Element | null;
}

/** How long Tai looks at the clock, in ms. */
const CLOCK_MS = 1000;

export function bringToLife(
  svg: SVGSVGElement,
  { mood: first, chance = Math.random, clock }: TaiLifeOptions,
): TaiLife {
  let mood = first;
  let lastGlad: Glad | null = null;
  let lastSorry: Sorry | null = null;
  let since = performance.now();
  let done = new Set<Act>();
  let last: Act | null = null;
  let timer: number | undefined;
  let backFromClock: number | undefined;
  let gaze: Element | null = null;
  let isSeen = typeof IntersectionObserver === 'undefined';
  let between: Animation[] = [];

  const partOf = (part: Part | 'gaze') =>
    part === 'body' ? svg : svg.querySelector<SVGElement>(`[data-part="${part}"]`);

  function playAll(takes: Take[]): Animation[] {
    return takes.flatMap(({ part, frames, ms, delay, easing }) => {
      const options = { duration: ms, delay, easing, fill: 'backwards' as const };
      return play(partOf(part), frames, options) ?? [];
    });
  }

  function turnEyes(at: Element | null): void {
    const pupils = partOf('gaze');
    if (!pupils) return;
    if (!at || !moves()) {
      pupils.style.removeProperty('transform');
      return;
    }
    const [from, to] = [svg.getBoundingClientRect(), at.getBoundingClientRect()];
    const { x, y } = gazeTo(
      mood,
      to.left + to.width / 2 - (from.left + from.width / 2),
      // The eyes are in the upper half of the picture.
      to.top + to.height / 2 - (from.top + from.height * 0.36),
    );
    pupils.style.transform = `translate(${x}px, ${y}px)`;
  }

  function schedule(): void {
    window.clearTimeout(timer);
    if (!isSeen || document.visibilityState === 'hidden' || !moves()) return;
    const quiet = performance.now() - since;
    const { act, after } = nextAct({ mood, quiet, done, last, hasClock: !!clock }, chance);
    timer = window.setTimeout(() => {
      last = act;
      done.add(act);
      between = playAll(ACTS[act]);
      if (act === 'clock') {
        turnEyes(clock?.() ?? null);
        backFromClock = window.setTimeout(() => turnEyes(gaze), CLOCK_MS);
      }
      schedule();
    }, after);
  }

  /** What Tai was at by the way is brought to its end quickly: nothing jumps. */
  function hurry(): void {
    window.clearTimeout(backFromClock);
    for (const animation of between) {
      if (animation.playState === 'running') animation.updatePlaybackRate(4);
    }
    between = [];
  }

  const onChange = () => {
    if (!moves()) turnEyes(null);
    schedule();
  };
  const observer = isSeen
    ? null
    : new IntersectionObserver((entries) => {
        isSeen = entries.at(-1)?.isIntersecting ?? false;
        schedule();
      });
  observer?.observe(svg);
  document.addEventListener('visibilitychange', schedule);
  const stopWatching = watchMoves(onChange);
  schedule();

  const notice = () => {
    since = performance.now();
    done = new Set();
    hurry();
    schedule();
  };

  return {
    feel(to, from, much = false) {
      mood = to;
      if (to === 'pleased')
        lastGlad = anotherOf<Glad>(GLAD[much ? 'large' : 'small'], lastGlad, chance);
      if (to === 'sorry') lastSorry = anotherOf(SORRY, lastSorry, chance);
      const variant = to === 'pleased' ? lastGlad : to === 'sorry' ? lastSorry : null;
      notice();
      playAll(moodTakes(from, to, variant ?? undefined));
      turnEyes(gaze);
    },
    settle(to) {
      mood = to;
      schedule();
    },
    look(at) {
      gaze = at;
      window.clearTimeout(backFromClock);
      turnEyes(at);
    },
    notice,
    end() {
      window.clearTimeout(timer);
      window.clearTimeout(backFromClock);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      stopWatching();
    },
  };
}
