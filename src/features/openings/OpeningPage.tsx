// What the page of an opening mounts: the overview, or one of its lines at work.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { isSideBySide, scrollToStart } from '@/board';
import { loadAnswers, type AnswerFile } from '@/content/openings/answers';
import { playLine } from '@/content/openings/lines';
import type { Opening } from '@/content/openings/schema';
import type { Lang } from '@/i18n/config';
import { AppShell } from '@/ui';
import { DrillScreen } from './DrillScreen';
import { Overview } from './Overview';
import type { OpeningCard } from './plan';
import { readRoute, useHash } from './useRoute';

export interface OpeningPageProps {
  lang: Lang;
  opening: Opening;
  /** The learner's side. */
  side: 'white' | 'black';
  /** The position of the overview. */
  fen: string;
  /** Every opening that is written, for what is due in the others. */
  cards: OpeningCard[];
}

export function OpeningPage({ lang, ...props }: OpeningPageProps) {
  return (
    <AppShell lang={lang}>
      <Screen {...props} />
    </AppShell>
  );
}

function Screen({ opening, side, fen, cards }: Omit<OpeningPageProps, 'lang'>) {
  const hash = useHash();
  const route = readRoute(
    hash,
    opening.lines.map(({ id }) => id),
  );
  const played = useMemo(
    () => new Map(opening.lines.map((line) => [line.id, playLine(opening, line, side)])),
    [opening, side],
  );
  // Asked for with the page: they are there before the first move is made.
  const [answers, setAnswers] = useState<AnswerFile>({});
  useEffect(() => {
    let isGone = false;
    void loadAnswers(opening.id).then((file) => {
      if (!isGone) setAnswers(file);
    });
    return () => {
      isGone = true;
    };
  }, [opening.id]);

  // Another view begins at its beginning. The page itself, when it is opened, stays where it is,
  // unless it was opened at a line: then the board and its text are what the visitor came for.
  // (On a phone whose first screen is all header and board it goes there as well.)
  const shown = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (shown.current === hash) return;
    const isFirst = shown.current === null;
    shown.current = hash;
    if (!isFirst || hash !== '' || (window.scrollY === 0 && !hasTextInView())) showBoard();
  }, [hash]);

  const line = route && played.get(route.line);
  if (!route || !line) return <Overview opening={opening} side={side} fen={fen} played={played} />;
  return (
    <DrillScreen
      key={hash}
      opening={opening}
      side={side}
      line={line}
      way={route.way}
      answers={answers}
      cards={cards}
    />
  );
}

/** Whether a few lines are to be seen between the board and the button at the foot of the window. */
function hasTextInView(): boolean {
  if (isSideBySide()) return true;
  const board = document.querySelector('[data-testid="board"]');
  if (!board) return true;
  const { top, width } = board.getBoundingClientRect();
  return window.innerHeight - (top + width) >= 200;
}

/** The room under the board, in px, in which a card with its buttons fits. */
const ROOM_UNDER_BOARD = 360;

/**
 * On a phone the page is scrolled past the header of the site: to the line with the name of the
 * opening, or, in a window too low for that, to the board. Beside each other nothing is scrolled.
 */
function showBoard(): void {
  if (isSideBySide()) return scrollToStart();
  const bar = document.querySelector('[data-opening-bar]');
  const board = document.querySelector('[data-testid="board"]');
  if (!bar || !board) return;
  const from = bar.getBoundingClientRect();
  const to = board.getBoundingClientRect();
  const isRoom = window.innerHeight - (to.top - from.top) - to.width >= ROOM_UNDER_BOARD;
  window.scrollTo(0, Math.floor((isRoom ? from : to).top + window.scrollY));
}
