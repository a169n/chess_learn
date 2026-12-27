// The moves of a game, each one a button that takes the board to it. `mainline` writes
// the main line in two columns behind the move numbers, as a score sheet does; `tree`
// writes everything as running text with each variation in parentheses behind the move
// it replaces: 1. e4 e5 (1… c5 2. ♘f3) 2. ♘f3.
//
// The moves are written as the notation setting says (see MoveText.tsx): with figurines
// the piece is drawn from the piece set of the settings, in front of the rest of the move.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { moveNumberLabel, type GameTree, type Label, type TreeNode } from '@/chess';
import { useI18n } from '@/i18n/react';
import { LabelBadge } from './LabelBadge';
import styles from './MoveList.module.css';
import { LOW_WINDOW } from './sideBySide';
import { MoveText, spaced, useMoveName } from './MoveText';

export interface MoveListProps {
  /** The game. It is changed in place, so the list reads it afresh every time it is drawn. */
  tree: GameTree;
  /** The id of the move the board stands on: it is marked and kept in view. */
  currentId: string;
  /** Called with the id of the node of a move that was clicked. */
  onSelect: (id: string) => void;
  /** The review label of a move, by the id of its node: its badge stands behind the move. */
  labels?: Map<string, Label>;
  /** `mainline`: the main line in two columns. `tree`: all moves, variations in parentheses. Default `mainline`. */
  mode?: 'mainline' | 'tree';
}

/** How far from the edge of its box a move that was scrolled to comes to stand, in pixels. */
const EDGE = 8;

/**
 * The boxes round an element that scroll, from the inside out. The page itself is none, nor is
 * the panel in a low window: it scrolls as one there, as the page does on a phone, and going
 * through the game must not carry off what else is in it.
 */
function scrollBoxesOf(element: HTMLElement): HTMLElement[] {
  const boxes: HTMLElement[] = [];
  for (let box = element.parentElement; box !== null; box = box.parentElement) {
    if (box === document.body || box === document.documentElement) break;
    const { overflowY } = getComputedStyle(box);
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue;
    boxes.push(box);
    if (window.matchMedia?.(LOW_WINDOW).matches) break;
  }
  return boxes;
}

/** How far a move sticks out of a box above and below, in pixels; 0 or less where it does not. */
function hiddenIn(box: HTMLElement, move: HTMLElement): { above: number; below: number } {
  const top = box.getBoundingClientRect().top + box.clientTop;
  const place = move.getBoundingClientRect();
  return { above: top - place.top, below: place.bottom - (top + box.clientHeight) };
}

/**
 * Scrolls the boxes round a move so far that the move can be seen. The page itself is
 * never scrolled: on a phone the list is below the board, and a move played on the board
 * must not carry the board off the screen. (`scrollIntoView` would do just that.)
 */
function reveal(move: HTMLElement): void {
  for (const box of scrollBoxesOf(move)) {
    const { above, below } = hiddenIn(box, move);
    if (above > 0) box.scrollTop = Math.max(0, box.scrollTop - above - EDGE);
    else if (below > 0) box.scrollTop += below + EDGE;
  }
}

/** Whether a move can be seen whole. A pixel is left to the rounding of the browser. */
function isInView(move: HTMLElement): boolean {
  return scrollBoxesOf(move).every((box) => {
    const { above, below } = hiddenIn(box, move);
    return above <= 1 && below <= 1;
  });
}

/** What every move of a list needs to be drawn, whichever way the list is laid out. */
interface Drawing {
  currentId: string;
  /** The button of the current move ends up here. */
  currentMove: RefObject<HTMLButtonElement | null>;
  onSelect: (id: string) => void;
  labels: Map<string, Label> | undefined;
  /** The name of a move for screen readers. */
  nameOf: (ply: number, san: string) => string;
  /** The name of a label. */
  labelNames: Record<Label, string>;
}

function Move({ node, drawing }: { node: TreeNode; drawing: Drawing }) {
  const san = node.move?.san ?? '';
  const label = drawing.labels?.get(node.id);
  const current = node.id === drawing.currentId;
  const name = drawing.nameOf(node.ply, san);

  return (
    <button
      type="button"
      ref={current ? drawing.currentMove : undefined}
      className={styles.move}
      aria-current={current ? 'true' : undefined}
      aria-label={label ? `${name}, ${drawing.labelNames[label]}` : name}
      onClick={() => drawing.onSelect(node.id)}
    >
      <span className={styles.text}>
        <span>
          <MoveText san={san} />
        </span>
        {label && <LabelBadge label={label} size={16} />}
      </span>
    </button>
  );
}

/** The main line, a row for each move number: the number, White's move, Black's move. */
function Rows({ tree, drawing }: { tree: GameTree; drawing: Drawing }) {
  const rows: { number: number; white: TreeNode | null; black: TreeNode | null }[] = [];
  for (const node of tree.mainline()) {
    const last = rows.at(-1);
    if (node.ply % 2 === 1) rows.push({ number: (node.ply + 1) / 2, white: node, black: null });
    else if (last) last.black = node;
    // A game that begins with a move by Black: White's place in the first row stays empty.
    else rows.push({ number: node.ply / 2, white: null, black: node });
  }

  // The spaces between the parts are for whoever copies the list: the styles ignore them.
  return rows.map(({ number, white, black }) => (
    <div className={styles.row} data-row="" key={number}>
      <span className={styles.number}>{number}.</span>{' '}
      {white ? <Move node={white} drawing={drawing} /> : <span className={styles.gap}>…</span>}{' '}
      {black && <Move node={black} drawing={drawing} />}{' '}
    </div>
  ));
}

/** All the moves as running text, the variations in parentheses. */
function Tree({ tree, drawing }: { tree: GameTree; drawing: Drawing }) {
  /** A move, behind its number where it needs one: every move by White, and Black's after a break. */
  const item = (node: TreeNode, numbered: boolean): ReactNode => (
    <span className={styles.item} key={node.id}>
      {(numbered || node.ply % 2 === 1) && (
        <>
          <span className={styles.number}>{moveNumberLabel(node.ply)}</span>{' '}
        </>
      )}
      <Move node={node} drawing={drawing} />
    </span>
  );

  /**
   * The moves that follow `from`, with every variation along the way. `numberFirst` says
   * whether the first of them carries its number whichever side plays it.
   */
  const line = (from: TreeNode, numberFirst: boolean): ReactNode[] => {
    const parts: ReactNode[] = [];
    let numbered = numberFirst;
    let at = from;
    while (at.children.length > 0) {
      const [mainId, ...others] = at.children;
      const main = tree.get(mainId);
      parts.push(item(main, numbered));
      numbered = false;
      // The other moves that were tried in place of this one, each with what followed it.
      for (const id of others) {
        const other = tree.get(id);
        parts.push(
          <span className={styles.variation} key={`(${id}`}>
            <span className={styles.open}>(</span>
            {spaced([item(other, true), ...line(other, false)])}
            <span className={styles.close}>)</span>
          </span>,
        );
        // After a variation a move by Black says its number again: 1. e4 (1. d4) 1… e5.
        numbered = true;
      }
      at = main;
    }
    return parts;
  };

  return spaced(line(tree.get(tree.rootId), true));
}

/**
 * The list is as tall as its moves. Put it into a box that scrolls
 * (`flex: 1; min-height: 0; overflow: auto` in the panel of `BoardLayout`): the list then
 * keeps the current move in view inside that box, also when the box changes its height, and
 * never scrolls the page.
 */
export function MoveList({ tree, currentId, onSelect, labels, mode = 'mainline' }: MoveListProps) {
  const { t } = useI18n();
  const nameOf = useMoveName();
  const list = useRef<HTMLDivElement>(null);
  const currentMove = useRef<HTMLButtonElement>(null);
  /** Whether the current move could be seen when the list was last scrolled. */
  const inView = useRef(true);
  /** Where the list itself has scrolled each box to. */
  const scrolledTo = useRef(new WeakMap<HTMLElement, number>());

  const show = useCallback(() => {
    if (!currentMove.current) return;
    reveal(currentMove.current);
    for (const box of scrollBoxesOf(currentMove.current)) {
      scrolledTo.current.set(box, box.scrollTop);
    }
  }, []);

  useLayoutEffect(() => {
    show();
    inView.current = true;
  }, [currentId, show]);

  // The box round the list gets smaller when something above or below it grows (the lines
  // of the engine, the name of the opening), and the lines of the list break elsewhere when
  // a font arrives. The current move stays in view then, unless the learner had scrolled
  // away from it to read another part of the game.
  useEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const boxes = scrollBoxesOf(element);
    const scrolled = ({ currentTarget }: Event) => {
      // The browser tells of a scroll a moment later. One of the list's own says nothing
      // about the learner, and the box may have got smaller since: it is where the move was
      // brought into view.
      const box = currentTarget as HTMLElement;
      if (box.scrollTop === scrolledTo.current.get(box)) {
        inView.current = true;
        return;
      }
      inView.current = currentMove.current === null || isInView(currentMove.current);
    };
    const observer = new ResizeObserver(() => {
      if (inView.current) show();
    });
    for (const part of [element, ...boxes]) observer.observe(part);
    for (const box of boxes) box.addEventListener('scroll', scrolled, { passive: true });
    return () => {
      observer.disconnect();
      for (const box of boxes) box.removeEventListener('scroll', scrolled);
    };
  }, [show]);

  const drawing: Drawing = {
    currentId,
    currentMove,
    onSelect,
    labels,
    nameOf,
    labelNames: t.board.labels,
  };

  return (
    <div
      ref={list}
      className={mode === 'tree' ? styles.tree : styles.rows}
      role="group"
      aria-label={t.board.moves.name}
    >
      {mode === 'tree' ? (
        <Tree tree={tree} drawing={drawing} />
      ) : (
        <Rows tree={tree} drawing={drawing} />
      )}
    </div>
  );
}
