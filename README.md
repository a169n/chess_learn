# Chess Learn

[Русская версия](README.ru.md)

A free website for learning chess, in English and in Russian. No payment, no ads, no accounts.

- **Learn:** interactive lessons, from how the pieces move to first tactics and checkmates.
- **Puzzles:** by theme and level, as many as you like.
- **Play:** games against the computer at eight levels.
- **Review:** the engine goes through a game move by move, and the site explains the mistakes in
  plain words.
- **Analysis:** a board with the engine for any position.

The site is a set of static files. The chess engine runs in the visitor's browser, and progress is
saved there too. There is no server, no database and nothing to pay for hosting.

Once it is deployed, the site is at <https://a169n.github.io/chess_learn/>.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22.23.4 or newer.

```sh
npm ci
npm run dev
```

Open <http://localhost:4321/>.

## Test it

| Command                 | What it does                                                            |
| ----------------------- | ----------------------------------------------------------------------- |
| `npm run verify`        | Style check, type check, unit tests and a build. Run it before a commit |
| `npm test`              | Unit tests only                                                         |
| `npm run test:engine`   | Tests that use the real chess engine                                    |
| `npm run test:e2e`      | Tests in a browser, on a desktop and a phone screen                     |
| `npm run lessons:check` | Checks the lessons: moves, texts and the engine's opinion               |
| `npm run format`        | Formats the code                                                        |

The browser tests need Chromium. Install it once with `npx playwright install chromium`.

## Build it

```sh
npm run build
npm run preview
```

The build writes the site to `dist/`. Two environment variables say where it will be served:

| Variable    | Meaning                                             | Default                   |
| ----------- | --------------------------------------------------- | ------------------------- |
| `SITE_URL`  | The address of the host, without a path             | `https://a169n.github.io` |
| `BASE_PATH` | The path the site is served from, with both slashes | `/`                       |

For example, for GitHub Pages: `BASE_PATH=/chess_learn/ npm run build`. Any host that serves static
files will do. When you move the site, change the address in `public/robots.txt` as well.

## Deployment

`.github/workflows/deploy.yml` checks, builds and publishes the site on GitHub Pages after every push
to `main`, and when it is started by hand (Actions, Deploy, Run workflow).

The owner of the repository switches it on once:

1. Make the repository public (Settings, General, Danger Zone). Free GitHub Pages needs a public
   repository, and the workflow does nothing while the repository is private.
2. Choose the source of the pages: Settings, Pages, Build and deployment, Source: **GitHub Actions**.
3. Start the workflow by hand, or push to `main`.

## Refresh the data

The results of these scripts are committed, so an ordinary build needs none of them.

| Command                           | What it writes                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `node scripts/build-puzzles.mjs`  | `public/data/puzzles/`, from the Lichess puzzle database (it downloads about 300 MB)  |
| `node scripts/build-openings.mjs` | `public/data/openings.json`, from the opening names of Lichess                        |
| `node scripts/vendor-engine.mjs`  | `public/engine/`, from the npm package `stockfish`                                    |
| `node scripts/build-licenses.mjs` | `public/licenses.txt`. Run it after a dependency has changed; a unit test reminds you |
| `node scripts/build-og-image.mjs` | `public/og.png`, the picture shown with links to the site. It needs Chromium          |

Behind a proxy, put `NODE_USE_ENV_PROXY=1` in front of the commands that download something.

## Find your way

- `src/pages/` has the pages, `src/features/` the screens, `src/i18n/` every text in both languages.
- `src/content/lessons/data/` has the lessons, one file each.
  [How to write a lesson](docs/lessons/writing-guide.md).
- [The design](docs/superpowers/specs/2026-12-26-chess-learn-design.md) says what the site does and why.

## Credits

The site is built on work that other people share freely:

- [Stockfish](https://stockfishchess.org/) in the build [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/v19.0.2), GPL-3.0
- [Kaneo chess pieces](https://github.com/Kadagaden/chess-pieces) by Kadagaden, CC BY 4.0; the default set is adapted from them
- [Lichess puzzle database](https://database.lichess.org/#puzzles), CC0
- [Lichess chess-openings](https://github.com/lichess-org/chess-openings), CC0
- [Inter](https://rsms.me/inter/), SIL Open Font License 1.1
- [Astro](https://astro.build/), [React](https://react.dev/),
  [react-chessboard](https://github.com/Clariity/react-chessboard),
  [chess.js](https://github.com/jhlywa/chess.js), [idb](https://github.com/jakearchibald/idb) and
  [Lucide](https://lucide.dev/)

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the details, and
[public/licenses.txt](public/licenses.txt) the licences of the libraries.

## Licence

The site's own code is under the [MIT licence](LICENSE). Third-party works keep their own licences.
