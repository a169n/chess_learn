import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getDict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { DEFAULT_SETTINGS, db, updateSettings } from '@/storage';
import type { PuzzleRow } from './puzzleData';
import { PuzzlesPage } from './PuzzlesPage';

// Moves play themselves on the real clock here, and other work may slow the machine down.
vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 10_000 });

const { puzzles: words, brand, common } = getDict('en');

const BEFORE = '6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1';
const TO_SOLVE = '7k/5ppp/8/8/8/8/5PPP/R5K1 w - - 1 2';
/** 1. … Kh8 2. Ra8#. */
const mate = (id: string): PuzzleRow => [id, BEFORE, 'g8h8 a1a8', 800, 'mateIn1 backRankMate'];
/** The answer is a knight: 1. … Kg7 2. e8=N+. */
const KNIGHT: PuzzleRow = ['knigh', '6k1/2q1P3/8/8/8/8/8/K7 b - - 0 1', 'g8g7 e7e8n', 800, ''];

const FILES: Record<string, unknown> = {
  'index.json': {
    bands: [800],
    counts: { mixed: [2], fork: [1], pin: [1], promotion: [1] },
    total: 4,
  },
  'mixed/800.json': [mate('mixe1'), mate('mixe2')],
  'fork/800.json': [['fork1', BEFORE, 'g8h8 a1a8', 800, 'fork mateIn1']],
  'pin/800.json': [mate('pin01')],
  'promotion/800.json': [KNIGHT],
};
let failing: string | null = null;

beforeEach(async () => {
  updateSettings({ ...DEFAULT_SETTINGS, animation: 'off' });
  sessionStorage.clear();
  await db.clear();
  failing = null;
  vi.stubGlobal('fetch', async (url: string) => {
    const name = url.split('data/puzzles/')[1];
    return name in FILES && name !== failing
      ? Response.json(FILES[name])
      : new Response('', { status: 404 });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  updateSettings(DEFAULT_SETTINGS);
  window.history.replaceState(null, '', '/');
});

function open(query = '', lang: Lang = 'en') {
  window.history.replaceState(null, '', `/${lang}/puzzles/${query}`);
  return render(<PuzzlesPage lang={lang} />);
}
const status = () => screen.getByTestId('status');
const says = (text: string) => waitFor(() => expect(status()).toHaveTextContent(text));
const fen = () => screen.getByTestId('fen').textContent;
const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => userEvent.click(button(name));

function square(name: string): HTMLElement {
  return screen.getByTestId('board').querySelector<HTMLElement>(`[data-square="${name}"]`)!;
}
async function move(from: string, to: string) {
  await userEvent.click(square(from).querySelector('[data-piece]')!);
  await userEvent.click(square(to));
}
const figure = (name: string) =>
  within(screen.getByTestId('stats')).getByText(name).nextElementSibling?.textContent;

/** What there is to do in the puzzle of `mate`. */
const TASK = words.status.goal.mate(1);

/** Opens the page and waits for the opponent's move. */
async function opened(query = '', task = TASK) {
  open(query);
  await says(words.status.watch);
  await says(task);
}
/** The button that gives the hint becomes the one that shows the solution, after a moment. */
async function showSolution() {
  await press(common.actions.hint);
  await new Promise((resolve) => setTimeout(resolve, 450));
  await press(common.actions.solution);
}

describe('PuzzlesPage', () => {
  test("the opponent's move plays itself, and the right move solves the puzzle", async () => {
    open();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(words.title);
    await says('Black to move');
    expect(fen()).toBe(BEFORE);
    await says('White to move');
    expect(fen()).toBe(TO_SOLVE);
    // What would give the solution away is not there yet.
    expect(screen.queryByTestId('about')).toBeNull();
    expect(screen.queryByRole('button', { name: words.actions.next })).toBeNull();

    await move('a1', 'a8');
    expect(status()).toHaveTextContent(words.status.solved);
    await waitFor(() => expect(screen.getByTestId('change')).toHaveTextContent('+16'));
    expect(figure(words.stats.rating)).toBe('816');
    expect(figure(words.stats.streak)).toBe('1');
    expect(figure(words.stats.solved)).toBe('1');
    expect(figure(words.stats.failed)).toBe('0');
    expect(figure(words.stats.bestStreak)).toBe('1');

    const about = within(screen.getByTestId('about'));
    expect(about.getByRole('link', { name: 'Back-rank mate' })).toHaveAttribute(
      'href',
      '/en/puzzles/?theme=backRankMate',
    );
    expect(about.getByRole('link', { name: /^mixe/ }).getAttribute('href')).toMatch(
      /^https:\/\/lichess\.org\/training\/mixe[12]$/,
    );
    expect(screen.getByRole('link', { name: words.actions.analyse })).toHaveAttribute(
      'href',
      `/en/analysis/?${new URLSearchParams({ fen: TO_SOLVE })}`,
    );
  });

  test('Next loads the other puzzle, and after the last one Tai says so', async () => {
    await opened();
    await move('a1', 'a8');
    await press(words.actions.next);
    await says(TASK);
    expect(fen()).toBe(TO_SOLVE);
    expect(screen.queryByTestId('change')).toBeNull();
    await move('a1', 'a8');
    await press(words.actions.next);
    await says(words.status.usedUp);
    expect(screen.getByRole('link', { name: words.actions.themes })).toHaveAttribute(
      'href',
      '/en/puzzles/#themes',
    );
  });

  test('a wrong move fails the puzzle; another try takes it back and counts no more', async () => {
    await opened();
    await move('a1', 'a7');
    expect(status()).toHaveTextContent(words.status.wrong);
    expect(square('a7').querySelector('[data-tone="wrong"]')).not.toBeNull();
    await waitFor(() => expect(screen.getByTestId('change')).toHaveTextContent('\u221216'));
    await press(words.actions.again);
    expect(fen()).toBe(TO_SOLVE);
    expect(status()).toHaveTextContent(`${TASK} ${words.status.practice}`);
    await move('a1', 'a8');
    expect(status()).toHaveTextContent(words.status.solvedLate);
    expect(figure(words.stats.rating)).toBe('784');
    expect(figure(words.stats.solved)).toBe('0');
  });

  test('a touch on the board takes the wrong move back, but not the second tap of a double one', async () => {
    await opened();
    // The opponent's move is told to whoever cannot see it.
    expect(screen.getByTestId('spoken')).toHaveTextContent('Black king from g8 to h8.');
    await move('a1', 'a7');
    await says(words.status.wrong);
    fireEvent.pointerDown(square('a1'), { button: 0 });
    expect(fen()).not.toBe(TO_SOLVE);
    await new Promise((resolve) => setTimeout(resolve, 550));
    // The same touch picks the rook up.
    await userEvent.click(square('a1'));
    expect(fen()).toBe(TO_SOLVE);
    await userEvent.click(square('a8'));
    await says(words.status.solvedLate);
  });

  test('the change of the rating is not shown again in a practice try', async () => {
    await opened();
    await move('a1', 'a8');
    await waitFor(() => expect(screen.getByTestId('change')).toHaveTextContent('+16'));
    await press(words.actions.again);
    await says(words.status.practice);
    await move('a1', 'a7');
    expect(status()).toHaveTextContent(words.status.wrong);
    expect(screen.queryByTestId('change')).toBeNull();
    await press(words.actions.again);
    await move('a1', 'a8');
    expect(status()).toHaveTextContent(words.status.solvedLate);
    expect(screen.queryByTestId('change')).toBeNull();
    expect(figure(words.stats.rating)).toBe('816');
  });

  test('the theme that is open is named after the end, and is no link', async () => {
    await opened('?theme=fork');
    await move('a1', 'a8');
    const about = within(screen.getByTestId('about'));
    expect(about.getByText('Fork')).toHaveAttribute('aria-current', 'true');
    expect(about.queryByRole('link', { name: 'Fork' })).toBeNull();
    expect(about.getByRole('link', { name: 'Mate in 1' })).toBeInTheDocument();
  });

  test('the focus that the page moves has no ring after a tap, and one after a key', async () => {
    await opened();
    await showSolution();
    await says(words.status.shown);
    const next = button(words.actions.next);
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute('data-quiet-focus');
    await userEvent.keyboard('{Shift}');
    expect(next).not.toHaveAttribute('data-quiet-focus');

    await press(words.actions.again);
    await press(common.actions.hint);
    await new Promise((resolve) => setTimeout(resolve, 450));
    button(common.actions.solution).focus();
    await userEvent.keyboard('{Enter}');
    await says(words.status.shown);
    expect(button(words.actions.next)).toHaveFocus();
    expect(button(words.actions.next)).not.toHaveAttribute('data-quiet-focus');
  });

  test('Solution plays the line, and the focus goes on to Next', async () => {
    await opened();
    await showSolution();
    expect(status()).toHaveTextContent(words.status.showing);
    await says(words.status.shown);
    expect(fen()).toMatch(/^R6k\//);
    expect(button(words.actions.next)).toHaveFocus();
    expect(figure(words.stats.failed)).toBe('1');
  });

  test('a hint marks the piece to move, by its colour and in words', async () => {
    await opened();
    await press(common.actions.hint);
    expect(square('a1').querySelector('[data-tone="hint"]')).not.toBeNull();
    expect(status()).toHaveTextContent('a1');
    // There is no second hint: the button now shows the solution, and keeps the focus.
    expect(screen.queryByRole('button', { name: common.actions.hint })).toBeNull();
    expect(button(common.actions.solution)).toHaveFocus();
    await move('a1', 'a8');
    await waitFor(() => expect(screen.getByTestId('change')).toHaveTextContent('+8'));
  });

  test('a double click on Hint does not show the solution', async () => {
    await opened();
    await userEvent.dblClick(button(common.actions.hint));
    expect(status()).toHaveTextContent('a1');
    expect(figure(words.stats.failed)).toBe('0');
  });

  test('after a wrong move the solution is offered beside another try', async () => {
    await opened();
    await move('a1', 'a7');
    const names = within(screen.getByTestId('bar'))
      .getAllByRole('button')
      .map((one) => one.textContent);
    const { solution } = common.actions;
    expect(names).toEqual([
      words.actions.again,
      solution,
      words.actions.back,
      words.actions.forward,
    ]);
    await press(solution);
    await says(words.status.shown);
  });

  test('Tai shows how it goes', async () => {
    await opened();
    const mood = () => screen.getByTestId('tai').dataset.mood;
    expect(mood()).toBe('thinking');
    await move('a1', 'a7');
    expect(mood()).toBe('sorry');
    await press(words.actions.again);
    await move('a1', 'a8');
    expect(mood()).toBe('pleased');
  });

  test('the fifth solved puzzle brings level 2 and the rank of tai, and Tai says so', async () => {
    await db.puzzles.saveProfile({ rating: 800, solved: 4, failed: 1, streak: 0, bestStreak: 2 });
    await opened();
    const bar = () => screen.getByRole('progressbar');
    expect(bar()).toHaveAccessibleName(words.stats.toLevel(2));
    expect(bar()).toHaveAttribute('aria-valuenow', '4');
    await move('a1', 'a8');
    await says(brand.rank.reached('tai', 'the second year'));
    expect(status().querySelector('img')).toHaveAttribute('src', '/ranks/tai.svg');
    expect(status()).toHaveTextContent(/^Tai says: Solved!/);
    expect(status()).toHaveTextContent(words.status.solved);
    expect(screen.getByText(words.level(2))).toBeInTheDocument();
    expect(bar()).toHaveAccessibleName(words.stats.toLevel(3));
    expect(bar()).toHaveAttribute('aria-valuenow', '0');
    expect(bar()).toHaveAttribute('aria-valuemax', '10');
  });

  test('the board asks for the piece also where the settings say queen', async () => {
    updateSettings({ autoQueen: true });
    await opened('?theme=promotion', words.status.goal.promote);
    await move('e7', 'e8');
    await userEvent.click(await screen.findByRole('button', { name: 'Knight' }));
    expect(status()).toHaveTextContent(words.status.solved);
  });

  test('a failure can be tried again', async () => {
    failing = 'pin/800.json';
    open('?theme=pin');
    await says(words.status.unavailable);
    failing = null;
    await press(common.actions.retry);
    await says(TASK);
  });
});

describe('Back and Forward', () => {
  const back = () => button(words.actions.back);
  const forward = () => button(words.actions.forward);

  test('show the earlier positions, where nothing can be moved', async () => {
    open();
    await says(words.status.watch);
    expect(back()).toBeDisabled();
    await says(TASK);
    expect(forward()).toBeDisabled();

    await userEvent.click(back());
    expect(fen()).toBe(BEFORE);
    expect(status()).toHaveTextContent(`Black to move${words.status.lookingBack}`);
    // There is nothing before it: the focus goes to the button that leads on.
    expect(back()).toBeDisabled();
    await waitFor(() => expect(forward()).toHaveFocus());
    await move('a1', 'a8');
    expect(fen()).toBe(BEFORE);

    await userEvent.click(forward());
    expect(fen()).toBe(TO_SOLVE);
    expect(forward()).toBeDisabled();
    expect(status()).toHaveTextContent(TASK);
    await move('a1', 'a8');
    expect(status()).toHaveTextContent(words.status.solved);
  });

  test('the arrow keys do the same, and leave the colours to the present', async () => {
    await opened();
    await move('a1', 'a7');
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard('{ArrowLeft}');
    expect(fen()).toBe(TO_SOLVE);
    expect(screen.getByTestId('board').querySelector('[data-tone="wrong"]')).toBeNull();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(fen()).toBe(BEFORE);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(square('a7').querySelector('[data-tone="wrong"]')).not.toBeNull();
    expect(status()).toHaveTextContent(words.status.wrong);
  });

  test('a hint, another try and the solution lead back to the present', async () => {
    await opened();
    await userEvent.click(back());
    await press(common.actions.hint);
    expect(fen()).toBe(TO_SOLVE);
    expect(square('a1').querySelector('[data-tone="hint"]')).not.toBeNull();
    await move('a1', 'a7');
    await userEvent.click(back());
    await press(words.actions.again);
    expect(fen()).toBe(TO_SOLVE);
    expect(forward()).toBeDisabled();
    await move('a1', 'a7');
    await userEvent.click(back());
    await press(common.actions.solution);
    await says(words.status.shown);
    expect(fen()).toMatch(/^R6k\//);
  });
});

describe('the clock', () => {
  const time = () => screen.getByTestId('clock').textContent!.replace(words.stats.time, '').trim();
  let hidden = false;
  beforeEach(() => {
    hidden = false;
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() =>
      hidden ? 'hidden' : 'visible',
    );
  });
  afterEach(() => vi.restoreAllMocks());
  const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
  const setHidden = (value: boolean) =>
    act(async () => {
      hidden = value;
      document.dispatchEvent(new Event('visibilitychange'));
    });

  test('counts from the first turn to the result, and not while the page is hidden', async () => {
    await opened();
    expect(time()).toBe('00:00');
    await waitFor(() => expect(time()).toBe('00:01'));
    await setHidden(true);
    await wait(2200);
    expect(time()).toBe('00:01');
    await setHidden(false);
    await waitFor(() => expect(time()).toBe('00:02'));
    await move('a1', 'a8');
    const end = time();
    await wait(1200);
    expect(time()).toBe(end);
    // Another try is not timed; another puzzle begins at 0.
    await press(words.actions.again);
    await says(words.status.practice);
    await wait(1100);
    expect(time()).toBe(end);
    await move('a1', 'a8');
    await press(words.actions.next);
    await says(words.status.watch);
    expect(time()).toBe('00:00');
  });

  test('is not read out', async () => {
    await opened();
    expect(screen.getByRole('timer')).not.toHaveAttribute('aria-live');
    expect(status()).not.toContainElement(screen.getByTestId('clock'));
  });
});

describe('the list of themes', () => {
  test('shows every theme; one that is chosen is in the address and on the board', async () => {
    await opened();
    await userEvent.click(screen.getByTestId('theme'));
    expect(window.location.hash).toBe('#themes');
    const heading = screen.getByRole('heading', { level: 1, name: words.picker.title });
    expect(heading).toHaveFocus();
    const links = within(screen.getByTestId('themes')).getAllByRole('link');
    // The puzzle of the day, the learner's own mistakes, all themes mixed, and each of the 32.
    expect(links).toHaveLength(35);
    expect(links[2]).toHaveAttribute('aria-current', 'true');

    await userEvent.click(links.find((link) => link.dataset.theme === 'fork')!);
    expect(window.location.search + window.location.hash).toBe('?theme=fork');
    expect(screen.getByTestId('theme')).toHaveTextContent('Fork');
    await says(TASK);
  });

  test("has the learner's rank above it, and how far the next one is", async () => {
    await db.puzzles.saveProfile({ rating: 900, solved: 12, failed: 1, streak: 0, bestStreak: 2 });
    open('#themes');
    const card = screen.getByTestId('rank');
    await waitFor(() => expect(card).toHaveTextContent('tai, the second year'));
    expect(card).toHaveTextContent('Next: qunan, after 38 more puzzles');
    expect(card.querySelector('img')).toHaveAttribute('src', '/ranks/tai.svg');
    expect(within(card).getByRole('link')).toHaveAttribute('href', '/en/about/#ranks');
  });

  test('the puzzle waits while the list is open, and "Back" closes the list', async () => {
    await opened();
    await press(common.actions.hint);
    await userEvent.click(screen.getByTestId('theme'));
    await act(async () => {
      window.history.replaceState(null, '', '/en/puzzles/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(status()).toHaveTextContent('a1');
  });

  test('in Russian', () => {
    const ru = getDict('ru').puzzles;
    open('?theme=mateIn2#themes', 'ru');
    const link = screen
      .getAllByRole('link')
      .find((one) => one.getAttribute('aria-current') === 'true');
    expect(link?.textContent).toContain(ru.themes.mateIn2.name);
    expect(link).toHaveAttribute('href', '/ru/puzzles/?theme=mateIn2');
  });
});
