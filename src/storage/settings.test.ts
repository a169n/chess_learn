import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';

const KEY = 'cl.settings.v1';

// Written out here and not imported, so that the tests do not take their answers from the
// code they check.
const DEFAULTS = {
  boardTheme: 'wood',
  pieceSet: 'carved',
  showCoordinates: true,
  showLegalMoves: true,
  animation: 'normal',
  sound: true,
  volume: 0.6,
  notation: 'figurine',
  autoQueen: false,
  reviewDepth: 'standard',
  analysisLines: 1,
  rulesSkipped: false,
} as const;

// A valid value for every setting, each one different from its default.
const CHANGED = {
  boardTheme: 'blue',
  pieceSet: 'classic',
  showCoordinates: false,
  showLegalMoves: false,
  animation: 'slow',
  sound: false,
  volume: 0.25,
  notation: 'russian',
  autoQueen: true,
  reviewDepth: 'deep',
  analysisLines: 3,
  rulesSkipped: true,
} as const;

/** A page load: the module starts over and finds whatever the browser has stored. */
async function loadSettings() {
  vi.resetModules();
  return import('./settings');
}

function store(value: unknown): void {
  localStorage.setItem(KEY, JSON.stringify(value));
}

function stored(): unknown {
  const raw = localStorage.getItem(KEY);
  return raw === null ? null : JSON.parse(raw);
}

/** What a change made in another tab looks like in this one. */
function changeInAnotherTab(value: unknown): void {
  const newValue = JSON.stringify(value);
  localStorage.setItem(KEY, newValue);
  window.dispatchEvent(
    new StorageEvent('storage', { key: KEY, newValue, storageArea: localStorage }),
  );
}

/**
 * Watches one method of `localStorage` until the test ends, or makes it throw `failure`.
 * The spy is taken off by hand: `vi.restoreAllMocks()` does not undo a spy on happy-dom's storage.
 */
function spyOnLocalStorage(method: 'getItem' | 'setItem', failure?: DOMException) {
  const spy = vi.spyOn(localStorage, method);
  if (failure) {
    spy.mockImplementation(() => {
      throw failure;
    });
  }
  onTestFinished(() => spy.mockRestore());
  return spy;
}

/** Makes every read of `localStorage` throw, as a browser does when site data is blocked. */
function blockLocalStorage(): void {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')!;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  });
  onTestFinished(() => {
    Object.defineProperty(globalThis, 'localStorage', original);
  });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('defaults', () => {
  test('with nothing stored, every setting has its default', async () => {
    const { getSettings, DEFAULT_SETTINGS } = await loadSettings();
    expect(getSettings()).toEqual(DEFAULTS);
    expect(DEFAULT_SETTINGS).toEqual(DEFAULTS);
  });

  test('animation lengths and review depths are the ones in the design', async () => {
    const { ANIMATION_MS, REVIEW_DEPTH } = await loadSettings();
    expect(ANIMATION_MS).toEqual({ off: 0, fast: 120, normal: 200, slow: 350 });
    expect(REVIEW_DEPTH).toEqual({ fast: 10, standard: 14, deep: 18 });
  });
});

describe('changing settings', () => {
  test('a patch changes those settings and leaves the others alone', async () => {
    const { getSettings, updateSettings } = await loadSettings();
    updateSettings({ boardTheme: 'brown', volume: 0.2 });
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'brown', volume: 0.2 });
  });

  test('a later patch builds on an earlier one', async () => {
    const { getSettings, updateSettings } = await loadSettings();
    updateSettings({ boardTheme: 'brown' });
    updateSettings({ autoQueen: true });
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'brown', autoQueen: true });
  });

  test('every setting can be changed', async () => {
    const { getSettings, updateSettings } = await loadSettings();
    updateSettings(CHANGED);
    expect(getSettings()).toEqual(CHANGED);
  });

  test('a change is still there after the page is loaded again', async () => {
    const first = await loadSettings();
    first.updateSettings({ boardTheme: 'blue', analysisLines: 2 });

    const second = await loadSettings();
    expect(second.getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue', analysisLines: 2 });
  });

  test('settings are saved as JSON under cl.settings.v1', async () => {
    const { updateSettings } = await loadSettings();
    updateSettings({ notation: 'latin' });
    expect(stored()).toEqual({ ...DEFAULTS, notation: 'latin', look: 2 });
  });

  test('a value that is not allowed is ignored, the rest of the patch is applied', async () => {
    const { getSettings, updateSettings } = await loadSettings();
    updateSettings({ volume: 5, sound: false });
    updateSettings({ boardTheme: 'pink' } as never);
    updateSettings({ colour: 'red' } as never);
    expect(getSettings()).toEqual({ ...DEFAULTS, sound: false });
    expect(stored()).toEqual({ ...DEFAULTS, sound: false, look: 2 });
  });
});

describe('subscribers', () => {
  test('a subscriber is called after a change and finds the new settings', async () => {
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    const seen: string[] = [];
    subscribeSettings(() => seen.push(getSettings().boardTheme));

    updateSettings({ boardTheme: 'grey' });
    updateSettings({ boardTheme: 'brown' });

    expect(seen).toEqual(['grey', 'brown']);
  });

  test('every subscriber is called', async () => {
    const { subscribeSettings, updateSettings } = await loadSettings();
    const first = vi.fn();
    const second = vi.fn();
    subscribeSettings(first);
    subscribeSettings(second);

    updateSettings({ sound: false });

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  test('a subscriber is not called after it unsubscribes', async () => {
    const { subscribeSettings, updateSettings } = await loadSettings();
    const stays = vi.fn();
    const leaves = vi.fn();
    subscribeSettings(stays);
    const unsubscribe = subscribeSettings(leaves);

    unsubscribe();
    updateSettings({ sound: false });

    expect(stays).toHaveBeenCalledTimes(1);
    expect(leaves).not.toHaveBeenCalled();
  });

  test('a patch that changes nothing calls nobody', async () => {
    const { subscribeSettings, updateSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    updateSettings({ boardTheme: 'wood', volume: 0.6 });
    updateSettings({});

    expect(listener).not.toHaveBeenCalled();
  });
});

describe('snapshots', () => {
  test('getSettings returns the same object until a setting changes', async () => {
    const { getSettings, updateSettings } = await loadSettings();
    const before = getSettings();
    expect(getSettings()).toBe(before);

    updateSettings({ boardTheme: 'wood' });
    expect(getSettings()).toBe(before);

    updateSettings({ boardTheme: 'blue' });
    expect(getSettings()).not.toBe(before);
    expect(before.boardTheme).toBe('wood');
  });

  test('settings cannot be changed behind the back of subscribers', async () => {
    const { getSettings, updateSettings, DEFAULT_SETTINGS } = await loadSettings();
    expect(() => {
      getSettings().volume = 0;
    }).toThrow(TypeError);
    expect(() => {
      DEFAULT_SETTINGS.volume = 0;
    }).toThrow(TypeError);

    updateSettings({ sound: false });
    expect(() => {
      getSettings().volume = 0;
    }).toThrow(TypeError);
    expect(getSettings().volume).toBe(0.6);
  });
});

describe('what is found in storage', () => {
  test('stored values are used', async () => {
    store(CHANGED);
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual(CHANGED);
  });

  test.each([
    ['boardTheme', ['wood', 'green', 'brown', 'blue', 'grey']],
    ['pieceSet', ['carved', 'standard', 'kaneo', 'classic']],
    ['showCoordinates', [true, false]],
    ['showLegalMoves', [true, false]],
    ['animation', ['off', 'fast', 'normal', 'slow']],
    ['sound', [true, false]],
    ['volume', [0, 0.05, 0.5, 1]],
    ['notation', ['figurine', 'latin', 'russian']],
    ['autoQueen', [true, false]],
    ['reviewDepth', ['fast', 'standard', 'deep']],
    ['analysisLines', [1, 2, 3]],
  ] as const)('every value %s can have is accepted', async (key, values) => {
    for (const value of values) {
      store({ [key]: value, look: 2 });
      const { getSettings } = await loadSettings();
      expect(getSettings()).toEqual({ ...DEFAULTS, [key]: value });
    }
  });

  test('a setting that is not stored has its default', async () => {
    store({ pieceSet: 'classic' });
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual({ ...DEFAULTS, pieceSet: 'classic' });
  });

  describe('the pieces, since "Carved" is the default', () => {
    test('the old default, stored for whoever changed any setting, is no choice', async () => {
      store({ ...CHANGED, pieceSet: 'standard' });
      const { getSettings } = await loadSettings();
      expect(getSettings()).toEqual({ ...CHANGED, pieceSet: 'carved' });
    });

    test.each(['kaneo', 'classic'])('%s was chosen and stays', async (pieceSet) => {
      store({ ...CHANGED, pieceSet });
      const { getSettings } = await loadSettings();
      expect(getSettings().pieceSet).toBe(pieceSet);
    });

    test('"Standard" that is chosen from now on stays', async () => {
      store({ ...CHANGED, pieceSet: 'standard' });
      const first = await loadSettings();
      first.updateSettings({ pieceSet: 'standard' });
      expect(first.getSettings().pieceSet).toBe('standard');

      const second = await loadSettings();
      expect(second.getSettings().pieceSet).toBe('standard');
      second.updateSettings({ sound: true });
      expect((await loadSettings()).getSettings().pieceSet).toBe('standard');
    });

    test.each(['2', null, 1, {}])('a damaged sign (%j) is none', async (look) => {
      store({ pieceSet: 'standard', look });
      const { getSettings } = await loadSettings();
      expect(getSettings()).toEqual(DEFAULTS);
      expect(Object.isFrozen(getSettings())).toBe(true);
    });
  });

  test('corrupt JSON gives the defaults', async () => {
    localStorage.setItem(KEY, '{"boardTheme":"blue"');
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual(DEFAULTS);
  });

  test.each(['null', '42', '"blue"', 'true', '[]', '["blue"]', ''])(
    'JSON that is not an object (%j) gives the defaults',
    async (raw) => {
      localStorage.setItem(KEY, raw);
      const { getSettings } = await loadSettings();
      expect(getSettings()).toEqual(DEFAULTS);
    },
  );

  test('a volume out of range falls back to the default, the other settings stay', async () => {
    store({ ...CHANGED, volume: 7 });
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual({ ...CHANGED, volume: 0.6 });
  });

  test('an unknown board theme falls back to the default, the other settings stay', async () => {
    store({ ...CHANGED, boardTheme: 'pink' });
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual({ ...CHANGED, boardTheme: 'wood' });
  });

  test.each([
    ['boardTheme', 'GREEN'],
    ['boardTheme', 1],
    ['pieceSet', 'staunton'],
    ['showCoordinates', 'true'],
    ['showCoordinates', 1],
    ['showLegalMoves', null],
    ['animation', 'instant'],
    ['animation', 200],
    ['sound', 'on'],
    ['volume', -0.01],
    ['volume', 1.01],
    ['volume', '0.5'],
    ['volume', null],
    ['volume', true],
    ['notation', 'german'],
    ['autoQueen', 0],
    ['reviewDepth', 14],
    ['reviewDepth', 'max'],
    ['analysisLines', 0],
    ['analysisLines', 4],
    ['analysisLines', 1.5],
    ['analysisLines', '2'],
    ['analysisLines', [2]],
  ] as const)('%s stored as %j falls back to its default only', async (key, value) => {
    store({ ...CHANGED, [key]: value });
    const { getSettings } = await loadSettings();
    expect(getSettings()).toEqual({ ...CHANGED, [key]: DEFAULTS[key] });
  });

  test.each([0, 1])('volume %d is in range', async (volume) => {
    store({ volume });
    const { getSettings } = await loadSettings();
    expect(getSettings().volume).toBe(volume);
  });

  test('unknown keys are dropped, also from what is saved next', async () => {
    store({ boardTheme: 'blue', theme: 'dark', volumeBoost: 2 });
    const { getSettings, updateSettings } = await loadSettings();
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue' });

    updateSettings({ sound: false });
    expect(stored()).toEqual({ ...DEFAULTS, boardTheme: 'blue', sound: false, look: 2 });
  });
});

describe('when storage cannot be used', () => {
  test('with localStorage.setItem throwing, a change still shows in getSettings', async () => {
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);
    spyOnLocalStorage(
      'setItem',
      new DOMException('The quota has been exceeded.', 'QuotaExceededError'),
    );

    expect(() => updateSettings({ boardTheme: 'blue' })).not.toThrow();
    updateSettings({ volume: 1 });

    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue', volume: 1 });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  test('with localStorage.getItem throwing, the defaults are used and can be changed', async () => {
    store(CHANGED);
    spyOnLocalStorage('getItem', new DOMException('The operation is insecure.', 'SecurityError'));
    const { getSettings, updateSettings } = await loadSettings();

    expect(getSettings()).toEqual(DEFAULTS);
    updateSettings({ boardTheme: 'blue' });
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue' });
  });

  test('without localStorage, the defaults are used and can be changed', async () => {
    vi.stubGlobal('localStorage', undefined);
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    expect(getSettings()).toEqual(DEFAULTS);
    updateSettings({ boardTheme: 'blue' });
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('when the browser refuses access to localStorage, the same holds', async () => {
    blockLocalStorage();
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    expect(getSettings()).toEqual(DEFAULTS);
    updateSettings({ boardTheme: 'blue' });
    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'blue' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('loading the module reads nothing: storage is first touched when settings are asked for', async () => {
    const getItem = spyOnLocalStorage('getItem');
    const { getSettings } = await loadSettings();
    expect(getItem).not.toHaveBeenCalled();

    getSettings();
    expect(getItem).toHaveBeenCalledWith(KEY);
  });
});

describe('a change made in another tab', () => {
  test('reaches getSettings and the subscribers', async () => {
    const { getSettings, subscribeSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    changeInAnotherTab({ ...DEFAULTS, boardTheme: 'grey' });

    expect(getSettings()).toEqual({ ...DEFAULTS, boardTheme: 'grey' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('reaches getSettings on a page where nothing has subscribed', async () => {
    const { getSettings } = await loadSettings();
    expect(getSettings().boardTheme).toBe('wood');

    changeInAnotherTab({ ...DEFAULTS, boardTheme: 'grey' });

    expect(getSettings().boardTheme).toBe('grey');
  });

  test('is found when the browser shows this page again as it was left', async () => {
    // Such a page heard of nothing in between.
    const { getSettings, subscribeSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    store({ ...DEFAULTS, rulesSkipped: true });
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));

    expect(getSettings()).toEqual({ ...DEFAULTS, rulesSkipped: true });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('is checked like any stored value', async () => {
    const { getSettings, subscribeSettings } = await loadSettings();
    subscribeSettings(() => {});

    changeInAnotherTab({ boardTheme: 'pink', volume: 0.1, theme: 'dark' });

    expect(getSettings()).toEqual({ ...DEFAULTS, volume: 0.1 });
  });

  test('to some other key is none of our business', async () => {
    const { getSettings, subscribeSettings } = await loadSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    // The stored settings differ from what this page holds, but no event has said so.
    store({ ...DEFAULTS, boardTheme: 'grey' });
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'cl.lang', newValue: 'ru', storageArea: localStorage }),
    );

    expect(listener).not.toHaveBeenCalled();
    expect(getSettings().boardTheme).toBe('wood');
  });

  test('that leaves the settings as they are calls nobody', async () => {
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    updateSettings({ boardTheme: 'grey' });
    const before = getSettings();
    const listener = vi.fn();
    subscribeSettings(listener);

    changeInAnotherTab({ ...DEFAULTS, boardTheme: 'grey' });

    expect(listener).not.toHaveBeenCalled();
    expect(getSettings()).toBe(before);
  });

  test('that empties the storage brings the defaults back', async () => {
    const { getSettings, subscribeSettings, updateSettings } = await loadSettings();
    updateSettings(CHANGED);
    const listener = vi.fn();
    subscribeSettings(listener);

    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }));

    expect(getSettings()).toEqual(DEFAULTS);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('useSettings', () => {
  test('gives the current settings', async () => {
    store({ notation: 'latin' });
    const { useSettings } = await loadSettings();
    const { result } = renderHook(() => useSettings());
    expect(result.current[0]).toEqual({ ...DEFAULTS, notation: 'latin' });
  });

  test('renders again when a setting changes anywhere on the page', async () => {
    const { useSettings, updateSettings } = await loadSettings();
    const { result } = renderHook(() => useSettings());

    act(() => updateSettings({ notation: 'russian' }));

    expect(result.current[0].notation).toBe('russian');
  });

  test('its second item changes the settings for every component, with no provider', async () => {
    const { useSettings, getSettings } = await loadSettings();
    const one = renderHook(() => useSettings());
    const other = renderHook(() => useSettings());

    act(() => one.result.current[1]({ autoQueen: true }));

    expect(one.result.current[0].autoQueen).toBe(true);
    expect(other.result.current[0].autoQueen).toBe(true);
    expect(getSettings().autoQueen).toBe(true);
  });

  test('renders again when another tab changes a setting', async () => {
    const { useSettings } = await loadSettings();
    const { result } = renderHook(() => useSettings());

    act(() => changeInAnotherTab({ ...DEFAULTS, pieceSet: 'classic' }));

    expect(result.current[0].pieceSet).toBe('classic');
  });
});
