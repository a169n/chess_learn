// Tai in the review: notices the move on the board, feels it with the learner, and looks at the
// words of the card. Tai looks out from behind something, so that neither the card nor the board
// has to make room: on a phone from behind the buttons that step through the game, in the empty
// half of the player's row; on a computer from behind the card, beside the graph (Report.tsx).
//
// This is the only place of the review that draws the coach. What is felt is in feels.ts.
import { type Ref, useImperativeHandle, useRef } from 'react';
import { Tai, type TaiCues, useTaiMoment } from '@/ui';
import styles from './CoachTai.module.css';
import { feltAt, glancesAt, type Scene } from './feels';

export interface CoachTaiProps {
  scene: Scene;
  /** How many moves of the game have been played. */
  at: number;
  /** An element with the board in it. */
  board: () => Element | null;
  /** Gives a function for a press on the board: Tai looks where the learner's hand goes. */
  watcher: Ref<(at: Element) => void>;
}

const words = () => document.querySelector('[data-testid="coach-text"]');

export function CoachTai({ scene, at, board, watcher }: CoachTaiProps) {
  const { mode } = scene;
  const tai = useRef<TaiCues>(null);
  const { feeling, mood } = feltAt(scene);
  const place = mode.kind === 'line' ? mode.at : mode.kind === 'try' ? mode.phase : '';
  const look = useTaiMoment(
    tai,
    {
      key: `${mode.kind} ${at} ${place}`,
      feeling,
      isStep: mode.kind === 'game',
      glances: (ms) => glancesAt(scene, ms),
    },
    { words, board },
  );
  useImperativeHandle(watcher, () => look);
  return (
    <div className={styles.coach} data-testid="coach-tai" aria-hidden="true">
      <Tai mood={mood} isLed facesLeft life={tai} />
    </div>
  );
}
