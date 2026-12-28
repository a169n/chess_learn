// Tai with a line of words during a game, for whoever wants to be asked "Are you sure?". Tai comes
// up from behind the box with the state of the game and goes down behind it again; the words stand
// in the row above that box, which is there anyway and is hidden meanwhile (GameScreen.module.css).
// So nothing on the page makes room, and nothing moves.
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import { EASE, hurry, PeekingTai, play, type TaiCues, untilOvertaken, useTaiMoment } from '@/ui';
import type { Feels } from './feels';
import styles from './SpeakingTai.module.css';

/** What Tai says at the moment. Another key is another moment. */
export interface Speech extends Feels {
  key: string;
  text: string;
  /** false: it stood there already when the page was opened. */
  isNews: boolean;
}

export interface SpeakingTaiProps {
  /** null: Tai has nothing to say, and is not there. */
  speech: Speech | null;
  /** Gives a function for a press on the board: Tai looks where the learner's hand goes. */
  watcher: Ref<(at: Element) => void>;
}

const COMES = 260;
const GOES = 180;

const board = () => document.querySelector('[data-testid="board"]');

export function SpeakingTai({ speech, watcher }: SpeakingTaiProps) {
  // Tai is still seen on the way down when there is nothing to say any more.
  const [last, setLast] = useState(speech);
  if (speech && speech.key !== last?.key) setLast(speech);
  const shown = speech ?? last;
  if (!shown) return null;
  return <Tai speech={shown} isLeaving={!speech} onGone={() => setLast(null)} watcher={watcher} />;
}

function Tai({
  speech,
  isLeaving,
  onGone,
  watcher,
}: {
  speech: Speech;
  isLeaving: boolean;
  onGone: () => void;
  watcher: Ref<(at: Element) => void>;
}) {
  const { key, text, mood, feeling, glances, isNews } = speech;
  const tai = useRef<TaiCues>(null);
  const place = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const picture = () => place.current?.querySelector('svg');

  const look = useTaiMoment(
    tai,
    { key, feeling, isNews, glances },
    { words: () => words.current, board },
  );
  useImperativeHandle(watcher, () => look);

  // The way up. (`translate`, beside the `transform` that the breath of Tai uses.)
  useLayoutEffect(() => {
    if (!isNews) return;
    const comes = play(picture(), [{ translate: '0 100%' }, { translate: '0 0' }], {
      duration: COMES,
      easing: EASE.settle,
    });
    return comes ? untilOvertaken(() => hurry(comes)) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when Tai comes
  }, []);

  useLayoutEffect(() => {
    if (isNews) play(words.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- other words are news
  }, [text]);

  const gone = useRef(onGone);
  useLayoutEffect(() => {
    gone.current = onGone;
  });
  useEffect(() => {
    if (!isLeaving) return;
    const goes = play(picture(), [{ translate: '0 0' }, { translate: '0 100%' }], {
      duration: GOES,
      easing: 'ease-in',
      fill: 'forwards',
    });
    const end = () => gone.current();
    // Where nothing moves Tai is gone at once.
    const timer = window.setTimeout(end, goes ? GOES : 0);
    const forget = untilOvertaken(end);
    return () => {
      window.clearTimeout(timer);
      forget();
      goes?.cancel();
    };
  }, [isLeaving]);

  return (
    <div
      className={cx(styles.speaking)}
      data-testid="speaking"
      data-leaving={isLeaving || undefined}
    >
      {/* A screen reader hears the words in the state of the game. */}
      {!isLeaving && (
        <p className={styles.words} aria-hidden="true" data-testid="sure-words">
          <span ref={words}>{text}</span>
        </p>
      )}
      <PeekingTai ref={place} mood={mood} facesLeft life={tai} data-testid="sure-tai" />
    </div>
  );
}
