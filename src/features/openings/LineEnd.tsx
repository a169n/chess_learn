// The end of a line: how it went and when it comes back, what to aim for in the position, and
// where to go from here.
import { Bot, Microscope, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Opening } from '@/content/openings/schema';
import { useI18n } from '@/i18n/react';
import { handOver } from '@/lib/handOver';
import { localePath } from '@/lib/paths';
import { playFromPath } from '@/lib/playFrom';
import { GameTree } from '@/chess';
import { daysUntil, useOpeningRows } from '@/storage';
import { Button, ComingTai, LinkButton } from '@/ui';
import { fenOf } from './drill';
import { feltAtEnd } from './feels';
import styles from './LineEnd.module.css';
import panel from './Panel.module.css';
import { dueTasks, hashOf, nextTask, type OpeningCard } from './plan';
import { Prose } from './Prose';
import type { DrillControl } from './useDrill';

export interface LineEndProps {
  opening: Opening;
  side: 'white' | 'black';
  control: DrillControl;
  cards: OpeningCard[];
}

export function LineEnd({ opening, side, control, cards }: LineEndProps) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.end;
  const { drill, act, saved } = control;
  const { way, line, slips } = drill;
  const rows = useOpeningRows();
  const [now] = useState(() => Date.now());

  // The button that led here is gone.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const moves = line.plies.map(({ played }) => played.uci);
  const here = { id: opening.id, lines: opening.lines.map(({ id }) => id) };
  const [due] = dueTasks(cards, rows, now);
  const next = due ?? nextTask(here, rows, now, line.line.id);
  const isLearnt = way === 'learn';
  const nextHref =
    next &&
    (next.opening === opening.id ? '' : localePath(lang, `openings/${next.opening}`)) +
      hashOf(next.way, next.line);
  const inDays = saved?.dueAt ? Math.max(1, daysUntil(saved.dueAt, now)) : 1;

  /** The analysis board gets the whole line, and stands at its end. */
  function analyse(event: React.MouseEvent): void {
    const tree = GameTree.fromFen();
    let at = tree.rootId;
    for (const move of moves) at = tree.addMove(at, move)?.id ?? at;
    if (!handOver({ pgn: tree.toPgn(), at: moves.length, orientation: side })) return;
    event.preventDefault();
    window.location.assign(localePath(lang, 'analysis'));
  }

  return (
    <div className={panel.panel} data-testid="line-end">
      <div className={panel.body}>
        <div className={styles.head}>
          <h2 className={styles.title} ref={heading} tabIndex={-1}>
            {isLearnt ? words.read : slips === 0 ? words.clean : words.slips(slips)}
          </h2>
          <p className={styles.back}>
            {isLearnt
              ? words.readText
              : slips === 0
                ? words.comesBack(inDays)
                : words.comesBackSoon}
          </p>
          <ComingTai {...feltAtEnd(drill)} facesLeft words={() => heading.current} />
        </div>
        <h3 className={styles.aim}>{words.aim}</h3>
        <Prose text={line.line.end.text} />
        <div className={styles.more}>
          <LinkButton fullWidth icon={<Bot />} href={playFromPath(lang, { moves, side })}>
            {words.playOn}
          </LinkButton>
          <Button fullWidth icon={<RotateCcw />} onClick={() => act({ type: 'restart' })}>
            {words.again}
          </Button>
          <LinkButton
            fullWidth
            variant="ghost"
            icon={<Microscope />}
            href={`${localePath(lang, 'analysis')}?fen=${encodeURIComponent(fenOf(drill))}&side=${side}`}
            onClick={analyse}
          >
            {words.analyse}
          </LinkButton>
        </div>
      </div>
      <div className={panel.dock}>
        {isLearnt ? (
          <LinkButton variant="primary" size="lg" fullWidth href={hashOf('practise', line.line.id)}>
            {words.practise}
          </LinkButton>
        ) : nextHref ? (
          <LinkButton variant="primary" size="lg" fullWidth href={nextHref}>
            {next.why === 'due' ? words.nextDue : words.next}
          </LinkButton>
        ) : (
          <LinkButton variant="primary" size="lg" fullWidth href={localePath(lang, 'openings')}>
            {t.openingTrainer.page.toAll}
          </LinkButton>
        )}
        <a className={panel.toLines} href="#">
          {t.openingTrainer.drill.leave}
        </a>
      </div>
      <span className="visually-hidden" data-testid="fen" aria-hidden="true">
        {fenOf(drill)}
      </span>
    </div>
  );
}
