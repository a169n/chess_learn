import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { opening } from '@/content/openings/data/italian-game';
import type { Opening } from '@/content/openings/schema';
import { positionsAfter } from '@/content/openings/catalogue';
import { getDict } from '@/i18n';
import { DEFAULT_SETTINGS, openingRows, replaceOpeningRows, updateSettings } from '@/storage';
import { OpeningPage } from './OpeningPage';

vi.setConfig({ testTimeout: 30_000 });
configure({ asyncUtilTimeout: 15_000 });

const words = getDict('en').openingTrainer;
const cards = [
  {
    id: opening.id,
    group: 'white' as const,
    name: 'Italian Game',
    recommended: true,
    lines: opening.lines.map(({ id }) => id),
  },
];

/** Three moves of an opening for Black: the texts do not matter here. */
const text = (en: string) => ({ en, ru: en, kk: en });
const forBlack: Opening = {
  ...opening,
  id: 'pirc-defence',
  lines: [
    {
      id: 'main',
      kind: 'main',
      title: text('Black’s line'),
      about: text('What it is about.'),
      moves: [
        { san: 'e4', text: text('White takes the centre.') },
        { san: 'd6', text: text('Black waits.'), lead: text('A small move.') },
        { san: 'd4', text: text('White takes more of it.') },
        { san: 'Nf6', text: text('And now it is attacked.'), lead: text('Attack it.') },
      ],
      end: { text: text('The bishop goes to g7.'), arrows: [['g7', 'g6']] },
    },
  ],
};

function open(hash = '') {
  window.location.hash = hash;
  return render(
    <OpeningPage
      lang="en"
      opening={opening}
      side="white"
      fen={positionsAfter('e4 e5 Nf3 Nc6 Bc4').at(-1)!}
      cards={cards}
    />,
  );
}

const fen = () => screen.getByTestId('fen').textContent ?? '';
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const square = (name: string) => document.querySelector(`[data-square="${name}"]`)!;
function play(from: string, to: string) {
  fireEvent.click(square(from));
  fireEvent.click(square(to));
}

beforeEach(() => {
  window.location.hash = '';
  replaceOpeningRows([]);
  sessionStorage.clear();
  updateSettings({ ...DEFAULT_SETTINGS, animation: 'off', notation: 'latin' });
});

test('the overview draws the thought that is chosen, also on another position', () => {
  open();
  const thought = screen.getByRole('button', { name: /Castle, support e4/ });
  expect(thought).toHaveAttribute('aria-pressed', 'false');
  const before = fen();
  fireEvent.click(thought);
  expect(thought).toHaveAttribute('aria-pressed', 'true');
  expect(fen()).not.toBe(before);
  expect(screen.getByRole('link', { name: 'Learn: The quiet game' })).toHaveAttribute(
    'href',
    '#learn/main',
  );
});

describe('learning', () => {
  test('every move has its card, and the board waits for the learner’s', () => {
    open('#learn/main');
    expect(screen.getByTestId('card')).toHaveTextContent('The quiet game');
    expect(screen.getByTestId('turn')).toHaveTextContent('Play e4 on the board.');
    play('e2', 'e4');
    expect(screen.getByTestId('card')).toHaveTextContent(/1\. e4.*The pawn holds d5 and f5/);
    expect(screen.queryByTestId('turn')).toBeNull();
    click(words.drill.next);
    expect(screen.getByTestId('card')).toHaveTextContent('Black takes the same share');
    expect(screen.getByTestId('spoken')).toHaveTextContent('Black pawn from e7 to e5');
    expect(screen.getByTestId('turn')).toHaveTextContent('Play Nf3 on the board.');
  });

  test('a move of another opening is praised and goes back', async () => {
    open('#learn/main');
    const start = fen();
    play('d2', 'd4');
    expect(screen.getByTestId('feedback')).toHaveTextContent('As good as the move of this line');
    expect(fen()).not.toBe(start);
    await waitFor(() => expect(fen()).toBe(start));
    expect(screen.getByTestId('feedback')).toHaveTextContent('As good as the move of this line');
  });

  test('the end says what to aim for, and the line is noted as read', () => {
    open('#learn/main');
    for (let ply = 0; ply < 19; ply += 1) {
      click(new RegExp(`^(${words.drill.next}|${words.drill.forMe})$`));
    }
    click(words.drill.finish);
    const end = within(screen.getByTestId('line-end'));
    expect(end.getByRole('heading', { level: 2 })).toHaveFocus();
    expect(end.getByText(/Take the knight by f1 to g3/)).toBeInTheDocument();
    expect(end.getByRole('link', { name: words.end.practise })).toHaveAttribute(
      'href',
      '#practise/main',
    );
    expect(end.getByRole('link', { name: words.end.playOn })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/en\/play\/\?moves=e2e4\.e7e5\..*&side=white$/),
    );
    expect(openingRows()['italian-game/main']).toMatchObject({ seen: true, tries: 0 });
  });
});

describe('from memory', () => {
  test('the opponent answers by itself; a bad move is explained by what it loses', async () => {
    open('#practise/main');
    play('e2', 'e4');
    await waitFor(() => expect(screen.getByTestId('card')).toHaveTextContent('Black answers e5.'));
    const feedback = screen.getByTestId('feedback');
    play('f1', 'a6');
    expect(feedback).toHaveTextContent('After Ba6 comes Nxa6, and the bishop on a6 is lost.');
    expect(feedback).toHaveTextContent('The pawn on e5 is undefended.');
    await waitFor(() => expect(fen()).toMatch(/PPPP1PPP\/RNBQKBNR/));
    click(getDict('en').common.actions.hint);
    expect(feedback).toHaveTextContent(words.drill.hint.piece);
    click(words.drill.showMove);
    expect(feedback).toHaveTextContent(words.drill.hint.move);
    play('g1', 'f3');
    expect(feedback).toBeEmptyDOMElement();
  });

  test('a move that begins another opening is no mistake, and there is a way to it', async () => {
    window.location.hash = '#practise/main';
    const sicilian = {
      id: 'sicilian-defence',
      group: 'black-e4' as const,
      name: 'Sicilian Defence',
      recommended: false,
      lines: ['main'],
    };
    render(
      <OpeningPage
        lang="en"
        opening={forBlack}
        side="black"
        fen={positionsAfter('e4 d6').at(-1)!}
        cards={[sicilian]}
      />,
    );
    await waitFor(() => expect(screen.getByTestId('turn')).toBeInTheDocument());
    // The answers of the opening have to be there.
    await waitFor(() => {
      play('c7', 'c5');
      expect(screen.getByTestId('feedback')).toHaveTextContent('the one called “Sicilian Defence”');
    });
    const link = within(screen.getByTestId('feedback')).getByRole('link');
    expect(link).toHaveAttribute('href', '/en/openings/sicilian-defence/');
  });

  test('a page that is loaded again goes on in the middle of the line', async () => {
    const reload = vi
      .spyOn(performance, 'getEntriesByType')
      .mockReturnValue([{ type: 'reload' } as unknown as PerformanceEntry]);
    const saved = { name: 'italian-game/main/practise', at: 2, slips: 1, misses: 0, hint: 0 };
    sessionStorage.setItem('cl.drill.v1', JSON.stringify(saved));
    const { unmount } = open('#practise/main');
    expect(screen.getByTestId('card')).toHaveTextContent('Black answers e5.');
    play('g1', 'f3');
    expect(JSON.parse(sessionStorage.getItem('cl.drill.v1')!)).toMatchObject({ at: 3, slips: 1 });
    // Whoever leaves the line begins it anew.
    unmount();
    expect(sessionStorage.getItem('cl.drill.v1')).toBeNull();
    reload.mockRestore();
  });

  test('the address leads to another line, and back to the overview', async () => {
    open('#practise/fried-liver');
    expect(screen.getByTestId('card')).toHaveTextContent('The Fried Liver Attack');
    act(() => {
      window.location.hash = '';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(await screen.findByText(words.overview.idea)).toBeInTheDocument();
  });
});

test('with Black the opponent begins, and the board is turned', async () => {
  window.location.hash = '#practise/main';
  const card = { id: 'pirc-defence', group: 'black-e4' as const, name: 'Pirc', recommended: false };
  render(
    <OpeningPage
      lang="en"
      opening={forBlack}
      side="black"
      fen={positionsAfter('e4 d6').at(-1)!}
      cards={[{ ...card, lines: ['main'] }]}
    />,
  );
  expect(document.querySelector('[data-square]')).toHaveAttribute('data-square', 'h1');
  expect(screen.queryByTestId('turn')).toBeNull();
  await waitFor(() =>
    expect(screen.getByTestId('card')).toHaveTextContent('White begins with e4.'),
  );
  play('d7', 'd6');
  await waitFor(() => expect(screen.getByTestId('card')).toHaveTextContent('White answers d4.'));
  play('g8', 'f6');
  const end = await screen.findByTestId('line-end');
  expect(end).toHaveTextContent('From memory, without a mistake');
  expect(within(end).getByRole('link', { name: words.end.playOn })).toHaveAttribute(
    'href',
    '/en/play/?moves=e2e4.d7d6.d2d4.g8f6&side=black',
  );
  expect(openingRows()['pirc-defence/main']).toMatchObject({ clean: 1, slips: 0 });
});
