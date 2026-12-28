import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getDict, LANGUAGE_NAMES } from '@/i18n';
import { OFFERED_LOCALES } from '@/i18n/config';
import { db, DEFAULT_SETTINGS, exportBackup, getSettings, updateSettings } from '@/storage';
import { SettingsPage } from './SettingsPage';

const t = getDict('en').settings;

async function clean() {
  await db.clear();
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
}
beforeEach(clean);
afterEach(async () => {
  vi.restoreAllMocks();
  await clean();
});

const open = () => render(<SettingsPage lang="en" />);
const board = () => screen.getByTestId('settings-preview');
const square = (name: string) => board().querySelector<HTMLElement>(`[data-square="${name}"]`)!;
const pieceOn = (name: string) =>
  square(name).querySelector('[data-piece]')?.getAttribute('data-piece') ?? null;

describe('each control changes its setting', () => {
  test.each([
    ['Green', { boardTheme: 'green' }],
    ['Brown', { boardTheme: 'brown' }],
    ['Blue', { boardTheme: 'blue' }],
    ['Grey', { boardTheme: 'grey' }],
    ['Standard', { pieceSet: 'standard' }],
    ['Kaneo', { pieceSet: 'kaneo' }],
    ['Classic', { pieceSet: 'classic' }],
  ] as const)('the choice %s', async (name, expected) => {
    open();
    await userEvent.click(screen.getByRole('radio', { name }));
    expect(getSettings()).toMatchObject(expected);
    expect(screen.getByRole('radio', { name })).toBeChecked();
  });

  test.each([
    [t.board.coordinates, { showCoordinates: false }],
    [t.board.legalMoves, { showLegalMoves: false }],
    [t.sound.on, { sound: false }],
    [t.moves.autoQueen, { autoQueen: true }],
    [t.engine.hideBetter, { hideBetter: true }],
    [getDict('en').sure.setting, { asksSure: true }],
  ] as const)('the switch %s', async (name, expected) => {
    open();
    await userEvent.click(screen.getByRole('switch', { name }));
    expect(getSettings()).toMatchObject(expected);
  });

  test.each([
    [t.board.animation, 'slow', { animation: 'slow' }],
    [t.moves.notation, 'russian', { notation: 'russian' }],
    [t.engine.depth, 'deep', { reviewDepth: 'deep' }],
    [t.engine.lines, '3', { analysisLines: 3 }],
  ] as const)('the list %s', async (name, value, expected) => {
    open();
    await userEvent.selectOptions(screen.getByRole('combobox', { name }), value);
    expect(getSettings()).toMatchObject(expected);
  });

  test('the volume, which rests while the sounds are off', async () => {
    open();
    const volume = screen.getByRole('slider', { name: t.sound.volume });
    expect(volume).toHaveValue('60');
    fireEvent.change(volume, { target: { value: '25' } });
    expect(getSettings().volume).toBe(0.25);
    await userEvent.click(screen.getByRole('switch', { name: t.sound.on }));
    expect(volume).toBeDisabled();
  });
});

describe('the preview', () => {
  test('writes moves in the chosen notation', async () => {
    updateSettings({ notation: 'latin' });
    open();
    expect(screen.getByTestId('notation-sample')).toHaveTextContent('Nf3');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: t.moves.notation }),
      'russian',
    );
    expect(screen.getByTestId('notation-sample')).toHaveTextContent('Кf3');
  });

  test('a move is played on it and taken back', async () => {
    updateSettings({ animation: 'off' });
    open();
    const reset = screen.getByRole('button', { name: t.preview.reset });
    expect(reset).toBeDisabled();
    await userEvent.click(square('f3').querySelector('[data-piece]')!);
    await userEvent.click(square('e5'));
    await waitFor(() => expect(pieceOn('e5')).toBe('wN'));
    await userEvent.click(reset);
    await waitFor(() => expect(pieceOn('f3')).toBe('wN'));
    expect(pieceOn('e5')).toBeNull();
  });

  test.each([
    ['wide', true],
    ['narrow', false],
  ])(
    'in a %s window it stands where it is in view while the board is set up',
    async (_, isWide) => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        () =>
          ({
            matches: isWide,
            addEventListener: () => {},
            removeEventListener: () => {},
          }) as unknown as MediaQueryList,
      );
      open();
      expect(screen.getAllByTestId('settings-preview')).toHaveLength(1);
      const card = (title: string) =>
        screen.getByRole('heading', { name: title }).closest('section')!;
      // Beside the settings, or among them: after the pictures and before the switches.
      expect(card(t.board.title).contains(board())).toBe(!isWide);
      const isBefore = (one: Element, other: Element) =>
        Boolean(one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
      expect(isBefore(board(), screen.getByRole('switch', { name: t.board.coordinates }))).toBe(
        true,
      );
      expect(isBefore(screen.getByRole('radio', { name: 'Classic' }), board())).toBe(!isWide);
      // The sample of the notation is beside its list in both.
      expect(card(t.moves.title)).toContainElement(screen.getByTestId('notation-sample'));
    },
  );

  test('a new speed is shown with a move', async () => {
    updateSettings({ animation: 'fast' });
    open();
    expect(pieceOn('f3')).toBe('wN');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: t.board.animation }), 'off');
    await waitFor(() => expect(pieceOn('e5')).toBe('wN'));
  });
});

test('the languages are links to this page, not a setting', () => {
  window.history.replaceState(null, '', '/en/settings/');
  open();
  const group = screen.getByRole('list', { name: t.language.title });
  expect(within(group).getAllByRole('link')).toHaveLength(OFFERED_LOCALES.length);
  for (const lang of OFFERED_LOCALES) {
    const link = within(group).getByRole('link', { name: LANGUAGE_NAMES[lang] });
    expect(link).toHaveAttribute('href', `/${lang}/settings/`);
    expect(link).toHaveAttribute('data-lang-switch', lang);
    if (lang === 'en') expect(link).toHaveAttribute('aria-current', 'true');
    else expect(link).not.toHaveAttribute('aria-current');
  }
  window.history.replaceState(null, '', '/');
});

test('a browser that saves nothing is told so', () => {
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('no', 'QuotaExceededError');
  });
  open();
  expect(screen.getByText(t.notSaved)).toBeInTheDocument();
});

describe('your data', () => {
  const fileInput = () => screen.getByTestId<HTMLInputElement>('import-file');
  const choose = (text: string, name = 'copy.json') =>
    userEvent.upload(fileInput(), new File([text], name, { type: 'application/json' }));
  const playGame = () =>
    db.games.put({
      id: 'g',
      pgn: '1. e4 *',
      white: 'You',
      black: 'Computer',
      result: '*',
      source: 'play',
      createdAt: 1,
    });

  test('export hands over a file with everything that is saved', async () => {
    let written: Blob | undefined;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      written = blob as Blob;
      return 'blob:x';
    });
    updateSettings({ boardTheme: 'blue' });
    open();
    await userEvent.click(screen.getByRole('button', { name: t.data.export }));
    expect(await screen.findByText(/tai-chess-\d{4}-\d\d-\d\d\.json/)).toBeInTheDocument();
    const data = JSON.parse(await written!.text());
    expect(data).toMatchObject({ app: 'chess-learn', settings: { boardTheme: 'blue' } });
  });

  test('import takes over a file; with nothing to lose it asks nothing', async () => {
    updateSettings({ boardTheme: 'grey' });
    const text = JSON.stringify(await exportBackup());
    updateSettings(DEFAULT_SETTINGS);
    open();
    await choose(text);
    expect(await screen.findByText(t.data.imported)).toBeInTheDocument();
    expect(getSettings().boardTheme).toBe('grey');
    expect(screen.getByRole('radio', { name: 'Grey' })).toBeChecked();
  });

  test('import asks before it replaces saved games', async () => {
    const text = JSON.stringify(await exportBackup());
    await playGame();
    open();
    await choose(text);
    const dialog = await screen.findByRole('dialog', { name: t.data.replace.title });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(await db.games.list()).toHaveLength(1);
    expect(screen.queryByText(t.data.imported)).not.toBeInTheDocument();

    await choose(text);
    await userEvent.click(await screen.findByRole('button', { name: t.data.replace.confirm }));
    expect(await screen.findByText(t.data.imported)).toBeInTheDocument();
    expect(await db.games.list()).toEqual([]);
  });

  test('a file that is no backup gets a plain answer and changes nothing', async () => {
    updateSettings({ boardTheme: 'brown' });
    open();
    await choose('hello', 'holiday.json');
    expect(await screen.findByRole('alert')).toHaveTextContent(t.data.invalid('holiday.json'));

    // It looks like a backup and is damaged further in.
    await choose('{"app":"chess-learn","version":1}', 'half.json');
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(t.data.invalid('half.json')),
    );
    expect(getSettings().boardTheme).toBe('brown');

    // A good file afterwards takes the message away.
    await choose(JSON.stringify(await exportBackup()));
    await screen.findByText(t.data.imported);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('reset asks first, then removes everything', async () => {
    updateSettings({ boardTheme: 'blue' });
    await playGame();
    open();
    await userEvent.click(screen.getByRole('button', { name: t.data.reset }));
    let dialog = screen.getByRole('dialog', { name: t.data.resetQuestion.title });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(getSettings().boardTheme).toBe('blue');

    await userEvent.click(screen.getByRole('button', { name: t.data.reset }));
    dialog = screen.getByRole('dialog', { name: t.data.resetQuestion.title });
    await userEvent.click(within(dialog).getByRole('button', { name: t.data.reset }));
    expect(await screen.findByText(t.data.resetDone)).toBeInTheDocument();
    expect(getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await db.games.list()).toEqual([]);
  });
});
