import { render, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { getDict } from './index';
import { I18nProvider, useI18n } from './react';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useI18n', () => {
  test('gives the language of the provider and its dictionary', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <I18nProvider lang="ru">{children}</I18nProvider>
    );
    const { result } = renderHook(() => useI18n(), { wrapper });

    expect(result.current.lang).toBe('ru');
    expect(result.current.t).toBe(getDict('ru'));
  });

  test('follows the provider when its language changes', () => {
    function Label() {
      const { lang, t } = useI18n();
      return <p data-testid="label">{`${lang}: ${t.common.nav.learn}`}</p>;
    }
    const { rerender } = render(
      <I18nProvider lang="en">
        <Label />
      </I18nProvider>,
    );
    const english = screen.getByTestId('label').textContent;

    rerender(
      <I18nProvider lang="ru">
        <Label />
      </I18nProvider>,
    );

    expect(english).toBe(`en: ${getDict('en').common.nav.learn}`);
    expect(screen.getByTestId('label')).toHaveTextContent(`ru: ${getDict('ru').common.nav.learn}`);
  });

  test('keeps the same value between renders, so it is safe in effect dependencies', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <I18nProvider lang="en">{children}</I18nProvider>
    );
    const { result, rerender } = renderHook(() => useI18n(), { wrapper });
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });

  test('outside a provider it fails with a message that says what to do', () => {
    // React also reports the error on the console; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useI18n())).toThrow(/AppShell/);
  });
});
