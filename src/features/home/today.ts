// The board of the home page as a script of its own: it gives the board the colours, the pieces and the
// coordinates the learner has chosen, puts today's puzzle on it, and lets Tai say whether that waits
// or is done.
//
// It runs before anything is painted, so it cannot be a module that is loaded: HeroBoard.astro
// writes the text of `showToday` into the page. That is why the function uses nothing from outside of
// itself but what it is given, `trailOf` among it (src/lib/days.ts), whose text goes with it.
//
// The squares are there at once; the pieces come when the file of the day is there, and until then none
// are shown, so that nothing is exchanged before the visitor's eyes. Without the file the famous
// position that is in the page stays, with its answer; so it does without scripts.
import type { trailOf as TrailOf } from '@/lib/days';

export interface TodayOptions {
  /** The colours of the boards without a texture, by their names in the settings. */
  colors: Record<string, Record<string, string>>;
  /** The number of the look that brought the carved pieces (settings.ts). */
  look: number;
  /** The address of the white king of each set of pictures. */
  sets: Record<string, string>;
  /** The address of the files of the days, up to their number; and where in them a day is. */
  files: string;
  firstDay: number;
  listDays: number;
  daysAFile: number;
  /** Under which names the storage has the days and the note of the last visit. */
  daysKey: string;
  homeKey: string;
  lang: string;
  words: {
    /** 'Chess position.' */
    board: string;
    toMove: { w: string; b: string };
    /** By piece ('wK'), with `#` for the square. */
    pieceOn: Record<string, string>;
    /** By month from January, with `#` for the day: 'Daily puzzle, # December.' */
    captions: string[];
    solve: string;
    look: string;
    waits: string[];
    monday: string;
    sunday: string;
    goesOn: Forms[];
    rested: Forms[];
    done: Forms[];
    doneSunday: Forms;
  };
}

/** A text by the plural form that the number of days asks for, with `#` for the number. */
type Forms = Record<string, string>;

type Row = [id: string, fen: string, moves: string, rating: number, themes: string, pieces: string];

export function showToday(options: TodayOptions, trailOf: typeof TrailOf): void {
  const { words } = options;
  const board = document.querySelector<HTMLElement>('[data-hero]')!;
  const figure = board.closest('figure')!;
  const hello = document.querySelector<HTMLElement>('[data-hello]');
  const all = <T extends Element = HTMLElement>(selector: string) => [
    ...board.querySelectorAll<T>(selector),
  ];
  const read = (key: string): Record<string, unknown> => {
    try {
      return (JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>) ?? {};
    } catch {
      return {}; // Storage is blocked or damaged.
    }
  };

  // --- What the learner has chosen ---

  const settings = read('cl.settings.v1');
  const theme = String(settings.boardTheme);
  if (Object.hasOwn(options.colors, theme)) {
    for (const [name, color] of Object.entries(options.colors[theme])) {
      board.style.setProperty(name, color);
    }
    for (const square of all('.wood')) square.remove();
  }
  if (settings.showCoordinates === false) for (const sign of all('.rank, .file')) sign.remove();
  // Pieces that were stored before the carved ones came give way to them (settings.ts).
  const chosen = Number(settings.look) >= options.look ? String(settings.pieceSet) : '';

  function dress(piece: HTMLImageElement, code: string): void {
    piece.dataset.piece = code;
    const drawing =
      chosen === 'classic' &&
      document
        .querySelector<HTMLTemplateElement>('#hero-classic')
        ?.content.querySelector(`[data-piece="${code}"] svg`);
    if (drawing) {
      const text = new XMLSerializer().serializeToString(drawing);
      piece.src = `data:image/svg+xml,${encodeURIComponent(text)}`;
      return;
    }
    const set = Object.hasOwn(options.sets, chosen) ? chosen : 'carved';
    const address = options.sets[set].replace('wK', code);
    if (piece.getAttribute('src') !== address) piece.src = address;
  }
  for (const piece of all<HTMLImageElement>('.piece')) dress(piece, piece.dataset.piece!);

  // --- Today's puzzle ---

  const today = () => {
    const date = new Date();
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5;
  };
  const write = (name: string, text: string) => {
    figure.querySelector(`[data-day="${name}"]`)!.textContent = text;
  };

  function caption(day: number): void {
    const date = new Date(day * 864e5);
    write('caption', words.captions[date.getUTCMonth()].replace('#', String(date.getUTCDate())));
  }

  function place([, fen, moves, , , pieces]: Row): void {
    // The position to solve is the one after the opponent's move: the learner has the other side,
    // and it is at the bottom, as on the page of the puzzle.
    const turn = fen.split(' ')[1] === 'w' ? 'b' : 'w';
    const isTurned = turn === 'b';
    const put = (element: HTMLElement, column: number, row: number) => {
      element.style.left = `${(isTurned ? 7 - column : column) * 12.5}%`;
      element.style.top = `${(isTurned ? 7 - row : row) * 12.5}%`;
    };
    const images = all<HTMLImageElement>('.piece');
    const told: string[] = [];
    let used = 0;
    pieces.split('/').forEach((rank, row) => {
      let column = 0;
      for (const sign of rank) {
        if (sign >= '1' && sign <= '8') {
          column += Number(sign);
          continue;
        }
        const letter = sign.toUpperCase();
        const code = (sign === letter ? 'w' : 'b') + letter;
        const image = images[used] ?? board.appendChild(images[0].cloneNode() as HTMLImageElement);
        image.classList.remove('queen', 'knight', 'rook');
        image.removeAttribute('style');
        dress(image, code);
        put(image, column, row);
        told.push(words.pieceOn[code].replace('#', 'abcdefgh'[column] + (8 - row)));
        used += 1;
        column += 1;
      }
    });
    for (const image of images.slice(used)) image.remove();
    // Where the opponent's last move went from and to.
    all('.before').forEach((mark, i) => {
      const square = moves.slice(i * 2, i * 2 + 2);
      put(mark, 'abcdefgh'.indexOf(square[0]), 8 - Number(square[1]));
    });
    for (const mark of all('.after, .mated')) mark.remove();
    all('.rank').forEach((sign, row) => (sign.textContent = String(isTurned ? row + 1 : 8 - row)));
    all('.file').forEach(
      (sign, column) => (sign.textContent = 'abcdefgh'[isTurned ? 7 - column : column]),
    );
    write('turn', words.toMove[turn]);
    board.setAttribute('aria-label', `${words.board} ${words.toMove[turn]} ${told.join('; ')}.`);
  }

  /** What the visitor has done of it: Tai's words, and the mark on the button. */
  function tell(day: number): void {
    const days = read(options.daysKey);
    const isDone = Object.hasOwn(days, new Date(day * 864e5).toISOString().slice(0, 10));
    const isThere = figure.dataset.today !== undefined;
    document.documentElement.toggleAttribute('data-day-solved', isDone);
    document.documentElement.toggleAttribute('data-day-waits', isThere && !isDone);
    write('go', isDone ? words.look : words.solve);
    // Whoever is here for the first time is greeted: those words are in the page.
    const isKnown = Object.keys(days).length > 0 || Object.keys(read(options.homeKey)).length > 0;
    if (!hello || !isKnown) return;
    const counted = Object.entries(days).flatMap(([date, how]) =>
      how === 'c' || how === 's' ? [Date.parse(date) / 864e5] : [],
    );
    const { days: length, rested } = trailOf(counted, day);
    const at = <T>(list: T[]) => list[day % list.length];
    const inDays = (forms: Forms) =>
      forms[new Intl.PluralRules(options.lang).select(length)].replace('#', String(length));
    /** 0 for Monday: 1 January 1970 was a Thursday. */
    const weekday = (day + 3) % 7;
    if (isDone && length > 0) {
      hello.textContent = inDays(weekday === 6 ? words.doneSunday : at(words.done));
    } else if (isThere) {
      // That the trail is whole is worth most before the puzzle, and above all after a day of rest.
      if (rested) hello.textContent = inDays(at(words.rested));
      else if (length > 1 && day % 2 === 0) hello.textContent = inDays(at(words.goesOn));
      else if (weekday === 0) hello.textContent = words.monday;
      else hello.textContent = weekday === 6 ? words.sunday : at(words.waits);
    } else {
      // Over the famous position Tai does not speak of a new one.
      hello.textContent = greeting;
    }
  }

  const greeting = hello?.textContent ?? '';
  let shown: number | null = null;
  function update(): void {
    const day = today();
    if (day === shown) {
      tell(day);
      return;
    }
    // Until a puzzle has come the famous position is on the board, and its pieces are hidden.
    const isFirst = figure.dataset.today === undefined;
    shown = day;
    if (isFirst) {
      figure.dataset.today = 'waits';
      caption(day);
    }
    tell(day);
    const { firstDay, listDays, daysAFile } = options;
    const at = (((day - firstDay) % listDays) + listDays) % listDays;
    fetch(`${options.files}${Math.floor(at / daysAFile)}.json`, {
      // On a line that is hardly there the famous position comes in the end.
      signal: AbortSignal.timeout?.(8000),
    })
      .then((response) => response.json() as Promise<Row[]>)
      .then((rows) => {
        place(rows[at % daysAFile]);
        caption(day);
        figure.dataset.today = 'there';
      })
      .catch(() => {
        shown = null; // It is asked for again when the visitor comes back to the page.
        if (!isFirst) return; // Yesterday's is left as it is.
        delete figure.dataset.today;
        tell(day);
      });
  }
  update();

  // The page was left open overnight, or the learner comes back to it from the puzzle.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') update();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) update();
  });
  window.addEventListener('storage', () => tell(today()));
}
