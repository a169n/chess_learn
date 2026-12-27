import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { InfoLine, LiveAnalysis, Score } from '@/engine';
import { DEFAULT_SETTINGS, updateSettings } from '@/storage';
import { AppShell } from '@/ui';
import { EngineLines, type EngineLinesProps } from './EngineLines';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const AFTER_E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

afterEach(() => {
  updateSettings(DEFAULT_SETTINGS);
  localStorage.clear();
});

const cp = (value: number): Score => ({ type: 'cp', value });

function line(multipv: number, score: Score, pv: string, depth = 18): InfoLine {
  return { depth, multipv, score, pv: pv.split(' ') };
}

function found(lines: InfoLine[], status: LiveAnalysis['status'] = 'done'): LiveAnalysis {
  return { status, depth: lines[0]?.depth ?? 0, lines };
}

const OFF: LiveAnalysis = { status: 'off', depth: 0, lines: [] };
const LOADING: LiveAnalysis = { status: 'loading', depth: 0, lines: [] };
const SPANISH = line(1, cp(30), 'e2e4 e7e5 g1f3');

function renderLines(props: Partial<EngineLinesProps> = {}, lang: 'en' | 'ru' = 'en') {
  const onPlay = vi.fn();
  const element = (more: Partial<EngineLinesProps> = {}) => (
    <AppShell lang={lang}>
      <EngineLines analysis={found([SPANISH])} fen={START} onPlay={onPlay} {...props} {...more} />
    </AppShell>
  );
  const view = render(element());
  return {
    ...view,
    onPlay,
    update: (more: Partial<EngineLinesProps>) => view.rerender(element(more)),
  };
}

/** The rows that hold a line of the engine. */
const rows = () => screen.queryAllByRole('listitem');
/** A row as one line of text. */
const textOf = (row: HTMLElement) => (row.textContent ?? '').replace(/\s+/g, ' ').trim();
const movesOf = (row: HTMLElement) => within(row).queryAllByRole('button');
/** The rows that only keep room for a line that is not there yet. */
const emptyRows = () => document.querySelectorAll('[data-empty-row]');

describe('EngineLines: a line', () => {
  test('writes 1. e4 e5 2. ♘f3 for the line e2e4 e7e5 g1f3 from the starting position', () => {
    renderLines();

    expect(rows()).toHaveLength(1);
    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5 2. ♘f3');
  });

  test('shows +0.3 for 30 centipawns', () => {
    renderLines();

    expect(screen.getByText('+0.3')).toBeVisible();
  });

  test('a click on the second move calls onPlay with the moves up to it', async () => {
    const { onPlay } = renderLines();

    await userEvent.click(movesOf(rows()[0])[1]);

    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(onPlay).toHaveBeenCalledWith(['e2e4', 'e7e5']);
  });

  test.each([
    [0, ['e2e4']],
    [2, ['e2e4', 'e7e5', 'g1f3']],
  ])('a click on move %i of the line plays %j', async (index, moves) => {
    const { onPlay } = renderLines();

    await userEvent.click(movesOf(rows()[0])[index]);

    expect(onPlay).toHaveBeenCalledWith(moves);
  });

  test('every move is a button with its number, side and letter for screen readers', () => {
    renderLines();

    expect(movesOf(rows()[0]).map((move) => move.getAttribute('aria-label'))).toEqual([
      'Move 1, White: e4',
      'Move 1, Black: e5',
      'Move 2, White: Nf3',
    ]);
  });

  test('without an onPlay the moves are text, not buttons that do nothing', () => {
    renderLines({ onPlay: undefined });

    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5 2. ♘f3');
    expect(movesOf(rows()[0])).toEqual([]);
  });

  test('a line for Black to move starts with the number and dots', () => {
    renderLines({ fen: AFTER_E4, analysis: found([line(1, cp(-20), 'e7e5 g1f3 b8c6')]) });

    expect(textOf(rows()[0])).toBe('-0.2 1… e5 2. ♘f3 ♘c6');
    expect(movesOf(rows()[0])[0]).toHaveAccessibleName('Move 1, Black: e5');
  });

  test('counts the moves from the number in the position', () => {
    renderLines({
      fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 41',
      analysis: found([line(1, cp(150), 'e2e4 e8d7 e1d2')]),
    });

    expect(textOf(rows()[0])).toBe('+1.5 41. e4 ♔d7 42. ♔d2');
  });

  test('shows the first eight moves of a longer line', () => {
    const long = 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7';
    renderLines({ analysis: found([line(1, cp(30), long)]) });

    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5 2. ♘f3 ♘c6 3. ♗b5 a6 4. ♗a4 ♘f6');
    expect(movesOf(rows()[0])).toHaveLength(8);
  });

  test('shows as many moves as maxMoves says', async () => {
    const { onPlay } = renderLines({ maxMoves: 2 });

    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5');
    await userEvent.click(movesOf(rows()[0])[1]);
    expect(onPlay).toHaveBeenCalledWith(['e2e4', 'e7e5']);
  });

  test('leaves out what cannot be played from the position', () => {
    // The second move is not legal after the first: the line ends before it.
    renderLines({ analysis: found([line(1, cp(30), 'e2e4 e2e4 g1f3')]) });

    expect(textOf(rows()[0])).toBe('+0.3 1. e4');
  });

  test('shows the score alone for a board that is not a legal position', () => {
    renderLines({ fen: '8/8/8/8/3R4/8/8/8', analysis: found([line(1, cp(500), 'd4d8')]) });

    expect(textOf(rows()[0])).toBe('+5.0');
  });
});

describe('EngineLines: a line too long for its row', () => {
  // The row cuts off what does not fit. The Tab key still reaches the moves that are cut
  // off, and the browser then scrolls the row sideways to show the one it is on.
  const LONG = line(1, cp(30), 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6');

  /** The part of a row that holds the moves, scrolled sideways as the browser leaves it. */
  function scrolledRow(): HTMLElement {
    const moves = movesOf(rows()[0])[0].closest('[data-moves]');
    if (!(moves instanceof HTMLElement)) throw new Error('the row has no box for its moves');
    moves.scrollLeft = 60;
    return moves;
  }

  test('goes back to its beginning when the focus leaves it', async () => {
    renderLines({ analysis: found([LONG]) });
    const row = scrolledRow();
    movesOf(rows()[0])[7].focus();
    expect(row.scrollLeft).toBe(60);

    // The focus goes on, out of the row.
    await userEvent.tab();

    expect(row.contains(document.activeElement)).toBe(false);
    expect(row.scrollLeft).toBe(0);
  });

  test('stays where it is while the focus goes from one of its moves to the next', async () => {
    renderLines({ analysis: found([LONG]) });
    const row = scrolledRow();
    movesOf(rows()[0])[6].focus();

    await userEvent.tab();

    expect(movesOf(rows()[0])[7]).toHaveFocus();
    expect(row.scrollLeft).toBe(60);
  });
});

describe('EngineLines: the notation setting', () => {
  test('draws a figurine from the piece set, as the move list does', () => {
    renderLines();

    const pictures = movesOf(rows()[0]).map(
      (move) => move.querySelector('img')?.getAttribute('src')?.replace(/^.*\//, '') ?? null,
    );
    expect(pictures).toEqual([null, null, 'wN.svg']);
  });

  test('writes Latin letters when the setting says so', () => {
    updateSettings({ notation: 'latin' });
    renderLines();

    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5 2. Nf3');
  });

  test('writes Russian letters when the setting says so', () => {
    updateSettings({ notation: 'russian' });
    renderLines();

    expect(textOf(rows()[0])).toBe('+0.3 1. e4 e5 2. Кf3');
    expect(movesOf(rows()[0])[2]).toHaveAccessibleName('Move 2, White: Кf3');
  });

  test('says a figurine as a letter of the language of the page', () => {
    renderLines({}, 'ru');

    expect(movesOf(rows()[0])[2]).toHaveTextContent('♘f3');
    expect(movesOf(rows()[0])[2]).toHaveAccessibleName('Ход 2, белые: Кf3');
  });
});

describe('EngineLines: several lines', () => {
  const TWO = [line(1, cp(30), 'e2e4 e7e5'), line(2, cp(-10), 'g2g4 d7d5')];

  test('has a row for each line, the best first, each with its score', () => {
    renderLines({ analysis: found(TWO) });

    expect(rows().map(textOf)).toEqual(['+0.3 1. e4 e5', '-0.1 1. g4 d5']);
  });

  test('a click plays the moves of the line it is in', async () => {
    const { onPlay } = renderLines({ analysis: found(TWO) });

    await userEvent.click(movesOf(rows()[1])[1]);

    expect(onPlay).toHaveBeenCalledWith(['g2g4', 'd7d5']);
  });

  test('writes a mate as M and the number of moves', () => {
    renderLines({
      fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1',
      analysis: found([line(1, { type: 'mate', value: 1 }, 'd1d8')]),
    });

    expect(textOf(rows()[0])).toBe('M1 1. ♖d8#');
  });

  test.each([
    [cp(30), 'white'],
    [cp(0), 'white'],
    [{ type: 'mate', value: 2 }, 'white'],
    [cp(-30), 'black'],
    [{ type: 'mate', value: -2 }, 'black'],
  ] as const)('the score %o is drawn in the colour of %s', (score, side) => {
    renderLines({ analysis: found([line(1, score, 'e2e4')]) });

    expect(rows()[0].querySelector('[data-side]')).toHaveAttribute('data-side', side);
  });
});

describe('EngineLines: what the engine is doing', () => {
  test('says that the engine is off, and shows no lines', () => {
    renderLines({ analysis: OFF });

    expect(screen.getByText('The engine is off')).toBeVisible();
    expect(rows()).toEqual([]);
    expect(emptyRows()).toHaveLength(0);
  });

  test('says that the engine is loading', () => {
    renderLines({ analysis: LOADING });

    expect(screen.getByText('Loading the engine…')).toBeVisible();
    expect(rows()).toEqual([]);
  });

  test('says how deep the engine has looked so far', () => {
    const { update } = renderLines({ analysis: found([line(1, cp(30), 'e2e4', 12)], 'running') });
    expect(screen.getByText('Depth 12')).toBeVisible();

    update({ analysis: found([line(1, cp(30), 'e2e4', 18)], 'done') });
    expect(screen.getByText('Depth 18')).toBeVisible();
    expect(screen.queryByText('Depth 12')).toBeNull();
  });

  test('shows while the engine is still looking, and no longer when it is done', () => {
    const { update } = renderLines({ analysis: found([line(1, cp(30), 'e2e4', 12)], 'running') });
    expect(document.querySelector('[data-busy]')).not.toBeNull();

    update({ analysis: found([line(1, cp(30), 'e2e4', 18)], 'done') });
    expect(document.querySelector('[data-busy]')).toBeNull();
  });

  test('says so when the engine has stopped working', () => {
    renderLines({ analysis: { status: 'error', depth: 0, lines: [] } });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'The engine stopped working. Switch it off and on again.',
    );
    expect(rows()).toEqual([]);
  });

  test('says that the game is over when the position has no move to look at', () => {
    renderLines({
      fen: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
      analysis: { status: 'done', depth: 0, lines: [] },
    });

    expect(screen.getByText('The game is over here: there is nothing to analyse.')).toBeVisible();
    expect(screen.queryByText(/Depth/)).toBeNull();
  });

  test('stands under one name', () => {
    renderLines();

    expect(screen.getByRole('group', { name: 'Engine lines' })).toBeInTheDocument();
  });

  test('speaks Russian on a Russian page', () => {
    const { update } = renderLines({ analysis: OFF }, 'ru');
    expect(screen.getByRole('group', { name: 'Варианты движка' })).toBeInTheDocument();
    expect(screen.getByText('Движок выключен')).toBeVisible();

    update({ analysis: LOADING });
    expect(screen.getByText('Движок загружается…')).toBeVisible();

    update({ analysis: found([SPANISH]) });
    expect(screen.getByText('Глубина 18')).toBeVisible();
  });
});

describe('EngineLines: keeping its height', () => {
  const THREE = [
    line(1, cp(30), 'e2e4 e7e5'),
    line(2, cp(20), 'd2d4 d7d5'),
    line(3, cp(10), 'g1f3 g8f6'),
  ];
  /** Every row there is: with a line in it, or kept free for one. */
  const allRows = () => rows().length + emptyRows().length;

  test('keeps room for one line while there is none', () => {
    renderLines({ analysis: LOADING });

    expect(allRows()).toBe(1);
  });

  test('keeps room for as many lines as the engine was asked for', () => {
    const { update } = renderLines({ analysis: LOADING, multipv: 3 });
    expect(emptyRows()).toHaveLength(3);

    // The search has begun and has nothing to show yet.
    update({ analysis: { status: 'running', depth: 0, lines: [] } });
    expect(allRows()).toBe(3);

    // One line is there, two are still to come: nothing below the list moves.
    update({ analysis: found([THREE[0]], 'running') });
    expect(rows()).toHaveLength(1);
    expect(allRows()).toBe(3);

    update({ analysis: found(THREE) });
    expect(rows()).toHaveLength(3);
    expect(allRows()).toBe(3);
  });

  test('keeps that room when a position has fewer moves than lines were asked for', () => {
    renderLines({ analysis: found([THREE[0]]), multipv: 3 });

    expect(allRows()).toBe(3);
  });

  test('keeps that room when the game is over or the engine has failed', () => {
    const { update } = renderLines({
      analysis: { status: 'done', depth: 0, lines: [] },
      multipv: 2,
    });
    expect(allRows()).toBe(2);

    update({ analysis: { status: 'error', depth: 0, lines: [] } });
    expect(allRows()).toBe(2);
  });

  test('the rows that wait for a line are nothing to a screen reader', () => {
    renderLines({ analysis: LOADING, multipv: 2 });

    expect(rows()).toEqual([]);
    for (const row of emptyRows()) expect(row).toHaveAttribute('aria-hidden', 'true');
  });

  test('shows every line it is given, also more than were asked for', () => {
    renderLines({ analysis: found(THREE), multipv: 1 });

    expect(rows()).toHaveLength(3);
    expect(emptyRows()).toHaveLength(0);
  });
});
