// What the learner chose for the last game: the level, the colour and the evaluation bar.
// The start screen offers the same again.
import { BOT_LEVELS } from '@/engine/bot';
import { readText, writeText } from './store';

export type Side = 'white' | 'black';

export interface Choices {
  /** 1 to 8. */
  level: number;
  color: Side | 'random';
  /** Whether the evaluation bar stands beside the board during the game. */
  evalBar: boolean;
}

export const DEFAULT_CHOICES: Choices = { level: 1, color: 'white', evalBar: false };

const KEY = 'cl.play.v1';

export function isLevel(value: unknown): value is number {
  return BOT_LEVELS.some(({ level }) => level === value);
}

export function loadChoices(): Choices {
  let found: Partial<Record<keyof Choices, unknown>> | null;
  try {
    found = JSON.parse(readText(KEY) ?? 'null');
  } catch {
    found = null;
  }
  const { level, color, evalBar } = found ?? {};
  return {
    level: isLevel(level) ? level : DEFAULT_CHOICES.level,
    color:
      color === 'white' || color === 'black' || color === 'random' ? color : DEFAULT_CHOICES.color,
    evalBar: typeof evalBar === 'boolean' ? evalBar : DEFAULT_CHOICES.evalBar,
  };
}

export function saveChoices(choices: Choices): void {
  writeText(KEY, JSON.stringify(choices));
}

/** The side the learner gets. */
export function sideFor(color: Choices['color'], rng: () => number = Math.random): Side {
  if (color !== 'random') return color;
  return rng() < 0.5 ? 'white' : 'black';
}
