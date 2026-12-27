import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Lesson } from '@/content/lessons/schema';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { useLesson } from './useLesson';

const text = { en: 'Text', ru: 'Текст' };
const LESSON: Lesson = {
  id: 'made-up',
  title: text,
  summary: text,
  steps: [
    {
      type: 'line',
      board: { fen: '7k/8/5K2/8/8/8/8/R7 w - - 0 1' },
      prompt: text,
      moves: ['Kg6', 'Kg8', 'Ra8#'],
      success: text,
    },
  ],
};

beforeEach(() => {
  updateSettings({ sound: false });
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  updateSettings(DEFAULT_SETTINGS);
});

test('the reply is played half a second after the move', () => {
  const { result } = renderHook(() => useLesson(LESSON, undefined));
  const fen = () => result.current.state.step?.fen;
  act(() => void result.current.act({ type: 'move', move: { from: 'f6', to: 'g6' } }));
  expect(fen()).toMatch(/^7k\/8\/6K1\//);
  act(() => vi.advanceTimersByTime(499));
  expect(fen()).toMatch(/^7k\/8\/6K1\//);
  act(() => vi.advanceTimersByTime(1));
  expect(fen()).toMatch(/^6k1\/8\/6K1\//);
});

test('a wrong move goes back after a second', () => {
  const { result } = renderHook(() => useLesson(LESSON, undefined));
  const fen = () => result.current.state.step?.fen;
  act(() => void result.current.act({ type: 'move', move: { from: 'f6', to: 'f5' } }));
  act(() => vi.advanceTimersByTime(999));
  expect(fen()).toMatch(/^7k\/8\/8\/5K2\//);
  act(() => vi.advanceTimersByTime(1));
  expect(fen()).toMatch(/^7k\/8\/5K2\//);
});
