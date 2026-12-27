// The first view of an opening: its idea, the plans, and its lines. Every thought is a button that
// draws itself on the board.
import { GraduationCap, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Board, BoardLayout } from '@/board';
import { plainText, textIn } from '@/content/lessons/text';
import { positionAt, type PlayedLine } from '@/content/openings/lines';
import type { Opening, OpeningLine, Thought } from '@/content/openings/schema';
import { useI18n } from '@/i18n/react';
import { cx } from '@/lib/cx';
import { playFromPath } from '@/lib/playFrom';
import { daysUntil, lineKey, useOpeningRows, type OpeningProgress } from '@/storage';
import { LinkButton } from '@/ui';
import { arrowsOf, tonesOf } from './drawing';
import styles from './Overview.module.css';
import panel from './Panel.module.css';
import { hashOf, nextTask, stateOf } from './plan';
import { Prose } from './Prose';

export interface OverviewProps {
  opening: Opening;
  side: 'white' | 'black';
  fen: string;
  played: Map<string, PlayedLine>;
}

export function Overview({ opening, side, fen, played }: OverviewProps) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.overview;
  const rows = useOpeningRows();
  const [now] = useState(() => Date.now());
  const { idea, plans, lines } = opening;
  const [chosen, setChosen] = useState<Thought>(idea[0]);
  const shown = chosen.at ? positionAt(opening, chosen.at, side) : fen;

  const thought = (each: Thought, label?: string) => (
    <button
      type="button"
      className={cx(styles.thought, chosen === each && styles.isChosen)}
      aria-pressed={chosen === each}
      onClick={() => setChosen(each)}
    >
      {label && <strong className={styles.who}>{label}</strong>}
      <Prose text={each.text} />
    </button>
  );

  const card = { id: opening.id, lines: lines.map(({ id }) => id) };
  const task = nextTask(card, rows, now);
  const nextTitle = task && lines.find(({ id }) => id === task.line)!.title;
  const main = played.get(lines[0].id)!;

  return (
    <div className={styles.overview}>
      <BoardLayout
        board={
          <Board
            fen={shown}
            orientation={side}
            arrows={arrowsOf(chosen, shown, side)}
            squareTones={tonesOf(chosen)}
          />
        }
        side={
          <div className={panel.panel}>
            <div className={panel.body}>
              <p className={styles.you}>
                {words.you[side]}. {words.pick}
              </p>
              <section aria-label={words.idea}>
                <h2 className={styles.heading}>{words.idea}</h2>
                <ol className={styles.thoughts} role="list">
                  {idea.map((each, index) => (
                    <li key={index}>{thought(each)}</li>
                  ))}
                </ol>
              </section>
              <section aria-label={words.plans}>
                <h2 className={styles.heading}>{words.plans}</h2>
                <ul className={styles.thoughts} role="list">
                  <li>{thought(plans.white, words.white)}</li>
                  <li>{thought(plans.black, words.black)}</li>
                </ul>
              </section>
              <section aria-label={words.lines} id="lines">
                <h2 className={styles.heading}>{words.lines}</h2>
                <ul className={styles.lines} role="list">
                  {lines.map((line) => (
                    <Line
                      key={line.id}
                      line={line}
                      row={rows[lineKey(opening.id, line.id)]}
                      now={now}
                    />
                  ))}
                </ul>
              </section>
              <span className="visually-hidden" data-testid="fen" aria-hidden="true">
                {shown}
              </span>
            </div>
            <div className={panel.dock}>
              {task && nextTitle ? (
                <LinkButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  href={hashOf(task.way, task.line)}
                >
                  <span className={styles.start}>
                    {words.start[task.why]}: {plainText(textIn(nextTitle, lang), lang)}
                  </span>
                </LinkButton>
              ) : (
                <>
                  <p className={panel.note}>{words.allKnown}</p>
                  <LinkButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    href={playFromPath(lang, {
                      moves: main.plies.map(({ played: move }) => move.uci),
                      side,
                    })}
                  >
                    {words.playOn}
                  </LinkButton>
                </>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}

interface LineProps {
  line: OpeningLine;
  row: OpeningProgress | undefined;
  now: number;
}

function Line({ line, row, now }: LineProps) {
  const { lang, t } = useI18n();
  const words = t.openingTrainer.overview;
  const state = stateOf(row, now);
  const kind = line.kind === 'main' ? words.main : line.kind === 'trap' ? words.trap : null;
  return (
    <li className={styles.line} data-line={line.id} data-state={state}>
      <h3 className={styles.title}>{plainText(textIn(line.title, lang), lang)}</h3>
      <p className={styles.state}>
        {kind && <span className={cx(styles.kind, styles[line.kind])}>{kind}</span>}
        <span>
          {state === 'known'
            ? words.state.known(Math.max(1, daysUntil(row!.dueAt!, now)))
            : words.state[state]}
        </span>
      </p>
      <div className={styles.ways}>
        <LinkButton size="sm" icon={<GraduationCap />} href={hashOf('learn', line.id)}>
          {words.learn}
        </LinkButton>
        <LinkButton
          size="sm"
          icon={state === 'due' ? <RotateCcw /> : <Play />}
          variant={state === 'due' || state === 'read' ? 'primary' : 'secondary'}
          href={hashOf('practise', line.id)}
        >
          {words.practise}
        </LinkButton>
      </div>
    </li>
  );
}
