# Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deployable two-language site shell with saved settings, a chess rules core, an in-browser Stockfish wrapper, a chess.com-like board kit and a lesson format that every feature builds on.

**Architecture:** Astro static pages under `/en/` and `/ru/`, each mounting one React component in the browser. Pure TypeScript modules for chess rules and the engine (no DOM), a presentational board kit on react-chessboard, settings in `localStorage`, saved data in IndexedDB.

**Tech Stack:** Astro 7.5.3, @astrojs/react 7.1.11, React 19.3.1, TypeScript 6.0.3, react-chessboard 5.12.4, chess.js 1.4.0, idb 8.0.4, lucide-react, @fontsource-variable/inter 6.0.0, Vitest 5.1.2 (happy-dom, Testing Library, fake-indexeddb), Playwright 1.63.0, ESLint, Prettier. Node 22, npm.

**Spec:** `docs/superpowers/specs/2026-12-26-chess-learn-design.md`

## Global Constraints

- Exact versions above, saved exact (`npm install --save-exact`). Playwright must be 1.63.0: the sandbox has that browser build preinstalled; never run `playwright install` locally.
- All dependencies are installed in Task 1. Later tasks add none; if one seems needed, stop and report it.
- Direct dependencies and everything the site ships must be MIT, BSD, ISC or Apache-2.0. Two stated exceptions for content, each credited in `THIRD_PARTY_NOTICES.md`: fonts under the SIL Open Font License 1.1 (Inter), and artwork or data under CC BY 4.0 or CC0 (pieces, openings, puzzles). No GPL or AGPL code is copied into `src/`. The engine files in `public/engine/` are GPL-3.0, vendored unmodified.
- Own code is MIT. TypeScript `strict`. No `any` without a comment saying why.
- Every URL to a page or asset goes through `src/lib/paths.ts`. The site must work with `BASE_PATH=/chess_learn/`.
- No request to a third-party host is needed for any page to work.
- Every user-facing string comes from the dictionaries in `src/i18n/`, in English and Russian. Russian uses «вы», «ё», and the terms in spec section 11.
- `src/chess`, `src/engine` (except `useAnalysis.ts`) and `src/review` do not touch the DOM.
- Features do not import from each other. Shared code lives in `src/chess`, `src/engine`, `src/board`, `src/ui`, `src/storage`, `src/i18n`, `src/lib`.
- Path alias `@/` means `src/`.
- Tests sit beside the code as `*.test.ts(x)`. Logic is written test-first.
- Commit after each task step group with a plain message. Never push; never create a pull request.
- Design tokens, colours and board values are the ones in spec sections 6 and 8, verbatim.

## Environment notes (learned while building Task 1)

- **Servers.** Astro 7 runs `astro dev` and `astro preview` as detached background servers when it detects an AI coding agent. Keep them in the foreground with `ASTRO_DEV_BACKGROUND=0` / `ASTRO_PREVIEW_BACKGROUND=0`, or stop them with `npx astro dev stop` / `npx astro preview stop`. Set `ASTRO_TELEMETRY_DISABLED=1` for every Astro command.
- **Ports.** `astro preview` exits when its port is taken (`strictPort`). Every git worktree needs its own `npm ci` and its own `E2E_PORT`. Run the end-to-end tests as `CI=1 E2E_PORT=<port> npx playwright test --trace off`: with `CI` set a server that is already running is never reused, so the tests always run against a fresh build of this checkout.
- **Astro 7.** Whitespace between inline elements is stripped: write `{' '}` where a space matters. Unclosed tags are build errors. `src/fetch.ts` is a reserved file name. CSS is minified for current browsers only: write `-webkit-` prefixes by hand where they are needed (for example `-webkit-user-select`). `Astro.url.pathname` includes the base path, which is what `switchLang` expects.
- **TypeScript.** `verbatimModuleSyntax` is on: type-only imports are written `import type`. Node's types are loaded: in browser code use `window.setTimeout` or `ReturnType<typeof setTimeout>`.
- **ESLint.** eslint-plugin-react-hooks 7 has the React Compiler rules as errors: no synchronous `setState` in an effect body, no ref read during render, no impure render.
- **Vitest.** `vitest.setup.ts` loads the jest-dom matchers and unmounts rendered components after each test. Test globals are off: import `describe`, `it`, `expect` from `vitest`.
- **Engine.** In Node, `createRequire(import.meta.url)(<path to public/engine/stockfish-19-lite-single.js>)()` returns an object with `listener`, `processCommand` and `terminate` (`public/engine/package.json` marks the folder as CommonJS). In the browser, `new Worker(withBase('engine/stockfish-19-lite-single.js'))` works under the base path.
- **react-chessboard 5.12.4.** `options.position` must be a FEN string (`'start'` crashes it). It renders 64 `[data-square]` elements and `[data-piece]` pieces, also under happy-dom.
- **Playwright.** The default test timeout is 30 s; a test that waits for the engine sets `test.setTimeout(60_000)`.

## As built: Tasks 1 to 5 (read before Tasks 6 and 7 and before any feature)

Tasks 1 to 5 are merged. Where this plan and the code differ, the code wins: read the module's `index.ts` and the comments at the top of its files. What later work most needs to know:

**Pages and React**

- A page is `src/pages/[lang]/<name>.astro`: `export const getStaticPaths = langStaticPaths;` (from `@/i18n`), then `<BaseLayout lang title description path="<name>">` around one component, `<XPage lang={lang} client:only="react" />`. Developer pages add `noindex`. `src/pages/[lang]/dev/ui.astro` is the pattern.
- `BaseLayout` owns `<main>`; a page component never renders another one. `<main>` has no padding. Pages of text or cards put their content in `<div class="container">` (1120 px) or `class="container narrow"` (720 px).
- The page component wraps itself in `<AppShell lang={lang}>` (see the comment in `src/ui/AppShell.tsx`); React context does not pass from one island to another. `useI18n()` and `useToast()` throw outside it, and `Modal`, `Spinner` and toasts need it, also in unit tests: render inside `<AppShell lang="en">`. A component that crashes inside `AppShell` shows "Something went wrong" instead of throwing.
- The global reset removes all margins and leaves a plain `<button>` looking like text: use the UI kit's controls and set the spacing yourself.
- Layout numbers: `--header-height` is 56 px from 900 px wide; below 900 px the header has two rows and is 102 px high; in a low window (a phone held sideways) it is one row of 44 px; the header is not sticky; the footer is about 57 px on a desktop.
- UI kit beyond this plan's list: `LinkButton` (a link that looks like a button; a button inside a link is invalid HTML), `aria-label` on `Select`, `Slider` and `ProgressBar`, `disabled` on `Toggle`, `Select` and `Slider`. Helpers: `cx` (`@/lib/cx`), `SECTIONS` and `sectionOf` (`@/components/nav`).

**Languages**

- `plural` lives in `src/i18n/plural.ts`; dictionary files import it from `'../plural'` (importing it from the index makes an import cycle).
- A Russian dictionary string has a no-break space (`\u00A0`) after the one-letter words в, к, с, о, у, и, а. `src/i18n/index.test.ts` fails otherwise and names the key. Text built by a function is not checked: pass it through `tieShortWords` (`@/lib/typography`, Task 7).
- In unit tests take Russian names from the dictionary: Testing Library's `getByRole(…, { name })` does not match a plain space against a no-break space (Playwright does).
- `e2e/shell.spec.ts` pins the wording of `common` (navigation labels, the footer promise) and expects a visible `h1` on every page it lists.

**Chess core (`@/chess`)**

- `validateFen` refuses everything the engine refuses: no side to move, a missing or extra king, a king that can be captured, a pawn on the first or last rank, piece counts no game can reach. Castling rights or an en passant square that the pieces do not allow are accepted and ignored.
- `normalizeFen(text)` writes a legal position in normal form (six fields, impossible rights dropped) and returns any other text unchanged.
- For a position that is not legal (a drill without kings, a first field alone): `pieceAt`, `turnOf`, `isPromotion`, `materialBalance` and `epdOf` read it (White to move when no side is given); `legalDests` is empty; `applyMove` is `null`; `kingSquare` is `null`.
- `applyMove(fen, text)` reads SAN strictly but takes `+`, `#`, `!` and `?` as optional. To require SAN exactly as chess.js writes it, compare `applyMove(fen, san)?.san` with the text.
- `positionStatus(fen).legalMoveCount` counts a promotion four times; `legalDests` lists the promotion square once. A list of legal UCI moves needs the four suffixes where `isPromotion` is true.
- `GameTree` is changed in place and notifies nobody. `get(id)` throws for an unknown or removed id: move the current id to the parent before `remove`. `TreeNode.ply` counts half-moves from the start of the game.
- `LABELS` has the colour of each label and whether it is an error. The signs are drawings in `src/board/signs.ts`, shown by `<LabelBadge>`.
- `loadOpeningBook()` fetches `data/openings.json` (550 kB, about 100 kB compressed) and rejects with `Error('openings-unavailable')`.

**Engine (`@/engine`)**

- **Never send the engine a position that is not legal.** The vendored engine ends its program for good on a position it refuses. `Engine.analyse`, `EnginePool.analyseMany` and `useAnalysis` send the text they are given. Pass only what the chess core wrote: `normalizeFen(text)` once `validateFen(text).ok`, `MoveResult.fen`, `TreeNode.fen` of a legal position, `ParsedGame.startFen`. Never pass text a user typed, and never a drill position. Where a position may not be legal, keep the engine off: `useAnalysis(validateFen(fen).ok ? normalizeFen(fen) : null, …)`.
- `analyse()` rejects when the engine refuses a position; `useAnalysis` then reports the status `error` and starts a new engine on its next use. `isAbortError(error)` tells an abort from a failure.
- `AnalysisResult.bestmove` is not always `lines[0].pv[0]` (a weakened engine plays another move): use `bestmove` for the move to play and `lines` for the evaluation. `onInfo` is called once per finished depth with the whole set of lines.
- `analyse()` without a limit searches to `DEFAULT_DEPTH` (20). Here depth 10 takes about 25 ms, depth 14 with two lines about 250 ms, depth 18 about 2 s, depth 22 about 6 s. One engine holds about 65 MB; `useAnalysis` gives the page's engine up when no component has analysis switched on.
- Tests: `@/engine/testing` has `createFakeTransport(script)`, `answerSearches(fn)`, `stubEngineWorker(script)` (happy-dom has no `Worker`; call `restore()` afterwards) and `createNodeTransport()` for the real engine in Node: `Engine.create({ transport: createNodeTransport() })`, then `engine.terminate()`; never send `quit`. Updates from `useAnalysis` arrive up to 150 ms late: wait for `done` before asserting lines.

**Storage (`@/storage`)**

- `getSettings()` and `DEFAULT_SETTINGS` are frozen. `updateSettings` ignores values that are not allowed. `Settings` has no language: the language is in the address.
- `db` works from memory under happy-dom with no setup. Settings and rows live as long as the module: reset between tests with `updateSettings(DEFAULT_SETTINGS)`, `await db.clear()` and `localStorage.clear()`.
- `StoredGame.createdAt` is the time the game was saved (`Date.now()`); the day a game was played belongs in its PGN headers.

**Tests and tools**

- Phone overflow check: compare `document.documentElement.scrollWidth` with `document.documentElement.clientWidth`. In the phone project `window.innerWidth` grows with a page that is too wide, so a check against it cannot fail.
- happy-dom: a CSS Module import gives a class name for any key and applies no styles; `clientWidth` is 0; `scrollIntoView` exists and does nothing; `localStorage` is a Proxy (`vi.spyOn(localStorage, 'setItem')` works; undo it with `spy.mockRestore()`); no `storage` event fires by itself. A test file runs in Node with the comment `// @vitest-environment node`.
- `npm run verify` builds `dist/` at base `/`. To look at the real site, rebuild with `BASE_PATH=/chess_learn/ npm run build` and serve it with `ASTRO_PREVIEW_BACKGROUND=0 npx astro preview --port <port>`.
- `ss` and `netstat` are not installed: check a port with `curl` or `lsof -nP -iTCP:<port> -sTCP:LISTEN`.
- Node's `fetch` ignores the proxy: run data scripts as `NODE_USE_ENV_PROXY=1 node scripts/<name>.mjs`.
- `React.FormEvent` is deprecated in the installed React types: type a submit handler with `SubmitEvent` from `react`, as `src/features/dev/EngineDemo.tsx` does.
- Astro: React components without hooks or context (icons, `Card`, `Badge`, `Button`, `LinkButton`, `ProgressBar`) render as static HTML in `.astro` files with no client directive. `astro preview` answers unknown paths with `404.html` and status 404.
- Playwright: the phone project reports `(hover: none)` and `(pointer: coarse)`; hover styles belong inside `@media (hover: hover)`. `page.clock.install()` and `fastForward()` test long timeouts without waiting.

## As built: Task 6, the board kit (read before any feature with a board)

Everything comes from `@/board` (`src/board/index.ts`); the comment on each prop says how to use it. `src/features/dev/BoardDemo.tsx` is the pattern of a screen that uses all of it, at `/en/dev/board/`.

**Board**

- `<Board fen movable dests onMove lastMove arrows squareTones badges markers onSquareClick userDrawing promotion orientation />`. `fen` may be any board; one that is not a legal position can only be moved through `dests`.
- `onMove(move)` is called once a move is chosen. Its owner plays the move and passes the new `fen` in the same update, or returns `false` to refuse it. An owner that accepts a move and changes nothing leaves the next change without its slide.
- `promotion`: `'setting'` (default: asks, or takes a queen where the auto-queen setting says so), `'ask'` (always asks: lesson steps and puzzles), `'never'` (a drill in which the pawn stays a pawn: `collect` steps).
- The board plays only the `illegal` sound, for a piece dropped where it cannot go. Every other sound is its owner's: `playSound(soundFor(moveResult))`, `playSound('end')`.
- A board with `movable="none"` lets a phone scroll the page from it; `onSquareClick` fires for taps, not for swipes.
- `ending` puts the marks of a finished game at the kings. It comes from `endingAt(tree, id)` (`@/chess`, `ending.ts`): what the board says, and at the last move of the main line what the tags Result and Termination say. A screen that changes a loaded game takes both tags out of date with it (`keepResultTrue`).
- `markers` draws anything on a square, under the piece (the stars of a lesson).

**Layout**

- `<BoardLayout board side evalBar above below />`. It measures what stands above it on the page (a lesson's title, say) and fits the board into the rest of the window; nothing has to be told to it. What stands below it may be scrolled to.
- From 900 px wide the panel is as tall as the board and scrolls inside: give the part that scrolls (the move list) `flex: 1; min-height: 0; overflow: auto`. Narrower, the panel follows under the board, except in a low window: see "small and low screens" below.
- A screen whose evaluation bar comes and goes keeps its place with `<EvalBar score={null} />`; otherwise the board jumps.

**A game**

- `useGameTree(tree?, at?)`: `at` is `'end'` or a node id, so a game in progress is opened where it stood, with no slide. The same for `reset(tree?, at?)`. It redraws only for changes made through its own functions, never for `tree.addMove` behind its back. `remove(id?)` removes a move and what follows.
- `MoveList` keeps the current move in view inside its own box and never scrolls the page. `mode="mainline"` is two columns, `mode="tree"` shows variations. `labels` is a `Map` from node id to `Label`.
- One `GameNav` per page has `keyboard` on. It ignores keys typed into text fields and open dialogs.
- `EngineLines` and `useAnalysis` get the same `multipv`. `EvalBar` gets `analysis.lines[0]?.score`: keep the last score while a new search has no line yet, or the bar jumps to the middle on every move (the demo shows how). Where the game is over pass `result`.
- `PlayerBar`'s `advantage` is `materialBalance(fen)` for White and its negative for Black.

**Tests**

- `e2e/helpers.ts`: `square`, `clickMove`, `drag`, `swipe`, `openPage`, `boardReady`, `fenOf`, `drawnPieces`, `withSettings`, `watch` (collects console errors and requests to other hosts). A screen whose tests ask for the position writes its FEN into `[data-testid="fen"]` (class `visually-hidden` will do).
- The drag library swallows clicks for 50 ms after a drop, and hears the arrow keys one turn after Space picks a piece up: wait a moment there.
- A unit test that asserts what is drawn switches the slide off first: `updateSettings({ animation: 'off' })`. Several boards may stand on one page (the settings page has a preview).

## As built: Task 7 (read before the Learn feature and before writing lessons)

**What exists**

- `@/chess` also exports `freeDests(placement, from): Square[]` (where a piece on a drill board can go by the way its kind moves, captures included; no check, castling, en passant or promotion; squares in name order), `movePiece(placement, from, to): string` (the first FEN field after the move; it does not ask whether the move is possible, and a pawn stays a pawn on its last rank), `PUZZLE_THEMES` (32 names), `isPuzzleTheme` and the type `PuzzleTheme`.
- `src/lib/typography.ts`: `tieShortWords(text)`.
- `src/content/lessons/`: `schema.ts` (types only), `curriculum.ts` (`UNITS`, `LESSON_ORDER` with `id`, `unit`, `title`, `puzzleTheme`; `inTeachingOrder`, `groupByUnit`), `text.ts` (`parseText`, `plainText`, `paragraphsOf`, `TextRun`), `index.ts` (`LESSONS`, `getLesson`, `lessonsByUnit`, `nextLesson`), `validate.ts` (`validateLesson`, `lessonNotes`, `repeatedBoards`, `sharedBoards`, `minMovesToCollect`, `TEXT_LIMITS`), `textRules.ts`, `engineReport.ts`, `lessonCheck.ts`, `check.lessons.ts`, `data/the-rook.ts`.
- `npm run lessons:check` (`LESSONS=<id>,<id>` to name lessons): problems, notes, the engine report, one result line. `docs/lessons/writing-guide.md`, section "What the check does", says how to read it. `npm test` validates every lesson file without the engine; `npm run test:engine` runs the check for `the-rook` with the real engine.

**Rules for the Learn feature**

- Nothing that runs in the browser imports `@/content/lessons` (the index): it loads every lesson, and a bundler cannot drop them again. A component takes its lesson as a prop from the Astro page, the types from `@/content/lessons/schema`, `parseText` and `plainText` from `@/content/lessons/text`, `UNITS` and `LESSON_ORDER` from `@/content/lessons/curriculum`. Only the frontmatter of an Astro page and tests import the index.
- With `verbatimModuleSyntax`, `import { type X } from 'm'` keeps the import of `m` in the built script; only `import type { X } from 'm'` is erased. Measured: one inline type import pulled the whole lessons chunk into a player.
- `validate.ts` and `textRules.ts` are for tests and the check, never for the browser.
- No regular-expression lookbehind (`(?<=…)`, `(?<!…)`) in code the site ships: Safari before 16.4 cannot parse a script that holds one, and the whole component then fails to load. `typography.ts` has a test for itself; test files and the check may use them.
- Every lesson text goes through `parseText(text, lang)`. Titles, summaries and choice options are one plain line, so `plainText` of them is safe for a page title.
- The number of lessons is written nowhere: pages and tests count `LESSON_ORDER` or `LESSONS`. Since Task 7 two lessons came to the course, `the-sacrifice` (the last of `tactics`) and `at-the-board` (Level 0, in a unit of its own, `real-game`); the lists of 36 lessons in the tasks below are those of that day.
- Level names are not in the curriculum: they belong in the `learn` dictionary. Unit titles are in `UNITS`.
- A `collect` step is over when the last star is collected, also when moves are left. The validator relies on it.
- `move` step: a move in `accept` is right; with `anyMate`, so is any move that gives checkmate; a move in `wrong` gets its own text. Compare by `applyMove(fen, input)?.san`.
- Promotion: where a pawn of the learner's can promote in a `move` or `line` step, the learner chooses the piece whatever the auto-queen setting says: `<Board promotion="ask">`. Lesson 16 has a step whose answer is a knight. A `collect` step takes `promotion="never"`.

**Tests and tools**

- Vitest 5 picks a `minimal` reporter when a coding agent runs it and hides what passing tests print. To see it: `npx vitest run <file> --reporter=default --disable-console-intercept`.
- `resolve.tsconfigPaths` does not apply to files in a dot-directory inside the project root.
- Under happy-dom, `fileURLToPath(new URL(…, import.meta.url))` throws: such a test file needs `// @vitest-environment node`.
- The engine in Node: about 120 ms to start, 0.15 to 0.85 s for a position at depth 14 with five lines.
- The engine scores "an exchange up" near +6, and chances of winning flatten there: an exercise position should be about level once the answer is played.
- A scratch copy of a checkout with a symbolic link to `node_modules` builds and tests without `npm ci`.

## As built: the sections together

- `src/lib/handOver.ts`: a game is handed to the analysis board with the move and the side it was looked at (`handOver`, `handedGame`). A position goes in the address: `?fen=…&side=black`.
- `src/storage/lastAnalysis.ts`: the analysis board as it was left, for the tab and for the browser. It is part of a backup (`analysis`, not there in older files) and of a reset.
- `src/lib/returning.ts`: `hasReturned()` tells a reload, the Back button and the language switch from a new visit. A page that keeps something for the tab asks it.
- `src/lib/nextLesson.ts`: the one answer to "Continue", for the home page and the course map. `src/lib/currentGame.ts`: whether a game against the computer waits.
- `src/i18n/playerNames.ts`: names of players are never shown as they were saved: `playerNames(game, t)`, `siteName(name, t)`.
- `BoardFallback` (`@/board`) goes into the slot `fallback` of a page with a board; `needsScripts` on `BaseLayout` says so to a browser without scripts.
- `spokenMove(move, t)` (`@/board`): a move the page makes is told in a `role="status"` line.
- The review (`src/review/`): `facts.ts` finds what a move loses or misses in the engine's lines, `habits.ts` what is wrong with a move that loses nothing at once, `deeds.ts` what the best move does and the played one does not, `board.ts` reads the board for them. `explain.ts` chooses the sentences; the words are in the `explain` dictionaries. A new reason needs all of: a kind in `types.ts`, its rule, its list of sentences in every language, a test with a position where it holds and one where it nearly does. A reason that a deeper search often contradicts is left out: at depth 17 "could have won a pawn in 3 moves" was gone in a third of the cases. A hint under a hidden answer must not name the move, nor print a line that has it.
- **The words of the review** are not in the dictionaries that every page loads but in `getExplain(lang)` (`@/i18n/explain`; the files are `src/i18n/<lang>/explain.ts`). Their shape is `src/review/speech.ts`. Everything that can be said is a list of frames, functions `(speaker, about) => string | null`: the same number in every language, at least four, different in build; `null` where a frame does not fit (a sentence for pieces, and it is a pawn). `src/i18n/explain.test.ts` says every frame with every piece, deed and speaker: a new list needs an entry in its `ABOUTS`.
- `src/review/voice.ts` chooses the frame (`plainVoice`: always the first, for `explain` and its tests; `gameVoice`: with a memory). `tellGame(review, lang, notation, { learner })` words a whole game, `sumUp` the end of it; `Told.frames` is there for the tests, which read two games of beginners (`src/review/fixtures/`). To count on other games, run `tellGame` over them and look at `frames` and `openingWords`.
- A sentence may begin with a move or a square. A frame says nothing that its facts do not show: "goes for nothing" is null where the piece has taken something, "as before" uses the state before the move, "it is defended" is null where nothing defends it (`isLoose`).
- What a deed does has three forms in each dictionary: "develops a piece", "to develop a piece" and what would be so after it, "one more piece would be out" (`would`). The last one is there so that a better move need not always read "X: it does Y". In Russian the square stands behind the piece without «на»: «пешка b7».
- An option may have a `clause`: what all its frames say, in whatever words ("White is winning", for both sides one verdict). `gameVoice` says a clause twice in a game at most; behind that come `quiet`, short words without a verdict, and the frames with `isBare`.
- `Later` (`deeds.ts`): `reply` is null where the later move can be played on the board as it stands; then `next` and `aim` speak of it, else `nextAfter` and `aimAfter`, which name the reply. `MoveReview.tooSoon`: the best line plays the move of the game itself, only later. `MoveReview.answer`: the strong answer to an error that has no fact.
- A question can be spoilt by the text before it. `tellGame` gives a good move the answers to the next questions as `secrets`, and it does without them; a text that needs the move all the same gets a `teaser`, which the report shows until the next move is answered (`teases` of `CoachCard`). Whoever adds a frame with a move in it has to think of both.
- `Told.tip`: a rule is one of several sentences (`tips` are lists), chosen by the game.
- `src/review/advice.ts`: which rule and which lesson belong to an error. A rule has at most 66 characters: with its link it fits two lines at 390 px, three below. The card keeps that room under the button in a game that has rules; before the first move a laptop gives it to the summary.
- `src/review/gift.ts`: what a brilliant move gives up and gets, and what is only a trade: `sacrificed` follows the captures and checks behind the move to their end (`untilCalm`) before it calls a piece given. The order of the labels is in `label.ts`. `classify.ts` looks one move ahead in the game: who took the piece and was checkmated has shown that it was offered. To see what a change does to the label, list the `superb` moves of many games with their lines and read them; the numbers alone do not show a false one.
- `isError` and `isHighlight` (`@/review`) tell the two kinds of key moments apart. `LabelBadge` draws a gem for `superb` (`data-shape="gem"`; `gleams` for the badge that has just been reached).
- `src/features/review/CoachTai.tsx` is the only file of the review that draws the coach; what Tai feels and where Tai looks is in `feels.ts` (see "As built: movement").
- `engineRuns()` (`@/engine`): false in a browser too old for the engine (Safari before 16.4).

## As built: three languages

Kazakh (`kk`, қазақша, Cyrillic script) is the third language of the whole site. The code is ready for it; until the translators have done their work, a Kazakh page shows Russian words. `docs/lessons/kazakh-guide.md` has the words, the letters and the style.

**What a translator edits**

- **The interface:** `src/i18n/kk/<namespace>.ts`. A file that is not translated starts with `// kk: not translated yet` and passes on the Russian one. Copy the Russian file over it, keep the type `typeof en`, translate, take the line out, and take the name off `NOT_TRANSLATED` in `src/i18n/kazakh.test.ts`. `kk/openings.ts` is the same for the names of the openings; a name it leaves out is shown as the book has it.
- **The titles of the course:** `src/content/lessons/kazakhTitles.ts`, by the id of the unit or the lesson.
- **The lessons:** `kk` beside `en` and `ru` in every text of `src/content/lessons/data/<id>.ts`, the title included (the same as in `kazakhTitles.ts`).

**How to see what is missing**

- `NOT_TRANSLATED` in `src/i18n/kazakh.test.ts` lists the namespaces. The test fails when the list and the files differ.
- `LESSONS=<id> npm run lessons:check` lists the texts of a lesson without Kazakh, step by step; without `LESSONS` it covers the course (`missingTexts` in `src/content/lessons/missing.ts` counts them). A missing text is no error: the site shows the Russian one (`textIn` in `text.ts`). Never write `text[lang]` for a lesson text.
- A Kazakh text that is written is checked like the others, and for its letters: Latin or foreign letters inside a word, frequent words typed without ә ғ қ ң ө ұ ү һ і, a text that is still Russian, quotation marks (`src/i18n/kazakhLetters.ts`, for the lessons and the dictionaries alike). The word lists catch the usual slips and not every one.

**What the code does**

- `src/i18n/config.ts`: `LOCALES` is every language the code knows (dictionaries, tests, checks); `OFFERED_LOCALES` is what a visitor gets (pages, menu, settings, 404, root page, hreflang, sitemap). `OFFERS_KAZAKH = false` takes Kazakh out of all of these at once. The browser tests expect it to be on.
- `src/i18n/format.ts`: dates and numbers go through `dateText` and `numberText`. Chrome claims to know Kazakh and writes "2024 M03 9", so Kazakh dates are put together there. Never call `toLocaleString('kk', …)`.
- Moves are written with the Russian letters in Kazakh, too (guide, section 4), so there is no notation of its own in the settings; `SPOKEN` in `src/board/MoveText.tsx` says which letters a language takes.
- `typeset(text, lang)` (`@/lib/typography`): Russian short words and dashes, in Kazakh the dashes alone. The noun after a number is singular in Kazakh: no `plural`.
- The language switch is a `<details>` menu (`LangSwitch.astro`). In a browser test use `switchLanguage(page, 'Русский')` from `e2e/helpers.ts`: a link of the closed menu cannot be clicked.
- Seven of the Kazakh letters are in the font file `cyrillic-ext` (25 kB). Kazakh pages preload it; other pages load it when the menu is opened.
- A test that compares whole sentences names its languages (`['en', 'ru']`); a test of a rule goes through `LOCALES`.
- Each language has a sharing picture of its own: see "the brand" below.

## As built: small and low screens

- `src/board/sideBySide.ts` holds the three media queries of the screens with a board, and says how style sheets write them: side by side (`(min-width: 900px), (min-width: 560px) and (max-height: 480px)`), one under the other, and a low window. A screen never asks for `(min-width: 900px)` alone about its panel; `sideBySide.test.ts` finds those that do. In a component: `useSideBySide()` and `isSideBySide()` from `@/board`.
- In a low window `BoardLayout` is as tall as the window, puts the bars above and below the board at the two ends of the panel, and the page is scrolled to it (`src/board/startOfScreen.ts`). A page that shows another view calls `scrollToStart()` and not `window.scrollTo(0, 0)`. Turned back upright, the page stands where it stood before the turn; `BoardLayout`'s `onUpright` is for a screen that has gone on meanwhile (a lesson at another step, another puzzle) and brings that into view.
- The start screen of a game shows all its choices sideways, without scrolling: the levels as two rows of four small tiles, the switch beside Start, no bars of the players.
- A button that gives up its icon for want of room hides the box of the icon (`[aria-hidden='true']`), not the `svg`: the gap would stay and push the words off the middle.
- There the panel of the review and of the analysis scrolls as one, with the `GameNav` staying at its head; `MoveList` scrolls only its own box and leaves the panel alone.
- Pages have `viewport-fit=cover`. The header, the footer, `<main>`, dialogs and toasts keep clear of `env(safe-area-inset-*)`; something that is fixed to an edge of the window has to do so by itself. Tests set the insets with the CDP command `Emulation.setSafeAreaInsetsOverride`.
- While a dialog is open on a small screen the toasts stand at the upper edge, and the dialog keeps its place below them (`Modal`).
- The review keeps the side at the bottom with the place in the game (`src/features/review/place.ts`).
- `e2e/sideways.spec.ts` checks every screen with a board on phones held sideways.

## As built: skipping

- "I can already play" is the setting `rulesSkipped` (`Settings`; the home page and the course map set it, the map takes it back). Nothing is written into the 19 lessons: `nextLesson(course, saved, rulesSkipped)` and `courseProgress` leave the lessons of level 0 out, `statusOf` calls those that were not begun `skipped`, so every list of lessons handed to them carries its `level` (`levelOf` in `curriculum.ts`).
- The home page offers it as long as the course goes on with a lesson of level 0, also to who has begun one (`lessonPastRules` in `src/features/home/continue.ts`); `data-past-rules` on `<html>` hides the button. The early script knows it from the id of the lesson in the note `cl.home.v1`, so older notes will do. A rules lesson that is worked in after the skip shows how far it is on its card, but "Continue" does not go back to it: only «Вернуть правила» does that.
- "Skip lesson" sets `skipped` on the row of the lesson, and the next thing done in it takes that off; "Skip step" notes the place of the step in `skippedSteps`, which weighs as much as two mistakes (`starsOf`) until the step is solved after all. A lesson in which every question was skipped is `skipped`, not done. Both fields are optional: older rows and backups have neither.
- The words are in the namespace `skip`. "Skip step" stands in the line of the progress bar and not beside Hint, where 320 px have no room for it; "Skip lesson" stands above the player and, because a phone scrolls that line away, in the empty place of Hint on a step to read.

## As built: the brand

The site is **Тай Шахмат** (Kazakh and Russian) and **Tai Chess** (English), in short Тай / Tai: a horse past one year and not yet two. The character Tai is such a horse in round glasses and a green hoodie, neither he nor she: no Russian verb in the past tense and no English pronoun for Tai. In Russian «тай» can be read as a Thai, so where a stranger meets the name first the horse or a word of explanation stands beside it.

**What stays as it was, because visitors have it:** the address `/chess_learn/`, the repository, the storage keys `cl.*`, the database `chess-learn` and `"app": "chess-learn"` in a backup. Only the name of a new backup file is `tai-chess-….json`; older ones load. Do not "tidy up" any of these.

**Where the words are**

- The names: `src/site.config.ts`, `SITE.names[lang]`. `SITE.name` is the Kazakh and Russian one, for `kk` and `ru` files.
- Everything else: the namespace `brand`, `src/i18n/{en,ru,kk}/brand.ts` (the slogan, what Tai says, the ranks, the about section, the text of the sharing picture). Kazakh is written there already.
- **To change the slogan:** edit `line` (and `accent`, the part of it in the colour of Tai's coat, which has to stand in it) in those three files, then run `node scripts/build-brand.mjs` and commit the pictures. The home page, the sharing pictures and their alt text follow; the three READMEs repeat it by hand.
- In a sentence the site has its full name: «Тай Шахмат» сайты, never «Тай» сайты, because the short name alone can be read as a Thai. `src/i18n/brand.test.ts` lists the texts that use the short name or the old one, "Chess Learn", and fails when the home description or `share.intro` does not say that Tai is a horse.
- `share.intro` is what the root address says of itself to messengers, in the three languages one after the other: a messenger runs no script and so never gets to a language. The tags of all pages are in `src/components/Sharing.astro`.

**Where the pictures are**

- `src/brand/`: `mark.svg` (the face, `Logo.astro`, never under 32 px), `short-*.svg` and `long-*.svg` (the name as outlines of Geologica, `SiteName.astro`, with the name in words for screen readers), `app-icon.svg` and `bust.svg` (the sharing picture; its pawn and its board are those of the site).
- `src/ui/Tai.tsx`: Tai down to the chest, `<Tai mood className>` (the moods are in `taiMoods.ts`). The class gives the height; the hoodie is cut off below, so Tai stands on something: a board, a card, a line. Tai is on the puzzle screen, at the board of the home page, beside every answer and on the last screen of a lesson, beside a line of an opening, at every move of the game review, in the window with the result of a game (never during it), on the tab without games, on the 404 and about pages. That is enough.
- `public/ranks/`: the six ranks. `public/favicon.svg` has a drawing of its own for 16 px inside.
- `scripts/build-brand.mjs` draws `favicon.ico`, `apple-touch-icon.png`, `icons/` and `og-{en,ru,kk}.png`. `og.png` is a copy of the English one: links that were shared before point there.
- On a phone held sideways the header has the name beside the mark from 600 px; narrower, the Kazakh sections leave no room for it.
- `src/components/Icons.astro` links the icons and the manifest, `src/pages/[lang]/manifest.webmanifest.ts` (one for each language, one `id`). There is no service worker.

**The ranks**

- `src/lib/ranks.ts`: the ages of a horse by the level of the puzzles (`src/lib/level.ts`). The levels 1, 2, 5, 10, 15 and 25, which are 0, 5, 50, 225, 525 and 1500 solved puzzles, begin құлын, тай, құнан, дөнен, бесті and тұлпар. Nothing is stored: to move a rank, change `FIRST_LEVEL`.
- They are shown in the bubble when a puzzle brings one (`statusText.ts`, in the place of the sign), over the list of themes (`RankCard.tsx`), in "Pick up where you left off" and on the about page (`#ranks`). The puzzle screen has no other place for them on purpose.
- In Russian they are written as Russian texts about Kazakh horses write them: кулын, тай, кунан, донен, бесты, тулпар. A tulpar is no age but the winged horse of legends, and is never explained as "the next age".

## As built: the carved pieces and the wood

The owner sent a picture of a wooden board and asked for one like it. The look is followed as closely as we could; the files are ours. Nothing of the picture is in the repository, and nothing may be traced or cut out of it.

- `scripts/build-pieces.mjs` draws `public/pieces/carved/*.webp` (288 px, together about 85 kB). A piece is a list of parts from the back to the front, in hundredths of a square; each part gets light and grain of its own. The outline is 1.6% of a square, as in the picture. The knight is not in the picture and is our own idea of one in that manner. Run the script after a change, then `scripts/build-brand.mjs`: the pawn and the wood of the sharing pictures are these files.
- The same script draws `public/pieces/figurines/*.svg`: the five silhouettes in one light colour, which stand in lines of moves while the board has the carved pieces (`figurineSet`). The carved ones run together at the size of a letter.
- `scripts/build-wood.mjs` draws the wood: a sheet of 4 by 8 pieces for each colour, so all 64 squares differ (`squareTexture` in `themes.ts`, which `build-brand.mjs` has to follow). Together about 220 kB; until they are there the plain colours of the squares show.
- The last move and the selected square take their colour from the theme (`mark`, in CSS `--board-mark`): amber on wood, yellow on the plain boards. The orange of a hint is a neighbour of the amber, so a hint also has a frame round its square (`.framed`).
- The coordinates are 22% of a square and never under 11 px. They lie on top of the pieces, with a thin edge in the colour of the square where there is a piece: the foot of a bishop would hide its "c" otherwise. `e2e/board.spec.ts` compares pixels with and without the pieces.
- "Carved" is the default, and everybody gets it once: a stored piece set counts only beside `look: 2` (`LOOK` in `settings.ts`), which is written with the settings and into backups since then. Whoever picks another set afterwards keeps it. `HeroBoard.astro` reads the storage by itself and follows the same rule. For another new default, raise `LOOK`.

**Badges and ends of games**

- The signs on the badges and on the marks at the kings are paths of our own in `src/board/signs.ts`, in a box of 24 by 24, white on the colours of `LABELS` (`src/chess/labels.ts`). A sign on yellow or orange has a thin darker edge.
- The marks at the kings are `EndMark.tsx`: a crown on green for the winner; on red the reason for the loser (#, flag, clock, a cross where the game does not say); ½ on grey for both kings of a draw. The board draws them for its prop `ending` (see "Board" above).

## As built: games from elsewhere

Games from Chess.com, Lichess and PGN files, for the review and for the analysis board. The code both use is `src/games/` (`@/games`); the words are the namespace `games` (`src/i18n/{en,ru,kk}/games.ts`, Kazakh written at once). `review.imports` is gone from the dictionaries: a `kk/review.ts` that still has it does not pass the type check, and the key is to be left out there, too.

**Where a visitor meets it**

- The review opens on "Chess.com" for whoever has no saved games, and on "My games" for the others, with buttons for both sites above the list. `/review/?from=chesscom` and `?from=lichess` open that tab with the cursor in the field; the card of the review on the home page has such a link.
- The dialog "Load" of the analysis board has the tabs FEN/PGN, Chess.com and Lichess; it opens on the tab used last. Without moves on the board a button leads there as well.
- Every game in a list has two buttons: review, and open on the board from the learner's side (`handOver` from the review; directly in the dialog). A tap beside them does what the page is for (`actions.main`).
- A game may have been saved before anyone knew whose it is (pasted, say). Chosen from the learner's own list later, it learns that: `savedAgain(saved, chosen)` (`@/storage`), for the review and for the dialog. What is known already stays.
- After a game is loaded in the dialog the analysis page calls `scrollToStart()`, in an effect: `Modal` gives the focus back to its button first, and that button is below the first screen of a phone.

**Asking the sites**

- Nobody is asked before a button is pressed: the page about the site promises it. The name is remembered (`usernames.ts`), and nothing is asked because of that. It is remembered after an answer, and when a file opened by hand has games of that player. Where the site did not answer it is remembered only if no other name is: it may be mistyped.
- `readAddress(text, site)` reads the field: a name, `@name`, the address of a player or a game, or a shared text with such an address in it. An address says itself which site it is.
- `fetchChesscomGames` and `fetchLichessGames` give a `GamePage`: the games and `older`, a function that asks for the ones before, or `null`. Chess.com goes by months, Lichess by twenties. `others` counts the games of other variants (Chess960), which are left out of the list; a line under it says how many (`LeftOut`), for files as well.
- `GameList` shows twenty games at a time, and twenty more by itself when older ones have come to its end.
- Chess.com has no public address for one game. `findChesscomGame(name, id)` looks for it among the games of one of its players, three months at a time. The list of a month has the number of a game in `url` and a longer id in `uuid`; the PGN has only the longer one in `Link`. Both are compared, and the saved game is `chesscom:<uuid>`, the same from the site and from a file.
- **When Chess.com does not answer.** Its protection may ask a browser whether it is human. The answer (403) lacks the header that lets a page read it, so the browser reports a failed request like any other: the page cannot tell it from a site that is blocked. We do not get round that. The panel says so and offers what the visitor's own browser can do: links to the PGN file of this month and the last, a button to open the file, and how to copy one game. A browser that says it is offline gets none of this, only a button to try again.

**Files**

- `usePgnReader()` reads a file or a pasted text; `PgnFindings` shows what came of it. A file is listed like the games of a site: `listGames` takes the ids, ratings, times and time controls from the tags. Whose games they are it takes from the name that was asked for, the name of the file (`ChessCom_name_YYYYMM.pgn`), the remembered names, or the one player who is in all of three games or more.
- For a month without games Chess.com gives a file of 0 bytes. An empty file has words of its own (`games.noGames`), and so has a file with other variants only.
- Up to 5 MB. `splitPgnInSteps` (`@/chess`) pauses every 12 ms; 5 MB with 1950 games take 0.4 s here and never hold the page up for more than about 25 ms. `GameList` asks for the details of a game only when it is shown.
- The file button has no `accept`: iOS does not know the ending `.pgn` and shows such files in grey when a list of types is given. Not tried on a real iPhone.

**Tests**

- `recordedSites(page)` in `e2e/helpers.ts` answers for both sites from `src/games/fixtures/`, for a player called `learner`, and collects what was asked. No test asks the real ones. The review opens on another tab than before: `openPgnTab(page)` before a PGN is typed in.

## As built: the openings

The section `/openings/` and `/openings/<id>/`. The design is `docs/superpowers/specs/2026-12-27-openings-design.md`, the guide for authors `docs/openings/writing-guide.md`.

- **Content**, `src/content/openings/`: `schema.ts` (types), `catalogue.ts` (which openings there are to be, their names, beginnings, order; no texts, so any page may import it), `data/<id>.ts` (one opening), `answers/<id>.json` (written by `npm run openings:check`, never by hand), `lines.ts` (`playLine`: a line from its first move), `validate.ts` and `engineCheck.ts` (never for the browser). `index.ts` loads every opening: only the frontmatter of an Astro page and tests import it.
- An opening is on the site once its file is there: `WRITTEN` in the catalogue knows the names of the files through `Object.keys(import.meta.glob(…))`, which Vite turns into names without the contents. Everything that links to an opening asks it (`openingOfGame`).
- **The answers to moves that are not of the line** come from `answers/<id>.json` and not from an engine in the browser. Change a line and `npm test` fails until the check has written the file anew.
- **What is said of such a move.** `engineCheck.ts` rates it against the best move of the position (good up to 35 hundredths of a pawn behind, playable up to 90), never against the move of the line: in a gambit that made a2–a3 "a good move, too". `isBadHabit` keeps pawns from the edge, the f-pawn and early queens from being praised, and `taught.ts` makes a move that any of our openings plays or praises good in all of them. One position has one verdict: a test compares all files.
- **Why.** `reasons.ts` looks for a reason on the board after the move and the reply (a piece attacked, a king that cannot castle, a pawn taken, a bishop shut in …) and writes it into the file as `kind:piece+square`. The sentences are in `src/i18n/openingWhy/`, one for each kind and language. A new kind needs an entry in `WHYS` (`answers.ts`), its rule, its three sentences and a test. Four in five of the 25,000 answers have a reason; the others get a general sentence, followed by the author's `lead`. These rules use `src/review/board.ts`, which has to keep what it exports.
- A move that begins another opening of the site is no mistake, is called by its name and has a link (`openingBegunBy` in the catalogue).
- **The trainer**, `src/features/openings/`: `drill.ts` is the state without clock or page, `useDrill.ts` the clock and what is saved, `DrillScreen.tsx` the screen, `plan.ts` what comes next, `fromGames.ts` the openings of the learner's own games. The part of the address after `#` is the view (`#learn/main`, `#practise/main`). `left.ts` keeps the place in a line for the tab, so a reload goes on there; leaving the line forgets it. `feels.ts` and `DrillTai.tsx` have Tai, `useAnswers.ts` the movement on the board (see "As built: movement").
- **Progress** is in localStorage, `cl.openings.v1` (`src/storage/openings.ts`), and in a backup as `openings`, not there in older files. The id of a line is part of the key: do not change one that is out.
- **Play on** (`src/lib/playFrom.ts`): `/play/?moves=e2e4.e7e5&side=white`. The start screen shows the position, on an upright phone as a small board, says which opening it is and who moves, and leaves out the colours; the address is cleared when the game begins.
- **On a phone** what is to be done (`[data-testid="turn"]`) stands with the buttons at the foot of the window and not under the text. Under about 700 px of height the board is a little narrower (`.drill` in `Panel.module.css`), what is said of a move scrolls in its own box, and the page never scrolls the board out of view.
- A line that went with mistakes is offered again (`why: 'again'` in `plan.ts`) once nothing is new; "you know all lines" is said only when they are known.
- The words are the namespace `openingTrainer` (`openings.ts` in the folders of the dictionaries are the names from the book). In its sentences `{move}` and `{reply}` are drawn as moves.
- The header has a sixth link from 1100 px; below that "Learn" stands for both (`isOpenings` in `nav.ts`).

## As built: own mistakes

Puzzles from the errors of the learner's own games. The design, with what was measured, is `docs/superpowers/specs/2026-12-27-own-mistakes-design.md`.

- **The rule**, `src/mistakes/`: `question.ts` (which error becomes a puzzle, what it asks, which moves are right, near and wrong; the engine is a parameter `Ask`), `find.ts` (a reviewed game to at most four puzzles), `look.ts` (one game, and what was found is kept), `collect.ts` (the queue over many games), `plan.ts` (the day), `gain.ts` (what a line wins), `why.ts` (why a wrong move was wrong), `progress.ts` and `rest.ts` (types, and what is left of a search, for the page, which loads `collect.ts` only when it is needed). `src/mistakes/fixtures/errors.json` has twenty-five errors with the engine's lines: after a change of the rule the test says which of them changed, and nothing else does. The turn is passed on to see a threat (`dangerAt`), never while the king is in check: the engine would end for good.
- **Two questions.** `find`: the better move in place of the learner's. `punish`: the opponent's answer to it; the learner has the other side, the board is turned, and the learner's own move plays itself first.
- **What is kept**, `src/storage/mistakes.ts`: `cl.mistakes.v1` in localStorage with the rows, the games that were looked at (each once a side) and what is known of rows that had to go. About 400 bytes a row, at most 300: what is learnt goes first, then what was put away, then the oldest that were never tried; what has just been found stays. The id is the position to solve. In a backup it is `mistakes`, not there in older files; a damaged row makes the file invalid, while in localStorage it is only left out.
- **The puzzle screen is the one there was.** A row becomes a `Puzzle` with `own` (`src/features/puzzles/mistakes/source.ts`). `solver.ts` has the phase `near` (a good move stands for 0.8 s and goes back, and counts for nothing), other right first moves (`own.right`), and `rest`, the moves that go on behind the solution in phase `solved`; ordinary puzzles never come to them. `trainer.ts` records such a puzzle by itself: no rating, no row, no "failed"; `noted.counts` says that it was the first clean time, which is one solved puzzle for level and rank. `mistakes/words.ts` is asked before `statusText.ts` for what Tai says.
- **A wrong move** is answered at once; `useReply.ts` then brings the arrow, for the move of the game from the row (six moves of the line are kept), for others from one engine at depth 12, and with it the reason. What comes too late is dropped.
- **Addresses.** `/puzzles/?theme=mistakes`, with `&game=<id>` for one game (the day of ten does not count there), and `#collect` for the search. `/review/?game=<id>&ply=23` opens the report at a move; where the reader left the report goes before it.
- **The search** has one engine, so that the board stays quick, and goes on while its puzzles are solved. It stops with the page; how many games are left is noted for the tab (`cl.mistakes.rest`). A game of Chess.com or Lichess is saved with the learner's games only when a puzzle came of it, under the day it was played.
- **In the review** the button stands before the figures on a phone and behind them beside the board. `useLookForMistakes` belongs to `Report`, not to `Summary`: it goes on in the other tab. Where the game does not say whose it is, that is asked, and the answer is saved as the learner's side of the game (`meta.learner`). The filter "Key moments of" alone makes nobody a player: it would turn the opponent's errors into the learner's. Who has pressed the wrong button can say so at once; what was found for the first side and never tried is then dropped.
- **A new day** may begin while the page is open: `useNow` changes at midnight, and a puzzle that has its result and is due again is asked anew (`asNewTry`), not practised.
- **The questions have several forms** (`task.find.win`, `task.punish`, `answer.takes` and others are lists). Which one it is depends on the id of the puzzle, so a puzzle always asks the same. "Has just given a knight away" is said only where the last move has put it there.
- **The texts**, namespace `mistakes`, keep to two lines of the bubble at 360 px and three at 320 px in all three languages: a longer one makes the bubble grow and the board move. On white the figurines are darkened by `MoveWords onLight`: there are no black ones.

## As built: the puzzle of the day

One puzzle a day, the same for everybody, and a trail of hoofprints. The design, with what was measured, is `docs/superpowers/specs/2026-12-28-puzzle-of-the-day-design.md`.

- **The list**, `public/data/day/<n>.json`: 156 weeks from Monday 28 December 2026, four weeks a file, made by `scripts/build-day.mjs` from the table of Lichess (the one published on 1 December 2026 gives these files to the byte). The best puzzles come first; `ideaOf` names the course of the moves, and the same one does not come back within three weeks. A row is a row of the other puzzle files with the pieces of the position to solve behind it, for the home page. **A week that is out never changes:** the script only adds behind what is there, and `dayFiles.test.ts` holds a sum of the files that are out. More weeks: `node scripts/build-day.mjs --weeks <n>`, then `LIST_DAYS` in `src/lib/days.ts` and a line in `PUBLISHED` of that test; before 2029-12-23, for where the list begins again is reckoned from its length.
- **Days**, `src/lib/days.ts`: a day is the number of the date on the learner's calendar, never a time. `trailOf` reckons the trail each time anew; each week from Monday to Sunday has one day of rest, and today is not missed before it is over. It uses nothing from outside of itself, because the home page has its text in a script (below): keep it so.
- **What is kept**, `src/storage/days.ts`: `cl.days.v1` with `c` (first try, no hint), `s` (with help, on its day), `l` (later). The first entry of a date stays. In a backup it is `days`; a file without it leaves the days as they are.
- **The page**, `/puzzles/day/` (`DayPage.tsx`), is the puzzle screen with the source `day` in the trainer; `?date=` is an earlier day, `#days` the calendar. The trainer notes the day as soon as the solution has been played, also in another try. `recordDay` in `rating.ts` moves no rating and no row; `earnedChange` shows no change there, also not "0". `isOnTime` says that the puzzle was opened before its day was over: it is kept with the puzzle in the tab, so midnight costs nobody a day. But whether it still counts is decided when it is solved (`isLate`): a day later at the most. The page changes to a new day only when the learner comes back to it, and not while a puzzle is begun that still counts. **Within the page the address of today has no date** (`dayUrl(lang)`): with one it would open the same day tomorrow. The puzzle that is kept in the tab has a key of its own, so the ordinary one is still there afterwards. `Results` gets the `trail` in the place of the streak.
- **What Tai says**, `src/features/puzzles/day/words.ts`: asked before `statusText`, as for the own mistakes. What is found (days 1, 3, 7, 30, 100; `public/way/`) stands in the bubble where a new rank does; a rank goes first, and then the thing stands below the board alone. `wasShown` in the trainer is for the heading: nobody is told that they have found what they were shown. A puzzle that is opened again says just "Solved!". Where the queen is won for a rook the question names it (`dayTask`). A thing is found once, also on a second trail. That a trail is over is said only with the next print.
- **The home page**: `showToday` in `src/features/home/today.ts` puts today's puzzle on the board before anything is painted. `HeroBoard.astro` writes the text of the function into the page, so it may use nothing but its arguments (a test runs it from its text). No piece is seen until the file is there; without the file, or without scripts, Morphy's position stays with its answer. The board is one link and nothing moves on it, so no text there may ask for a move. The colours, pieces and coordinates of the settings are given to the board in the same function.
- **Links between pages of the puzzles:** `follow` leaves a link to another path to the browser.
- **Browser tests** set the clock of the page (`page.clock`). With it the page cannot see that it was loaded again (`performance` is replaced, too): use the change of the language where `hasReturned` matters.
- **No reminders, no count down, no word of loss.** Whoever adds a text keeps to that.

## As built: movement

What moves answers or explains something, and then rests. The rules: 120 to 300 ms for an answer, 0.6 s for a finished puzzle, 1.5 s for a new rank; `transform` and `opacity` only (the rating is the exception: it counts); nothing waits for a movement, and the next move overtakes it.

- **`play` (`src/ui/motion.ts`)** is the one way to move something by script. The page is drawn in its end state at once, and the animation shows only the way there (`fill` at the end is never needed, an interrupted one leaves nothing behind, a screen reader hears nothing of it). It plays nothing with "less motion" in the system, with `animation: 'off'` in the settings, or in a hidden tab. A component whose style sheet has an animation asks `useMoves()` and puts `data-still` on its root.
- **Tai:** `taiActs.ts` has the small things by the way (a blink, a breath, an ear), as plain frames by `data-part` of the drawing; `taiLife.ts` plays it and has one timer between two small things, none while Tai is out of view. A change of mood is drawn at once and moves nothing; the way to it is a reaction (next point), which begins with the pose of the mood before (`POSES` in `taiMoods.ts`, which `Tai.tsx` draws from as well, so that a new mood is one entry there). In an Astro page without React use `LivingTai.astro`; the scores of the reactions are not loaded with it (`Tai.tsx` hands them to `bringToLife`). A new small thing: a row in `ACTS` and a share in `nextAct`.
- **Tai notices** (`taiFeelings.ts`): what Tai does when something has happened, as scores: for each part, at which moment (ms) it is where. The places are absolute, so one reaction leads from any mood to any other. All but the lightest begin with noticing (`NOTICE`, 160 ms: in the first 70 the head comes up, ears and brows with it, the eyes grow wide; then Tai is still). A score only says what is otherwise. It has to be seen at 60 px, where a degree is nothing. At most 0.9 s, the alarm 1.2 s, and `taiFeelings.test.ts` holds every one to that and to the pose at its end. A feeling needs two ways at least (the alarm has four); `react` in `taiLife.ts` never takes the same one twice in a row (also not a Tai who is there anew with every answer: the last ones are kept for the page), nor one with the same `like`: that word is what the eye takes a way for (a hoof at the glasses, the head from side to side), and it counts across feelings. After the same feeling twice there is only a small sign of it.
- **Shut eyes** are lids at `SHUT` with the lashes on them (`lash`, which `reactionTakes` adds by itself): without the dark line they were two brown discs. Lids stay up while the eyes are arcs or shut tight. **The arm** is drawn twice: `arm` for the glasses and the chin, `bent` with the elbow at the side for the forehead, so that the sleeve rises from the shoulder at every `--seen`.
- **A reaction begins wherever Tai is.** A press starts the way back to rest, and mostly brings the next reaction with it: that one plays from the mood before, and what is left of the way back lies over it (`composite: 'add'`, 0.1 s). A new part that only moves belongs in `ALWAYS_SEEN` in `taiLife.ts`; the others fade out where they are.
- **The face stays longer than the movement:** what the learner sees while reading is the pose. So two errors in a row leave two different ones: `facesIn` in the review (by the order of the game, so that a move keeps its face), the count of answers in a lesson, the misses at one position of an opening. No smile beside a loss or a draw (`thinking`, `watching` and `sly` have one): `calm` has a level mouth.
- **Tai on another screen:** `<PeekingTai mood life={ref} />` stands behind the lower edge of its positioned parent, `--seen` px high (or plain `<Tai>`, which is given a height). What is below the edge is cut off by a box with `overflow: clip`: with `clip-path` it counted as something to scroll to in a dialog (`scrollsRoundTai` in `e2e/helpers.ts`). It draws the mood and moves nothing by itself; `useTaiMoment(ref, moment, places)` (`@/ui`) plays. A moment has a `key` (another key is another moment), a `feeling` or null, and `glances`, where the eyes go one after the other, counted from the moment. `isStep` is for things the learner goes through quickly: those that come within 220 ms of each other are only drawn, and the one they stay at is answered. What is there when the screen opens is no news. Any press brings Tai to rest in 0.1 s and is never held up. `<ComingTai mood feeling words />` is the whole of it for a Tai who comes with one thing to feel: an answer, a result. A screen that only finds out afterwards what has happened uses the lower half of the hook, `useAttention` (the puzzles). The function `useTaiMoment` returns lets Tai look at what the learner has just taken. `facesLeft` turns the drawing for a Tai who stands at the right of what is spoken of; the eyes reckon with it.
- **Tai in the review:** `feels.ts` decides, without the DOM, by whose move it was: the learner's error is felt with them (four kinds, four poses), one of the opponent is a chance, and where both sides are reviewed Tai looks on. The eyes follow the move, go to the words when the reaction is over, and once along the arrow of the better move. They stay off the better move and off the reply where the answer is kept back (`hidesBetter`) and before an open question (`isBeforeQuestion`); whoever adds a glance has to keep to that. Tai nods at some good moves only (`nodsIn`).
- **Where Tai stands there:** behind an edge, so that nothing has to make room and no text gets shorter. On a phone behind the buttons that step through the game, in the player's row, which is in view with the board (the card is not); on a computer behind the card, where the graph gives up 80 to 100 px; in a low window behind the same buttons, which are at the head of the panel there. `--seen` in `Report.module.css` is how much of Tai looks out, 77 % of the whole: with less the mouth is gone. In a low window it is 39 px, because the window ends right above the ears. The rating stands outside the name (`PlayerBar`), so that only the name is cut off beside Tai. The places beside the text were tried: at 320 and 667 px the longest Kazakh texts take a line more than the card has. `e2e/review.spec.ts` checks that Tai covers no control and no name.
- **Tai in the openings** (`features/openings/feels.ts`, `DrillTai.tsx`): behind the buttons, at the end of the line that says what is to be done now. That line is there anyway, so the words lose nothing; it keeps its place while the opponent moves, and the buttons with it. Only in windows under 620 px of height does the line go when there is nothing to do: there Tai stands over the end of the last line of the card, which keeps the place free, and is away where the text needs even that (about one card in ten; reckoned anew when the phone is turned). What a wrong move costs decides how it is felt, and a piece given for a pawn is felt as the piece, as the words have it. It stays felt as long as its words stand there. From memory the eyes never go to the move that is asked for (`feels.test.ts` goes through a line for that). Tai is glad at two right moves in five and at every one that was found after a mistake; with the opponent's answer 650 ms away only a nod has the time. `useAnswers.ts` lets the board answer as in the puzzles.
- **Tai in the lessons** (`features/learn/feels.ts`): comes with an answer, in its box, with the sign small on the sleeve and off the face, and goes with it. The two have the width the sign had, so no text gets a line longer. Nothing of Tai is there while a step is read.
- **Tai at the end of a game** (`features/play/feels.ts`): on the main button of the window with the result: joy, comfort, a shrug at a draw, regret at one where the learner was ahead by three pawns or more, a thought at a resignation. **During a game Tai is not there and must not be**, unless the learner has switched "Are you sure?" on (below): a face at a mistake is help that nobody asked for (`e2e/play.spec.ts`).
- **Tai in the puzzles:** the moods are those of `statusText.ts`; `feelingAt` in `moments.ts` says how Tai gets there: a second wrong move is not felt as the first, a hint is thought over, a long puzzle makes proud. The gem in the glasses stays with the brilliant moves of the review.
- **A new screen with Tai** gets a test with `underTai` (`e2e/helpers.ts`): no word, no control and no board under Tai, at every size, in Kazakh.
- **The board:** `src/ui/onBoard.ts` works on the board from outside, by `[data-square]`, `[data-tone]`, `[data-piece] > *` and the `role="group"` round the board. `@/board` knows nothing of it, so whoever changes these names changes it here too. `flash`, `shakeHead`, `tipKing` and `shine` wait until the piece has arrived.
- **Puzzles:** `moments.ts` says what has happened and where Tai looks, `useMoments.ts` answers on the board, `useBubble.ts` in the bubble (the new rank too), `useFigures.ts` in the figures; `WHEN` in `figures.ts` is their order, which begins when the board has answered. The rating stands in the page as the old number for the half second in which it counts: a browser test waits for it (`toHaveText`), a unit test switches the movement off.
- **Overtaking:** whoever moves something longer than an answer tells `untilOvertaken` (`src/ui/overtake.ts`) how it comes to its end; any press, a new try and the next puzzle call that. `hurry` in `motion.ts` plays the rest in 0.14 s.
- **The result is there with the move:** the trainer reckons the rating, the level and the rank from the profile it has, and the storage only corrects them (another tab). So the first thing Tai says about a solved puzzle is the right one. Only the line of the bubble whose words are new comes in.
- A wrong move in a puzzle shakes its head and stays, as before the movement: it is what the learner looks at, and a touch takes it back. In a lesson it goes back by itself.
- What it costs: each frame in which Tai moves is laid out anew, because the parts of an `svg` are not moved by the compositor (neither `will-change` nor `contain` changes that): about 1 ms a frame on a computer. That is most of the work the movement adds while puzzles are played.
- What can be pressed fades in and does not move, only the picture on it does (`Bar.module.css`): a button on its way is missed by a finger, and Playwright scrolls the page while it waits for it to stand still.
- Lessons: `useAnswers.ts`. The game against the computer: `answerMate` in `GameScreen.tsx`.

## As built: are you sure

`Settings.asksSure`, off at first: after a gross mistake against the computer Tai asks «Точно?» and offers the move back. The rules and the reasons for them are in `docs/superpowers/specs/2026-12-27-are-you-sure-design.md`, the texts and the test positions in the material beside it.

- **Who does what.** `src/review/danger.ts` says what is wrong with a move (`judge`, `stalemateBy`), without the page; it is loaded with `import()` by whoever has the switch on, and `dangers.ts` has the types that the page needs from the start. `features/play/sure.ts` says how often Tai asks, what the pieces can do meanwhile and what is kept, all without React. `looks.ts` asks the engine once for each position. `useSure.ts` holds the game while a move is judged and while the question is open. `SpeakingTai.tsx` draws it, `useSureKeys.ts` has Escape and the focus. The sentences are in `src/i18n/*/sureSpeech.ts`, which only the play page loads (as the review alone loads `explain.ts`); the name of the switch, the buttons and what is said after a game are in the namespace `sure`.
- **The game is held, not stopped.** `isHeld` is worked out while rendering, from the move the game stands at: there is no moment in which the computer is asked, or a stalemate saved, before the verdict. A move is let go (`released`) when nothing is asked, when 600 ms are over (`PATIENCE`, counted from when the engine has started, since the computer has to wait for that too), when the engine or the rules fail, and when the switch is turned. Whoever adds an end of the game asks `outcome` and not `outcomeOf`.
- **No reply comes later for it:** the half second of the computer begins with the learner's move. Measured in the finished page over 12 to 30 moves a level: the median reply is the same with and without the switch at levels 1 to 6 (0.50 and 0.51 s), 40 ms later at level 7.
- **What is kept.** The game in progress has `asked` (all questions, with what is needed not to ask the same again) and `open` (the question on the screen): so a reload and a second tab show the same question without the engine. A finished game has `meta.sure` with `{ ply, uci, kind, back }` for each and the PGN tag `Assistance`. Both only where Tai has asked; a game without questions is written as before.
- **Where it stands.** The answers have the box of the status to themselves, Tai looks out from behind it, and the words take the row above: the player's bar on a phone, the heading on a computer (two lines high while the switch is on), the computer's bar in a low window, where `SpeakingTai` is in the slot `above`, because the panel cuts off what leaves it. That row is made see-through and not taken away: it keeps its height and its words for a screen reader. `e2e/sure.spec.ts` compares every box with and without the question and measures every text in the three languages: a new one has to fit into two lines, three at 320 px.
- **The pieces answer too.** `dests` of the board is given: the moves from before the move, with the piece picked up where it stands now. A new queen and a king that has castled only go back. No other piece goes to where the asked one stands: a press there picks it up, and the board draws no ring round the learner's own piece.
- **A piece that hangs is enough.** Whether the review would call the move a loss depends on which reply the engine likes best at that moment (a check first, a better capture that was missed). So where counting on the square says that a piece is lost and the review's facts do not, one more look says whether the capture wins and nothing comes back for it (`winsAsWell`, `lostIn`; what the learner could have taken before the move does not count as coming back). Of the beginners' moves that lose a piece about 1 in 120 is passed over now; it was 1 in 23.
- **What is said follows `loss`.** Only a piece that nothing defends is answered with "protect it". Where a cheaper piece takes, or too few defend, the question, the reason and the advice speak of that. For each there are two or three sentences, and they take turns by `turnOf`, the number of questions of that kind before.
- **After taking back** the advice stays until the next move is judged. Praise only where nothing of the learner's is lost (`Verdict.good`): the best move there is may leave a piece hanging, and then Tai says that ("least") or nothing. The word stays 1.8 s, longer than the reply takes; that it was the last question is owed until it is said (`owesLast`), whichever way the fifth was answered. A move that was left and is taken back after the reply counts as taken back. The same move in the same position is never asked about again: a test that takes back and repeats it waits for nothing.
- **Tai gives nothing away:** the eyes go along the learner's own move and to the words. Only "Why?" shows the arrow, and then Tai looks along it (`feltAsking`).
- **Before a game** there are two switches now, and Start stays at the foot of the window on a phone. In a low window (up to 760 px) everything is a little closer, so that the switch is seen without scrolling, and what goes on under Start fades out. What the Tab key comes to keeps clear of Start (`scroll-margin-bottom`: raise it with the height of the button).
- **No engine:** when it does not start while a move is judged, the computer's move is not waited for again; the game says at once that the computer does not answer (`onNoEngine`). A browser test that needs a verdict on a busy machine lengthens the 600 ms (`patient` in `e2e/sure.spec.ts`).

## Review Focus

1. **Non-root base path.** Under `/chess_learn/`, the engine worker, its `.wasm`, piece images, fonts and data files must all load. Tests: Task 1 smoke test, Task 5 engine page test, Task 6 piece-image test, all run under the base path.
2. **Storage unavailable** (private window, blocked, quota). Settings and saved data must fall back to memory without throwing. Tests: Task 3.
3. **Touch input.** Tap-to-move must work on a phone-sized viewport, and dragging a piece must not scroll the page. Tests: Task 6 mobile project.
4. **Engine edge cases.** A position with no legal moves answers `bestmove (none)` and must resolve; aborting mid-search must not leak that search's lines into the next one. Tests: Task 5.
5. **Russian plurals and missing strings.** `plural('ru', n, …)` for 1, 2, 5, 11, 21, 22, 25, 101; a Russian dictionary missing a key must fail type checking. Tests: Task 2.

---

### Task 1: Scaffold and tooling

> **Done** (commits `48b8d0a`…`43a6f92`). As built it also has `@eslint/js` and `globals` (needed by ESLint 10), `vitest.setup.ts`, `.gitattributes`, `public/engine/package.json` (`{"type": "commonjs"}`) and `vite.preview.strictPort` in `astro.config.mjs`.

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `vitest.engine.config.ts`, `playwright.config.ts`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.gitignore`, `LICENSE`, `THIRD_PARTY_NOTICES.md`
- Create: `src/env.d.ts`, `src/site.config.ts`, `src/i18n/config.ts`, `src/lib/paths.ts`, `src/pages/index.astro` (temporary one-line page)
- Create: `public/engine/stockfish-19-lite-single.js`, `public/engine/stockfish-19-lite-single.wasm`, `public/engine/Copying.txt`, `public/engine/README.md`, `scripts/vendor-engine.mjs`
- Create: `.github/workflows/ci.yml`
- Test: `src/lib/paths.test.ts`, `e2e/smoke.spec.ts`

**Interfaces:**
- Produces:

```ts
// src/site.config.ts
export const SITE = { name: 'Chess Learn', repoUrl: 'https://github.com/a169n/chess_learn' } as const;

// src/i18n/config.ts
export const LOCALES = ['en', 'ru'] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = 'en';
export function isLang(value: unknown): value is Lang;

// src/lib/paths.ts
export function joinBase(base: string, path: string): string;     // pure; tolerates missing or doubled slashes
export const BASE: string;                                        // import.meta.env.BASE_URL, always ending in '/'
export function withBase(path: string): string;                   // asset URL: withBase('engine/x.wasm')
export function localePath(lang: Lang, path?: string): string;    // page URL, always ends in '/'
export function switchLang(pathname: string, to: Lang): string;   // same page in the other language
```

- npm scripts: `dev`, `build`, `preview`, `check` (`astro check`), `lint` (`eslint . && prettier --check .`), `format`, `test` (`vitest run`), `test:engine` (`vitest run --config vitest.engine.config.ts`), `test:e2e` (`playwright test`), `verify` (`lint`, `check`, `test`, `build` in that order).
- `astro.config.mjs`: `site: process.env.SITE_URL ?? 'https://a169n.github.io'`, `base: process.env.BASE_PATH ?? '/'`, `trailingSlash: 'always'`, `output: 'static'`, React integration.
- `vitest.config.ts`: environment `happy-dom`, includes `src/**/*.test.{ts,tsx}`, excludes `**/*.engine.test.ts`, `.worktrees/**`, `e2e/**`. `vitest.engine.config.ts`: environment `node`, includes only `src/**/*.engine.test.ts`, timeout 60 s.
- `playwright.config.ts`: `testDir: 'e2e'`; port from `E2E_PORT` (default 4321); `webServer.command` builds with `BASE_PATH=/chess_learn/` then runs `astro preview` on that port; `use.baseURL = http://localhost:<port>/chess_learn/`; projects `desktop` (1280×800 Chromium) and `mobile` (`devices['Pixel 7']`); `trace: 'off'`; `reuseExistingServer: !process.env.CI`.
- `.gitignore`, ESLint, Prettier and `tsconfig.json` all ignore `node_modules`, `dist`, `.astro`, `.worktrees`, `playwright-report`, `test-results`.
- `LICENSE`: MIT, "Copyright (c) 2026 Chess Learn contributors".

- [ ] **Step 1: Initialise the project and install every dependency**

Runtime: `astro@7.5.3 @astrojs/react@7.1.11 @astrojs/sitemap react@19.3.1 react-dom@19.3.1 react-chessboard@5.12.4 chess.js@1.4.0 idb@8.0.4 lucide-react @fontsource-variable/inter@6.0.0`.
Dev: `typescript@6.0.3 @astrojs/check vitest@5.1.2 happy-dom @testing-library/react @testing-library/user-event @testing-library/jest-dom fake-indexeddb @playwright/test@1.63.0 eslint typescript-eslint eslint-plugin-react-hooks eslint-plugin-astro prettier prettier-plugin-astro @types/react @types/react-dom @types/node`.
Where Astro 7 configuration differs from what you expect, read its docs at `https://raw.githubusercontent.com/withastro/docs/main/src/content/docs/en/` rather than guessing.

- [ ] **Step 2: Write the failing path tests** in `src/lib/paths.test.ts`

```ts
expect(joinBase('/', 'engine/x.wasm')).toBe('/engine/x.wasm');
expect(joinBase('/chess_learn/', '/engine/x.wasm')).toBe('/chess_learn/engine/x.wasm');
expect(joinBase('/chess_learn', 'ru/learn/')).toBe('/chess_learn/ru/learn/');
expect(localePath('ru', 'learn')).toBe('/ru/learn/');          // BASE is '/' under Vitest
expect(localePath('en')).toBe('/en/');
expect(switchLang('/en/learn/the-rook/', 'ru')).toBe('/ru/learn/the-rook/');
expect(isLang('ru')).toBe(true);
expect(isLang('de')).toBe(false);
```

- [ ] **Step 3: Run `npm test`, see it fail, implement `paths.ts` and `config.ts`, run again, see it pass.**

- [ ] **Step 4: Vendor the engine.** `scripts/vendor-engine.mjs` runs `npm pack stockfish@19.0.2` in a temporary directory and copies `bin/stockfish-19-lite-single.js`, `bin/stockfish-19-lite-single.wasm` and `Copying.txt` into `public/engine/`. Run it once and commit the files. `public/engine/README.md` states: Stockfish 19 lite single-threaded from npm `stockfish` 19.0.2, unmodified, GPL-3.0, source at `https://github.com/nmrugg/stockfish.js/tree/v19.0.2` and `https://github.com/official-stockfish/Stockfish`, with the SHA-256 of both files. `THIRD_PARTY_NOTICES.md` repeats this.

- [ ] **Step 5: Write `e2e/smoke.spec.ts`**

```ts
test('home page is served under the base path', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', /en|ru/);
});
test('engine files are served with the right type', async ({ request }) => {
  const wasm = await request.get('./engine/stockfish-19-lite-single.wasm');
  expect(wasm.status()).toBe(200);
  expect(wasm.headers()['content-type']).toContain('application/wasm');
});
```

- [ ] **Step 6: Run `npm run verify` and `npm run test:e2e`. Both must pass.**

- [ ] **Step 7: Write `.github/workflows/ci.yml`**: on push and pull request; Node 22 with npm cache; `npm ci`; `npm run verify`; `npx playwright install --with-deps chromium`; `npm run test:e2e`.

- [ ] **Step 8: Commit.**

---

### Task 2: Site shell: tokens, layout, languages, UI kit

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/i18n/index.ts`, `src/i18n/react.tsx`, and for each of `en` and `ru`: `index.ts`, `common.ts`, `home.ts`, `board.ts`, `settings.ts`, `play.ts`, `analysis.ts`, `review.ts`, `puzzles.ts`, `learn.ts`, `about.ts`, `explain.ts`
- Create: `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/LangSwitch.astro`, `src/components/Logo.astro`
- Modify: `src/pages/index.astro` (language chooser). Create: `src/pages/404.astro`, `src/pages/[lang]/index.astro` (placeholder home)
- Modify: `THIRD_PARTY_NOTICES.md` (add Inter: Copyright 2020 The Inter Project Authors, SIL Open Font License 1.1)
- Create: `src/ui/` with `Button`, `IconButton`, `Card`, `Tabs`, `Modal`, `Toggle`, `Select`, `Slider`, `ProgressBar`, `Spinner`, `Badge`, `Toast` (`.tsx` + `.module.css`), `AppShell.tsx`, `index.ts`
- Test: `src/i18n/index.test.ts`, `src/ui/ui.test.tsx`, `e2e/shell.spec.ts`

**Interfaces:**
- Consumes: `Lang`, `LOCALES`, `localePath`, `switchLang`, `withBase`, `SITE` (Task 1).
- Produces:

```ts
// src/i18n/index.ts
export type Dict = typeof en;                       // en = { common, home, board, settings, play, analysis, review, puzzles, learn, about, explain }
export function getDict(lang: Lang): Dict;
export interface PluralForms { one: string; few?: string; many?: string; other: string }
export function plural(lang: Lang, n: number, forms: PluralForms): string;   // Intl.PluralRules; falls back to `other`

// src/i18n/react.tsx
export function I18nProvider(props: { lang: Lang; children: ReactNode }): JSX.Element;
export function useI18n(): { lang: Lang; t: Dict };

// src/ui/index.ts
export function Button(props: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: ReactNode; fullWidth?: boolean }): JSX.Element;
export function IconButton(props: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }): JSX.Element;   // label becomes aria-label and title
export function Card(props: { title?: ReactNode; actions?: ReactNode; padded?: boolean; children: ReactNode }): JSX.Element;
export function Tabs(props: { tabs: { id: string; label: ReactNode }[]; active: string; onChange: (id: string) => void }): JSX.Element;
export function Modal(props: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; actions?: ReactNode }): JSX.Element | null;   // Escape closes; focus moves in
export function Toggle(props: { checked: boolean; onChange: (value: boolean) => void; label: ReactNode }): JSX.Element;
export function Select<T extends string>(props: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; label?: ReactNode }): JSX.Element;
export function Slider(props: { value: number; min: number; max: number; step?: number; onChange: (value: number) => void; label?: ReactNode }): JSX.Element;
export function ProgressBar(props: { value: number; label?: string }): JSX.Element;      // value 0..1
export function Spinner(props: { size?: number; label?: string }): JSX.Element;
export function Badge(props: { tone?: 'neutral' | 'ok' | 'warn' | 'danger' | 'info'; children: ReactNode }): JSX.Element;
export function useToast(): { show: (message: string, kind?: 'info' | 'success' | 'error') => void };
export function AppShell(props: { lang: Lang; children: ReactNode }): JSX.Element;       // I18nProvider + toasts; every page component is wrapped in it
```

- Dictionary rule: each English namespace file exports one object (`export const common = {…}`); the Russian file is typed against it (`export const common: typeof enCommon = {…}`). Values are strings, or functions for numbers and plurals. `common` holds the site name, navigation labels (Learn, Puzzles, Play, Review, Analysis, Settings, About) and generic buttons (Next, Back, Close, Cancel, Retry, Hint, Solution, Continue, Loading…, Something went wrong). Namespaces owned by later work (`board`, `settings`, `play`, `analysis`, `review`, `puzzles`, `learn`, `about`, `explain`) are created as empty objects so later tasks only edit their own files.
- `BaseLayout.astro` props: `lang: Lang`, `title: string`, `description: string`, `path: string` (page path without language, for the language switch and `hreflang`), `noindex?: boolean`. It sets `<html lang>`, a canonical link, `hreflang` links for `en`, `ru` and `x-default`, loads Inter from `@fontsource-variable/inter` and `global.css`, and renders header, `<main>`, footer.
- `/` (`src/pages/index.astro`): an inline script redirects to the language saved under `localStorage['cl.lang']`, else to `ru` when `navigator.language` starts with `ru`, else `en`; without scripts it shows two plain links. The language switch saves the choice to `cl.lang`.
- Header: logo, the five section links, language switch, settings link. The language switch is a link whose text is the other language's own name (`English` or `Русский`). Below 900 px the links move into a scrollable row or menu; nothing overflows at 360 px.

- [ ] **Step 1: Write the failing dictionary tests** in `src/i18n/index.test.ts`

```ts
const forms = { one: 'ход', few: 'хода', many: 'ходов', other: 'хода' };
for (const [n, word] of [[1, 'ход'], [2, 'хода'], [5, 'ходов'], [11, 'ходов'], [21, 'ход'], [22, 'хода'], [25, 'ходов'], [101, 'ход']] as const)
  expect(plural('ru', n, forms)).toBe(word);
expect(plural('en', 1, { one: 'move', other: 'moves' })).toBe('move');
expect(plural('en', 2, { one: 'move', other: 'moves' })).toBe('moves');
expect(getDict('ru').common.nav.learn).not.toBe(getDict('en').common.nav.learn);
// every leaf in ru exists in en and the reverse (walk both objects and compare key paths)
```

- [ ] **Step 2: Run, fail, implement `src/i18n/`, run, pass.** A missing Russian key must also fail `npm run check`.

- [ ] **Step 3: Write `tokens.css` and `global.css`** with the tokens from spec section 8 verbatim, a CSS reset, base typography, `:focus-visible` outline in `--accent`, and `prefers-reduced-motion` support.

- [ ] **Step 4: Write failing UI tests** in `src/ui/ui.test.tsx`: `Button` renders its label and fires `onClick`; `IconButton` exposes its `label` as accessible name; `Modal` renders nothing when closed, renders a `dialog` role when open and calls `onClose` on Escape; `Toggle` reports the new value; `Tabs` marks the active tab with `aria-selected`; `Select` reports the chosen value; `ProgressBar` exposes `aria-valuenow`.

- [ ] **Step 5: Implement the UI kit until the tests pass.**

- [ ] **Step 6: Build the layout, header, footer, language switch, chooser page, 404 page and placeholder home.**

- [ ] **Step 7: Write `e2e/shell.spec.ts`**

```ts
test('root redirects to a language', async ({ page }) => { await page.goto('./'); await expect(page).toHaveURL(/\/chess_learn\/(en|ru)\/$/); });
test('language switch keeps the page', async ({ page }) => {
  await page.goto('./en/'); await page.getByRole('link', { name: 'Русский' }).click();
  await expect(page).toHaveURL(/\/chess_learn\/ru\/$/); await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});
test('pages declare both languages', async ({ page }) => {
  await page.goto('./en/');
  await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute('href', /\/chess_learn\/ru\/$/);
});
test('nothing overflows on a phone', async ({ page }) => {      // mobile project
  await page.goto('./ru/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
```

- [ ] **Step 8: Run `npm run verify` and `npm run test:e2e`; commit.**

---

### Task 3: Storage: settings and saved data

**Files:**
- Create: `src/storage/settings.ts`, `src/storage/db.ts`, `src/storage/backup.ts`, `src/storage/index.ts`
- Test: `src/storage/settings.test.ts`, `src/storage/db.test.ts`, `src/storage/backup.test.ts`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces:

```ts
// src/storage/settings.ts
export interface Settings {
  boardTheme: 'green' | 'brown' | 'blue' | 'grey';
  pieceSet: 'kaneo' | 'classic';
  showCoordinates: boolean;
  showLegalMoves: boolean;
  animation: 'off' | 'fast' | 'normal' | 'slow';      // 0, 120, 200, 350 ms
  sound: boolean;
  volume: number;                                       // 0..1
  notation: 'figurine' | 'latin' | 'russian';
  autoQueen: boolean;
  reviewDepth: 'fast' | 'standard' | 'deep';           // 10, 14, 18
  analysisLines: 1 | 2 | 3;
}
export const DEFAULT_SETTINGS: Settings;               // green, kaneo, true, true, 'normal', true, 0.6, 'figurine', false, 'standard', 1
export const ANIMATION_MS: Record<Settings['animation'], number>;
export const REVIEW_DEPTH: Record<Settings['reviewDepth'], number>;
export function getSettings(): Settings;
export function updateSettings(patch: Partial<Settings>): void;
export function subscribeSettings(listener: () => void): () => void;
export function useSettings(): [Settings, (patch: Partial<Settings>) => void];   // useSyncExternalStore; no provider needed

// src/storage/db.ts
export interface LessonProgress { lessonId: string; stepIndex: number; completed: boolean; mistakes: number; updatedAt: number }
export interface PuzzleProfile { rating: number; solved: number; failed: number; streak: number; bestStreak: number }
export interface PuzzleAttempt { puzzleId: string; solved: boolean; ratingAfter: number; at: number }
export interface StoredGame { id: string; pgn: string; white: string; black: string; result: string; source: 'play' | 'pgn' | 'lichess' | 'chesscom'; createdAt: number; meta?: Record<string, unknown> }
export interface StoredReview { key: string; depth: number; data: unknown; createdAt: number }
export const DEFAULT_PUZZLE_PROFILE: PuzzleProfile;    // rating 800, zeros
export const db: {
  lessons: { get(id: string): Promise<LessonProgress | undefined>; all(): Promise<LessonProgress[]>; put(p: LessonProgress): Promise<void> };
  puzzles: { profile(): Promise<PuzzleProfile>; saveProfile(p: PuzzleProfile): Promise<void>; attempt(id: string): Promise<PuzzleAttempt | undefined>; putAttempt(a: PuzzleAttempt): Promise<void>; attemptedIds(): Promise<Set<string>> };
  games: { get(id: string): Promise<StoredGame | undefined>; list(): Promise<StoredGame[]>; put(g: StoredGame): Promise<void>; remove(id: string): Promise<void> };   // list is newest first
  reviews: { get(key: string): Promise<StoredReview | undefined>; put(r: StoredReview): Promise<void> };
  clear(): Promise<void>;
};

// src/storage/backup.ts
export interface Backup { app: 'chess-learn'; version: 1; exportedAt: number; settings: Settings; lessons: LessonProgress[]; puzzleProfile: PuzzleProfile; puzzleAttempts: PuzzleAttempt[]; games: StoredGame[] }
export function exportBackup(): Promise<Backup>;
export function importBackup(data: unknown): Promise<{ ok: true } | { ok: false; error: 'invalid' }>;   // validates shape; replaces saved data
```

- Settings are stored as JSON under `localStorage['cl.settings.v1']`; unknown keys are dropped and missing or invalid values take the default. A `storage` event from another tab refreshes subscribers.
- IndexedDB database `chess-learn`, version 1, stores `lessons`, `puzzleProfile`, `puzzleAttempts`, `games`, `reviews`. When IndexedDB or `localStorage` is missing or throws, the same API works from memory for the life of the page.

- [ ] **Step 1: Write failing tests.** Settings: defaults when storage is empty; a patch persists and notifies subscribers; corrupt JSON yields defaults; an out-of-range `volume` or unknown `boardTheme` in storage falls back to the default for that key only; with `localStorage.setItem` throwing, `updateSettings` still updates what `getSettings` returns. Database (with `fake-indexeddb/auto`): each store round-trips; `games.list()` is newest first; `puzzles.profile()` returns `DEFAULT_PUZZLE_PROFILE` before anything is saved; `attemptedIds()` returns every saved id; with `indexedDB` undefined every method still works from memory. Backup: export then `db.clear()` then import restores everything; `importBackup({})` returns `{ ok: false, error: 'invalid' }` and changes nothing.

- [ ] **Step 2: Run, fail, implement, run, pass.**

- [ ] **Step 3: Run `npm run verify`; commit.**

---

### Task 4: Chess core

**Files:**
- Create: `src/chess/types.ts`, `src/chess/rules.ts`, `src/chess/tree.ts`, `src/chess/notation.ts`, `src/chess/pgn.ts`, `src/chess/material.ts`, `src/chess/labels.ts`, `src/chess/openings.ts`, `src/chess/index.ts`
- Create: `scripts/build-openings.mjs`, `public/data/openings.json`
- Test: one `*.test.ts` per module

**Interfaces:**
- Consumes: `withBase` (Task 1).
- Produces:

```ts
// types.ts
export type Square = string;                           // 'a1'..'h8'
export type Color = 'w' | 'b';
export type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export interface MoveInput { from: Square; to: Square; promotion?: PieceSymbol }
export interface MoveResult { fen: string; san: string; uci: string; from: Square; to: Square; piece: PieceSymbol; color: Color; captured?: PieceSymbol; promotion?: PieceSymbol; isCapture: boolean; isCastle: boolean; isEnPassant: boolean; isCheck: boolean; isCheckmate: boolean }

// rules.ts
export const START_FEN: string;
export function validateFen(fen: string): { ok: true } | { ok: false; error: string };
export function legalDests(fen: string): Map<Square, Square[]>;
export function isPromotion(fen: string, from: Square, to: Square): boolean;   // the piece on `from` is a pawn and `to` is its last rank; legality is not checked
export function applyMove(fen: string, move: MoveInput | string): MoveResult | null;   // string is SAN or UCI; null when illegal
export function turnOf(fen: string): Color;
export function pieceAt(fen: string, square: Square): { type: PieceSymbol; color: Color } | null;
export function kingSquare(fen: string, color: Color): Square | null;
export interface PositionStatus { turn: Color; inCheck: boolean; checkSquare: Square | null; isCheckmate: boolean; isStalemate: boolean; isInsufficientMaterial: boolean; legalMoveCount: number }
export function positionStatus(fen: string): PositionStatus;
export function attackers(fen: string, square: Square, by: Color): Square[];

// tree.ts
export interface TreeNode { id: string; parentId: string | null; children: string[]; ply: number; fen: string; move: MoveResult | null; comment?: string }
export class GameTree {
  static fromFen(fen?: string): GameTree;
  static fromPgn(pgn: string): GameTree;               // main line and headers; throws Error('invalid-pgn')
  readonly rootId: string;
  headers: Record<string, string>;
  get(id: string): TreeNode;
  addMove(parentId: string, move: MoveInput | string): TreeNode | null;   // an existing child with the same move is returned, not duplicated
  mainline(): TreeNode[];                              // without the root
  pathTo(id: string): TreeNode[];                      // root excluded, ending at id
  isOnMainline(id: string): boolean;
  remove(id: string): void;                            // removes the node and its subtree
  drawByRule(id: string): 'threefold' | 'fifty-move' | null;
  toPgn(): string;                                     // headers, main line, result
}

// notation.ts
export type NotationStyle = 'figurine' | 'latin' | 'russian';
export function formatSan(san: string, style: NotationStyle): string;
export function sanPiece(san: string): PieceSymbol | null;       // piece that moves, for drawing an icon; null for pawns and castling
export function moveNumberLabel(ply: number): string;            // ply 1 → '1.', ply 2 → '1…'

// pgn.ts
export function splitPgn(text: string): string[];                // one string per game
export interface ParsedGame { headers: Record<string, string>; startFen: string; moves: MoveResult[]; result: string }
export function parseGame(pgn: string): ParsedGame | null;

// material.ts
export const PIECE_VALUE: Record<PieceSymbol, number>;           // p 1, n 3, b 3, r 5, q 9, k 0
export function materialBalance(fen: string): number;            // white minus black

// labels.ts
export type Label = 'superb' | 'strong' | 'best' | 'excellent' | 'good' | 'theory' | 'forced' | 'inaccuracy' | 'mistake' | 'blunder' | 'missed';
export const LABELS: Record<Label, { glyph: string; color: string; isError: boolean }>;   // glyphs and colours from the spec table

// openings.ts
export interface OpeningsData { names: Record<string, [eco: string, name: string]>; book: number[] }
export function epdOf(fen: string): string;                      // first four FEN fields
export function hashEpd(epd: string): number;                    // FNV-1a, 32-bit unsigned
export class OpeningBook {
  constructor(data: OpeningsData);
  nameAt(fen: string): { eco: string; name: string } | null;
  isBook(fen: string): boolean;
  lastNamed(fens: string[]): { eco: string; name: string; ply: number } | null;
}
export function loadOpeningBook(): Promise<OpeningBook>;         // fetches withBase('data/openings.json') once
```

- Positions that are not legal chess positions must not break anything (lessons use drills without kings, such as `8/8/8/8/3R4/8/8/8 w - - 0 1`). `validateFen` reports them as not ok. `pieceAt`, `turnOf`, `isPromotion` and `materialBalance` read the FEN text and work on them; a FEN given as its first field alone is read as White to move. `legalDests` returns an empty map, `applyMove` returns `null`, `kingSquare` returns `null`, and `positionStatus` returns the turn with `inCheck: false`, `checkSquare: null`, every flag false and `legalMoveCount: 0`. None of these functions throws on any string.
- `formatSan` rules: `figurine` replaces the piece letter with ♔♕♖♗♘; `latin` returns the SAN unchanged; `russian` uses Кр, Ф, Л, С, К, writes captures with `:` and castling as `0-0` and `0-0-0`. Check `+`, mate `#` and promotion suffixes stay, with the promoted piece letter translated.
- `scripts/build-openings.mjs` downloads `a.tsv`…`e.tsv` from `https://raw.githubusercontent.com/lichess-org/chess-openings/master/`, replays each line with chess.js, and writes `names` (EPD of each line's final position → ECO and name) and `book` (sorted hashes of every position on every line). Run it and commit `public/data/openings.json`. Add the data set to `THIRD_PARTY_NOTICES.md` (CC0).

- [ ] **Step 1: Write failing tests.** At minimum:

```ts
// rules
expect(legalDests(START_FEN).get('e2')).toEqual(['e3', 'e4']);
expect([...legalDests(START_FEN).values()].flat()).toHaveLength(20);
expect(applyMove(START_FEN, 'e4')?.uci).toBe('e2e4');
expect(applyMove(START_FEN, 'e2e4')?.san).toBe('e4');
expect(applyMove(START_FEN, { from: 'e2', to: 'e5' })).toBeNull();
const ep = 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3';
expect(applyMove(ep, 'exf6')?.isEnPassant).toBe(true);
const promo = '8/P7/8/8/8/8/8/k6K w - - 0 1';
expect(isPromotion(promo, 'a7', 'a8')).toBe(true);
expect(applyMove(promo, { from: 'a7', to: 'a8', promotion: 'n' })?.san).toBe('a8=N');
expect(positionStatus('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3').isCheckmate).toBe(true);
expect(positionStatus('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').isStalemate).toBe(true);
expect(positionStatus('8/8/8/8/8/8/8/k6K w - - 0 1').isInsufficientMaterial).toBe(true);
expect(validateFen('not a fen').ok).toBe(false);
const drill = '8/8/8/8/3R4/8/8/8 w - - 0 1';                    // no kings: not a legal position
expect(validateFen(drill).ok).toBe(false);
expect(pieceAt(drill, 'd4')).toEqual({ type: 'r', color: 'w' });
expect(legalDests(drill).size).toBe(0);
expect(applyMove(drill, 'Rd5')).toBeNull();
expect(positionStatus(drill)).toMatchObject({ turn: 'w', inCheck: false, checkSquare: null, legalMoveCount: 0 });
expect(kingSquare(drill, 'w')).toBeNull();
expect(isPromotion('8/P7/8/8/8/8/8/8', 'a7', 'a8')).toBe(true);
expect(() => positionStatus('not a fen')).not.toThrow();
// notation
expect(formatSan('Nf3', 'figurine')).toBe('♘f3');
expect(formatSan('Nf3', 'russian')).toBe('Кf3');
expect(formatSan('Kxe2', 'russian')).toBe('Кр:e2');
expect(formatSan('Qxe5+', 'russian')).toBe('Ф:e5+');
expect(formatSan('O-O-O', 'russian')).toBe('0-0-0');
expect(formatSan('e8=Q#', 'russian')).toBe('e8=Ф#');
expect(formatSan('exd5', 'russian')).toBe('e:d5');
expect(moveNumberLabel(1)).toBe('1.');
expect(moveNumberLabel(2)).toBe('1…');
// tree
const t = GameTree.fromFen();
const e4 = t.addMove(t.rootId, 'e4')!; const e5 = t.addMove(e4.id, 'e5')!; const c5 = t.addMove(e4.id, 'c5')!;
expect(t.mainline().map((n) => n.move!.san)).toEqual(['e4', 'e5']);
expect(t.isOnMainline(c5.id)).toBe(false);
expect(t.addMove(e4.id, 'e5')!.id).toBe(e5.id);
expect(GameTree.fromPgn(t.toPgn()).mainline().map((n) => n.move!.san)).toEqual(['e4', 'e5']);
expect(() => GameTree.fromPgn('1. e4 e9')).toThrow('invalid-pgn');
// threefold: Nf3 Nf6 Ng1 Ng8 twice from the start gives drawByRule(...) === 'threefold'
// pgn: splitPgn of two concatenated games returns 2; parseGame keeps the Result header and a custom FEN start
// material: materialBalance(START_FEN) === 0; a position missing the black queen gives 9
// openings: after 1.e4 e5 2.Nf3 Nc6 3.Bb5, nameAt(...).name starts with 'Ruy Lopez'; isBook(START_FEN) after 1.e4 is true; a random middlegame FEN is not book
// labels: LABELS.blunder.glyph === '??'; LABELS.blunder.isError; !LABELS.best.isError
```

- [ ] **Step 2: Run, fail, implement on chess.js, run, pass.**

- [ ] **Step 3: Build the openings data, add its tests, run `npm run verify`, commit.**

---

### Task 5: Engine

**Files:**
- Create: `src/engine/uci.ts`, `src/engine/score.ts`, `src/engine/transport.ts`, `src/engine/engine.ts`, `src/engine/pool.ts`, `src/engine/useAnalysis.ts`, `src/engine/index.ts`, `src/engine/testing.ts` (fake transport and Node transport for tests)
- Create: `src/pages/[lang]/dev/engine.astro`, `src/features/dev/EngineDemo.tsx`
- Modify: `.github/workflows/ci.yml` (add a step `npm run test:engine` after the verify step, in the same commit as the first `*.engine.test.ts`)
- Test: `src/engine/uci.test.ts`, `src/engine/score.test.ts`, `src/engine/engine.test.ts`, `src/engine/pool.test.ts`, `src/engine/useAnalysis.test.tsx`, `src/engine/engine.engine.test.ts`, `e2e/engine.spec.ts`

**Interfaces:**
- Consumes: `withBase` (Task 1). Uses its own `Color` alias `'w' | 'b'` so it does not depend on Task 4.
- Produces:

```ts
// uci.ts
export type Score = { type: 'cp'; value: number } | { type: 'mate'; value: number };   // from the side to move, as UCI reports it
export interface InfoLine { depth: number; multipv: number; score: Score; pv: string[]; nodes?: number; nps?: number }
export function parseInfo(line: string): InfoLine | null;       // null for lines without both a score and a pv
export function parseBestMove(line: string): { bestmove: string | null } | null;   // 'bestmove (none)' → { bestmove: null }

// score.ts
export function toWhite(score: Score, turn: 'w' | 'b'): Score;
export function winPercent(cp: number): number;                  // 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1), cp clamped to ±1000
export function scoreWinPercent(whiteScore: Score): number;      // mate for White → 100, for Black → 0
export function moveAccuracy(winBefore: number, winAfter: number): number;   // 103.1668100711649 * exp(-0.04354415386753951 * loss) - 3.166924740191411, clamped 0..100; loss ≤ 0 → 100
export function formatScore(whiteScore: Score): string;          // '+1.3', '-0.4', '0.0', 'M3', '-M2'

// transport.ts
export interface EngineTransport { send(command: string): void; onLine(listener: (line: string) => void): void; terminate(): void }
export function createWorkerTransport(url?: string): EngineTransport;   // default withBase('engine/stockfish-19-lite-single.js')

// engine.ts
export interface SearchLimits { depth?: number; nodes?: number; movetime?: number }
export interface AnalyseOptions extends SearchLimits { multipv?: number; onInfo?: (lines: InfoLine[]) => void; signal?: AbortSignal }
export interface AnalysisResult { fen: string; lines: InfoLine[]; bestmove: string | null; depth: number }   // lines sorted by multipv, scores from White's side
export class Engine {
  static create(options?: { transport?: EngineTransport }): Promise<Engine>;   // sends 'uci', waits for 'uciok', then 'isready'
  setOption(name: string, value: string | number | boolean): void;
  newGame(): Promise<void>;
  analyse(fen: string, options: AnalyseOptions): Promise<AnalysisResult>;
  terminate(): void;
}

// pool.ts
export function recommendedPoolSize(): number;                   // 1..4 from hardwareConcurrency and deviceMemory; at most 2 on phones
export class EnginePool {
  constructor(size?: number, factory?: () => Promise<Engine>);
  analyseMany(fens: string[], options: SearchLimits & { multipv?: number }, onProgress?: (done: number, total: number) => void, signal?: AbortSignal): Promise<AnalysisResult[]>;   // results in input order
  terminate(): void;
}

// useAnalysis.ts
export interface LiveAnalysis { status: 'off' | 'loading' | 'running' | 'done' | 'error'; depth: number; lines: InfoLine[] }
export function useAnalysis(fen: string | null, options: { enabled: boolean; multipv?: number; depth?: number }): LiveAnalysis;   // one engine per page, created on first use; restarts when fen changes; updates at most every 150 ms
```

- `analyse` behaviour: one search at a time, later calls wait their turn. Each search sends `setoption name MultiPV`, `position fen …`, `go …`. Info lines are collected only between `go` and that search's `bestmove`. When `signal` aborts, the engine is sent `stop`, its `bestmove` is consumed, and the promise rejects with a `DOMException` named `AbortError`. A position with no legal moves resolves with `bestmove: null` and `lines: []`.
- `src/engine/testing.ts`: `createFakeTransport(script)` for unit tests, and `createNodeTransport()` which loads `public/engine/stockfish-19-lite-single.js` through `createRequire`, calls the exported factory, sets its `listener`, and sends commands with `processCommand`.

- [ ] **Step 1: Write failing unit tests**

```ts
expect(parseInfo('info depth 12 seldepth 18 multipv 1 score cp 34 nodes 1200 nps 800000 time 15 pv e2e4 e7e5 g1f3'))
  .toEqual({ depth: 12, multipv: 1, score: { type: 'cp', value: 34 }, pv: ['e2e4', 'e7e5', 'g1f3'], nodes: 1200, nps: 800000 });
expect(parseInfo('info depth 5 multipv 2 score mate -3 pv h7h8')?.score).toEqual({ type: 'mate', value: -3 });
expect(parseInfo('info depth 9 score cp 12 lowerbound pv e2e4')?.score).toEqual({ type: 'cp', value: 12 });
expect(parseInfo('info string NNUE evaluation using nn-61e7af4bb97d')).toBeNull();
expect(parseBestMove('bestmove e2e4 ponder e7e5')).toEqual({ bestmove: 'e2e4' });
expect(parseBestMove('bestmove (none)')).toEqual({ bestmove: null });
expect(winPercent(0)).toBe(50);
expect(winPercent(100)).toBeCloseTo(59.1, 1);
expect(winPercent(5000)).toBe(winPercent(1000));
expect(scoreWinPercent({ type: 'mate', value: 2 })).toBe(100);
expect(scoreWinPercent({ type: 'mate', value: -1 })).toBe(0);
expect(toWhite({ type: 'cp', value: 30 }, 'b')).toEqual({ type: 'cp', value: -30 });
expect(moveAccuracy(50, 50)).toBeCloseTo(100, 0);
expect(moveAccuracy(60, 40)).toBeCloseTo(40.0, 0);
expect(moveAccuracy(40, 60)).toBe(100);
expect(formatScore({ type: 'cp', value: 130 })).toBe('+1.3');
expect(formatScore({ type: 'cp', value: 0 })).toBe('0.0');
expect(formatScore({ type: 'mate', value: -2 })).toBe('-M2');
```

Engine with the fake transport: `create` resolves after `uciok` and `readyok`; `analyse` resolves with lines sorted by `multipv` and scores flipped to White's side when Black is to move; `onInfo` is called with the current best lines; `bestmove (none)` resolves with `bestmove: null`; aborting sends `stop`, rejects with `AbortError`, and a following `analyse` returns only its own lines; two `analyse` calls made together run one after the other. Pool: results come back in input order with a fake factory; progress is reported once per position; abort rejects. Hook: with `enabled: false` the status is `off` and no engine is created; changing `fen` restarts the search.

- [ ] **Step 2: Run, fail, implement, run, pass.**

- [ ] **Step 3: Write the real-engine test** `src/engine/engine.engine.test.ts`

```ts
const engine = await Engine.create({ transport: createNodeTransport() });
const mate = await engine.analyse('6k1/5ppp/8/8/8/8/8/R6K w - - 0 1', { depth: 8 });
expect(mate.bestmove).toBe('a1a8');
expect(mate.lines[0].score).toEqual({ type: 'mate', value: 1 });
const two = await engine.analyse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { depth: 8, multipv: 2 });
expect(two.lines).toHaveLength(2);
const dead = await engine.analyse('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3', { depth: 5 });
expect(dead.bestmove).toBeNull();
```

Run `npm run test:engine`; it must pass.

- [ ] **Step 4: Build the engine demo page** at `/{lang}/dev/engine/` (`noindex`): a button "Analyse" that runs `analyse(<start position FEN, written as a literal>, { depth: 10 })` in the browser and prints the best move into `[data-testid="bestmove"]`. This task runs in parallel with Task 2, so the page is a self-contained Astro page with its own `<html lang>` and no layout, and `EngineDemo.tsx` uses plain English text; the integration step moves it onto `BaseLayout`.

- [ ] **Step 5: Write `e2e/engine.spec.ts`**: open `./en/dev/engine/`, click the button, expect `[data-testid="bestmove"]` to match `/^[a-h][1-8][a-h][1-8]$/` within 30 s (set `test.setTimeout(60_000)`). This proves the worker and `.wasm` load under the base path.

- [ ] **Step 6: Run `npm run verify`, `npm run test:engine`, `npm run test:e2e`; commit.**

---

### Task 6: Board kit and demo page

**Files:**
- Create: `src/board/Board.tsx`, `src/board/Board.module.css`, `src/board/PromotionPicker.tsx`, `src/board/pieces.tsx`, `src/board/themes.ts`, `src/board/sounds.ts`, `src/board/BoardLayout.tsx`, `src/board/PlayerBar.tsx`, `src/board/EvalBar.tsx`, `src/board/EngineLines.tsx`, `src/board/MoveList.tsx`, `src/board/GameNav.tsx`, `src/board/LabelBadge.tsx`, `src/board/useGameTree.ts`, `src/board/index.ts` (components with styles get a `.module.css` beside them)
- Create: `public/pieces/kaneo/{wK,wQ,wR,wB,wN,wP,bK,bQ,bR,bB,bN,bP}.svg` (from `https://raw.githubusercontent.com/Kadagaden/chess-pieces/master/chess_kaneo/`), credited in `THIRD_PARTY_NOTICES.md` (Kaneo by Kadagaden, CC BY 4.0)
- Create: `src/pages/[lang]/dev/board.astro`, `src/features/dev/BoardDemo.tsx`
- Modify: `src/i18n/en/board.ts`, `src/i18n/ru/board.ts`
- Modify: `src/ui/Select.module.css`, `src/features/dev/UiDemo.tsx`, `e2e/shell.spec.ts` (the `Select` chore below)
- Test: `src/board/*.test.tsx`, `e2e/board.spec.ts`, `e2e/helpers.ts`

**Interfaces:**
- Consumes: Task 2 (`useI18n`, `AppShell`, `BaseLayout`, `langStaticPaths`, UI kit, tokens), Task 3 (`useSettings`, `ANIMATION_MS`), Task 4 (`legalDests`, `isPromotion`, `applyMove`, `positionStatus`, `pieceAt`, `turnOf`, `kingSquare`, `validateFen`, `normalizeFen`, `GameTree`, `TreeNode`, `MoveResult`, `formatSan`, `sanPiece`, `moveNumberLabel`, `Label`, `LABELS`), Task 5 (`Score`, `InfoLine`, `LiveAnalysis`, `formatScore`, `scoreWinPercent`, `useAnalysis`). Read "As built: Tasks 1 to 5" above first.
- Produces:

```ts
// Board.tsx
export interface BoardMove { from: Square; to: Square; promotion?: PieceSymbol }
export type ArrowTone = 'best' | 'hint' | 'threat' | 'played' | 'info';     // green, orange, red, grey, blue
export interface BoardArrow { from: Square; to: Square; tone?: ArrowTone }
export type SquareTone = 'hint' | 'target' | 'correct' | 'wrong';
export interface BoardProps {
  fen: string;                                        // a FEN, or its first field alone; need not be a legal position
  orientation?: 'white' | 'black';                    // default 'white'
  movable?: 'none' | 'white' | 'black' | 'both';      // default 'none'
  dests?: Map<Square, Square[]>;                      // overrides the legal moves computed from fen; then only pieces on its key squares can be picked up
  onMove?: (move: BoardMove) => boolean | void;       // called once the move (and promotion piece) is chosen; return false to refuse it
  lastMove?: { from: Square; to: Square } | null;
  arrows?: BoardArrow[];
  squareTones?: Partial<Record<Square, SquareTone>>;
  badges?: Partial<Record<Square, Label>>;
  markers?: Partial<Record<Square, ReactNode>>;
  onSquareClick?: (square: Square) => void;
  userDrawing?: boolean;                              // right-click marks and arrows; default true
}
export function Board(props: BoardProps): JSX.Element;

// other modules
export function BoardLayout(props: { board: ReactNode; side: ReactNode; evalBar?: ReactNode; above?: ReactNode; below?: ReactNode }): JSX.Element;   // the one page layout for every screen with a board
export function PlayerBar(props: { name: string; color: 'white' | 'black'; advantage?: number; active?: boolean }): JSX.Element;   // colour chip, name, '+3' when advantage > 0
export function EngineLines(props: { analysis: LiveAnalysis; fen: string; onPlay?: (ucis: string[]) => void; maxMoves?: number }): JSX.Element;   // onPlay gets the line's moves up to the one clicked
export function EvalBar(props: { score: Score | null; orientation?: 'white' | 'black' }): JSX.Element;   // score from White's side
export function MoveList(props: { tree: GameTree; currentId: string; onSelect: (id: string) => void; labels?: Map<string, Label>; mode?: 'mainline' | 'tree' }): JSX.Element;
export function GameNav(props: { onFirst: () => void; onPrev: () => void; onNext: () => void; onLast: () => void; onFlip?: () => void; canPrev: boolean; canNext: boolean; keyboard?: boolean }): JSX.Element;
export function LabelBadge(props: { label: Label; size?: number }): JSX.Element;
export type SoundKind = 'move' | 'capture' | 'castle' | 'check' | 'promote' | 'end' | 'illegal';
export function playSound(kind: SoundKind): void;     // respects the sound and volume settings; silent until the first user gesture
export function soundFor(move: MoveResult): SoundKind;   // checkmate → 'end', check → 'check', promotion → 'promote', castle → 'castle', capture → 'capture', else 'move'
export interface GameTreeState { tree: GameTree; currentId: string; node: TreeNode; fen: string; lastMove: { from: Square; to: Square } | null; goTo(id: string): void; first(): void; prev(): void; next(): void; last(): void; play(move: BoardMove | string): TreeNode | null; remove(id?: string): void; reset(tree?: GameTree): void }
export function useGameTree(initial?: GameTree): GameTreeState;
```

- `useGameTree`: `GameTree` is changed in place, so the hook re-renders its owner after every change it makes. `remove(id)` removes that move (the current one when no id is given) and everything after it; when the current move is inside the removed part, the current move becomes the removed move's parent first; removing the root does nothing.
- Engine safety: a board component never starts the engine. The demo page gives `useAnalysis` the position only while `validateFen(fen).ok`, as `normalizeFen(fen)`; with `?dests=free`, or any other position that is not legal, its engine switch is disabled and the engine stays off.
- `LabelBadge`: a round badge in the label's colour with its glyph. `theory`, whose glyph is the word `book`, shows a book icon from lucide-react instead of text. Every badge has the label's name as its accessible name.
- `Select` chore (the UI kit, seen in Task 2's review): a `Select` without a label that is stretched by a grid cell or a column flex container keeps its arrow at the far edge of the cell, outside the list. Make the list fill its control (`flex: 1 1 auto` on the `select`), show the case on the UI kit page, and add an end-to-end test to `e2e/shell.spec.ts` that the arrow's box lies inside the list's box.

- The board is presentational: it shows `fen` and reports moves. The owner applies the move and passes the new `fen` back.
- The board shows any placement, including lesson drills that are not legal positions (no kings): it reads the pieces from the FEN's first field, shows no check glow there, offers only the moves in `dests`, and asks for a promotion piece whenever `isPromotion` is true and auto-queen is off (with auto-queen on it reports `promotion: 'q'`).
- The board is square and fills the width of its container. `BoardLayout` is the layout every board screen uses: from 900 px up, the evaluation bar (when given), the board column (`above`, board, `below`) and a side panel 380 px wide sit in a row, with the board as large as fits the viewport height without scrolling, up to 720 px; below 900 px the board takes the full width and the panel follows under it. Nothing overflows at 360 px.
- `EngineLines`: the engine status (off, loading, depth reached) and one row per line: the score (`formatScore`) and the first `maxMoves` (default 8) moves written in the notation setting with move numbers, converted from UCI by replaying them from `fen`. Each move is a button.
- `e2e/helpers.ts` exports what every board test needs: `square(page, name)` (the locator of that square inside `[data-testid="board"]`), `clickMove(page, from, to)`, `fenOf(page)` (text of `[data-testid="fen"]`) and `openPage(page, path)`.
- Behaviour, all from spec section 6: square colours from the board-theme setting; coordinates inside the board when the setting is on; yellow overlay on `lastMove` squares and on the selected square; red glow on the king's square when the side to move is in check; a dot on empty legal destinations and a ring on capturable ones when the setting is on; click a piece then a destination, or drag; tapping another own piece changes the selection; right-click marks and right-drag arrows with the modifier colours, cleared by a left click; the promotion picker when `isPromotion` is true and auto-queen is off; animation length from the setting; `prefers-reduced-motion` turns animation off.
- `MoveList`: `mainline` mode is two columns with move numbers; `tree` mode renders variations inline in parentheses. Moves are written in the notation setting: figurine style draws the piece icon from the current piece set followed by the rest of the SAN. The current move is highlighted and scrolled into view. A label, when given, shows its badge beside the move.
- `EvalBar`: white fills from the bottom (from the top when the board is flipped) to `scoreWinPercent` percent, animated; the number shown is `formatScore`.
- `GameNav` with `keyboard` on listens for Left, Right, Up (first), Down (last) and `f` (flip). It ignores keys typed into an input, a textarea, a select or an editable element, and keys pressed with Alt, Ctrl or Cmd held (those belong to the browser).
- Sounds are synthesised with Web Audio; there are no audio files.
- Demo page `/{lang}/dev/board/` (`noindex`): a free-play board (`movable: 'both'`) starting from `?fen=` or the start position, laid out with `BoardLayout`, with `useGameTree`, `PlayerBar`s, `MoveList` in `tree` mode, `GameNav`, an `EvalBar` and `EngineLines` fed by `useAnalysis` behind a toggle, a "Delete from here" button (`remove()`), the current FEN in `[data-testid="fen"]`, and the board inside `[data-testid="board"]`. `?dests=free` switches it to a drill: the position is taken as it is and every piece moves by the plain movement pattern passed in `dests` (a small local helper in the demo), which shows that a board without kings works.
- Fill `board` in both dictionaries: flip board, first, previous, next, last move, promote to (queen, rook, bishop, knight), cancel, evaluation, engine status (off, loading, depth), and screen-reader text for a move.

- [ ] **Step 1: Write failing component tests**: `soundFor` for each case; `EvalBar` shows `+1.3` for `{ type: 'cp', value: 130 }` and `M3` for mate, with the white part taller than half; `MoveList` renders `1.` `e4` `e5` in mainline mode, calls `onSelect` with the node id, marks the current move with `aria-current`, renders a badge when a label is given, and writes `Кf3` when the notation setting is `russian`; `useGameTree` plays moves, steps back and forward, starts a variation when a different move is played from an earlier node, and `remove()` on the second of three moves leaves one move and makes it the current one; `PromotionPicker` offers four pieces and cancel; `LabelBadge` renders the glyph from `LABELS`, and for `theory` an icon and not the word `book`; `GameNav` with `keyboard` calls `onPrev` for ArrowLeft, and does not for Alt+ArrowLeft or for ArrowLeft typed into an input; `EngineLines` writes `1. e4 e5 2. ♘f3` for the line `e2e4 e7e5 g1f3` from the start position, shows `+0.3` for 30 centipawns and calls `onPlay(['e2e4', 'e7e5'])` when the second move is clicked; `PlayerBar` shows `+3` only when the advantage is positive; `Board` renders a rook on d4 for `8/8/8/8/3R4/8/8/8` without throwing.

- [ ] **Step 2: Run, fail, implement, run, pass.**

- [ ] **Step 3: Build the demo page.**

- [ ] **Step 4: Write `e2e/board.spec.ts`** (both projects unless noted)

```ts
// helper: square(page, 'e2') returns the locator for that square inside [data-testid="board"]
test('click to move', async ({ page }) => { /* open ./en/dev/board/, click e2, expect a legal-move dot on e4, click e4, expect [data-testid="fen"] to contain '4P3' and ' b ' */ });
test('illegal click does nothing', async ({ page }) => { /* click e2 then e5: FEN unchanged */ });
test('drag to move', async ({ page }) => { /* desktop only: mouse drag g1 to f3, FEN contains '5N2' */ });
test('promotion picker', async ({ page }) => { /* open ?fen=8/P7/8/8/8/8/8/k6K w - - 0 1, click a7 then a8, choose the knight, FEN starts with 'N7' */ });
test('all 32 pieces render', async ({ page }) => { /* 32 piece elements inside the board, each with a non-zero box */ });
test('right-drag draws an arrow', async ({ page }) => { /* desktop only: one more arrow element after a right-button drag from e2 to e4 */ });
test('tap to move on a phone without scrolling', async ({ page }) => { /* mobile only: tap e2, tap e4, FEN changed, window.scrollY unchanged */ });
test('move list and arrows keys', async ({ page }) => { /* play e4 e5, press ArrowLeft, FEN shows the position after e4 */ });
test('a board without kings works', async ({ page }) => { /* open ?fen=8/8/8/8/3R4/8/8/8&dests=free, click d4 then d8, FEN starts with '3R4/' */ });
test('the board fits the screen', async ({ page }) => { /* both projects: the board's box is square, inside the viewport width, and on desktop its bottom edge is inside the viewport height; documentElement.scrollWidth equals documentElement.clientWidth */ });
test('the engine stays off for a position that is not legal', async ({ page }) => { /* open ?fen=8/8/8/8/3R4/8/8/8&dests=free: the engine switch is disabled and no worker is started */ });
test('delete from here', async ({ page }) => { /* play e4 e5 Nf3, step back once, use the demo's "Delete from here" button: the move list holds e4 only and the FEN is the position after e4 */ });
```

- [ ] **Step 5: Run `npm run verify` and `npm run test:e2e`; commit.**

---

### Task 7: Lesson format, validator and curriculum

Runs in parallel with Task 6; needs only Task 4.

**Files:**
- Read first: `docs/lessons/writing-guide.md` (the rules every lesson follows, and the course outline)
- Create: `src/chess/freeMoves.ts`, `src/chess/puzzleThemes.ts`, `src/lib/typography.ts`, `src/content/lessons/schema.ts`, `src/content/lessons/validate.ts`, `src/content/lessons/text.ts`, `src/content/lessons/curriculum.ts`, `src/content/lessons/index.ts`, `src/content/lessons/data/the-rook.ts` (one real lesson, as the model for the others), `src/content/lessons/check.lessons.ts`, `vitest.lessons.config.ts`
- Modify: `package.json` (add the script `lessons:check`)
- Modify: `src/chess/index.ts` (export `freeMoves` and `puzzleThemes`)
- Test: `src/chess/freeMoves.test.ts`, `src/chess/puzzleThemes.test.ts`, `src/lib/typography.test.ts`, `src/content/lessons/validate.test.ts`, `src/content/lessons/text.test.ts`, `src/content/lessons/lessons.test.ts`

**Interfaces:**
- Consumes: Task 2 (`Lang`), Task 4 (`Square`, `validateFen`, `normalizeFen`, `applyMove`, `positionStatus`, `legalDests`), Task 5 for the check script only (`Engine`, `createNodeTransport` from `@/engine/testing`). Read "As built: Tasks 1 to 5" above first.
- Produces:

```ts
// src/chess/freeMoves.ts — piece movement on a board that need not be a legal position (no kings, no turn)
export function freeDests(placement: string, from: Square): Square[];   // `placement` is a FEN or only its first field. Sliding pieces stop at any piece and may capture an enemy piece; knights jump; kings step one square; pawns move one forward (two from their start rank when both squares are empty) and capture diagonally. No check rules, no castling, no en passant.
export function movePiece(placement: string, from: Square, to: Square): string;   // the new placement field; a captured piece disappears

// src/chess/puzzleThemes.ts — shared by the lesson check and the puzzles feature
export const PUZZLE_THEMES: readonly string[];   // mateIn1, mateIn2, mateIn3, fork, pin, skewer, discoveredAttack, doubleCheck, hangingPiece, trappedPiece, deflection, attraction, sacrifice, backRankMate, smotheredMate, promotion, advancedPawn, capturingDefender, intermezzo, xRayAttack, quietMove, defensiveMove, zugzwang, clearance, interference, exposedKing, kingsideAttack, endgame, pawnEndgame, rookEndgame, opening, middlegame
export function isPuzzleTheme(value: string): boolean;

// src/content/lessons/schema.ts
export interface Text { en: string; ru: string }
export interface LessonBoard { fen: string; orientation?: 'white' | 'black'; arrows?: [from: Square, to: Square][]; squares?: Square[] }
interface StepBase { title?: Text }
export interface ExplainStep extends StepBase { type: 'explain'; text: Text; board?: LessonBoard }
export interface MoveStep extends StepBase {
  type: 'move'; board: LessonBoard; prompt: Text;
  accept: string[];                               // SAN, exactly as chess.js writes the move from this position; at least one
  anyMate?: boolean;                              // also accept any other move that gives checkmate
  wrong?: { move: string; text: Text }[];         // feedback for particular wrong moves (SAN)
  hint?: Text; success: Text;
}
export interface LineStep extends StepBase {
  type: 'line'; board: LessonBoard; prompt: Text;
  moves: string[];                                // SAN: learner, reply, learner, …; odd length
  hint?: Text; success: Text;
}
export interface CollectStep extends StepBase {
  type: 'collect'; board: LessonBoard;            // need not be a legal position
  piece: Square; targets: Square[]; maxMoves: number;
  prompt: Text; success: Text;
}
export interface SelectStep extends StepBase { type: 'select'; board: LessonBoard; prompt: Text; answer: Square[]; hint?: Text; success: Text }
export interface ChoiceStep extends StepBase { type: 'choice'; board?: LessonBoard; prompt: Text; options: Text[]; answer: number; explain: Text }
export type Step = ExplainStep | MoveStep | LineStep | CollectStep | SelectStep | ChoiceStep;
export interface Lesson { id: string; title: Text; summary: Text; steps: Step[]; puzzleTheme?: string }
export interface Unit { id: string; level: 0 | 1; title: Text }

// src/content/lessons/validate.ts
export function minMovesToCollect(placement: string, piece: Square, targets: Square[]): number | null;   // breadth-first over freeDests; null when unreachable
export const TEXT_LIMITS: { title: 48; summary: 140; explain: 480; prompt: 200; hint: 180; success: 240; wrong: 180; option: 90; choiceExplain: 280 };   // characters, per language
export function validateLesson(lesson: Lesson): string[];        // problems in plain words, each naming the step number; empty when valid

// src/lib/typography.ts
export function tieShortWords(text: string): string;   // Russian typography: the space after a one-letter word (а, в, и, к, о, с, у, я, in either case) and the space before a dash (— or –) become no-break spaces, so that neither is left alone at the end or the start of a line

// src/content/lessons/text.ts — how a lesson text is shown; the lesson player renders these runs, never raw HTML
export interface TextRun { text: string; bold: boolean }
export function parseText(text: string, lang: Lang): TextRun[][];   // paragraphs (split at blank lines) of runs (split at **bold**); a single line break counts as a space; Russian text goes through tieShortWords

// src/content/lessons/curriculum.ts
export const UNITS: Unit[];
export const LESSON_ORDER: { id: string; unit: string }[];        // all 36 ids in teaching order

// src/content/lessons/index.ts
export const LESSONS: Lesson[];                                   // every lesson file found in ./data (import.meta.glob, eager), in curriculum order
export function getLesson(id: string): Lesson | undefined;
export function lessonsByUnit(): { unit: Unit; lessons: Lesson[] }[];   // only lessons that exist; empty units are left out
export function nextLesson(id: string): Lesson | undefined;
```

- Each lesson is one file `src/content/lessons/data/<id>.ts` with `export const lesson: Lesson = {…}`. Nothing else needs editing to add a lesson.
- Units and order (ids are final; they are the URLs):
  - Level 0: `board-and-pieces` (the-board, the-rook, the-bishop, the-queen, the-king, the-knight, the-pawn); `capture-and-defence` (capturing, attack-and-defence); `check-and-mate` (check, checkmate, mate-in-one, stalemate-and-draws); `special-moves` (castling, en-passant, promotion); `values-and-notation` (piece-values, notation).
  - Level 1: `basic-mates` (two-rook-mate, queen-mate, rook-mate, back-rank-mate, mating-patterns); `tactics` (hanging-pieces, the-fork, the-pin, the-skewer, discovered-attack, double-check, removing-the-defender); `opening-principles` (control-the-centre, develop-your-pieces, king-safety, opening-mistakes); `winning-won-games` (trade-when-ahead, the-passed-pawn).
  - Unit titles in both languages: Board and pieces / Доска и фигуры; Capture and defence / Взятие и защита; Check and mate / Шах и мат; Special moves / Особые ходы; Values and notation / Ценность фигур и запись ходов; Basic checkmates / Простые маты; Tactics / Тактика; Opening principles / Принципы дебюта; Winning won games / Реализация преимущества.
- `validateLesson` reports: an id that is not kebab-case or not in `LESSON_ORDER`; fewer than 5 or more than 12 steps; any empty text; Russian text without Cyrillic letters or English text with them; `move` and `line` boards that fail `validateFen`; other boards whose placement field is malformed; an `accept` or `wrong` move that is illegal or not written exactly as chess.js writes it (`applyMove(fen, san)?.san` must equal the text, so a missing `+` or `#` is reported), or a `wrong` move that is also accepted; `anyMate` when no legal move mates; a `line` with an even number of moves, an illegal move or a move not written exactly as chess.js writes it; a `collect` whose `piece` square is empty, whose targets are occupied, or which cannot be done within `maxMoves`; an empty or off-board `select` answer; a `choice` with fewer than two or more than four options or an answer out of range; arrows or squares off the board; a text longer than its entry in `TEXT_LIMITS`; formatting other than `**bold**` in matched pairs and blank lines between paragraphs (a backtick, a `#` at the start of a line, `](`, `<`, `>`, `_`, a single `*`); a no-break space or a tab typed into a text (authors write plain spaces; `parseText` ties the short words); a `puzzleTheme` that is not in `PUZZLE_THEMES`; more than two `explain` steps at the start, two `explain` steps in a row later, or fewer than half of the steps being exercises.
- Lesson authors' check: `LESSONS=the-rook,the-fork npm run lessons:check` (no `LESSONS` = every lesson). It runs `vitest run --config vitest.lessons.config.ts`, whose only file is `src/content/lessons/check.lessons.ts`. For each named lesson it imports only that lesson's file (`./data/<id>.ts`, so a half-written lesson by someone else cannot break the run), fails with the list from `validateLesson`, and then prints an engine report. The engine is `Engine.create({ transport: createNodeTransport() })`, ended with `engine.terminate()`; it is given only positions that passed `validateFen`, written by `normalizeFen` or by `applyMove`, because it ends its program on anything else. At depth 14 and five lines, for every `move` step and every learner move of a `line`: the engine's best move; for each accepted move its loss in win percentage against the best; and under "possible missing answers" every move that is not accepted and loses less than 3 points against the best. The engine report informs the author and the reviewers; only validation problems fail the run.
- `the-rook` is a complete lesson of 7 to 9 steps in both languages, using `explain`, `collect`, `select`, `move` and `choice`. It follows `docs/lessons/writing-guide.md` to the letter, because 35 more lessons will be modelled on it.

- [ ] **Step 1: Write failing tests**

```ts
// freeMoves
expect(freeDests('8/8/8/8/3R4/8/8/8', 'd4').sort()).toHaveLength(14);
expect(freeDests('8/8/8/3P4/3R4/8/8/8', 'd4')).not.toContain('d5');            // own piece blocks
expect(freeDests('8/8/8/3p4/3R4/8/8/8', 'd4')).toContain('d5');                // enemy piece can be captured
expect(freeDests('8/8/8/3p4/3R4/8/8/8', 'd4')).not.toContain('d6');
expect(freeDests('8/8/8/8/3N4/8/8/8', 'd4').sort()).toEqual(['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']);
expect(freeDests('8/8/8/8/8/8/4P3/8', 'e2').sort()).toEqual(['e3', 'e4']);
expect(freeDests('8/8/8/8/8/3p4/4P3/8', 'e2').sort()).toEqual(['d3', 'e3', 'e4']);
expect(movePiece('8/8/8/3p4/3R4/8/8/8', 'd4', 'd5')).toBe('8/8/8/3R4/8/8/8/8');
// validate
expect(minMovesToCollect('8/8/8/8/3R4/8/8/8', 'd4', ['d8', 'h8'])).toBe(2);
expect(minMovesToCollect('8/8/8/8/3B4/8/8/8', 'd4', ['d5'])).toBeNull();        // wrong colour square
// validateLesson: the sample lesson is valid ([]); a copy with accept: ['Qh9'] reports the step; a copy with swapped en/ru text reports it; a collect with maxMoves 1 for two far targets reports it;
// a prompt of 201 characters reports it; a text with a backtick or an unmatched ** reports it; puzzleTheme: 'forks' reports it; three explain steps at the start report it
// typography
expect(tieShortWords('Ладья ходит в любую сторону и бьёт — так же.')).toBe('Ладья ходит в\u00A0любую сторону и\u00A0бьёт\u00A0— так же.');
expect(tieShortWords('К королю. А ферзь?')).toBe('К\u00A0королю. А\u00A0ферзь?');
expect(tieShortWords('тоска и скука')).toBe('тоска и\u00A0скука');                 // only whole one-letter words
expect(tieShortWords('и в доме')).toBe('и\u00A0в\u00A0доме');
// text
expect(parseText('A **rook** moves in straight lines.\n\nIt cannot jump.', 'en')).toEqual([[{ text: 'A ', bold: false }, { text: 'rook', bold: true }, { text: ' moves in straight lines.', bold: false }], [{ text: 'It cannot jump.', bold: false }]]);
expect(parseText('Ладья ходит\nв любую сторону.', 'ru')).toEqual([[{ text: 'Ладья ходит в\u00A0любую сторону.', bold: false }]]);
expect(parseText('A rook.', 'en')).toEqual([[{ text: 'A rook.', bold: false }]]);   // English is left as written
// validateLesson, more: accept: ['Rd8'] where chess.js writes 'Rd8#' reports the step; a text with a no-break space reports it
// puzzleThemes: PUZZLE_THEMES has 32 unique entries; isPuzzleTheme('fork') is true and isPuzzleTheme('forks') is false
// lessons: one test per lesson named `lesson <id> is valid`; ids are unique; every id is in LESSON_ORDER; LESSON_ORDER has 36 entries and every unit id exists in UNITS
```

- [ ] **Step 2: Run, fail, implement, run, pass.**

- [ ] **Step 3: Write the sample lesson `the-rook` and run `LESSONS=the-rook npm run lessons:check`; read the engine report and fix anything it shows.**

- [ ] **Step 4: Run `npm run verify`; commit.**
