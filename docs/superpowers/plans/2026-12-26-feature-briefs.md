# Feature briefs

Date: 2026-12-26. These briefs extend the design (`docs/superpowers/specs/2026-12-26-chess-learn-design.md`) with the detail each feature needs. A feature is built from its brief, against the foundation code as it actually is. The Global Constraints of `2026-12-26-foundation.md` apply to every feature.

Rules for all features:

- A feature owns only the files listed under "Owns" and does not touch another feature's. Where shared code lacks something, the change is as small as possible, has a test, and is named in the report.
- Every screen is an Astro page at `src/pages/[lang]/…` that renders `BaseLayout` and mounts one React component wrapped in `AppShell` with `client:only="react"`.
- All text comes from the feature's own dictionary namespace, in English and Russian.
- Logic lives in plain modules with unit tests; components stay thin. End-to-end tests cover the main path on desktop and phone sizes, and never depend on a third-party host (mock network calls with `page.route`).
- Every screen with a board uses `BoardLayout` from the board kit, so that all of them share one layout, and the end-to-end helpers in `e2e/helpers.ts`.
- No new dependencies.
- Read the "As built" sections of `2026-12-26-foundation.md` before you start. Three of its rules decide whether a feature works at all:
  - The engine gets only legal positions that the chess core wrote (`normalizeFen` after `validateFen`, `MoveResult.fen`, `TreeNode.fen`, `ParsedGame.startFen`). A position it refuses ends its program. Text from a user or from an address goes through `validateFen` first and is refused in plain words when it fails.
  - `AnalysisResult.bestmove` is the move to play; `lines` are for the evaluation. They can differ.
  - A Russian dictionary string has a no-break space after the one-letter words в, к, с, о, у, и, а (a test enforces it); text built by a function goes through `tieShortWords` from `@/lib/typography`.
- No regular-expression lookbehind in code the site ships: Safari before 16.4 cannot load a script that holds one.
- With `verbatimModuleSyntax`, import a type with `import type { X } from …`; `import { type X } from …` keeps the module in the built script.

---

## Play

**Owns:** `src/engine/bot.ts` (+ test), `src/features/play/**`, `src/pages/[lang]/play.astro`, `src/i18n/{en,ru}/play.ts`, `e2e/play.spec.ts`.

**Screen** `/{lang}/play/`.

Before a game: level picker (1 to 8, each with a name and an approximate rating marked "approx."), colour picker (white, black, random), a toggle for the evaluation bar (off by default), Start. The last choices are remembered in `localStorage['cl.play.v1']`.

During a game: the board (movable for the learner's side, learner at the bottom), the opponent's name, the move list (main line), a status line ("Your move", "Computer is thinking…"), and buttons Hint, Take back, Resign, Flip, New game. Last move and check are highlighted and sounds play. A game in progress survives a page reload (`localStorage['cl.play.current']`).

Levels:

| Level | English | Russian | Approx. | Search | Choice |
|---|---|---|---|---|---|
| 1 | First steps | Первые шаги | 400 | depth 4, 12 lines | temperature 30, random move 25%, mate blindness 50% |
| 2 | Novice | Новичок | 600 | depth 5, 10 lines | temperature 20, random move 15%, mate blindness 25% |
| 3 | Beginner | Начинающий | 800 | depth 6, 8 lines | temperature 12, random move 8% |
| 4 | Casual | Любитель | 1000 | depth 7, 6 lines | temperature 8, random move 4% |
| 5 | Club player | Клубный игрок | 1300 | depth 8, 5 lines | temperature 5, random move 2% |
| 6 | Strong | Сильный | 1700 | `UCI_LimitStrength`, `UCI_Elo 1700`, 400 ms | engine's move |
| 7 | Expert | Эксперт | 2100 | `UCI_Elo 2100`, 600 ms | engine's move |
| 8 | Maximum | Максимум | 3000+ | depth 18, capped at 2 s | engine's move |

Choice for levels 1 to 5, in `src/engine/bot.ts`:

```ts
export interface BotLevel { level: number; approxRating: number; depth?: number; movetime?: number; multipv: number; temperature: number; randomMove: number; mateBlindness: number; uciElo?: number }
export const BOT_LEVELS: BotLevel[];
export function pickMove(lines: InfoLine[], legalMoves: string[], level: BotLevel, rng: () => number): string;   // pure
export function botMove(engine: Engine, fen: string, legalMoves: string[], level: BotLevel, rng?: () => number): Promise<string>;   // UCI move
```

`legalMoves` is every legal move in UCI form, built from `legalDests` with the four promotion suffixes where `isPromotion` is true. Levels 6 to 8 play the engine's `bestmove`. `pickMove`: with probability `randomMove` return a uniformly random legal move. Otherwise convert each line's score to the mover's win percentage; if the best line is a mate in one and `rng() < mateBlindness`, drop the mating lines when others exist; weight each remaining line by `exp(-(bestWin - win) / temperature)` and sample. With one line or temperature 0, return the best. The computer waits at least 500 ms before moving.

Hint: analyse the position for the learner (depth 12) and draw the best move as an arrow in the `hint` tone; count hints used. Take back: undo the learner's last move and the reply (or cancel the computer's thinking). Resign: ends the game as a loss after a confirmation.

Game end: checkmate, stalemate, insufficient material, threefold repetition, fifty-move rule, resignation. A modal states the result and reason and offers "Review this game", "Rematch" and "New game". A game that is reopened after a reload is opened with `useGameTree(tree, 'end')`. Every finished game is saved with `db.games.put` (`source: 'play'`, PGN headers White, Black, Result, Date; the learner is "You" / «Вы», the computer "Computer (level N)" / «Компьютер (уровень N)»). "Review this game" goes to `/{lang}/review/?game=<id>`.

**Tests:** `pickMove` with a seeded generator (random-move branch, mate blindness, temperature 0, single line, weights favour better moves over 1,000 samples); game flow logic (take back, end detection, PGN headers). End-to-end: start as White against level 1, make a move, the computer replies within 15 s; take back restores the position; resign shows the result modal; "Review this game" opens the review page with that game.

---

## Analysis

**Owns:** `src/features/analysis/**`, `src/pages/[lang]/analysis.astro`, `src/i18n/{en,ru}/analysis.ts`, `e2e/analysis.spec.ts`.

**Screen** `/{lang}/analysis/`.

- Board movable for both sides on `useGameTree`; `MoveList` in tree mode; `GameNav` with keyboard; `EvalBar`; `EngineLines`.
- Engine toggle (off on first visit, remembered). Number of lines from the `analysisLines` setting with a quick selector. The search runs to depth 22. When the engine is on, the first move of the best line is drawn as an arrow in the `best` tone. Clicking a move in an engine line plays it on the board.
- Opening name of the current line (`OpeningBook.lastNamed` over the FENs on the path).
- Toolbar: Flip, Reset, Load (a modal with one text box that accepts a FEN or a PGN and says plainly when it is neither; a FEN must pass `validateFen` and is loaded as `normalizeFen` writes it), Copy FEN, Copy PGN, Delete from here (`remove()` of `useGameTree`: removes the current move and what follows).
- Start-up: `?fen=<fen>` loads a position when it passes `validateFen`; otherwise the start position is shown with a plain message. A PGN handed over by another page in `sessionStorage['cl.analysis.pgn']` is loaded once and removed.

**Tests:** parsing of the Load box (FEN, PGN, rubbish). End-to-end: turn the engine on and see a line with a score; play 1.e4 and 1…e5, step back, play 1…c5, and see a variation in the move list; load a PGN; `?fen=` opens that position.

---

## Review

**Owns:** `src/review/**`, `src/features/review/**`, `src/pages/[lang]/review.astro`, `src/i18n/{en,ru}/review.ts`, `src/i18n/{en,ru}/explain.ts`, `e2e/review.spec.ts`.

**Logic** in `src/review/` (no DOM), following spec section 5.4 exactly:

```ts
export interface PositionEval { fen: string; depth: number; lines: { score: Score; pv: string[] }[] }   // scores from White's side; lines[0] is best; [] when the game is over there
export interface MoveReview {
  ply: number; color: Color; san: string; uci: string; fenBefore: string; fenAfter: string;
  winBefore: number; winAfter: number; loss: number;            // from the mover's side
  label: Label; accuracy: number;
  best: { uci: string; san: string; line: string[] } | null;     // engine's first choice and its line in SAN (up to 6 plies)
  facts: Fact[];
}
export interface GameReview { moves: MoveReview[]; accuracy: { w: number; b: number }; counts: { w: Record<Label, number>; b: Record<Label, number> }; opening: { eco: string; name: string; ply: number } | null; depth: number }
export function classifyGame(game: ParsedGame, evals: PositionEval[], book: OpeningBook | null): GameReview;      // pure
export function reviewGame(game: ParsedGame, pool: EnginePool, options: { depth: number; book?: OpeningBook | null; onProgress?: (done: number, total: number) => void; signal?: AbortSignal }): Promise<GameReview>;
export type Fact =
  | { kind: 'allows-mate'; n: number }
  | { kind: 'missed-mate'; n: number; san: string }
  | { kind: 'hangs-piece'; piece: PieceSymbol; square: Square; capturedBy: string }       // capturedBy is SAN
  | { kind: 'loses-material'; piece: PieceSymbol; after: string }                           // after is the reply in SAN
  | { kind: 'missed-capture'; piece: PieceSymbol; san: string }
  | { kind: 'better-move'; san: string };
export function explain(move: MoveReview, lang: Lang): string;                               // one or two sentences
```

- Every position is evaluated once with two lines and used for the move before and the move after. Positions where the game is over get no engine call: checkmate counts as mate for the winner, stalemate as 0.
- `theory` applies only while every earlier move was also in the book.
- Facts are derived from the engine's lines, never guessed: a mate score for the opponent after the move gives `allows-mate`; a mate score for the mover before the move that is gone after it gives `missed-mate`; if the reply at the start of the engine's line after the move captures a piece of the mover's worth 3 or more and the line does not win it back within two plies, that is `hangs-piece` when the piece had no defender and `loses-material` otherwise; if the engine's first choice before the move captures a piece and comes out at least 2 points of material ahead of the played move over the first four plies of both lines, that is `missed-capture`; otherwise `better-move`. At most two facts per move, in that priority.
- Sentences come from templates in the `explain` namespace. Russian uses case forms of piece names from one table (nominative, genitive, accusative, instrumental: король, короля, короля, королём; ферзь, ферзя, ферзя, ферзём; ладья, ладьи, ладью, ладьёй; слон, слона, слона, слоном; конь, коня, коня, конём; пешка, пешки, пешку, пешкой) and plural forms for "мат в N ход/хода/ходов". Moves inside sentences are written in the reader's notation setting.

**Screen** `/{lang}/review/`.

Start: four tabs.
- Paste: a text box and a `.pgn` file picker. Several games in one PGN give a list to choose from.
- Lichess: a username; fetch `https://lichess.org/api/games/user/{name}?max=20&opening=true` with `Accept: application/x-ndjson` and `pgnInJson=true`; list the games (opponent, result, date, time control).
- Chess.com: a username; fetch `https://api.chess.com/pub/player/{name}/games/archives`, then the latest month (and the one before when the latest has fewer than 10 games); list the newest 20.
- My games: `db.games.list()`.
- Errors are stated plainly (no such player, too many requests, could not reach the site) with the advice to paste the PGN instead. The Chess.com tab notes that the site may be unreachable in some countries. Last usernames are remembered.
- `?game=<id>` opens that saved game directly.

A saved game's `createdAt` is the time it was saved; the day it was played is read from its PGN headers.

Running: a progress bar ("Analysing position 23 of 80") and Cancel. Depth from the `reviewDepth` setting, changeable on the start screen. Results are cached with `db.reviews` under a key made from the moves and the depth.

Report: board on the left with `EvalBar`; panel on the right with
- a summary: players, result, opening, accuracy of both sides, a table of label counts per side;
- the evaluation graph: an SVG area chart of White's win percentage by ply, clickable, with dots for inaccuracies, mistakes, blunders and missed chances;
- the move list with a badge on every labelled move;
- a coach card for the current move: badge, label name, the explanation sentence, and for errors the buttons "Show the better line" (plays the engine's line on the board as a variation preview), "Try again" and "Next key moment";
- the badge on the destination square, and for errors an arrow for the better move in the `best` tone.

"Try again": the board returns to the position before the move and becomes movable; the learner's move is checked by the engine (depth 14, one line, against the stored best evaluation) and accepted when it loses at most 4 win-percentage points; then a short verdict and "Show answer". A "You are: White / Black / Both" switch sets the board orientation and which side's errors "Next key moment" visits. "Open in analysis" hands the PGN over through `sessionStorage['cl.analysis.pgn']`.

**Tests:** classification on hand-made evaluations for every label and every precedence rule; accuracy against values computed by hand; each fact on a concrete position with scripted engine lines; every template in both languages (including Russian cases and plurals); import parsers on recorded fixtures of both APIs. One engine test reviews a short real game (Scholar's mate) in Node and expects a blunder with an `allows-mate` fact. End-to-end: paste a PGN, see the progress bar, then accuracy numbers, at least one error badge, a non-empty explanation in English and in Russian; "Next key moment" moves the board; Lichess import works against a mocked response.

---

## Puzzles

**Owns:** `scripts/build-puzzles.mjs`, `public/data/puzzles/**`, `src/features/puzzles/**`, `src/pages/[lang]/puzzles.astro`, `src/i18n/{en,ru}/puzzles.ts`, `e2e/puzzles.spec.ts`. Adds the data credit to `THIRD_PARTY_NOTICES.md`.

**Data.** `scripts/build-puzzles.mjs` streams `https://database.lichess.org/lichess_db_puzzle.csv.zst` (about 311 MB; `--file <path>` uses a local copy) through Node's built-in zstd decompressor, never holding the file in memory. It keeps rows with `Popularity ≥ 80`, `NbPlays ≥ 500`, `RatingDeviation ≤ 90` and rating 400 to 2399, and puts them into bands of 100 points. For `mixed` it keeps the best 400 per band; for each theme below the best 80 per band; "best" is highest popularity, then most plays, then id. Output under `public/data/puzzles/`: `mixed/<band>.json`, `<theme>/<band>.json`, each an array of `[id, fen, moves, rating, themes]`, and `index.json` with the bands, the count per theme and band, and the total. The output is deterministic, at most 8 MB, and is committed. The script prints a summary table.

Themes (the list lives in `src/chess/puzzleThemes.ts`, from foundation Task 7): mateIn1, mateIn2, mateIn3, fork, pin, skewer, discoveredAttack, doubleCheck, hangingPiece, trappedPiece, deflection, attraction, sacrifice, backRankMate, smotheredMate, promotion, advancedPawn, capturingDefender, intermezzo, xRayAttack, quietMove, defensiveMove, zugzwang, clearance, interference, exposedKing, kingsideAttack, endgame, pawnEndgame, rookEndgame, opening, middlegame. Names and one-line descriptions in both languages are written fresh in the `puzzles` namespace.

**Logic** (unit-tested, no DOM): rating update (Elo, K = 32; expected score from the difference between the learner's and the puzzle's rating; floor 100); choosing the next puzzle (the band nearest the learner's rating, widening outward when a band is used up, never a puzzle already attempted); the solving state machine (the opponent's first move is played automatically; each learner move is compared with the solution; on the final move any checkmating move is accepted; a wrong move fails the puzzle once, after which the learner may retry or see the solution).

**Screen** `/{lang}/puzzles/` (`?theme=<key>` for theme mode).

- Board with the learner's side at the bottom, `promotion="ask"` (the answer may be a knight whatever the settings say); the opponent's first move animates after half a second.
- Panel: whose move it is, the learner's rating and streak, buttons Hint (highlights the piece to move; a solved puzzle with a hint earns half the rating gain), Solution, and after the end Next, Retry, "Analyse" (opens the analysis board with the puzzle's position), the rating change, the themes, and the puzzle's id as a link to `https://lichess.org/training/<id>`.
- Theme picker: a grid of themes with names and descriptions, plus "All themes".
- Stats and attempts are saved with `db.puzzles`.

**Tests:** the build script's filter, banding and selection on a small CSV fixture; rating maths; picking; the state machine including alternative mates and wrong-then-retry. End-to-end with a mocked shard containing one known puzzle: the first move plays itself, the right moves solve it, the rating rises, Next loads another; a wrong move shows the failure and Solution plays the line.

---

## Learn

**Owns:** `src/features/learn/**`, `src/pages/[lang]/learn/index.astro`, `src/pages/[lang]/learn/[lesson].astro`, `src/i18n/{en,ru}/learn.ts`, `e2e/learn.spec.ts`.

Lesson data, schema, validator and curriculum come from foundation Task 7 (`src/content/lessons/`); `docs/lessons/writing-guide.md` says how lessons are written. Lesson texts may contain `**bold**` and blank-line paragraph breaks, nothing else. Every lesson text, titles and options included, is shown through `parseText(text, lang)` from `src/content/lessons/text.ts` (paragraphs of plain and bold runs, with Russian short words tied), never with `dangerouslySetInnerHTML`.

Read "As built: Task 7" in `2026-12-26-foundation.md` first. Its rules for this feature: no browser code imports `@/content/lessons` (the page passes the lesson to the player as a prop; types come from `@/content/lessons/schema` with `import type`); a `collect` step ends with its last star; where the learner's pawn can promote, the learner chooses the piece whatever the auto-queen setting says (`promotion="ask"` in `move` and `line` steps, `promotion="never"` in `collect` steps). An end-to-end or build test proves the first rule: no script that a lesson page loads contains a sentence of a lesson.

**Course map** `/{lang}/learn/`: levels, units and lesson cards (title, summary) rendered as static HTML, with a component that overlays saved progress (not started, in progress, done) and a "Continue" button to the first unfinished lesson. Units without lessons are not shown.

**Lesson** `/{lang}/learn/<id>/` (one static page per lesson and language): title and summary as static HTML, then the player.

Player:
- Header with the step number and a progress bar; the step's text; the board; a feedback line; buttons Back, Hint (when the step has one), and Continue (enabled for `explain` steps at once and for the others once solved).
- `explain`: text, optional board with arrows and highlighted squares, not movable.
- `move`: the learner's side is movable. An accepted move (or any checkmating move when `anyMate`) is played and the `success` text shown. A listed wrong move shows its own text; any other wrong move shows a general "not this one" line; the board returns to the position; mistakes are counted.
- `line`: as `move`, move by move, with the scripted replies played after half a second.
- `collect`: stars on the target squares; the one piece moves by `freeDests`; a star disappears when the piece lands on it; a counter shows moves left; running out of moves resets the step and counts a mistake.
- `select`: clicking toggles squares; "Check" compares with the answer; wrong squares are marked and the learner tries again.
- `choice`: options as buttons; a wrong choice is marked and counted, the right one shows `explain`.
- The final screen shows one to three stars (0 to 1 mistakes: three; 2 to 4: two; more: one) and offers the next lesson, puzzles on the lesson's theme when it has one, and the course map.
- Progress is saved with `db.lessons` after every step and restored on return.

**Tests:** each step type's logic as a reducer (accept, wrong, hint, reset, completion); stars; progress restore. End-to-end on the sample lesson `the-rook`: complete every step type it contains by clicking squares, reach the final screen, reload and see the lesson marked done on the course map; the Russian page shows Russian text.

---

## Site pages

**Owns:** `src/features/home/**`, `src/features/settings/**`, `src/pages/[lang]/index.astro`, `src/pages/[lang]/settings.astro`, `src/pages/[lang]/about.astro`, `src/pages/404.astro`, `src/i18n/{en,ru}/{home,settings,about}.ts`, `public/favicon.svg`, `public/og.png`, `public/robots.txt`, `public/licenses.txt`, `scripts/build-licenses.mjs`, `scripts/build-og-image.mjs`, `src/components/Logo.astro`, `README.md`, `README.ru.md`, `.github/workflows/deploy.yml`, `e2e/pages.spec.ts`. May add the sitemap integration to `astro.config.mjs`, and the `og:image` tags to `src/layouts/BaseLayout.astro` (nothing else there). The placeholder keys of the `home` namespace may be replaced; `e2e/shell.spec.ts` expects only an `h1` in the page's language on the home page.

- **Home**: headline and one sentence, a primary button to Learn, four cards (Learn, Puzzles, Play, Review) each with one sentence, the promise (free, no ads, no account), and a "Continue" component that reads saved data and shows the next lesson, the puzzle rating and the last game when there are any.
- **Settings**: every setting in spec 5.6 with a small live board preview, plus Export (downloads a JSON file), Import (file picker, with a plain error on a bad file) and Reset (after a confirmation). The language is not a stored setting: the page shows the two languages as links to the same page in each (`switchLang`).
- **About**: the promise, privacy in plain words, credits and licences (engine with a link to its exact source, pieces, puzzle and opening data, fonts, libraries), and a link to the source code. The libraries whose code the site ships (React, React DOM, react-chessboard, chess.js, idb, lucide-react and what they bring with them) keep their copyright notices: `scripts/build-licenses.mjs` writes `public/licenses.txt` with the name, version, licence and full licence text of every production dependency that reaches the bundle, read from `node_modules`; the file is committed, the About page links to it, and a unit test fails when it no longer matches `package-lock.json`.
- **404**, an original logo and favicon (simple, own drawing), `robots.txt`, a sitemap with both languages that leaves out `/dev/` pages, and Open Graph title, description and image: `public/og.png` (1200 × 630, the logo, the site name and the promise on the site's background), drawn by `scripts/build-og-image.mjs` with Playwright from a small HTML page and committed. The 404 page keeps what `e2e/shell.spec.ts` expects of it: status 404, `noindex`, a link to each language's home page and a part marked `lang="ru"`.
- **Deployment**: `.github/workflows/deploy.yml` builds with `BASE_PATH=/<repository name>/` and the repository's Pages URL, and deploys with the official Pages actions on pushes to `main` and on manual runs. Its jobs carry `if: ${{ !github.event.repository.private }}`, so that nothing fails while the repository is still private (free Pages needs a public one).
- **README** in English and Russian: what the site is, how to run, test and build it, how deployment works, how to refresh the puzzle and opening data, credits.

**Tests:** settings logic through the existing storage tests plus component tests for the form; end-to-end: changing the board colours changes the preview and survives a reload; export then reset then import restores a changed setting; the home page links reach every section in both languages; the 404 page appears for an unknown address.
