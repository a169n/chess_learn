<img src="public/icons/icon-192.png" alt="Tai, a young horse in round glasses and a green hoodie" width="96" height="96">

# Tai Chess

[Қазақша](README.kk.md) · [Русский](README.ru.md)

**Chess from the first step. Grow with Tai.**

A free website for learning chess, in Kazakh, Russian and English. No payment, no ads, no account needed.

_Tai_ (тай) is a Kazakh word: a horse that is past one year and not yet two. The Tai of this site wears
round glasses, gives the puzzles and learns along with you. The site has nothing to do with Thai chess.

- **Learn:** interactive lessons, from how the pieces move to first tactics and checkmates.
- **Openings:** 22 of them for both colours, each move explained and then played from memory.
- **Puzzles:** by theme and level, as many as you like, with ranks named after the ages of a horse.
- **Daily puzzle:** one good puzzle a day, the same for everybody, and a trail of hoofprints that grows
  with every day on which you solve it. A day off now and then breaks nothing.
- **Your own mistakes:** the errors of your games come back as puzzles until you have learnt from them.
- **Play:** games against the computer at eight levels.
- **Are you sure?** If you like, Tai asks that after a gross mistake in a game and offers the move back.
- **Review:** the engine goes through a game move by move, and the site explains the mistakes in
  plain words.
- **Analysis:** a board with the engine for any position.

The site is a set of static files. The chess engine runs in the visitor's browser, and progress is
saved there too. There is no server of its own, no database and nothing to pay for hosting. Accounts can be
switched on; they are optional for the visitor and [kept by Supabase](#accounts).

The site is at <https://a169n.github.io/chess_learn/>.

[![The film: Tai in round glasses at a chessboard](docs/promo/poster-ru.jpg)](docs/promo/tai-promo-ru-wide.mp4)

A film of 28 seconds, in Russian; [the other versions](docs/promo/README.md).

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

## Accounts

Sign-up, sign-in and sign-out with an email address and a password. They are off until the build is
given the address and the public key of a [Supabase](https://supabase.com/) project; then the header
gets a link to the account page. An account does not hold the progress yet: that stays in the browser.

1. Make a project at Supabase. Its address and its publishable key are in the settings of the project,
   under API Keys. Never use a secret key: the build refuses it.
2. In Authentication, URL Configuration, set the Site URL to the address of the site and add
   `https://a169n.github.io/chess_learn/*/account/` to the redirect URLs
   (and `http://localhost:4321/*/account/` for your own computer).
3. Decide about letters. New projects ask for the address to be confirmed by a letter, and the mail
   service that comes with Supabase only writes to members of your organization. Either connect an SMTP
   service of your own, or switch off "Confirm email" for the email provider.
4. On your computer, copy `.env.example` to `.env` and fill it in. For GitHub Pages, add the variables
   `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_KEY` (Settings, Secrets and variables, Actions,
   Variables) and start the Deploy workflow.

Supabase pauses a free project that is hardly used for a week.

## Refresh the data

The results of these scripts are committed, so an ordinary build needs none of them.

| Command                           | What it writes                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `node scripts/build-puzzles.mjs`  | `public/data/puzzles/`, from the Lichess puzzle database (it downloads about 300 MB)  |
| `node scripts/build-day.mjs`      | `public/data/day/`, from the same database: weeks that are out never change           |
| `node scripts/build-openings.mjs` | `public/data/openings.json`, from the opening names of Lichess                        |
| `node scripts/vendor-engine.mjs`  | `public/engine/`, from the npm package `stockfish`                                    |
| `node scripts/build-licenses.mjs` | `public/licenses.txt`. Run it after a dependency has changed; a unit test reminds you |
| `node scripts/build-brand.mjs`    | The icons and `public/og-*.png`, the pictures shown with links. It needs Chromium     |

Behind a proxy, put `NODE_USE_ENV_PROXY=1` in front of the commands that download something.

## Find your way

- `src/pages/` has the pages, `src/features/` the screens, `src/i18n/` every text in each language.
- `src/site.config.ts` has the name of the site, `src/i18n/<language>/brand.ts` its slogan and all that is
  said of Tai, `src/brand/` the drawings.
- `src/content/lessons/data/` has the lessons, one file each.
  [How to write a lesson](docs/lessons/writing-guide.md).
- [The design](docs/superpowers/specs/2026-12-26-chess-learn-design.md) says what the site does and why.

## Credits

The site is built on work that other people share freely:

- [Stockfish](https://stockfishchess.org/) in the build [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/v19.0.2), GPL-3.0
- [Kaneo chess pieces](https://github.com/Kadagaden/chess-pieces) by Kadagaden, CC BY 4.0; the sets Kaneo and Standard come from them (the default set, Carved, is drawn for this site)
- [Lichess puzzle database](https://database.lichess.org/#puzzles), CC0
- [Lichess chess-openings](https://github.com/lichess-org/chess-openings), CC0
- [Inter](https://rsms.me/inter/) and, for the letters of the name,
  [Geologica](https://github.com/googlefonts/geologica), SIL Open Font License 1.1
- [Astro](https://astro.build/), [React](https://react.dev/),
  [react-chessboard](https://github.com/Clariity/react-chessboard),
  [chess.js](https://github.com/jhlywa/chess.js), [idb](https://github.com/jakearchibald/idb),
  [auth-js](https://github.com/supabase/supabase-js/tree/master/packages/core/auth-js) and
  [Lucide](https://lucide.dev/)

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the details, and
[public/licenses.txt](public/licenses.txt) the licences of the libraries.

## Licence

The site's own code is under the [MIT licence](LICENSE). Third-party works keep their own licences.
