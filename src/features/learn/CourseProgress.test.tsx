import userEvent from '@testing-library/user-event';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { db, DEFAULT_SETTINGS, getSettings, updateSettings } from '@/storage';
import { CourseProgress } from './CourseProgress';

const lessons = [
  { id: 'one', title: 'The first', steps: 5, level: 0 as const },
  { id: 'two', title: 'The second', steps: 9, level: 1 as const },
];

/** Opens the map: the cards of the page, and the component that writes on them. */
function open() {
  return render(
    <>
      {lessons.map(({ id }) => (
        <span key={id} data-lesson={id} data-testid={id} />
      ))}
      <CourseProgress lang="en" lessons={lessons} />
    </>,
  );
}
const save = (lessonId: string, stepIndex: number, completed: boolean) =>
  db.lessons.put({ lessonId, stepIndex, completed, mistakes: 0, updatedAt: 1 });

afterEach(async () => {
  updateSettings(DEFAULT_SETTINGS);
  await db.clear();
});

describe('CourseProgress', () => {
  test('a new learner begins with the first lesson', async () => {
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Not started'));
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/en/learn/one/');
    expect(screen.getByText('Lessons done: 0 of 2')).toBeVisible();
  });

  test('shows what is done and begun, and goes on with what is not done', async () => {
    await save('one', 5, true);
    await save('two', 3, false);
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Done'));
    expect(screen.getByTestId('two')).toHaveTextContent('In progress: step 4');
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/en/learn/two/',
    );
  });

  test('the rules are skipped with one press, and brought back with one', async () => {
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Not started'));
    const button = screen.getByRole('button', { name: 'Skip the rules' });
    await userEvent.click(button);

    expect(getSettings().rulesSkipped).toBe(true);
    expect(screen.getByTestId('one')).toHaveTextContent('Skipped');
    expect(screen.getByTestId('two')).toHaveTextContent('Not started');
    expect(screen.getByText('Lessons done: 0 of 1 · rules skipped')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/en/learn/two/');

    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Bring the rules back');
    await userEvent.click(button);
    expect(screen.getByTestId('one')).toHaveTextContent('Not started');
    expect(screen.getByText('Lessons done: 0 of 2')).toBeVisible();
  });

  test('a lesson of the rules that is done stays done', async () => {
    updateSettings({ rulesSkipped: true });
    await save('one', 5, true);
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Done'));
  });

  test('with the rules done there is nothing to skip', async () => {
    await save('one', 5, true);
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Done'));
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('at the end of a course with something skipped it does not say that all is done', async () => {
    updateSettings({ rulesSkipped: true });
    await save('two', 9, true);
    open();
    expect(await screen.findByText('You have come to the end of the course.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Practise with puzzles' })).toBeVisible();
  });

  test('looks again when the learner comes back to the page', async () => {
    open();
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Not started'));
    await save('one', 5, true);
    act(() => void window.dispatchEvent(new Event('pageshow')));
    await waitFor(() => expect(screen.getByTestId('one')).toHaveTextContent('Done'));
  });

  test('with every lesson done it leads to the puzzles', async () => {
    await save('one', 5, true);
    await save('two', 9, true);
    open();
    expect(await screen.findByText('You have done every lesson. Well played!')).toBeVisible();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/en/puzzles/');
  });
});
