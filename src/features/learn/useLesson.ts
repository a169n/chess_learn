// A lesson that is being taken: its state, the sounds and the pauses that go with it, and
// the saving of what is done. What happens is decided in player.ts.
import { useCallback, useEffect, useRef, useState } from 'react';
import { playSound } from '@/board';
import type { Lesson } from '@/content/lessons/schema';
import {
  lessonReducer,
  openLesson,
  progressOf,
  type LessonAction,
  type LessonState,
  type SavedLesson,
} from './player';
import { saveLesson } from './progress';

/** How long after the learner's move the opponent's reply is played, in ms. */
export const REPLY_MS = 500;
/** How long a wrong move stays on the board before it is taken back, in ms. */
export const RETURN_MS = 1000;

export interface LessonSession {
  state: LessonState;
  /** Does what the learner did. False when it had no effect: a move that is refused. */
  act: (action: LessonAction) => boolean;
}

export function useLesson(lesson: Lesson, saved: SavedLesson | undefined): LessonSession {
  const [state, setState] = useState(() => openLesson(lesson, saved));
  // The state after the last action, also before it is drawn: two things that happen in
  // the same moment follow one another.
  const latest = useRef(state);

  const act = useCallback((action: LessonAction): boolean => {
    const before = latest.current;
    const after = lessonReducer(before, action);
    if (after === before) return false;
    latest.current = after;
    setState(after);
    if (after.cue) playSound(after.cue);
    const [was, is] = [progressOf(before), progressOf(after)];
    if (
      was.stepIndex !== is.stepIndex ||
      was.mistakes !== is.mistakes ||
      was.completed !== is.completed ||
      was.skippedSteps?.length !== is.skippedSteps?.length
    ) {
      void saveLesson(after.lesson.id, is);
    }
    return true;
  }, []);

  const phase = state.step?.phase;
  const played = state.step?.played;
  useEffect(() => {
    if (phase !== 'replying' && phase !== 'returning') return;
    const timer = window.setTimeout(
      () => act({ type: phase === 'replying' ? 'reply' : 'return' }),
      phase === 'replying' ? REPLY_MS : RETURN_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase, played, state.index, act]);

  return { state, act };
}
