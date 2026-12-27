// Where the puzzles from the learner's own mistakes come from: Tai asks where the games are, says how
// far the search is, and what has come of it. Nothing is asked of Chess.com or Lichess before the
// button is pressed.
import { type SubmitEvent, useEffect, useId, useRef, useState } from 'react';
import { engineRuns } from '@/engine';
// Not from '@/games': its lists and panels are for the pages that show games.
import { SITE_NAMES, type Site, lastUsername } from '@/games/usernames';
import { useI18n } from '@/i18n/react';
import { localePath } from '@/lib/paths';
import type { Request } from '@/mistakes/progress';
import { Button, LinkButton, ProgressBar } from '@/ui';
import { puzzlesUrl } from '../address';
import type { StatusText } from '../statusText';
import { Talk } from '../Talk';
import { follow } from '../useAddress';
import styles from './Mistakes.module.css';
import type { Collecting } from './useCollector';

const COUNTS = [10, 20, 50];
/** How many more are offered at the end. */
const MORE = 20;
const SITES: Site[] = ['chesscom', 'lichess'];

export interface CollectProps {
  collecting: Collecting;
  /** How many puzzles wait to be solved. */
  waiting: number;
  /** There are puzzles already, whether they wait or not. */
  hasOwn: boolean;
  /** Called before the search begins: the view has to stay while puzzles come in. */
  onStart: () => void;
}

export function Collect({ collecting, waiting, hasOwn, onStart }: CollectProps) {
  const { lang, t } = useI18n();
  const words = t.mistakes.collect;
  const { progress, collector, countHere, hasFailed, load } = collecting;
  const { at, request, done, of, part, found, leftOut, why, hasMore } = progress;
  useEffect(load, [load]);

  /** The learner wants to choose anew, though there is something to be said of the last search. */
  const [isAnew, setIsAnew] = useState(false);
  const isChoosing = !hasFailed && (at === 'idle' || isAnew);
  function start(next: Request | null): void {
    if (!next || !collector) return;
    setIsAnew(false);
    onStart();
    collector.start(next);
  }

  const site = request && request.from !== 'here' ? SITE_NAMES[request.from] : null;
  const said = saidOf();
  function saidOf(): StatusText {
    const plain = { sign: 'solution', tone: 'plain' } as const;
    if (hasFailed) {
      const { unavailableText } = t.puzzles.status;
      return { sign: 'wrong', tone: 'wrong', title: words.title, text: unavailableText };
    }
    if (isChoosing)
      return { ...plain, title: words.title, text: hasOwn ? words.leadMore : words.lead };
    switch (at) {
      case 'asking':
        return {
          ...{ sign: 'loading', tone: 'plain', text: '' },
          title: site ? words.asking(site) : words.reading,
        };
      case 'running':
        return {
          ...{ sign: 'loading', tone: 'plain' },
          title: words.progress(done + 1, of),
          text: `${words.foundSoFar(found)} ${waiting > 0 ? words.stay : words.wait}`,
        };
      case 'stopped':
        return { ...plain, title: words.stopped, text: words.left(request?.count ?? 0) };
      case 'failed': {
        const text =
          why === 'engine' || why === null
            ? engineRuns()
              ? t.review.running.failed
              : t.common.oldBrowser
            : t.games.errors[why](site ?? '');
        return { sign: 'wrong', tone: 'wrong', title: words.stopped, text };
      }
      default:
        if (of === 0) return { ...plain, title: words.doneTitle, text: words.nothingNew };
        return {
          ...{ sign: found > 0 ? 'right' : 'solution', tone: found > 0 ? 'right' : 'plain' },
          title: words.doneTitle,
          text: words.done(found, of),
        };
    }
  }

  // The button that was pressed is gone: the keyboard goes on from what Tai says.
  const heading = useRef<HTMLParagraphElement>(null);
  const phase = isChoosing ? 'idle' : at;
  const before = useRef(phase);
  useEffect(() => {
    if (before.current === phase) return;
    before.current = phase;
    const { activeElement } = document;
    if (!activeElement || activeElement === document.body) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const solve = waiting > 0 && (
    <LinkButton
      key="solve"
      variant="primary"
      size="lg"
      href={puzzlesUrl(lang, 'mistakes')}
      onClick={follow}
    >
      {words.solve}
    </LinkButton>
  );
  const anew = <Button onClick={() => setIsAnew(true)}>{words.other}</Button>;

  return (
    <div className="container narrow" data-testid="collect" data-at={phase}>
      <h1 className={styles.heading} tabIndex={-1}>
        {t.mistakes.name}
      </h1>
      <div className={styles.collect}>
        <Talk said={said} change={null} headingRef={heading} isGreat={false} tai={undefined} />
        {hasFailed && (
          <div className={styles.buttons}>
            <Button variant="primary" size="lg" onClick={load}>
              {t.common.actions.retry}
            </Button>
          </div>
        )}
        {isChoosing && (
          <Choice countHere={countHere} isReady={collector !== null} onStart={start} />
        )}
        {!isChoosing && at === 'running' && (
          <ProgressBar
            value={(done + part) / Math.max(1, of)}
            aria-label={words.progress(done + 1, of)}
          />
        )}
        {!isChoosing && (at === 'running' || at === 'asking') && (
          <div className={styles.buttons}>
            {solve}
            <Button size="lg" onClick={() => collector?.stop()}>
              {words.stop}
            </Button>
          </div>
        )}
        {!isChoosing && (at === 'stopped' || at === 'failed') && (
          <div className={styles.buttons}>
            {solve}
            <Button
              variant={waiting > 0 ? 'secondary' : 'primary'}
              size="lg"
              onClick={() => start(request)}
            >
              {at === 'failed' ? t.common.actions.retry : words.goOn}
            </Button>
            {anew}
          </div>
        )}
        {!isChoosing && at === 'done' && (
          <>
            <div className={styles.buttons}>
              {solve}
              {hasMore && (
                <Button size="lg" onClick={() => start(request && { ...request, count: MORE })}>
                  {words.more(MORE)}
                </Button>
              )}
              {anew}
            </div>
            {leftOut > 0 && <p className={styles.note}>{words.leftOut(leftOut)}</p>}
          </>
        )}
        {isChoosing && hasOwn && (
          <a className={styles.usual} href={puzzlesUrl(lang, 'mistakes')} onClick={follow}>
            {t.puzzles.picker.back}
          </a>
        )}
        {isChoosing && !hasOwn && (
          <a className={styles.usual} href={localePath(lang, 'puzzles')} onClick={follow}>
            {t.mistakes.actions.usual}
          </a>
        )}
      </div>
    </div>
  );
}

function Choice({
  countHere,
  isReady,
  onStart,
}: {
  countHere: Collecting['countHere'];
  isReady: boolean;
  onStart: (request: Request) => void;
}) {
  const { t } = useI18n();
  const words = t.mistakes.collect;
  const id = useId();
  const [here, setHere] = useState<number | null>(null);
  const [chosen, setChosen] = useState<Request['from'] | null>(null);
  const [names, setNames] = useState<Record<Site, string>>(() => ({
    ...{ chesscom: lastUsername('chesscom'), lichess: lastUsername('lichess') },
  }));
  const [count, setCount] = useState(COUNTS[0]);
  useEffect(() => {
    let isGone = false;
    void countHere?.().then(({ games }) => {
      if (!isGone) setHere(games.length);
    });
    return () => {
      isGone = true;
    };
  }, [countHere]);

  // The site that is known from before: not what is being typed, or the field would change under it.
  const [known] = useState(() => SITES.find((site) => names[site] !== ''));
  const from = chosen ?? (here === 0 ? (known ?? 'chesscom') : 'here');
  const field = useRef<HTMLInputElement>(null);

  function submit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    onStart({ from, name: from === 'here' ? '' : names[from], count });
  }

  return (
    <form className={styles.choice} onSubmit={submit}>
      <fieldset className={styles.group}>
        <legend>{words.from}</legend>
        <div className={styles.choices}>
          <Button aria-pressed={from === 'here'} onClick={() => setChosen('here')}>
            {words.here(here ?? 0)}
          </Button>
          {SITES.map((site) => (
            <Button key={site} aria-pressed={from === site} onClick={() => setChosen(site)}>
              {SITE_NAMES[site]}
            </Button>
          ))}
        </div>
      </fieldset>
      {from !== 'here' && (
        <div className={styles.group}>
          <label htmlFor={id}>{words.name(SITE_NAMES[from])}</label>
          <input
            ref={field}
            id={id}
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            required
            value={names[from]}
            aria-describedby={`${id}-about`}
            onChange={(event) => setNames({ ...names, [from]: event.target.value })}
          />
          <p className={styles.note} id={`${id}-about`}>
            {t.games.about(SITE_NAMES[from])}
          </p>
        </div>
      )}
      {from === 'here' && here === 0 ? (
        <p className={styles.note}>{words.noneHere}</p>
      ) : (
        <>
          <fieldset className={styles.group}>
            <legend>{words.count}</legend>
            <div className={styles.choices}>
              {COUNTS.map((each) => (
                <Button key={each} aria-pressed={count === each} onClick={() => setCount(each)}>
                  {each}
                </Button>
              ))}
            </div>
          </fieldset>
          <Button type="submit" variant="primary" size="lg" disabled={!isReady || here === null}>
            {words.start}
          </Button>
          <p className={styles.note}>{words.note}</p>
        </>
      )}
    </form>
  );
}
