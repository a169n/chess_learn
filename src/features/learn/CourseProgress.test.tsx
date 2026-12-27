import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { db } from '@/storage';
import { CourseProgress } from './CourseProgress';

const lessons = [
  { id: 'one', title: 'The first', steps: 5 },
  { id: 'two', title: 'The second', steps: 9 },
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

afterEach(() => db.clear());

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
