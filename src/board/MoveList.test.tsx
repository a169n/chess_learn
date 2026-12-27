import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { GameTree, type Label } from '@/chess';
import type { Lang } from '@/i18n/config';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { MoveList, type MoveListProps } from './MoveList';

afterEach(() => {
  vi.restoreAllMocks();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
});

/** A game from the moves of its main line. */
const game = (moves: string) => GameTree.fromPgn(`${moves} *`);

/** Adds a line of moves after the move with that id and returns the ids of its moves. */
function addLine(tree: GameTree, from: string, ...moves: string[]): string[] {
  const ids: string[] = [];
  let at = from;
  for (const move of moves) {
    const node = tree.addMove(at, move);
    if (!node) throw new Error(`${move} cannot be played`);
    ids.push(node.id);
    at = node.id;
  }
  return ids;
}

function renderList(tree: GameTree, props: Partial<MoveListProps> = {}, lang: Lang = 'en') {
  const onSelect = vi.fn();
  const element = (more: Partial<MoveListProps> = {}) => (
    <AppShell lang={lang}>
      <MoveList tree={tree} currentId={tree.rootId} onSelect={onSelect} {...props} {...more} />
    </AppShell>
  );
  const view = render(element());
  return {
    ...view,
    onSelect,
    update: (more: Partial<MoveListProps>) => view.rerender(element(more)),
  };
}

const list = () => screen.getByRole('group');
const moves = () => within(list()).getAllByRole('button');
/** The moves as they are written on the screen, in the order they stand in. */
const written = () => moves().map((move) => move.textContent);
/** The whole list as one line of text. */
const text = () => (list().textContent ?? '').replace(/\s+/g, ' ').trim();
const current = () => moves().filter((move) => move.hasAttribute('aria-current'));

describe('MoveList: the main line', () => {
  test('writes the moves in two columns behind their numbers', () => {
    updateSettings({ notation: 'latin' });
    renderList(game('1. e4 e5 2. Nf3'));

    expect(within(list()).getByText('1.')).toBeVisible();
    expect(within(list()).getByText('e4')).toBeVisible();
    expect(within(list()).getByText('e5')).toBeVisible();
    expect(within(list()).getByText('2.')).toBeVisible();
    expect(written()).toEqual(['e4', 'e5', 'Nf3']);
    expect(text()).toBe('1. e4 e5 2. Nf3');
    // One row for each pair of moves.
    expect(list().querySelectorAll('[data-row]')).toHaveLength(2);
  });

  test('is the default way of showing a game', () => {
    const tree = game('1. e4 e5');
    addLine(tree, tree.mainline()[0].id, 'c5');
    renderList(tree);

    // Variations are not shown there.
    expect(written()).toEqual(['e4', 'e5']);
  });

  test('a click on a move calls onSelect with the id of its node', async () => {
    const tree = game('1. e4 e5 2. Nf3');
    const { onSelect } = renderList(tree);

    await userEvent.click(moves()[1]);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(tree.mainline()[1].id);
  });

  test('marks the current move, and no other', () => {
    const tree = game('1. e4 e5 2. Nf3');
    const { update } = renderList(tree, { currentId: tree.mainline()[1].id });

    expect(current().map((move) => move.textContent)).toEqual(['e5']);
    expect(current()[0]).toHaveAttribute('aria-current', 'true');

    update({ currentId: tree.mainline()[2].id });
    expect(current()).toHaveLength(1);
    expect(current()[0]).toHaveAccessibleName('Move 2, White: Nf3');
  });

  test('marks no move before the first one is played', () => {
    const tree = game('1. e4 e5');
    renderList(tree, { currentId: tree.rootId });

    expect(current()).toEqual([]);
  });

  test('shows the badge of a label beside its move', () => {
    updateSettings({ notation: 'latin' });
    const tree = game('1. e4 e5 2. Nf3');
    const labels = new Map<string, Label>([
      [tree.mainline()[1].id, 'blunder'],
      [tree.mainline()[2].id, 'best'],
    ]);
    renderList(tree, { labels });

    const [e4, e5, nf3] = moves();
    expect(within(e4).queryByRole('img')).toBeNull();
    expect(within(e5).getByRole('img', { name: 'Blunder' })).toHaveTextContent('??');
    expect(within(nf3).getByRole('img', { name: 'Best' })).toHaveTextContent('★');
    expect(within(list()).getAllByRole('img')).toHaveLength(2);
  });

  test('says the move and its label to screen readers', () => {
    const tree = game('1. e4 e5 2. Nf3');
    renderList(tree, { labels: new Map<string, Label>([[tree.mainline()[1].id, 'blunder']]) });

    expect(moves().map((move) => move.getAttribute('aria-label'))).toEqual([
      'Move 1, White: e4',
      'Move 1, Black: e5, Blunder',
      'Move 2, White: Nf3',
    ]);
  });

  test('a game that begins with a move by Black leaves the first place empty', () => {
    updateSettings({ notation: 'latin' });
    const tree = GameTree.fromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    addLine(tree, tree.rootId, 'e5', 'Nf3', 'Nc6');
    renderList(tree);

    expect(text()).toBe('1. … e5 2. Nf3 Nc6');
    expect(written()).toEqual(['e5', 'Nf3', 'Nc6']);
    expect(moves()[0]).toHaveAccessibleName('Move 1, Black: e5');
  });

  test('counts the moves from the number the starting position gives', () => {
    updateSettings({ notation: 'latin' });
    const tree = GameTree.fromFen('4k3/8/8/8/8/8/4P3/4K3 w - - 0 41');
    addLine(tree, tree.rootId, 'e4', 'Kd7');
    renderList(tree);

    expect(text()).toBe('41. e4 Kd7');
  });

  test('shows nothing for a game without moves, and is still there by its name', () => {
    renderList(GameTree.fromFen());

    expect(screen.getByRole('group', { name: 'Moves' })).toBeInTheDocument();
    expect(within(list()).queryAllByRole('button')).toEqual([]);
    expect(text()).toBe('');
  });

  test('is named in Russian on a Russian page', () => {
    renderList(game('1. e4 e5'), {}, 'ru');

    expect(screen.getByRole('group', { name: 'Ходы' })).toBeInTheDocument();
    expect(moves()[1]).toHaveAccessibleName('Ход 1, чёрные: e5');
  });
});

describe('MoveList: the notation setting', () => {
  const GAME = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. O-O';

  test('writes Кf3 when the setting is Russian letters', () => {
    updateSettings({ notation: 'russian' });
    renderList(game(GAME));

    expect(within(list()).getByText('Кf3')).toBeVisible();
    // Captures with a colon and castling with zeros, as Russian books write them.
    expect(written()).toEqual(['e4', 'e5', 'Кf3', 'Кc6', 'Сb5', 'a6', 'С:c6', 'd:c6', '0-0']);
  });

  test('writes the moves as SAN when the setting is Latin letters', () => {
    updateSettings({ notation: 'latin' });
    renderList(game(GAME));

    expect(written()).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'O-O']);
  });

  test('draws the piece in place of its letter when the setting is figurines', () => {
    renderList(game(GAME));

    // The default setting. The figurine character is in the text, behind the picture:
    // for screen readers, and for whoever copies the list.
    expect(written()).toEqual(['e4', 'e5', '♘f3', '♘c6', '♗b5', 'a6', '♗xc6', 'dxc6', 'O-O']);
    const pictures = moves().map(
      (move) => move.querySelector('img')?.getAttribute('src')?.replace(/^.*\//, '') ?? null,
    );
    expect(pictures).toEqual([
      null,
      null,
      'wN.svg',
      'wN.svg',
      'wB.svg',
      null,
      'wB.svg',
      null,
      null,
    ]);
  });

  test('draws the figurine from the piece set of the settings', () => {
    updateSettings({ pieceSet: 'classic' });
    renderList(game('1. Nf3'));

    const [nf3] = moves();
    expect(nf3.querySelector('img')).toBeNull();
    expect(nf3.querySelector('svg')).not.toBeNull();
    expect(nf3).toHaveTextContent('f3');
  });

  test('draws the piece a pawn becomes as a figurine too', () => {
    const tree = GameTree.fromFen('7k/P7/8/8/8/8/8/K7 w - - 0 1');
    addLine(tree, tree.rootId, 'a8=Q+');
    renderList(tree);

    const [promotion] = moves();
    expect(promotion.textContent).toBe('a8=♕+');
    expect(promotion.querySelector('img')?.getAttribute('src')).toMatch(/wQ\.svg$/);
    expect(promotion).toHaveAccessibleName('Move 1, White: a8=Q+');
  });

  test('a figurine is a picture for the eye only: screen readers get the letter', () => {
    const { unmount } = renderList(game('1. Nf3'));
    expect(moves()[0]).toHaveAccessibleName('Move 1, White: Nf3');
    expect(moves()[0].querySelector('img')).toHaveAttribute('alt', '');
    unmount();

    // On a Russian page the letter is the Russian one, and Kazakh has the same.
    const russian = renderList(game('1. Nf3'), {}, 'ru');
    expect(moves()[0]).toHaveAccessibleName('Ход 1, белые: Кf3');
    russian.unmount();
    renderList(game('1. Nf3'), {}, 'kk');
    expect(moves()[0]).toHaveAccessibleName(/: Кf3$/);
  });

  test('follows the setting when it changes', () => {
    renderList(game('1. Nf3'));
    expect(written()).toEqual(['♘f3']);

    // The settings tell every component themselves.
    act(() => updateSettings({ notation: 'latin' }));
    expect(written()).toEqual(['Nf3']);
  });
});

describe('MoveList: the tree', () => {
  function opening() {
    const tree = game('1. e4 e5 2. Nf3 Nc6');
    const [e4, e5, nf3] = tree.mainline().map((node) => node.id);
    return { tree, e4, e5, nf3 };
  }

  test('writes the main line in one run of text when it has no variations', () => {
    updateSettings({ notation: 'latin' });
    const { tree } = opening();
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 e5 2. Nf3 Nc6');
    expect(written()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
  });

  test('writes a variation in parentheses behind the move it replaces', () => {
    updateSettings({ notation: 'latin' });
    const { tree, e4 } = opening();
    addLine(tree, e4, 'c5', 'Nf3');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 e5 (1… c5 2. Nf3) 2. Nf3 Nc6');
    expect(written()).toEqual(['e4', 'e5', 'c5', 'Nf3', 'Nf3', 'Nc6']);
  });

  test('a move by Black that follows a variation says its number again', () => {
    updateSettings({ notation: 'latin' });
    const { tree } = opening();
    addLine(tree, tree.rootId, 'd4', 'd5');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 (1. d4 d5) 1… e5 2. Nf3 Nc6');
  });

  test('writes several variations of one move one after the other', () => {
    updateSettings({ notation: 'latin' });
    const { tree, e4 } = opening();
    addLine(tree, e4, 'c5');
    addLine(tree, e4, 'e6', 'd4');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 e5 (1… c5) (1… e6 2. d4) 2. Nf3 Nc6');
  });

  test('writes a variation of a variation inside it', () => {
    updateSettings({ notation: 'latin' });
    const { tree, e4 } = opening();
    const [c5] = addLine(tree, e4, 'c5', 'Nf3', 'd6');
    addLine(tree, c5, 'Nc3', 'Nc6');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 e5 (1… c5 2. Nf3 (2. Nc3 Nc6) 2… d6) 2. Nf3 Nc6');
  });

  test('a variation at the end of the game is written as well', () => {
    updateSettings({ notation: 'latin' });
    const tree = game('1. e4 e5');
    addLine(tree, tree.mainline()[0].id, 'c5');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1. e4 e5 (1… c5)');
  });

  test('a game that begins with a move by Black starts with its number and dots', () => {
    updateSettings({ notation: 'latin' });
    const tree = GameTree.fromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    addLine(tree, tree.rootId, 'e5', 'Nf3');
    renderList(tree, { mode: 'tree' });

    expect(text()).toBe('1… e5 2. Nf3');
  });

  test('a click on a move of a variation calls onSelect with its id', async () => {
    const { tree, e4 } = opening();
    const [c5] = addLine(tree, e4, 'c5');
    const { onSelect } = renderList(tree, { mode: 'tree' });

    await userEvent.click(screen.getByRole('button', { name: 'Move 1, Black: c5' }));

    expect(onSelect).toHaveBeenCalledWith(c5);
  });

  test('marks the current move in a variation too', () => {
    const { tree, e4 } = opening();
    const [c5] = addLine(tree, e4, 'c5');
    renderList(tree, { mode: 'tree', currentId: c5 });

    expect(current()).toHaveLength(1);
    expect(current()[0]).toHaveAccessibleName('Move 1, Black: c5');
  });

  test('shows labels and follows the notation setting like the main line', () => {
    updateSettings({ notation: 'russian' });
    const { tree, nf3 } = opening();
    renderList(tree, { mode: 'tree', labels: new Map<string, Label>([[nf3, 'strong']]) });

    // The glyph of the badge stands behind its move.
    expect(written()).toEqual(['e4', 'e5', 'Кf3!', 'Кc6']);
    expect(within(moves()[2]).getByRole('img', { name: 'Strong' })).toHaveTextContent('!');
    expect(within(list()).getAllByRole('img')).toHaveLength(1);
  });

  test('shows the moves that were played since it was last drawn', () => {
    updateSettings({ notation: 'latin' });
    const { tree } = opening();
    const { update } = renderList(tree, { mode: 'tree' });

    // The game is changed in place: the same object comes again with more in it.
    const [bb5] = addLine(tree, tree.mainline()[3].id, 'Bb5');
    update({ currentId: bb5 });

    expect(text()).toBe('1. e4 e5 2. Nf3 Nc6 3. Bb5');
    expect(current()[0]).toHaveTextContent('Bb5');
  });
});

describe('MoveList: keeping the current move in view', () => {
  /** A box 100 px high that scrolls, with the list in it; every move is 20 px high. */
  function renderInBox(tree: GameTree, currentId: string) {
    const onSelect = vi.fn();
    const element = (id: string) => (
      <AppShell lang="en">
        <div data-testid="box" style={{ overflowY: 'auto', height: 100 }}>
          <MoveList tree={tree} currentId={id} onSelect={onSelect} />
        </div>
      </AppShell>
    );
    // There is no layout in the test browser: give the box and the moves their places.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const box = document.querySelector<HTMLElement>('[data-testid="box"]')!;
      if (this === box) return new DOMRect(0, 300, 200, 100);
      const index = Array.from(box.querySelectorAll('button')).indexOf(this as HTMLButtonElement);
      if (index === -1) return new DOMRect(0, 0, 0, 0);
      return new DOMRect(0, 300 + index * 20 - box.scrollTop, 100, 20);
    });
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.testid === 'box' ? 100 : 0;
    });
    const scrolledIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    const view = render(element(currentId));
    const box = screen.getByTestId('box');
    return { box, scrolledIntoView, show: (id: string) => view.rerender(element(id)) };
  }

  const LONG = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5';

  test('scrolls the box down to a current move below its lower edge', () => {
    const tree = game(LONG);
    const ids = tree.mainline().map((node) => node.id);
    const { box, show } = renderInBox(tree, tree.rootId);
    expect(box.scrollTop).toBe(0);

    // The twelfth move ends 240 px below the top of the list: 140 px too far down.
    show(ids[11]);

    expect(box.scrollTop).toBeGreaterThanOrEqual(140);
    expect(box.scrollTop).toBeLessThanOrEqual(160);
  });

  test('scrolls the box up to a current move above its upper edge', () => {
    const tree = game(LONG);
    const ids = tree.mainline().map((node) => node.id);
    const { box, show } = renderInBox(tree, ids[11]);
    const down = box.scrollTop;
    expect(down).toBeGreaterThan(0);

    show(ids[0]);

    expect(box.scrollTop).toBe(0);
  });

  test('leaves the box alone while the current move can be seen', () => {
    const tree = game(LONG);
    const ids = tree.mainline().map((node) => node.id);
    const { box, show } = renderInBox(tree, ids[0]);

    show(ids[3]);

    expect(box.scrollTop).toBe(0);
  });

  describe('when the box changes its height', () => {
    /** The callbacks of the observers, called as the browser would after a change of size. */
    let observers: (() => void)[] = [];
    let height = 100;

    /** The list in a box whose height the test sets, at the end of a long game. */
    function atTheEnd() {
      observers = [];
      height = 100;
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: () => void) {
            observers.push(callback);
          }
          observe() {}
          disconnect() {}
        },
      );
      const tree = game(LONG);
      const { box } = renderInBox(tree, tree.mainline()[11].id);
      vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
        this: HTMLElement,
      ) {
        return this.dataset.testid === 'box' ? height : 0;
      });
      /** How far the current move ends below the lower edge of the box. */
      const hidden = () => 240 - box.scrollTop - height;
      const resize = (to: number) => {
        height = to;
        act(() => observers.forEach((callback) => callback()));
      };
      return { box, hidden, resize };
    }

    afterEach(() => vi.unstubAllGlobals());

    test('the current move is brought back into view', () => {
      const { hidden, resize } = atTheEnd();
      expect(hidden()).toBeLessThanOrEqual(0);
      // The engine is switched on above the list, and then shows more lines.
      resize(60);
      expect(hidden()).toBeLessThanOrEqual(0);
      resize(40);
      expect(hidden()).toBeLessThanOrEqual(0);
    });

    test('the list does not take its own scrolling for the learner’s', () => {
      const { box, hidden, resize } = atTheEnd();
      // The browser tells of a scroll a moment later. By then the box can have got smaller.
      height = 60;
      fireEvent.scroll(box);
      resize(60);
      expect(hidden()).toBeLessThanOrEqual(0);
    });

    test('a list the learner has scrolled away from the move stays where it is', () => {
      const { box, resize } = atTheEnd();
      box.scrollTop = 0;
      fireEvent.scroll(box);
      resize(60);
      expect(box.scrollTop).toBe(0);

      // Scrolled back to the move, it is kept in view again.
      box.scrollTop = 180;
      fireEvent.scroll(box);
      resize(40);
      expect(box.scrollTop).toBeGreaterThanOrEqual(200);
    });
  });

  test('never scrolls the page itself', () => {
    const tree = game(LONG);
    const ids = tree.mainline().map((node) => node.id);
    const scrollTo = vi.spyOn(window, 'scrollTo');
    // A page that scrolls, as every page does on a phone.
    document.body.style.overflowY = 'auto';
    document.documentElement.style.overflowY = 'scroll';
    const { scrolledIntoView, show } = renderInBox(tree, tree.rootId);

    show(ids[11]);

    // `scrollIntoView` would scroll every box round the move, the page included.
    expect(scrolledIntoView).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.documentElement.scrollTop).toBe(0);
    expect(document.body.scrollTop).toBe(0);
  });
});
