import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { AppShell } from '@/ui';
import { GameNav, type GameNavProps } from './GameNav';

function handlers() {
  return {
    onFirst: vi.fn(),
    onPrev: vi.fn(),
    onNext: vi.fn(),
    onLast: vi.fn(),
    onFlip: vi.fn(),
  };
}

type Handlers = ReturnType<typeof handlers>;

function renderNav(props: Partial<GameNavProps> = {}, lang: 'en' | 'ru' = 'en') {
  const spies = handlers();
  const all: GameNavProps = { ...spies, canPrev: true, canNext: true, ...props };
  const view = render(
    <AppShell lang={lang}>
      <GameNav {...all} />
      {/* Things a key can be typed into, beside the buttons. */}
      <input type="text" aria-label="text" />
      <textarea aria-label="area" />
      <select aria-label="list">
        <option>one</option>
      </select>
      <div contentEditable aria-label="editable" data-testid="editable" />
      <input type="checkbox" aria-label="switch" />
      <input type="range" aria-label="slider" />
      <div role="dialog" aria-label="dialog">
        <button type="button">In a dialog</button>
      </div>
    </AppShell>,
  );
  return { ...view, spies };
}

/** The calls made so far, by handler: `{ onPrev: 1 }`. Handlers that were not called are left out. */
function calls(spies: Handlers): Record<string, number> {
  return Object.fromEntries(
    Object.entries(spies)
      .map(([name, spy]) => [name, spy.mock.calls.length] as const)
      .filter(([, count]) => count > 0),
  );
}

/** Presses a key somewhere on the page. False when something took the key for itself. */
function press(init: KeyboardEventInit, target: Element = document.body): boolean {
  return fireEvent.keyDown(target, init);
}

describe('GameNav: the buttons', () => {
  test.each([
    ['To the start', 'onFirst'],
    ['Previous move', 'onPrev'],
    ['Next move', 'onNext'],
    ['To the end', 'onLast'],
    ['Flip board', 'onFlip'],
  ] as const)('the button "%s" calls %s', async (name, handler) => {
    const { spies } = renderNav();

    await userEvent.click(screen.getByRole('button', { name }));

    expect(calls(spies)).toEqual({ [handler]: 1 });
  });

  test('stand together under one name', () => {
    renderNav();

    const group = screen.getByRole('group', { name: 'Game navigation' });
    expect(group.querySelectorAll('button')).toHaveLength(5);
  });

  test('there is no flip button when the board cannot be turned', () => {
    renderNav({ onFlip: undefined });

    expect(screen.queryByRole('button', { name: 'Flip board' })).toBeNull();
    expect(
      screen.getByRole('group', { name: 'Game navigation' }).querySelectorAll('button'),
    ).toHaveLength(4);
  });

  test('at the start of the game there is no way back', () => {
    renderNav({ canPrev: false });

    expect(screen.getByRole('button', { name: 'To the start' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous move' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next move' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'To the end' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Flip board' })).toBeEnabled();
  });

  test('at the end of the game there is no way forward', () => {
    renderNav({ canNext: false });

    expect(screen.getByRole('button', { name: 'To the start' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Previous move' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next move' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'To the end' })).toBeDisabled();
  });

  test('are named in Russian on a Russian page', () => {
    renderNav({}, 'ru');

    // The names with a one-letter word in them hold a no-break space: see the dictionary.
    expect(screen.getByRole('group', { name: 'Навигация по партии' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'В\u00A0начало' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Предыдущий ход' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Следующий ход' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'В\u00A0конец' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Перевернуть доску' })).toBeInTheDocument();
  });
});

describe('GameNav: the keyboard', () => {
  test.each([
    ['ArrowLeft', 'onPrev'],
    ['ArrowRight', 'onNext'],
    ['ArrowUp', 'onFirst'],
    ['ArrowDown', 'onLast'],
    ['f', 'onFlip'],
  ] as const)('%s calls %s', (key, handler) => {
    const { spies } = renderNav({ keyboard: true });

    press({ key });

    expect(calls(spies)).toEqual({ [handler]: 1 });
  });

  test.each([
    ['To the start', '↑', 'ArrowUp'],
    ['Previous move', '←', 'ArrowLeft'],
    ['Next move', '→', 'ArrowRight'],
    ['To the end', '↓', 'ArrowDown'],
    ['Flip board', 'F', 'F'],
  ])('the button "%s" says that %s does the same', (name, key, shortcut) => {
    renderNav({ keyboard: true });

    const button = screen.getByRole('button', { name });
    expect(button).toHaveAttribute('title', `${name} (${key})`);
    expect(button).toHaveAttribute('aria-keyshortcuts', shortcut);
  });

  test('the buttons name no keys while the keys do nothing', () => {
    renderNav();

    for (const name of ['To the start', 'Previous move', 'Next move', 'To the end', 'Flip board']) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveAttribute('title', name);
      expect(button).not.toHaveAttribute('aria-keyshortcuts');
    }
  });

  test('listens to no key unless it is told to', () => {
    const { spies } = renderNav();

    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'f']) press({ key });

    expect(calls(spies)).toEqual({});
  });

  test.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'leaves a key pressed with %o to the browser',
    (modifier) => {
      const { spies } = renderNav({ keyboard: true });

      // Alt+Left is "back a page", Ctrl+F is "find".
      const free = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'f'].map((key) =>
        press({ key, ...modifier }),
      );

      expect(calls(spies)).toEqual({});
      expect(free).toEqual([true, true, true, true, true]);
    },
  );

  test('leaves an arrow key pressed with Shift to the browser, which selects text with it', () => {
    const { spies } = renderNav({ keyboard: true });

    const free = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map((key) =>
      press({ key, shiftKey: true }),
    );

    expect(calls(spies)).toEqual({});
    expect(free).toEqual([true, true, true, true]);
  });

  test('a capital F turns the board round as well: Caps Lock, or Shift held down', () => {
    const { spies } = renderNav({ keyboard: true });

    press({ key: 'F' });
    press({ key: 'F', shiftKey: true });

    expect(calls(spies)).toEqual({ onFlip: 2 });
  });

  test.each(['text', 'area', 'list', 'editable', 'slider'])(
    'leaves a key typed into the %s alone',
    (name) => {
      const { spies } = renderNav({ keyboard: true });
      const field = screen.getByLabelText(name);

      const free = ['ArrowLeft', 'ArrowDown', 'f'].map((key) => press({ key }, field));

      expect(calls(spies)).toEqual({});
      expect(free).toEqual([true, true, true]);
    },
  );

  test('a switch is no text field: with the focus on one the keys still step through the game', () => {
    const { spies } = renderNav({ keyboard: true });

    press({ key: 'ArrowLeft' }, screen.getByLabelText('switch'));

    expect(calls(spies)).toEqual({ onPrev: 1 });
  });

  test('with the focus on one of its own buttons the keys work as well', () => {
    const { spies } = renderNav({ keyboard: true });

    press({ key: 'ArrowRight' }, screen.getByRole('button', { name: 'Previous move' }));

    expect(calls(spies)).toEqual({ onNext: 1 });
  });

  test('leaves the keys to a dialog that is open', () => {
    const { spies } = renderNav({ keyboard: true });

    const free = press({ key: 'ArrowLeft' }, screen.getByRole('button', { name: 'In a dialog' }));

    expect(calls(spies)).toEqual({});
    expect(free).toBe(true);
  });

  test('leaves a key alone that something else on the page has used', () => {
    const { spies } = renderNav({ keyboard: true });
    // A tab row moves to the next tab on ArrowRight, and says so by preventing the default.
    const other = (event: KeyboardEvent) => event.preventDefault();
    document.addEventListener('keydown', other);

    press({ key: 'ArrowRight' });
    document.removeEventListener('keydown', other);

    expect(calls(spies)).toEqual({});
  });

  test('takes the arrow keys for itself, so that the page does not scroll', () => {
    renderNav({ keyboard: true });

    expect(press({ key: 'ArrowDown' })).toBe(false);
    expect(press({ key: 'ArrowUp' })).toBe(false);
    expect(press({ key: 'ArrowLeft' })).toBe(false);
    expect(press({ key: 'ArrowRight' })).toBe(false);
    // Any other key is not its business.
    expect(press({ key: 'PageDown' })).toBe(true);
    expect(press({ key: ' ' })).toBe(true);
  });

  test('at the start of the game the keys that go back do nothing, and still do not scroll the page', () => {
    const { spies } = renderNav({ keyboard: true, canPrev: false });

    expect(press({ key: 'ArrowLeft' })).toBe(false);
    expect(press({ key: 'ArrowUp' })).toBe(false);
    press({ key: 'ArrowRight' });

    expect(calls(spies)).toEqual({ onNext: 1 });
  });

  test('at the end of the game the keys that go forward do nothing', () => {
    const { spies } = renderNav({ keyboard: true, canNext: false });

    press({ key: 'ArrowRight' });
    press({ key: 'ArrowDown' });
    press({ key: 'ArrowLeft' });

    expect(calls(spies)).toEqual({ onPrev: 1 });
  });

  test('the key for turning the board is the F key, whatever it types', () => {
    const { spies } = renderNav({ keyboard: true });

    press({ key: 'F', code: 'KeyF' }); // Caps Lock
    press({ key: 'а', code: 'KeyF' }); // a Russian keyboard: the key types «а»
    expect(calls(spies)).toEqual({ onFlip: 2 });

    // On a keyboard where another key types "f", that key turns the board, and the key
    // in the place of F, which types another letter there, does not.
    press({ key: 'f', code: 'KeyY' });
    press({ key: 'u', code: 'KeyF' });
    expect(calls(spies)).toEqual({ onFlip: 3 });
  });

  test('without a way to turn the board the F key does nothing', () => {
    const { spies } = renderNav({ keyboard: true, onFlip: undefined });

    expect(press({ key: 'f' })).toBe(true);
    expect(calls(spies)).toEqual({});
  });

  test('stops listening when the keyboard is switched off, and when it goes away', () => {
    const spies = handlers();
    const nav = (keyboard: boolean) => (
      <AppShell lang="en">
        <GameNav {...spies} canPrev canNext keyboard={keyboard} />
      </AppShell>
    );
    const { rerender, unmount } = render(nav(true));
    press({ key: 'ArrowLeft' });
    expect(calls(spies)).toEqual({ onPrev: 1 });

    rerender(nav(false));
    press({ key: 'ArrowLeft' });
    expect(calls(spies)).toEqual({ onPrev: 1 });

    rerender(nav(true));
    unmount();
    press({ key: 'ArrowLeft' });
    expect(calls(spies)).toEqual({ onPrev: 1 });
  });

  test('calls the handlers it has now, not the ones it was first given', () => {
    const first = handlers();
    const second = handlers();
    const { rerender } = render(
      <AppShell lang="en">
        <GameNav {...first} canPrev canNext keyboard />
      </AppShell>,
    );

    rerender(
      <AppShell lang="en">
        <GameNav {...second} canPrev canNext keyboard />
      </AppShell>,
    );
    press({ key: 'ArrowRight' });

    expect(calls(first)).toEqual({});
    expect(calls(second)).toEqual({ onNext: 1 });
  });
});
