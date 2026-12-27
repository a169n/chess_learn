import { BoardLayout } from './BoardLayout';
import styles from './BoardFallback.module.css';

export interface BoardFallbackProps {
  title: string;
  /** Said under the title: 'Loading…'. */
  text: string;
  /**
   * Where a narrow window has the title: above the board, in the panel under it, or alone,
   * for a page that shows no board there at first. A wide one has it in the panel.
   */
  narrow: 'above' | 'under' | 'alone';
  /** The page has a bar with a player above and below the board. */
  bars?: boolean;
}

/**
 * A page with a board while its script is on the way: the title, and a board and a panel of
 * the size they will have. It is drawn into the page when the site is built and goes into the
 * slot "fallback" of the page component:
 *
 *     <PlayPage lang={lang} client:only="react">
 *       <BoardFallback slot="fallback" title={t.title} text={…} narrow="alone" />
 *     </PlayPage>
 */
export function BoardFallback({ title, text, narrow, bars = false }: BoardFallbackProps) {
  const head = (
    <>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text} data-loading>
        {text}
      </p>
    </>
  );
  return (
    <div className={styles.page} data-narrow={narrow}>
      {/* Of the two titles one is seen, by the width of the window. */}
      {narrow !== 'under' && <div className={styles.first}>{head}</div>}
      <div className={styles.layout}>
        <BoardLayout
          above={bars ? <div className={styles.bar} /> : undefined}
          below={bars ? <div className={styles.bar} /> : undefined}
          board={<div className={styles.board} />}
          side={<div className={styles.panel}>{head}</div>}
        />
      </div>
    </div>
  );
}
