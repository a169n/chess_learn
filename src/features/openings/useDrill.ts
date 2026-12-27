// The clock of a drill: when the opponent answers, when a move that went astray goes back, when
// the end is told; the sounds; and what is saved of it.
import { useEffect, useRef, useState } from 'react';
import { playSound, soundFor } from '@/board';
import type { AnswerFile } from '@/content/openings/answers';
import type { PlayedLine } from '@/content/openings/lines';
import { lineKey, notePractice, noteRead, type OpeningProgress } from '@/storage';
import {
  drillAfter,
  fenOf,
  nextPly,
  placeIn,
  resumeDrill,
  startDrill,
  type Drill,
  type DrillAction,
  type Place,
  type Way,
} from './drill';
import { keepPlace, nameOfDrill, placeLeft } from './left';

/** The opponent takes this long over a move, in ms: long enough to see one's own. */
const REPLY_MS = 650;
/** A move that is not of the line stands this long; longer where the answer to it is drawn. */
const ASTRAY_MS = 1100;
const ASTRAY_WITH_REPLY_MS = 2200;
/** The last move is looked at before the end is told. */
const END_MS = 900;

export interface DrillControl {
  drill: Drill;
  /** False when the action has no place now: the board then takes the move back by itself. */
  act: (action: DrillAction) => boolean;
  /** What was saved when the line was played from memory to its end. */
  saved: OpeningProgress | null;
}

export function useDrill(
  opening: string,
  line: PlayedLine,
  way: Way,
  answers: AnswerFile,
): DrillControl {
  const name = nameOfDrill(opening, line.line.id, way);
  const [state, setDrill] = useState(() => resumeDrill(startDrill(line, way), placeLeft(name)));
  const [saved, setSaved] = useState<OpeningProgress | null>(null);
  const drill = state.answers === answers ? state : { ...state, answers };

  const latest = useRef(drill);
  useEffect(() => {
    latest.current = drill;
  });

  function act(action: DrillAction): boolean {
    const before = latest.current;
    const after = drillAfter(before, action);
    if (after === before) return false;
    // Two actions before the next drawing (a press that takes a move back and picks a piece up).
    latest.current = after;
    setDrill(after);
    if (action.type === 'restart') setSaved(null);
    const move = after.astray?.move ?? line.plies[after.at - 1]?.played;
    const isNew = action.type === 'move' || (action.type === 'next' && after.at > before.at);
    if (isNew && move) playSound(soundFor(move));
    if (after.isOver && !before.isOver) {
      const key = lineKey(opening, line.line.id);
      if (way === 'learn') noteRead(key);
      else setSaved(notePractice(key, after.slips));
    }
    return true;
  }

  // Kept for a page that is loaded again, and forgotten where the line is left.
  const place = drill.isOver ? null : JSON.stringify(placeIn(drill));
  useEffect(() => keepPlace(name, place ? (JSON.parse(place) as Place) : null), [name, place]);
  useEffect(() => () => keepPlace(name, null), [name]);

  const { at, astray } = drill;
  const next = nextPly(drill);
  let wait: { action: DrillAction; ms: number } | null = null;
  if (astray) {
    wait = { action: { type: 'return' }, ms: astray.reply ? ASTRAY_WITH_REPLY_MS : ASTRAY_MS };
  } else if (way === 'practise' && !drill.isOver && !next?.byLearner) {
    wait = { action: { type: 'next' }, ms: next ? REPLY_MS : END_MS };
  }
  const waitsFor = wait?.action.type;
  const ms = wait?.ms;
  const fen = fenOf(drill);
  const timed = useRef(act);
  useEffect(() => {
    timed.current = act;
  });
  useEffect(() => {
    if (!waitsFor || ms === undefined) return;
    const timer = window.setTimeout(() => timed.current({ type: waitsFor } as DrillAction), ms);
    return () => window.clearTimeout(timer);
  }, [waitsFor, ms, at, fen]);

  return { drill, act, saved };
}
