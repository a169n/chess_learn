// Brings a drawing of Tai (Tai.tsx) to life: plays what taiActs.ts says, now and then by itself
// and when it is told to. Between two of these there is one timer and nothing else: no frame is
// drawn. In a tab that is hidden, for a Tai that is out of view, and where nothing is to move
// (motion.ts) there is not even that.
//
// It needs no React: the pages without scripts of their own use it through LivingTai.astro.
import { EASE, moves, play, watchMoves } from './motion';
import {
  type Act,
  actTakes,
  anotherOf,
  gazeTo,
  type Glad,
  GLAD,
  moodTakes,
  nextAct,
  type Sorry,
  SORRY,
} from './taiActs';
import {
  type Feeling,
  lengthOf,
  REACTIONS,
  type Reaction,
  reactionTakes,
  SMALL,
} from './taiFeelings';
import type { Mood } from './taiMoods';
import type { Part, Take } from './taiParts';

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
  /**
   * What Tai does about something that has happened, on the way to the mood that is drawn, never
   * twice in a row in the same way; after the same feeling twice only a small sign of it. null:
   * nothing but the change of the mood. `isLate`: that one has been seen for a while already.
   * Returns how long it takes, in ms.
   */
  react(feeling: Feeling | null, options?: { isLate?: boolean }): number;
  /** Something else has begun: what Tai is at comes to rest at once, from wherever it is. */
  rest(): void;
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

/** How long it takes to come to rest when something else begins. */
export const REST_MS = 100;

export function bringToLife(
  svg: SVGSVGElement,
  { mood: first, chance = Math.random, clock }: TaiLifeOptions,
): TaiLife {
  let mood = first;
  /** The mood that was drawn before that. */
  let before = first;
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
  let reaction: { part: Part; animation: Animation }[] = [];
  /** What was played last for each feeling, and the last ones of all, the newest at the end. */
  const lastWay = new Map<Feeling | 'small', Reaction>();
  let felt: Feeling[] = [];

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
    // A Tai that is turned to the left is drawn in a mirror.
    const side = svg.dataset.faces === 'left' ? -1 : 1;
    const { x, y } = gazeTo(
      mood,
      side * (to.left + to.width / 2 - (from.left + from.width / 2)),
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
      between = playAll(actTakes(act, mood));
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

  /** One of the ways to show a feeling, and never the last one again. */
  function wayOf(feeling: Feeling): Reaction {
    const isMuch = felt.length === 2 && felt.every((each) => each === feeling);
    felt = isMuch ? felt : [...felt, feeling].slice(-2);
    const all: Reaction[] = Object.values(isMuch ? SMALL : REACTIONS[feeling]);
    const key = isMuch ? 'small' : feeling;
    const way = anotherOf(all, lastWay.get(key) ?? null, chance);
    lastWay.set(key, way);
    return way;
  }

  function rest(): void {
    const moving = reaction.filter(({ animation }) => animation.playState === 'running');
    reaction = [];
    // Where everything is, is read before anything is stopped.
    const places = moving.map(({ part }) => {
      const { transform, opacity } = getComputedStyle(partOf(part)!);
      return { transform, opacity };
    });
    moving.forEach(({ part, animation }, i) => {
      animation.cancel();
      const { opacity } = getComputedStyle(partOf(part)!);
      const end = part === 'body' ? 'scale(1, 1)' : 'translate(0, 0)';
      play(partOf(part), [places[i], { transform: end, opacity }], {
        duration: REST_MS,
        easing: EASE.settle,
      });
    });
  }

  return {
    react(feeling, { isLate = false } = {}) {
      const from = isLate ? mood : before;
      before = mood;
      for (const { animation } of reaction) animation.cancel();
      reaction = [];
      if (!moves()) return 0;
      const takes = reactionTakes(feeling && wayOf(feeling), from, mood);
      reaction = takes.flatMap((take) =>
        playAll([take]).map((animation) => ({ part: take.part, animation })),
      );
      return lengthOf(takes);
    },
    rest,
    feel(to, from, much = false) {
      before = mood;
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
      before = mood;
      mood = to;
      turnEyes(gaze);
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
