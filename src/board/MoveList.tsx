// The moves of a game, each one a button that takes the board to it. `mainline` writes
// the main line in two columns behind the move numbers, as a score sheet does; `tree`
// writes everything as running text with each variation in parentheses behind the move
// it replaces: 1. e4 e5 (1… c5 2. ♘f3) 2. ♘f3.
//
// The moves are written as the notation setting says. With figurines the piece is drawn
// from the piece set of the settings, in front of the rest of the move.
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import {
  formatSan,
  moveNumberLabel,
  sanPiece,
  type GameTree,
  type Label,
  type NotationStyle,
  type TreeNode,
} from '@/chess';
import { useI18n } from '@/i18n/react';
import { useSettings } from '@/storage';
import { LabelBadge } from './LabelBadge';
import styles from './MoveList.module.css';
import { PieceIcon, type PieceCode, type PieceSet } from './pieces';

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
 * Scrolls the boxes round a move so far that the move can be seen. The page itself is
 * never scrolled: on a phone the list is below the board, and a move played on the board
 * must not carry the board off the screen. (`scrollIntoView` would do just that.)
 */
function reveal(move: HTMLElement): void {
  for (let box = move.parentElement; box !== null; box = box.parentElement) {
    if (box === document.body || box === document.documentElement) return;
    const { overflowY } = getComputedStyle(box);
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue;
    const top = box.getBoundingClientRect().top + box.clientTop;
    const bottom = top + box.clientHeight;
    const place = move.getBoundingClientRect();
    if (place.top < top) box.scrollTop = Math.max(0, box.scrollTop - (top - place.top) - EDGE);
    else if (place.bottom > bottom) box.scrollTop += place.bottom - bottom + EDGE;
  }
}

/** A move as it is written on the screen. */
function Written({ san, notation, set }: { san: string; notation: NotationStyle; set: PieceSet }) {
  if (notation !== 'figurine') return formatSan(san, notation);

  // The pieces are drawn in White's colour for both sides, as printed figurines are: the
  // dark pieces would not show on a dark panel.
  const figurine = (letter: string) => (
    <PieceIcon piece={`w${letter}` as PieceCode} set={set} className={styles.figurine} />
  );
  const piece = sanPiece(san);
  const rest = piece ? san.slice(1) : san;
  // The piece a pawn becomes stands behind '=': a8=Q+.
  const equals = rest.indexOf('=');
  if (equals === -1) {
    return (
      <>
        {piece && figurine(piece.toUpperCase())}
        {rest}
      </>
    );
  }
  return (
    <>
      {rest.slice(0, equals + 1)}
      {figurine(rest[equals + 1])}
      {rest.slice(equals + 2)}
    </>
  );
}

/** What every move of a list needs to be drawn, whichever way the list is laid out. */
interface Drawing {
  currentId: string;
  /** The button of the current move ends up here. */
  currentMove: RefObject<HTMLButtonElement | null>;
  onSelect: (id: string) => void;
  labels: Map<string, Label> | undefined;
  notation: NotationStyle;
  /** The letters a screen reader gets: figurines cannot be read out. */
  spoken: Exclude<NotationStyle, 'figurine'>;
  set: PieceSet;
  t: ReturnType<typeof useI18n>['t'];
}

function Move({ node, drawing }: { node: TreeNode; drawing: Drawing }) {
  const { t, labels, currentId } = drawing;
  const san = node.move?.san ?? '';
  const label = labels?.get(node.id);
  const current = node.id === currentId;
  const name = t.board.moves.move(
    Math.ceil(node.ply / 2),
    node.ply % 2 === 1 ? 'w' : 'b',
    formatSan(san, drawing.spoken),
  );

  return (
    <button
      type="button"
      ref={current ? drawing.currentMove : undefined}
      className={styles.move}
      aria-current={current ? 'true' : undefined}
      aria-label={label ? `${name}, ${t.board.labels[label]}` : name}
      onClick={() => drawing.onSelect(node.id)}
    >
      <span className={styles.text}>
        <span className={styles.san}>
          <Written san={san} notation={drawing.notation} set={drawing.set} />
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

/** Everything in the list of parts, with one space between each two of them. */
function spaced(parts: ReactNode[]): ReactNode[] {
  return parts.flatMap((part, index) => (index === 0 ? [part] : [' ', part]));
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

  /** The moves that follow `from`, with every variation along the way. */
  const line = (from: TreeNode, numbered: boolean): ReactNode[] => {
    const parts: ReactNode[] = [];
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
            ({spaced([item(other, true), ...line(other, false)])})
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
 * keeps the current move in view inside that box, and never scrolls the page.
 */
export function MoveList({ tree, currentId, onSelect, labels, mode = 'mainline' }: MoveListProps) {
  const { lang, t } = useI18n();
  const [settings] = useSettings();
  const currentMove = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (currentMove.current) reveal(currentMove.current);
  }, [currentId]);

  const { notation } = settings;
  const drawing: Drawing = {
    currentId,
    currentMove,
    onSelect,
    labels,
    notation,
    spoken: notation === 'figurine' ? (lang === 'ru' ? 'russian' : 'latin') : notation,
    set: settings.pieceSet,
    t,
  };

  return (
    <div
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
