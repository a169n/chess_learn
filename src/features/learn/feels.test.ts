import { expect, test } from 'vitest';
import type { ChoiceStep, Lesson } from '@/content/lessons/schema';
import { feltAtAnswer, feltAtEnd } from './feels';
import { lessonReducer, openLesson } from './player';

test('the same kind of answer is never felt the same way twice in a row, nor leaves the same face', () => {
  const task: ChoiceStep = {
    type: 'choice',
    prompt: { en: '', ru: '' },
    options: ['a', 'b', 'c'].map((text) => ({ en: text, ru: text })),
    answer: 2,
    explain: { en: '', ru: '' },
  };
  const lesson = { id: 'x', steps: Array(6).fill(task) } as unknown as Lesson;
  let state = openLesson(lesson);
  const last: { [tone: string]: ReturnType<typeof feltAtAnswer> } = {};
  // One mistake here, two there, none in the next: every order of answers comes up.
  for (const options of [[0, 2], [2], [0, 1, 2], [2], [1, 2], [0, 2]]) {
    for (const option of options) {
      state = lessonReducer(state, { type: 'choose', option });
      const { tone } = state.step!.feedback!;
      const felt = feltAtAnswer(tone, state.answers);
      expect(felt.feeling).not.toBe(last[tone]?.feeling);
      expect(felt.mood).not.toBe(last[tone]?.mood);
      last[tone] = felt;
    }
    state = lessonReducer(state, { type: 'continue' });
  }
  expect(state.answers).toEqual({ right: 6, wrong: 5 });
});

test('a hint is thought over, and three stars make proud', () => {
  expect(feltAtAnswer('hint', { right: 1, wrong: 2 })).toEqual({
    feeling: 'ponder',
    mood: 'thinking',
  });
  expect(feltAtEnd(3).mood).toBe('proud');
  expect(feltAtEnd(1).mood).toBe('pleased');
  expect(feltAtEnd(0).mood).toBe('thinking');
});
