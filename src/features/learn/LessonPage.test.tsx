import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import type { Lesson, Step, Text } from '@/content/lessons/schema';
import { getDict } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { db, DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { LessonPage } from './LessonPage';
import type { NextLesson } from './LessonPlayer';

const say = (en: string, ru = `${en} по-русски`): Text => ({ en, ru });

const lessonOf = (steps: Step[], puzzleTheme?: string): Lesson => ({
  id: 'made-up',
  title: say('Made up'),
  summary: say('For the tests'),
  steps,
  puzzleTheme,
});

const EXPLAIN: Step = {
  type: 'explain',
  title: say('A heading'),
  text: say('First **term** here.\n\nSecond paragraph.', 'Конь и **слон** в углу.'),
  board: { fen: '8/8/8/8/3R4/8/8/8', arrows: [['d4', 'd8']], squares: ['d5'] },
};
const CHOICE: Step = {
  type: 'choice',
  prompt: say('How many?'),
  options: [say('One'), say('Two')],
  answer: 1,
  explain: say('Two it is.'),
};
const LINE: Step = {
  type: 'line',
  board: { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1' },
  prompt: say('Mate in two.'),
  moves: ['Kg6', 'Kg8', 'Ra8#'],
  success: say('That is mate.'),
};
const SELECT: Step = {
  type: 'select',
  board: { fen: '8/8/8/8/8/8/8/N7', orientation: 'black', arrows: [['a1', 'b3']] },
  prompt: say('Where to?'),
  answer: ['b3', 'c2'],
  hint: say('Two and one.'),
  success: say('Both.'),
};

const NEXT: NextLesson = { id: 'another', title: say('Another one') };

beforeEach(() => updateSettings({ animation: 'off', sound: false }));
afterEach(async () => {
  updateSettings(DEFAULT_SETTINGS);
  await db.clear();
});

async function open(
  lesson: Lesson,
  { lang = 'en' as Lang, next = NEXT as NextLesson | null } = {},
) {
  const view = render(<LessonPage lang={lang} lesson={lesson} next={next} />);
  await waitFor(() =>
    expect(screen.queryByTestId('fen') ?? screen.queryByTestId('lesson-result')).not.toBeNull(),
  );
  return view;
}

function square(name: string): HTMLElement {
  const element = screen.getByTestId('board').querySelector<HTMLElement>(`[data-square="${name}"]`);
  if (!element) throw new Error(`no square ${name}`);
  return element;
}
const click = (name: string) =>
  userEvent.click(square(name).querySelector('[data-piece]') ?? square(name));
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const feedback = () => screen.getByTestId('feedback');
const fen = () => screen.getByTestId('fen').textContent;
const toneOf = (name: string) =>
  square(name).querySelector('[data-tone]')?.getAttribute('data-tone') ?? null;

/** Both clicks at once: with a pause between them a busy machine makes two single ones of them. */
function doubleClick(target: HTMLElement) {
  fireEvent.click(target, { detail: 1 });
  fireEvent.click(target, { detail: 2 });
}

describe('LessonPage', () => {
  test('explain: paragraphs, bold terms, highlighted squares, and Continue at once', async () => {
    await open(lessonOf([EXPLAIN, CHOICE]));

    const text = screen.getByTestId('step-text');
    expect(within(text).getByRole('heading', { name: 'A heading' })).toBeVisible();
    expect(text.querySelectorAll('p')).toHaveLength(2);
    expect(within(text).getByText('term').tagName).toBe('STRONG');
    expect(toneOf('d5')).toBe('hint');
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 1 of 2');
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Hint' })).toBeNull();

    await press('Continue');
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 2 of 2');
    // The keyboard and a screen reader go on from the text of the new step.
    expect(screen.getByTestId('step-text')).toHaveFocus();
  });

  test('a double click on Continue goes on by one step', async () => {
    await open(lessonOf([EXPLAIN, EXPLAIN, EXPLAIN, CHOICE]));
    doubleClick(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 2 of 4');
    // Clicks that are one by one count one by one, however close they are.
    await press('Continue');
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 3 of 4');
  });

  test('a double click on Check does not skip what is said to it', async () => {
    await open(lessonOf([SELECT, EXPLAIN]));
    await click('b3');
    await click('c2');
    doubleClick(screen.getByRole('button', { name: 'Check' }));
    expect(feedback()).toHaveTextContent('Correct! Both.');
  });

  test('Russian text is shown with its short words tied', async () => {
    await open(lessonOf([EXPLAIN]), { lang: 'ru' });
    expect(screen.getByTestId('step-text').textContent).toContain('Конь и\u00A0слон в\u00A0углу.');
    expect(
      screen.getByRole('button', { name: getDict('ru').common.actions.continue }),
    ).toBeEnabled();
  });

  test('choice: a wrong answer is marked in words too, the right one is explained', async () => {
    await open(lessonOf([CHOICE]));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    await press('One');
    expect(screen.getByRole('button', { name: 'One wrong' })).toHaveAttribute('aria-disabled');
    expect(feedback()).toHaveTextContent('Not this one. Think again.');

    await press('Two');
    expect(screen.getByRole('button', { name: 'Two correct' })).toBeVisible();
    expect(feedback()).toHaveTextContent('Correct! Two it is.');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('line: the reply plays itself, a wrong move comes back', async () => {
    await open(lessonOf([LINE]));
    await click('f6');
    await click('g6');
    expect(feedback()).toHaveTextContent('Correct! Now find the next move.');
    await waitFor(() => expect(fen()).toMatch(/^6k1\//), { timeout: 2000 });

    await click('a1');
    await click('a7');
    expect(toneOf('a7')).toBe('wrong');
    expect(square('a7').querySelector('[data-mark-tone="wrong"]')).not.toBeNull();
    await waitFor(() => expect(fen()).toMatch(/R7 w/), { timeout: 3000 });

    await click('a1');
    await click('a8');
    expect(feedback()).toHaveTextContent('Correct! That is mate.');
    expect(toneOf('a8')).toBe('correct');
  });

  test('a wrong move that goes back gives the keyboard its piece back', async () => {
    await open(lessonOf([LINE]));
    const piece = (name: string) => square(name).querySelector<HTMLElement>('[role="button"]');
    await click('a1');
    await click('a7');
    piece('a7')?.focus();
    expect(piece('a7')).toHaveFocus();
    await waitFor(() => expect(fen()).toMatch(/R7 w/), { timeout: 3000 });
    await waitFor(() => expect(piece('a1')).toHaveFocus());
  });

  test('a wrong move that goes back leaves the focus alone where it is elsewhere', async () => {
    await open(lessonOf([EXPLAIN, LINE]));
    await press('Continue');
    await click('a1');
    await click('a7');
    const back = screen.getByRole('button', { name: 'Back' });
    back.focus();
    await waitFor(() => expect(fen()).toMatch(/R7 w/), { timeout: 3000 });
    await act(() => new Promise((done) => setTimeout(done, 50)));
    expect(back).toHaveFocus();
  });

  test('a learner in a hurry need not wait for a wrong move to go back', async () => {
    await open(lessonOf([LINE]));
    await click('f6');
    await click('f5');
    expect(toneOf('f5')).toBe('wrong');
    await click('f6');
    await click('g6');
    expect(feedback()).toHaveTextContent('Correct! Now find the next move.');
  });

  test('Back while the reply is on its way: nothing is played on the other board', async () => {
    await open(lessonOf([EXPLAIN, LINE]));
    await press('Continue');
    await click('f6');
    await click('g6');
    await press('Back');
    await act(() => new Promise((done) => setTimeout(done, 700)));
    expect(fen()).toBe('8/8/8/8/3R4/8/8/8');
  });

  test('collect: the stars, the moves left, and a pawn that stays a pawn', async () => {
    await open(
      lessonOf([
        {
          type: 'collect',
          board: { fen: '8/1P6/8/8/8/8/8/8 w - - 0 1' },
          piece: 'b7',
          targets: ['b8'],
          maxMoves: 1,
          prompt: say('One step.'),
          success: say('There.'),
        },
      ]),
    );
    expect(square('b8').querySelector('[data-star]')).not.toBeNull();
    expect(screen.getByTestId('moves-left')).toHaveTextContent('Moves left: 1');
    await click('b7');
    await click('b8');
    expect(fen()).toBe('1P6/8/8/8/8/8/8/8');
    expect(square('b8').querySelector('[data-star]')).toBeNull();
    expect(feedback()).toHaveTextContent('There.');
  });

  test('move: the learner chooses the piece whatever the auto-queen setting says', async () => {
    updateSettings({ autoQueen: true });
    await open(
      lessonOf([
        {
          type: 'move',
          board: { fen: '8/2q1P1k1/8/8/8/8/8/4K3 w - - 0 1' },
          prompt: say('Fork.'),
          accept: ['e8=N+'],
          success: say('A fork.'),
        },
      ]),
    );
    await click('e7');
    await click('e8');
    await press('Knight');
    expect(feedback()).toHaveTextContent('Correct! A fork.');
  });

  test('select: Check marks what is wrong; the board is turned and keeps its arrows', async () => {
    await open(lessonOf([SELECT]));
    expect(screen.getByTestId('board').querySelector('[data-square]')).toHaveAttribute(
      'data-square',
      'h1',
    );
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    await click('b3');
    await click('a1');
    expect(toneOf('a1')).toBe('target');
    await press('Check');
    expect(toneOf('a1')).toBe('wrong');
    expect(toneOf('b3')).toBe('target');
    expect(feedback()).toHaveTextContent('Some squares are still missing too.');
    // It cannot be pressed again, and it keeps the focus.
    const check = screen.getByRole('button', { name: 'Check' });
    expect(check).toHaveAttribute('aria-disabled', 'true');
    expect(check).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(async () => expect((await db.lessons.get('made-up'))?.mistakes).toBe(1));

    await press('Hint');
    expect(feedback()).toHaveTextContent('Hint: Two and one.');

    await click('a1');
    await click('c2');
    await press('Check');
    expect(toneOf('c2')).toBe('correct');
    expect(feedback()).toHaveTextContent('Correct! Both.');
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
  });

  test('select works with the keyboard', async () => {
    await open(lessonOf([SELECT]));
    const board = screen.getByRole('application');
    board.focus();
    // The board is turned: up is towards White.
    fireEvent.keyDown(board, { key: 'ArrowUp' });
    expect(screen.getByTestId('cursor')).toHaveTextContent('e5, empty');
    for (const key of ['ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight', ' ']) {
      fireEvent.keyDown(board, { key });
    }
    expect(screen.getByTestId('cursor')).toHaveTextContent('b3, empty, marked');
    expect(toneOf('b3')).toBe('target');
    // A mark that is taken off is news too; it is not said again on the way back.
    fireEvent.keyDown(board, { key: ' ' });
    expect(screen.getByTestId('cursor')).toHaveTextContent('b3, empty, cleared');
    fireEvent.keyDown(board, { key: 'ArrowUp' });
    fireEvent.keyDown(board, { key: 'ArrowDown' });
    expect(screen.getByTestId('cursor').textContent).toBe('b3, empty');
  });

  test('the end: stars, the next lesson, puzzles on the theme, the course', async () => {
    await open(lessonOf([CHOICE], 'fork'));
    await press('One');
    await press('Two');
    await press('Continue');

    const result = within(screen.getByTestId('lesson-result'));
    expect(result.getByRole('img', { name: '3 of 3 stars' })).toBeVisible();
    expect(result.getByText('1 mistake')).toBeVisible();
    expect(result.getByRole('heading')).toHaveFocus();
    expect(result.getByRole('link', { name: /Another one/ })).toHaveAttribute(
      'href',
      '/en/learn/another/',
    );
    expect(result.getByRole('link', { name: /Puzzles/ })).toHaveAttribute(
      'href',
      '/en/puzzles/?theme=fork',
    );
    expect(result.getByRole('link', { name: 'All lessons' })).toHaveAttribute('href', '/en/learn/');
    await waitFor(async () =>
      expect(await db.lessons.get('made-up')).toMatchObject({
        stepIndex: 1,
        completed: true,
        mistakes: 1,
      }),
    );

    await press('Take it again');
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 1 of 1');
  });

  test('a lesson without a theme and without a next one offers neither', async () => {
    await db.lessons.put({
      lessonId: 'made-up',
      stepIndex: 1,
      completed: true,
      mistakes: 5,
      updatedAt: 1,
    });
    await open(lessonOf([CHOICE]), { next: null });
    expect(screen.getByRole('img', { name: '1 of 3 stars' })).toBeVisible();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  test('a step is skipped, and the lesson has no perfect end', async () => {
    await open(lessonOf([EXPLAIN, CHOICE, LINE]));
    expect(screen.queryByRole('button', { name: 'Skip step' })).toBeNull();
    await press('Continue');
    await press('Skip step');
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 3 of 3');
    expect(screen.getByTestId('step-text')).toHaveFocus();
    await press('Back');
    await press('Two');
    expect(screen.queryByRole('button', { name: 'Skip step' })).toBeNull();
    await press('Continue');
    await press('Skip step');

    const result = within(screen.getByTestId('lesson-result'));
    expect(result.getByRole('img', { name: '2 of 3 stars' })).toBeVisible();
    expect(result.getByText('No mistakes · 1 step skipped')).toBeVisible();
    await waitFor(async () =>
      expect(await db.lessons.get('made-up')).toMatchObject({ completed: true, skippedSteps: [2] }),
    );
  });

  test('a double click on Skip skips one step', async () => {
    await open(lessonOf([CHOICE, LINE, CHOICE]));
    doubleClick(screen.getByRole('button', { name: 'Skip step' }));
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 2 of 3');
  });

  test('a lesson in which everything was skipped does not say it was solved', async () => {
    await open(lessonOf([CHOICE]));
    await press('Skip step');
    const result = within(screen.getByTestId('lesson-result'));
    expect(result.getByRole('img', { name: '0 of 3 stars' })).toBeVisible();
    expect(result.getByRole('heading')).toHaveTextContent('End of the lesson');
    expect(result.getByText('1 step skipped')).toBeVisible();
  });

  test('goes on at the saved step', async () => {
    await db.lessons.put({
      lessonId: 'made-up',
      stepIndex: 1,
      completed: false,
      mistakes: 0,
      updatedAt: 1,
    });
    await open(lessonOf([EXPLAIN, CHOICE]));
    expect(screen.getByTestId('step-count')).toHaveTextContent('Step 2 of 2');
    // Opening the page takes the focus from nobody.
    expect(document.body).toHaveFocus();
  });
});
