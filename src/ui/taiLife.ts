// Brings a drawing of Tai (Tai.tsx) to life: plays what taiActs.ts says, now and then by itself
// and when it is told to. Between two of these there is one timer and nothing else: no frame is
// drawn. In a tab that is hidden, for a Tai that is out of view, and where nothing is to move
// (motion.ts) there is not even that.
//
// It needs no React: the pages without scripts of their own use it through LivingTai.astro. There
// Tai only blinks and breathes, so what Tai can feel is handed in (`feelings`) and not loaded.
import { EASE, moves, play, watchMoves } from './motion';
import { type Act, actTakes, anotherOf, gazeTo, nextAct } from './taiActs';
import type * as Feelings from './taiFeelings';
import type { Feeling, Reaction } from './taiFeelings';
import type { Mood } from './taiMoods';
import type { Part, Take } from './taiParts';

export interface TaiLife {
  /** Another mood is drawn. Nothing moves for it until `react` says how. */
  settle(mood: Mood): void;
  /** The pupils go to an element of the page; null: to the bubble, or to the learner. */
  look(at: Element | null): void;
  /**
   * What Tai does about something that has happened, on the way to the mood that is drawn, never
   * twice in a row in the same way; after the same feeling twice only a small sign of it. null:
   * nothing but the change of the mood. `isLate`: that one has been seen for a while already.
   * `isNew`: Tai has just come, and begins with a face that knows nothing yet.
   * It begins wherever Tai is at that moment. Returns how long it takes, in ms.
   */
  react(feeling: Feeling | null, options?: { isLate?: boolean; isNew?: boolean }): number;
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
  /** taiFeelings.ts; without it `react` does nothing. */
  feelings?: typeof Feelings;
}

/** How long Tai looks at the clock, in ms. */
const CLOCK_MS = 1000;

/** How long it takes to come to rest when something else begins. */
export const REST_MS = 100;

/**
 * The parts that only move, and stay in view. A way back to rest is laid over what they do next, so
 * that both go on at once; the others (an arm, a gasp, shut eyes) fade out where they are.
 */
const ALWAYS_SEEN: ReadonlySet<Part> = new Set<Part>([
  ...(['body', 'head', 'near-ear', 'far-ear', 'near-brow', 'far-brow'] as const),
  ...(['glasses', 'near-eye', 'far-eye', 'lids'] as const),
]);

interface Moving {
  part: Part;
  animation: Animation;
}

/**
 * What was played last for each feeling, and what it looked like, by any Tai of the page: one that
 * is there anew with every answer, or at the end of every game, does not begin with the same again.
 */
const lastWay = new Map<Feeling | 'small', Reaction>();
let lastLook: string | Reaction | null = null;
const looksLike = (way: Reaction) => way.like ?? way;

export function bringToLife(
  svg: SVGSVGElement,
  { mood: first, chance = Math.random, clock, feelings }: TaiLifeOptions,
): TaiLife {
  let mood = first;
  /** The mood that was drawn before that, until `react` has shown the way from it. */
  let before = first;
  let since = performance.now();
  let done = new Set<Act>();
  let last: Act | null = null;
  let timer: number | undefined;
  let backFromClock: number | undefined;
  let gaze: Element | null = null;
  let isSeen = typeof IntersectionObserver === 'undefined';
  /** The small thing that Tai is at by the way. */
  let between: Moving[] = [];
  /** Everything else that may be moving. */
  let moving: Moving[] = [];
  /** Tai is on the way back to rest already. */
  let isComingBack = false;
  /** What was felt last, the newest at the end. */
  let felt: Feeling[] = [];

  const partOf = (part: Part | 'gaze') =>
    part === 'body' ? svg : svg.querySelector<SVGElement>(`[data-part="${part}"]`);

  function playAll(takes: Take[]): Moving[] {
    return takes.flatMap(({ part, frames, ms, delay, easing }) => {
      const options = { duration: ms, delay, easing, fill: 'backwards' as const };
      const animation = play(partOf(part), frames, options);
      return animation ? { part, animation } : [];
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
    for (const { animation } of between) {
      if (animation.playState === 'running') animation.updatePlaybackRate(4);
    }
    if (between.length > 0) isComingBack = false;
    moving.push(...between);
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

  /** One of the ways to show a feeling: not the last one again, nor one that looks like it. */
  function wayOf(feeling: Feeling, { REACTIONS, SMALL }: typeof Feelings): Reaction {
    const isMuch = felt.length === 2 && felt.every((each) => each === feeling);
    felt = isMuch ? felt : [...felt, feeling].slice(-2);
    const all: Reaction[] = Object.values(isMuch ? SMALL : REACTIONS[feeling]);
    const key = isMuch ? 'small' : feeling;
    // What was seen a moment ago counts for more than what this feeling had the last time.
    const others = all.filter((way) => looksLike(way) !== lastLook);
    const way = anotherOf(others.length > 0 ? others : all, lastWay.get(key) ?? null, chance);
    lastWay.set(key, way);
    lastLook = looksLike(way);
    return way;
  }

  /** Stops everything, and tells where each part was. */
  function halt(): { part: Part; transform: string; opacity: string }[] {
    const running = moving.filter(({ animation }) => animation.playState === 'running');
    // Where everything is, is read before anything is stopped.
    const places = [...new Set(running.map(({ part }) => part))].map((part) => {
      const { transform, opacity } = getComputedStyle(partOf(part)!);
      return { part, transform, opacity };
    });
    for (const { animation } of moving) animation.cancel();
    moving = [];
    return places;
  }

  /** The way from there to where the parts are now, whether they stand still or are off again. */
  function comeFrom(places: ReturnType<typeof halt>): void {
    for (const { part, transform, opacity } of places) {
      const element = partOf(part)!;
      const isSeen = ALWAYS_SEEN.has(part);
      const end = part === 'body' ? 'scale(1, 1)' : 'translate(0, 0)';
      const frames = isSeen
        ? [{ transform }, { transform: end }]
        : [
            { transform, opacity },
            { transform, opacity: getComputedStyle(element).opacity },
          ];
      const animation = play(element, frames, {
        duration: REST_MS,
        easing: EASE.settle,
        composite: isSeen ? 'add' : 'replace',
      });
      if (animation) moving.push({ part, animation });
    }
  }

  return {
    react(feeling, { isLate = false, isNew = false } = {}) {
      const from = isNew ? 'thinking' : isLate ? mood : before;
      before = mood;
      isComingBack = false;
      if (!feelings || !moves()) {
        halt();
        return 0;
      }
      const places = halt();
      const takes = feelings.reactionTakes(feeling && wayOf(feeling, feelings), from, mood);
      moving = playAll(takes);
      comeFrom(places);
      return feelings.lengthOf(takes);
    },
    rest() {
      if (!isComingBack) comeFrom(halt());
      isComingBack = true;
    },
    settle(to) {
      before = mood;
      mood = to;
      // Whoever draws a mood and says no more has shown it: the next way does not begin before it.
      queueMicrotask(() => {
        before = mood;
      });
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
