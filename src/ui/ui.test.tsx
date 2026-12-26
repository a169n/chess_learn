import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ReactNode, type SyntheticEvent, useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  AppShell,
  Badge,
  Button,
  Card,
  IconButton,
  LinkButton,
  Modal,
  ProgressBar,
  Select,
  Slider,
  Spinner,
  Tabs,
  Toggle,
  useToast,
} from './index';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Renders inside the shell every page component gets: language and toasts. */
function renderInShell(ui: ReactNode, lang: 'en' | 'ru' = 'en') {
  return render(<AppShell lang={lang}>{ui}</AppShell>);
}

describe('Button', () => {
  test('renders its label and fires onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Next</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('does not submit a form unless it is asked to', async () => {
    const onSubmit = vi.fn((event: SyntheticEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Plain</Button>
        <Button type="submit">Send</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Plain' }));
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test('keeps the icon out of its accessible name', () => {
    render(<Button icon={<span>★</span>}>Hint</Button>);

    expect(screen.getByRole('button', { name: 'Hint' })).toHaveTextContent('★');
  });

  test('does nothing when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Next
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });

  test('gives its element to a ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Next</Button>);

    expect(ref.current).toBe(screen.getByRole('button', { name: 'Next' }));
  });

  test('passes other attributes to the button element', () => {
    render(
      <Button aria-pressed="true" className="mine" data-testid="b">
        Engine
      </Button>,
    );

    const button = screen.getByTestId('b');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('mine');
  });
});

describe('LinkButton', () => {
  test('is a link that goes to its address', () => {
    render(<LinkButton href="/en/review/?game=7">Review this game</LinkButton>);

    expect(screen.getByRole('link', { name: 'Review this game' })).toHaveAttribute(
      'href',
      '/en/review/?game=7',
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('keeps the icon out of its accessible name', () => {
    render(
      <LinkButton href="/en/learn/" icon={<span>★</span>}>
        Start
      </LinkButton>,
    );

    expect(screen.getByRole('link', { name: 'Start' })).toHaveTextContent('★');
  });

  test('looks like the button of the same variant and size', () => {
    render(
      <>
        <LinkButton href="/en/learn/" variant="primary" size="lg" fullWidth>
          Start
        </LinkButton>
        <Button variant="primary" size="lg" fullWidth>
          Start
        </Button>
        <Button>Other</Button>
      </>,
    );

    const link = screen.getByRole('link', { name: 'Start' });
    expect(link.className).toBe(screen.getByRole('button', { name: 'Start' }).className);
    expect(link.className).not.toBe(screen.getByRole('button', { name: 'Other' }).className);
  });

  test('gives its element to a ref', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <LinkButton ref={ref} href="/en/learn/">
        Start
      </LinkButton>,
    );

    expect(ref.current).toBe(screen.getByRole('link', { name: 'Start' }));
  });

  test('passes other attributes to the link element', () => {
    render(
      <LinkButton href="https://example.org/" rel="noopener" className="mine">
        Source
      </LinkButton>,
    );

    const link = screen.getByRole('link', { name: 'Source' });
    expect(link).toHaveAttribute('rel', 'noopener');
    expect(link).toHaveClass('mine');
  });
});

describe('IconButton', () => {
  test('exposes its label as accessible name and as tooltip', () => {
    render(
      <IconButton label="Flip board">
        <svg />
      </IconButton>,
    );

    // The title alone would also give the button its name: check both attributes.
    const button = screen.getByRole('button', { name: 'Flip board' });
    expect(button).toHaveAttribute('aria-label', 'Flip board');
    expect(button).toHaveAttribute('title', 'Flip board');
  });

  test('gives its element to a ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <IconButton ref={ref} label="Flip board">
        <svg />
      </IconButton>,
    );

    expect(ref.current).toBe(screen.getByRole('button', { name: 'Flip board' }));
  });

  test('fires onClick', async () => {
    const onClick = vi.fn();
    render(
      <IconButton label="Flip board" onClick={onClick}>
        <svg />
      </IconButton>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Flip board' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('does not submit a form', async () => {
    const onSubmit = vi.fn((event: SyntheticEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <IconButton label="Flip board">
          <svg />
        </IconButton>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Flip board' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('Card', () => {
  test('renders its title as a heading, its actions and its content', () => {
    render(
      <Card title="Engine" actions={<button>Turn on</button>}>
        <p>Depth 12</p>
      </Card>,
    );

    expect(screen.getByRole('heading', { name: 'Engine' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Turn on' })).toBeInTheDocument();
    expect(screen.getByText('Depth 12')).toBeInTheDocument();
  });

  test('has no heading when it has no title', () => {
    render(
      <Card>
        <p>Depth 12</p>
      </Card>,
    );

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Depth 12')).toBeInTheDocument();
  });
});

describe('Tabs', () => {
  const tabs = [
    { id: 'paste', label: 'Paste' },
    { id: 'lichess', label: 'Lichess' },
    { id: 'mine', label: 'My games' },
  ];

  /** Tabs with the state a page would keep. */
  function TabsWithState({ start = 'paste' }: { start?: string }) {
    const [active, setActive] = useState(start);
    return <Tabs tabs={tabs} active={active} onChange={setActive} />;
  }

  test('marks the active tab with aria-selected', () => {
    render(<Tabs tabs={tabs} active="lichess" onChange={() => {}} />);

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: 'Lichess' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Paste' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'My games' })).toHaveAttribute('aria-selected', 'false');
  });

  test('reports the tab that was clicked', async () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} active="paste" onChange={onChange} />);

    await userEvent.click(screen.getByRole('tab', { name: 'My games' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('mine');
  });

  test('the Tab key reaches only the active tab', async () => {
    render(
      <>
        <button>before</button>
        <TabsWithState start="lichess" />
        <button>after</button>
      </>,
    );
    screen.getByRole('button', { name: 'before' }).focus();

    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Lichess' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
  });

  test('arrow keys move to the neighbouring tab and select it, wrapping at the ends', async () => {
    render(<TabsWithState />);
    screen.getByRole('tab', { name: 'Paste' }).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Lichess' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Lichess' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'My games' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'My games' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Paste' })).toHaveFocus();
  });

  test('Home and End go to the first and the last tab', async () => {
    render(<TabsWithState start="lichess" />);
    screen.getByRole('tab', { name: 'Lichess' }).focus();

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'My games' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Paste' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Paste' })).toHaveFocus();
  });

  test.each([
    ['Alt+Left, the browser going back', { key: 'ArrowLeft', altKey: true }],
    ['Cmd+Right', { key: 'ArrowRight', metaKey: true }],
    ['Ctrl+Home', { key: 'Home', ctrlKey: true }],
  ])('leaves a key pressed with Alt, Ctrl or Cmd to the browser (%s)', (_keys, key) => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} active="lichess" onChange={onChange} />);
    const tab = screen.getByRole('tab', { name: 'Lichess' });
    tab.focus();

    // fireEvent gives false when a handler has cancelled the key, as the tabs do with their own keys.
    expect(fireEvent.keyDown(tab, key)).toBe(true);

    expect(onChange).not.toHaveBeenCalled();
    expect(tab).toHaveFocus();
  });

  test('stays reachable by keyboard when no tab is active', async () => {
    render(<Tabs tabs={tabs} active="" onChange={() => {}} />);

    await userEvent.tab();

    expect(screen.getByRole('tab', { name: 'Paste' })).toHaveFocus();
  });
});

describe('Modal', () => {
  /** A page with a button that opens a modal, the way features use it. */
  function Page({ onClose }: { onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    const close = () => {
      setOpen(false);
      onClose?.();
    };
    return (
      <>
        <button onClick={() => setOpen(true)}>Resign</button>
        <Modal
          open={open}
          onClose={close}
          title="Resign the game?"
          actions={
            <>
              <Button onClick={close}>Cancel</Button>
              <Button variant="danger">Yes, resign</Button>
            </>
          }
        >
          <p>The game will count as a loss.</p>
        </Modal>
      </>
    );
  }

  async function openPage(onClose?: () => void) {
    renderInShell(<Page onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Resign' }));
    return screen.getByRole('dialog');
  }

  test('renders nothing when closed', () => {
    renderInShell(
      <Modal open={false} onClose={() => {}} title="Title">
        <p>Content</p>
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  test('renders a modal dialog named by its title when open', () => {
    renderInShell(
      <Modal open onClose={() => {}} title="Game over" actions={<button>Rematch</button>}>
        <p>White wins by checkmate.</p>
      </Modal>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Game over' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByText('White wins by checkmate.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
  });

  test('calls onClose on Escape', async () => {
    const onClose = vi.fn();
    renderInShell(
      <Modal open onClose={onClose} title="Title">
        <p>Content</p>
      </Modal>,
    );

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('other keys do not close it', async () => {
    const onClose = vi.fn();
    renderInShell(
      <Modal open onClose={onClose} title="Title">
        <p>Content</p>
      </Modal>,
    );

    await userEvent.keyboard('{Enter}a{ArrowLeft}');

    expect(onClose).not.toHaveBeenCalled();
  });

  test('calls onClose from its close button, named in the page language', async () => {
    const onClose = vi.fn();
    renderInShell(
      <Modal open onClose={onClose} title="Заголовок">
        <p>Текст</p>
      </Modal>,
      'ru',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Закрыть' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('calls onClose on a click outside the dialog, not on a click inside', async () => {
    const onClose = vi.fn();
    renderInShell(
      <Modal open onClose={onClose} title="Title">
        <p>Content</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');

    await userEvent.click(screen.getByText('Content'));
    await userEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    // The backdrop is the element around the dialog; it covers the whole page.
    await userEvent.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('moves the focus into the dialog when it opens', async () => {
    const dialog = await openPage();

    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  test('leaves the focus on an element that asked for it with autoFocus', () => {
    renderInShell(
      <Modal open onClose={() => {}} title="Load a position">
        <input aria-label="FEN or PGN" autoFocus />
      </Modal>,
    );

    expect(screen.getByRole('textbox', { name: 'FEN or PGN' })).toHaveFocus();
  });

  test('gives the focus back to the element that had it when it closes', async () => {
    await openPage();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resign' })).toHaveFocus();
  });

  test('keeps the Tab key inside the dialog', async () => {
    const dialog = await openPage();
    const closeButton = within(dialog).getByRole('button', { name: 'Close' });
    const lastButton = within(dialog).getByRole('button', { name: 'Yes, resign' });

    lastButton.focus();
    await userEvent.tab();
    expect(closeButton).toHaveFocus();

    await userEvent.tab({ shift: true });
    expect(lastButton).toHaveFocus();
  });

  test('stops the page behind it from scrolling while it is open', async () => {
    await openPage();
    expect(document.body.style.overflow).toBe('hidden');

    await userEvent.keyboard('{Escape}');
    expect(document.body.style.overflow).toBe('');
  });

  test('pads the page by the width of the scrollbar it hides, so that nothing jumps', async () => {
    // A page area 15px narrower than the window means a 15px scrollbar.
    const root = document.documentElement;
    Object.defineProperty(root, 'clientWidth', {
      configurable: true,
      value: window.innerWidth - 15,
    });
    try {
      await openPage();
      expect(document.body.style.paddingRight).toBe('15px');

      await userEvent.keyboard('{Escape}');
      expect(document.body.style.paddingRight).toBe('');
    } finally {
      Reflect.deleteProperty(root, 'clientWidth');
    }
  });

  test('Escape closes only the dialog on top', async () => {
    const closeOuter = vi.fn();
    const closeInner = vi.fn();
    renderInShell(
      <>
        <Modal open onClose={closeOuter} title="Settings">
          <p>Outer</p>
        </Modal>
        <Modal open onClose={closeInner} title="Reset everything?">
          <p>Inner</p>
        </Modal>
      </>,
    );

    await userEvent.keyboard('{Escape}');

    expect(closeInner).toHaveBeenCalledTimes(1);
    expect(closeOuter).not.toHaveBeenCalled();
  });

  /**
   * A settings dialog and, on top of it, a question, the way "reset everything" would ask:
   * "Yes" closes both dialogs at once, "No" only the question.
   */
  function PageWithTwoDialogs() {
    const [settings, setSettings] = useState(false);
    const [question, setQuestion] = useState(false);
    return (
      <>
        <button onClick={() => setSettings(true)}>Settings</button>
        <Modal open={settings} onClose={() => setSettings(false)} title="Settings">
          <button onClick={() => setQuestion(true)}>Reset</button>
        </Modal>
        <Modal
          open={question}
          onClose={() => setQuestion(false)}
          title="Reset everything?"
          actions={
            <>
              <Button onClick={() => setQuestion(false)}>No</Button>
              <Button
                variant="danger"
                onClick={() => {
                  setQuestion(false);
                  setSettings(false);
                }}
              >
                Yes
              </Button>
            </>
          }
        >
          <p>Your saved games will be deleted.</p>
        </Modal>
      </>
    );
  }

  async function openTwoDialogs() {
    renderInShell(<PageWithTwoDialogs />);
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(2);
  }

  test('lets the page scroll again when two stacked dialogs are closed at once', async () => {
    await openTwoDialogs();

    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });

  /** Two dialogs that the page closes by itself, as when the work a dialog shows is done. */
  function TwoDialogs({ lower, upper }: { lower: boolean; upper: boolean }) {
    return (
      <AppShell lang="en">
        <Modal open={lower} onClose={() => {}} title="Analysing the game">
          <p>Position 20 of 80</p>
        </Modal>
        <Modal open={upper} onClose={() => {}} title="Stop the analysis?">
          <p>The moves analysed so far are kept.</p>
        </Modal>
      </AppShell>
    );
  }

  test.each([
    ['the upper one', { lower: true, upper: false }],
    ['the lower one', { lower: false, upper: true }],
  ])(
    'keeps the page from scrolling until both of two dialogs are closed, %s first',
    (_first, oneLeft) => {
      const { rerender } = render(<TwoDialogs lower upper />);
      expect(screen.getAllByRole('dialog')).toHaveLength(2);

      rerender(<TwoDialogs {...oneLeft} />);
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(document.body.style.overflow).toBe('hidden');

      rerender(<TwoDialogs lower={false} upper={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');
    },
  );

  test('gives the focus back to the button in the dialog below when the one on top closes', async () => {
    await openTwoDialogs();

    await userEvent.click(screen.getByRole('button', { name: 'No' }));

    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' })).toHaveFocus();
  });

  test('gives the focus back to the page after it has replaced the dialog it was opened from', async () => {
    /** Resigning asks first; "Yes" closes the question and shows the result in its place. */
    function Game() {
      const [state, setState] = useState<'playing' | 'asking' | 'over'>('playing');
      return (
        <>
          <button onClick={() => setState('asking')}>Resign</button>
          <Modal
            open={state === 'asking'}
            onClose={() => setState('playing')}
            title="Resign the game?"
            actions={<Button onClick={() => setState('over')}>Yes, resign</Button>}
          >
            <p>The game will count as a loss.</p>
          </Modal>
          <Modal open={state === 'over'} onClose={() => setState('playing')} title="Game over">
            <p>You resigned.</p>
          </Modal>
        </>
      );
    }
    renderInShell(<Game />);
    await userEvent.click(screen.getByRole('button', { name: 'Resign' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, resign' }));
    expect(screen.getByRole('dialog', { name: 'Game over' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resign' })).toHaveFocus();
  });

  test('keeps the focus in the dialog below when the button that opened the one on top is gone', async () => {
    /** A list of saved games in a dialog; deleting a game asks first, then removes its row. */
    function SavedGames() {
      const [list, setList] = useState(false);
      const [asking, setAsking] = useState(false);
      const [deleted, setDeleted] = useState(false);
      return (
        <>
          <button onClick={() => setList(true)}>My games</button>
          <Modal open={list} onClose={() => setList(false)} title="My games">
            {deleted ? (
              <p>No saved games.</p>
            ) : (
              <button onClick={() => setAsking(true)}>Delete game 1</button>
            )}
          </Modal>
          <Modal
            open={asking}
            onClose={() => setAsking(false)}
            title="Delete the game?"
            actions={
              <Button
                variant="danger"
                onClick={() => {
                  setDeleted(true);
                  setAsking(false);
                }}
              >
                Delete
              </Button>
            }
          >
            <p>This cannot be undone.</p>
          </Modal>
        </>
      );
    }
    renderInShell(<SavedGames />);
    await userEvent.click(screen.getByRole('button', { name: 'My games' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete game 1' }));

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    const list = screen.getByRole('dialog', { name: 'My games' });
    expect(screen.getAllByRole('dialog')).toEqual([list]);
    expect(list).toContainElement(document.activeElement as HTMLElement);
  });

  test('leaves the focus in the dialog on top when the dialog under it closes', async () => {
    /** A progress dialog that goes away when the work is done, and a question asked on top of it. */
    function Analysis({ done }: { done: boolean }) {
      const [started, setStarted] = useState(false);
      const [asking, setAsking] = useState(false);
      return (
        <AppShell lang="en">
          <button onClick={() => setStarted(true)}>Analyse</button>
          <Modal open={started && !done} onClose={() => {}} title="Analysing the game">
            <button onClick={() => setAsking(true)}>Stop</button>
          </Modal>
          <Modal open={asking} onClose={() => setAsking(false)} title="Stop the analysis?">
            <p>The moves analysed so far are kept.</p>
          </Modal>
        </AppShell>
      );
    }
    const { rerender } = render(<Analysis done={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Analyse' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    const question = screen.getByRole('dialog', { name: 'Stop the analysis?' });

    rerender(<Analysis done />);

    expect(screen.getAllByRole('dialog')).toEqual([question]);
    expect(question).toContainElement(document.activeElement as HTMLElement);
  });

  test('keeps the Tab key inside a dialog that ends with controls the Tab key skips', async () => {
    // Of a row of tabs only the selected one is a stop of the Tab key.
    function ImportDialog() {
      const [tab, setTab] = useState('paste');
      return (
        <>
          <button>Behind the dialog</button>
          <Modal open onClose={() => {}} title="Import a game">
            <Tabs
              tabs={[
                { id: 'paste', label: 'Paste' },
                { id: 'lichess', label: 'Lichess' },
              ]}
              active={tab}
              onChange={setTab}
            />
          </Modal>
        </>
      );
    }
    renderInShell(<ImportDialog />);
    const dialog = screen.getByRole('dialog');
    const closeButton = within(dialog).getByRole('button', { name: 'Close' });
    const selectedTab = within(dialog).getByRole('tab', { name: 'Paste' });

    selectedTab.focus();
    await userEvent.tab();
    expect(closeButton).toHaveFocus();

    await userEvent.tab({ shift: true });
    expect(selectedTab).toHaveFocus();
  });
});

describe('Toggle', () => {
  test('reports the new value', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Toggle checked={false} onChange={onChange} label="Sound" />);

    await userEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<Toggle checked onChange={onChange} label="Sound" />);
    await userEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test('shows the value it is given', () => {
    const { rerender } = render(<Toggle checked={false} onChange={() => {}} label="Sound" />);
    expect(screen.getByRole('switch', { name: 'Sound' })).not.toBeChecked();

    rerender(<Toggle checked onChange={() => {}} label="Sound" />);
    expect(screen.getByRole('switch', { name: 'Sound' })).toBeChecked();
  });

  test('toggles when its label is clicked and with the space bar', async () => {
    const onChange = vi.fn();
    render(<Toggle checked={false} onChange={onChange} label="Sound" />);

    await userEvent.click(screen.getByText('Sound'));
    expect(onChange).toHaveBeenCalledTimes(1);

    screen.getByRole('switch', { name: 'Sound' }).focus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe('Select', () => {
  const options = [
    { value: 'green', label: 'Green' },
    { value: 'brown', label: 'Brown' },
    { value: 'blue', label: 'Blue' },
  ] as const;

  test('reports the chosen value', async () => {
    const onChange = vi.fn();
    render(<Select value="green" options={[...options]} onChange={onChange} label="Board" />);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Board' }), 'Brown');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('brown');
  });

  test('shows the current value and every option', () => {
    render(<Select value="blue" options={[...options]} onChange={() => {}} label="Board" />);

    expect(screen.getByRole('combobox', { name: 'Board' })).toHaveValue('blue');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Green',
      'Brown',
      'Blue',
    ]);
  });

  test('works without a label', async () => {
    const onChange = vi.fn();
    render(<Select value="green" options={[...options]} onChange={onChange} />);

    await userEvent.selectOptions(screen.getByRole('combobox'), 'blue');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('blue');
  });
});

describe('Slider', () => {
  test('reports the new value as a number', () => {
    const onChange = vi.fn();
    render(<Slider value={0.6} min={0} max={1} step={0.1} onChange={onChange} label="Volume" />);

    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '0.8' } });

    expect(onChange).toHaveBeenCalledExactlyOnceWith(0.8);
  });

  test('shows its value and range', () => {
    render(<Slider value={3} min={1} max={8} onChange={() => {}} label="Level" />);

    const slider = screen.getByRole('slider', { name: 'Level' });
    expect(slider).toHaveValue('3');
    expect(slider).toHaveAttribute('min', '1');
    expect(slider).toHaveAttribute('max', '8');
  });
});

describe('ProgressBar', () => {
  test('exposes aria-valuenow as a percentage', () => {
    render(<ProgressBar value={0.25} label="Analysing position 20 of 80" />);

    const bar = screen.getByRole('progressbar', { name: 'Analysing position 20 of 80' });
    expect(bar).toHaveAttribute('aria-valuenow', '25');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  test('shows its label', () => {
    render(<ProgressBar value={0.25} label="Analysing position 20 of 80" />);

    expect(screen.getByText('Analysing position 20 of 80')).toBeVisible();
  });

  test('takes its name from aria-label when it shows no label', () => {
    render(<ProgressBar value={0.5} aria-label="Lesson progress" />);

    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute(
      'aria-valuenow',
      '50',
    );
    expect(screen.queryByText('Lesson progress')).not.toBeInTheDocument();
  });

  test.each([
    [-0.5, '0'],
    [0, '0'],
    [1, '100'],
    [7, '100'],
    [Number.NaN, '0'],
  ])('keeps the value %d inside 0..100 (%s)', (value, now) => {
    render(<ProgressBar value={value} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', now);
  });
});

describe('Spinner', () => {
  test('says "Loading…" in the page language when it has no label', () => {
    const { unmount } = renderInShell(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    unmount();

    renderInShell(<Spinner />, 'ru');
    expect(screen.getByRole('status')).toHaveTextContent('Загрузка…');
  });

  test('shows the label it is given instead', () => {
    renderInShell(<Spinner label="Computer is thinking…" />);

    expect(screen.getByRole('status')).toHaveTextContent('Computer is thinking…');
    expect(screen.getByRole('status')).not.toHaveTextContent('Loading…');
  });

  test('draws at the size it is given', () => {
    renderInShell(<Spinner size={32} />);

    const svg = screen.getByRole('status').querySelector('svg');
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
  });
});

describe('Badge', () => {
  test('renders its content', () => {
    render(<Badge tone="ok">Solved</Badge>);

    expect(screen.getByText('Solved')).toBeInTheDocument();
  });
});

describe('toasts', () => {
  function Trigger({ message, kind }: { message: string; kind?: 'info' | 'success' | 'error' }) {
    const { show } = useToast();
    return <button onClick={() => show(message, kind)}>show</button>;
  }

  test('show() puts the message on screen', () => {
    renderInShell(<Trigger message="FEN copied" />);
    expect(screen.queryByText('FEN copied')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'show' }));

    expect(screen.getByRole('status')).toHaveTextContent('FEN copied');
  });

  test('an error is announced as an alert', () => {
    renderInShell(<Trigger message="Could not reach the site" kind="error" />);

    fireEvent.click(screen.getByRole('button', { name: 'show' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Could not reach the site');
  });

  test('a toast goes away by itself after a few seconds', () => {
    vi.useFakeTimers();
    renderInShell(<Trigger message="FEN copied" />);
    fireEvent.click(screen.getByRole('button', { name: 'show' }));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('FEN copied')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    expect(screen.queryByText('FEN copied')).not.toBeInTheDocument();
  });

  test('a toast can be closed by hand', () => {
    renderInShell(<Trigger message="FEN copied" />);
    fireEvent.click(screen.getByRole('button', { name: 'show' }));

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByText('FEN copied')).not.toBeInTheDocument();
  });

  test('only the three newest toasts stay on screen', () => {
    function Counter() {
      const { show } = useToast();
      const [count, setCount] = useState(1);
      return (
        <button
          onClick={() => {
            show(`Toast ${count}`);
            setCount(count + 1);
          }}
        >
          show
        </button>
      );
    }
    renderInShell(<Counter />);
    const button = screen.getByRole('button', { name: 'show' });

    for (let i = 0; i < 4; i++) fireEvent.click(button);

    expect(screen.getAllByRole('status').map((toast) => toast.textContent)).toEqual([
      'Toast 2',
      'Toast 3',
      'Toast 4',
    ]);
  });

  test('show keeps its identity between renders', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AppShell lang="en">{children}</AppShell>
    );
    const { result, rerender } = renderHook(() => useToast(), { wrapper });
    const first = result.current.show;

    act(() => first('one'));
    rerender();

    expect(result.current.show).toBe(first);
  });

  test('outside the shell useToast fails with a message that says what to do', () => {
    // React also reports the error on the console; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useToast())).toThrow(/AppShell/);
  });
});

describe('AppShell', () => {
  test('gives its children the page language', () => {
    renderInShell(<Spinner />, 'ru');

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка…');
  });

  test('shows a message and a retry button when a component inside it crashes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let broken = true;
    function Flaky() {
      if (broken) throw new Error('boom');
      return <p>Board is ready</p>;
    }
    renderInShell(<Flaky />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.queryByText('Board is ready')).not.toBeInTheDocument();

    broken = false;
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByText('Board is ready')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
