# Tai Chess (Тай Шахмат): design

Date: 2026-12-26. Status: the owner said "go" without answering the open questions, so every choice below that the owner did not state is **Claude's call**, marked as such, and open to change. Research behind these calls: `docs/research/2026-12-26-landscape-and-building-blocks.md`.

## 1. Intent

A website where anyone can learn chess for free, in Russian and English, with a built-in chess engine and a board that feels like the chess.com board. The owner's reference is chessigma.com, whose free plan they find too limited. Theirs must be free for everyone.

What the owner said, in their words: learn chess; Russian and English; a website; everything free, no payment; integrated chess engine; chessboard similar to the chess.com board; like chessigma, but free for everyone.

## 2. Goals, non-goals, anti-goals

**Goals (version 1)**

1. Lessons that take a beginner from the rules to first tactics and checkmates, interactive on a board.
2. Puzzles by theme and difficulty, unlimited.
3. Play against the computer at levels a beginner can beat.
4. Game review, unlimited: paste or import a game, see each move labelled, see accuracy, and read why a mistake was a mistake in plain words.
5. A free analysis board with the engine.
6. Every screen and every sentence in Russian and English.
7. Costs nothing to run: static files, no server, no accounts.

**Non-goals (version 1)** *(Claude's call)*: opening trainer; training built from the learner's own mistakes with spaced repetition; cross-game weakness report; sync between devices; games between people; AI chat coach; position editor; clocks and premoves; offline install; a light colour theme.

**Anti-goals**: any payment, paid tier, ad or tracker; any limit on reviews, puzzles or lessons; copying chess.com's piece files, sounds, icons or label names (the look of its wooden board and pieces is followed since 27 December 2026, at the owner's request, with drawings of our own); text or code copied from sources whose licence forbids it.

## 3. Constraints

- **Zero running cost.** Hosting is GitHub Pages; the repository is public. *(Claude's call: the owner said "no payment"; read as free for learners and nothing to pay to run it.)*
- **Reachability.** Chess.com is reported blocked in Russia and Cloudflare-fronted sites are throttled there. So: no third-party requests are needed for the site to work, game import from Chess.com is an extra that may fail, and the build stays portable to a second host (configurable base path).
- **Licences.** Own code is MIT. Every direct dependency and everything the site ships must be GPL-compatible and permissive (MIT, BSD, ISC, Apache-2.0), with two stated exceptions for content rather than code, each credited: fonts under the SIL Open Font License 1.1 (Inter), and artwork or data under CC BY 4.0 or CC0 (pieces, openings, puzzles). The engine is GPL-3.0 and ships unmodified with its licence and a pointer to its exact source. No GPL or AGPL code is copied into the codebase; published formulas and ideas are reimplemented. *(Claude's call.)*
- **Devices.** Works on phones and computers. The engine is the single-threaded lite build, which needs no special server headers.
- **Privacy.** No accounts, cookies or analytics. Progress lives in the browser.

## 4. Approaches considered

1. **Static site with islands: Astro + React.** Pages are plain HTML in both languages (search engines read them without running scripts), and each interactive screen is a React component mounted in the browser. No server. **Chosen**: it fits zero cost, two languages with real URLs, and heavy board interactivity.
2. **Single-page app: Vite + React with prerendering.** One app and simpler shared state, but text pages ship the whole app and the two-language URL, sitemap and content plumbing would be hand-built. Rejected as more work for a worse result on text pages.
3. **Fork Chesskit.** A working review site, but AGPL, English-only with hard-coded strings, a different look, and no lessons or puzzles. Rejected: it would decide the licence for the owner and most of the product would still have to be built.

Board library: **react-chessboard 5** (MIT) over chessground (GPL, would put the whole site under GPL) and over a hand-made board (too much risk in drag and touch handling).

## 5. The product

Name: **Tai Chess**, in Kazakh and Russian **Тай Шахмат**, in short Tai / Тай (the owner's choice of 2026-12-27; until then the working title was Chess Learn, which lives on in the address, the repository and the names of what is stored). Тай is a horse past one year and not yet two; the character Tai is one in round glasses and a green hoodie. The names are in `src/site.config.ts`, the slogan and the other words of the brand in `src/i18n/<language>/brand.ts`; see "As built: the brand" in the foundation plan.

Navigation: Learn, Puzzles, Play, Review, Analysis; a language switch; Settings; About in the footer.

Russian copy addresses the reader as «вы» (lowercase), uses «ё», and uses the terms in section 11.

### 5.1 Learn

- A course map of levels, units and lessons. Nothing is locked; the map shows a recommended order and what is done.
- A lesson is a sequence of steps on a board. Step types:
  - `explain`: text, optionally a position with arrows and highlighted squares.
  - `move`: find a move. One or more accepted moves; optional hints for specific wrong moves; an explanation after success.
  - `line`: several moves in a row with scripted replies.
  - `collect`: move one piece to collect all stars within a move limit (for learning how pieces move).
  - `select`: click the right squares (for example, every square a knight attacks).
  - `choice`: a multiple-choice question, optionally with a position.
- Wrong answers give feedback and another try; a hint is always available. Progress (step reached, completed, mistakes) is saved.
- Version 1 content: Level 0 "The rules" and Level 1 "First tactics and checkmates". Section 12 lists the lessons.

### 5.2 Puzzles

- Source: the Lichess puzzle database (CC0), filtered at build time into static files by theme and rating band.
- Adaptive mode: the learner has a puzzle rating (start 800); the next puzzle is near it; the rating moves after each puzzle (Elo, K = 32).
- Theme mode: pick a theme; difficulty adapts within it.
- The opponent's first move is played automatically, then the learner solves. A wrong move marks the puzzle failed; the learner may retry or view the solution. On a final mate in one, any mating move is accepted.
- Hint: highlights the piece to move. Themes are shown only after the puzzle ends.
- Stats: rating, solved, failed, current and best streak. Solved puzzles are not served again.

### 5.3 Play

- Choose a level (1 to 8) and a colour (white, black, random). Untimed.
- Levels 1 to 5 use a move picker over the engine's candidate moves so that the computer makes human-sized mistakes; levels 6 to 8 are progressively stronger up to full strength. Each level shows an approximate rating, labelled as approximate.
- During the game: hint (shows the best move as an arrow), take back, resign, flip board, optional evaluation bar.
- Game end: result with the reason (checkmate, stalemate, repetition, fifty moves, insufficient material, resignation), then "Review this game", "Rematch", "New game".
- Finished games are saved in the browser and appear under Review.

### 5.4 Review

- Input: paste PGN, upload a `.pgn` file, a Lichess username, a Chess.com username, or a game played on this site.
- The engine evaluates every position (a pool of workers, two lines per position). Depth setting: fast 10, standard 14, deep 18.
- Output: accuracy for both sides, counts per label, opening name, an evaluation graph, the move list with a badge per move, the board with the badge on the destination square and an arrow for the better move, and a sentence explaining the current move. The better move and its arrow are shown at once, at the errors of both sides. Who wants to look for it first turns on "Hide the better move at my mistakes" in the settings: then "Next key moment" stands before the error with the pieces ready, and the answer is shown on demand or once it was found.
- For each inaccuracy, mistake, blunder or missed chance: "Show the better line" and "Play another move" (the learner looks for a better move; the pieces can also be taken as they stand, which takes the move of the game back; a try is accepted when it loses at most 4 win-percentage points against the best move).
- The reason of an error is decided by code, from the rules of chess and the engine's saved lines, and never guessed. First what went wrong with the played move: a mate, a piece or a passed pawn lost or missed, time lost to an attack, a pin, the right to castle, the advice of the opening. Where nothing of that is certain: what the best move does and the played one does not ("it develops a piece and defends the pawn on e5"). While the answer is hidden this is a hint that does not name the move. At most two sentences (three short ones at a brilliant or a decided move), the costliest reason first (of what the better move does, too: a queen that is taken comes before a pawn that is saved). A piece is called won or lost only where the engine's line shows it and no plain move would have saved it. A pawn is not named where a piece falls behind it in the same line, a piece that is taken back at once is a trade and not a loss, and a piece that the line wins back is not called lost. Measured on 72 games of the site's own opponents (levels 1 to 6 and an imitation of a beginner): 93% of the errors get a reason, before 52%.
- No sentence of the review has a figure of the winning chances; the bar and the edge of the card show the value. The errors without a reason (7%) are told by size and situation: a small one is called small, in a game long lost or won it is said that it changes little, and what the best line does some moves later is told where the game does not come to it (`later`). A mistake or a blunder of which no fact is known names the opponent's strong answer first ("Rxe7+ is against it"). Where the best line plays the very move of the game a little later, the move is called right and too early.
- A later move of a line is told as "next" only where it can be played on the board as it stands and its target stands there already; otherwise the opponent's move that it needs is named with it ("if Nf6, then Bg5 develops a piece").
- Every statement can be said in at least four ways in each language, the common ones in five to twelve. The code chooses: within a game a phrase does not come back before the others of its list were used, texts next to each other (in the game and in the row of key moments) begin differently, and the same game always reads the same. Measured on 56 games (5646 moves) in three languages: no phrase more than twice in a game, but for 13 phrases said three times in 4 long games (94 to 120 moves of both sides) where pieces hang or chances are missed again and again; never three beginnings alike in a row.
- Where the learner's side is known (a game played here, an imported one, or the side chosen in the review) the text speaks to them as "you" and calls the other side "the opponent".
- After an error of the learner there may be a rule to remember with a link to the lesson that teaches it: each rule once in a game, never at two errors in a row. The summary ends with two or three sentences on the game (what cost most and always why, which kind of error came again and again and whose pieces it was about, which moves went well, by name; "most often" only from three times on and where no other kind came as often) and links to a lesson and to puzzles of a theme.
- A move that is no error says what it does ("the knight comes out to f3"), a move of the book names the opening. A piece that is won, given away or left standing comes before everything else, in a decided game, too ("This gives away the queen. The game was lost before."). How the game stands ("the opponent is winning") is said at most twice in a game in the same sense; after that a move without a deed gets a few words without a verdict. That no move helps against a mate is said only where the mate was coming before the move and the move does not bring it closer. The engine's choice is named beside a good move only where that one does something worth learning.
- A brilliant move (`superb`) says what was given up, what the move itself took for it, and what came of it by the engine's line: mate, material back, a new piece, a row of checks, or a position that holds. A piece that the best answer leaves alone is told as an offer, with that answer; where the game shows that whoever takes it is checkmated, that is what is said. A move that begins a forced mate by giving up a piece says so without the label, too. Its mark is a cut gem with "!!" (all other labels are discs); it gleams once when it is reached, not with reduced motion. The summary explains when a move is called brilliant, in every game.
- "Next key moment" goes through the mistakes and the brilliant and strong moves of the side that is reviewed, in the order of the game.
- A text that would give away the answer to the learner's next question (the opponent's blunder names the reply that the learner then missed) is put off: until the question is answered it says only that there is something to find.
- Results are cached in the browser.

Labels *(own names and icons, Claude's call; brighter colours with white signs since 27 December 2026, at the owner's request)*. The signs are drawn, not set in a font (`src/board/signs.ts`); `superb` is a cut gem, the others are discs:

| Key | English | Russian | Glyph | Colour |
|---|---|---|---|---|
| `superb` | Superb | Блестящий ход | !! on a gem | `#0fc4b4` |
| `strong` | Strong | Сильный ход | ! | `#3489ec` |
| `best` | Best | Лучший ход | ★ | `#63b52f` |
| `excellent` | Excellent | Отличный ход | ✓✓ | `#63b52f` |
| `good` | Good | Хороший ход | ✓ | `#8fc451` |
| `theory` | Theory | Теория | book | `#c28e54` |
| `forced` | Forced | Единственный ход | → | `#7f91a7` |
| `inaccuracy` | Inaccuracy | Неточность | ?! | `#fcc419` |
| `mistake` | Mistake | Ошибка | ? | `#f98b1c` |
| `blunder` | Blunder | Зевок | ?? | `#ea2f2c` |
| `missed` | Missed chance | Упущенная возможность | × | `#fa7260` |

Rules, with win percentage from the Lichess formula `50 + 50 × (2 / (1 + exp(−0.00368208 × cp)) − 1)`, cp capped at ±1000, mate as 100 or 0, measured from the mover's side; `loss = winBefore − winAfter`:

- `theory`: the position after the move is in the opening book.
- `forced`: the mover had exactly one legal move.
- `best`: the move is the engine's first choice (or `loss ≤ 0.5`).
- In a decided game (`winBefore` up to 10 or from 90) the figures hardly move, whatever is won or lost. A move that is not the first choice, costs two pawns or more by the engine's score and loses or leaves a knight or more is `good` there, not `best` or `excellent`.
- `excellent`: `loss ≤ 2`. `good`: `loss ≤ 5`. `inaccuracy`: `loss ≤ 10`. `mistake`: `loss ≤ 20`. `blunder`: above 20. An `inaccuracy` that lets in a mate or leaves a piece to be taken for nothing is a `mistake`: in a bad position the figures alone would call it slight.
- `missed`: `loss > 10`, `winBefore ≥ 60` and `winAfter ≥ 40` (a clear advantage let slip without becoming worse). Takes precedence over `mistake` and `blunder`.
- `strong`: the move is the engine's first choice, the second line is at least 10 points worse, it is not a recapture on the square just captured on, and `winBefore ≤ 97`. Takes precedence over `best`.
- `superb`: the move is the engine's first choice (or `loss ≤ 0.5`), `loss ≤ 2`, the move gives up at least 2 points of material by static exchange on the destination square or along the engine line within two plies, `winAfter ≥ 50` and `winBefore ≤ 95` (in a won game, throwing material away is no sacrifice). It is no sacrifice where the captures and checks that follow at once bring the same worth back (a trade, with a check in between or not), where the piece was lost already or is left only because the king is in check, nor from `winBefore` 90 on where the line has nothing to show for the piece. A piece that the opponent took in the game and was checkmated for counts as offered (Légal's mate). Takes precedence over `strong` and `best`.
- Move accuracy: `103.1668100711649 × exp(−0.04354415386753951 × loss) − 3.166924740191411`, clamped to 0..100. Game accuracy per side: the mean of the volatility-weighted mean and the harmonic mean of that side's move accuracies (window = plies / 10 clamped to 2..8).

Explanations are rule-based and built from facts the engine line confirms, never free text from a model. Version 1 facts, in priority order: allows checkmate in N; missed checkmate in N; leaves a piece undefended and it is captured; loses material after a named reply, or with the move after it; missed a capture that wins material, or a piece won with the second move of the best line; otherwise what the better move does. Each fact renders through templates in every language; Russian and Kazakh templates use case forms of piece names. (Version 1 as it was planned; the paragraph on the reason of an error above is what is built.)

### 5.5 Analysis

- A board where both sides can be moved freely; the game is a tree, so trying another move creates a variation.
- Engine panel: on or off, 1 to 3 lines, depth shown, evaluation bar, best-move arrow.
- Load a FEN or a PGN (main line), copy FEN, copy PGN, flip, reset.
- Opening name for the current position.
- The last analysis is there again on another day.
- Keyboard: left and right arrows step through moves, up and down jump to start and end, `f` flips.

### 5.6 Settings

Language; board colours (wood, green, brown, blue, grey); piece set (Carved, Standard, Kaneo, Classic); coordinates; legal-move dots; animation speed; sounds and volume; move notation (figurines, Latin letters, Russian letters); promote to queen automatically; default review depth; analysis lines; export, import and reset of all saved data.

### 5.7 Home, About

- Home: what the site is, four entry cards, "continue where you left off" from saved progress, and the promise: free, no ads, no account.
- About: the promise, privacy, credits and licences (engine with source link, pieces, puzzle and opening data, fonts, libraries), link to the source code.

## 6. The board

Look and behaviour *(values from third-party reproductions, tuned by eye; own code and art)*:

- Wooden board by default *(asked for by the owner, with a picture)*: light `#c8a873`, dark `#845d38`, with a grain drawn by `scripts/build-wood.mjs`. Other themes, flat: green `#ebecd0` / `#779556`, brown `#f0d9b5` / `#b58863`, blue `#dee3e6` / `#8ca2ad`, grey `#e6e6e6` / `#a0a0a0`.
- Coordinates inside the board: rank digits top-left, file letters bottom-right, in the opposite square colour. On wood, whose two colours are close, they are `#725049` on light and `#ead5b1` on dark squares, and on a marked square of any theme `#2e1c0f`.
- Last move and selected square: `rgba(255, 255, 0, 0.5)` overlay, on wood the amber `rgba(202, 145, 45, 0.53)`. King in check: red radial glow.
- Legal moves: a dot `rgba(0, 0, 0, 0.14)` one third of the square; a ring on capturable pieces. On wood, whose grain hides them, `rgba(0, 0, 0, 0.4)`.
- Click-to-move and drag both work; moves animate in 200 ms by default.
- Right-click marks a square, right-drag draws an arrow: orange `rgb(255, 170, 0)` by default, green with Shift, red with Ctrl, blue with Alt, all at 0.8 opacity. A left click clears them.
- Promotion picker on the promotion square (queen, knight, rook, bishop, cancel), unless "promote to queen automatically" is on.
- Sounds per event (move, capture, castle, check, promotion, game end, illegal move), synthesised with Web Audio in version 1 *(Claude's call: no sound files to license)*.
- Pieces: "Carved", the default since 27 December 2026: the shapes of the classic diagram as cream and charcoal wood, drawn by `scripts/build-pieces.mjs`. "Standard": Kaneo by Kadagaden (CC BY 4.0) with a softer outline and an own king with a cross. "Kaneo" is that set unchanged; "Classic" is the library's built-in set. The piece set is swappable.
- When the game is over a mark stands at the upper right corner of each king's square, half outside it: a white crown on green for the winner, the reason on red for the loser (# mate, flag resigned, clock out of time, a cross where the game does not say), ½ on grey at both kings of a draw.
- Evaluation bar beside the board; label badge at the top-right corner of the destination square.

## 7. Architecture

- **Stack** (exact versions): Astro 7.5.3 (static output), @astrojs/react 7.1.11, React 19.3.1, TypeScript 6.0.3, react-chessboard 5.12.4, chess.js 1.4.0, idb 8.0.4, lucide-react, @fontsource-variable/inter 6.0.0. Tests: Vitest 5.1.2 with happy-dom and Testing Library, Playwright 1.63.0. Node 22.
- **Engine**: Stockfish 19 lite single-threaded (from npm `stockfish` 19.0.2), vendored unmodified in `public/engine/` with `Copying.txt` and a source pointer. Loaded as a Web Worker speaking UCI, only on pages that need it.
- **Pages**: `/` picks a language; everything else lives under `/en/` and `/ru/`. Each page is an Astro file that renders the layout and mounts one React component with `client:only="react"`.
- **Base path**: `BASE_PATH` environment variable (default `/`; `/chess_learn/` on GitHub Pages). Every URL goes through helpers in `src/lib/paths.ts`.
- **Text**: one typed dictionary per language, split into namespaces. Russian must satisfy the English type, so a missing string is a compile error. Values are strings or functions (for numbers and plural forms).
- **State**: settings and the last analysis in `localStorage`; progress, games and cached reviews in IndexedDB. Both fall back to memory when storage is unavailable.
- **Styling**: CSS variables for design tokens, CSS Modules for components. Dark theme.

```
public/engine/        vendored engine + licence
public/pieces/        piece pictures: carved (WebP), standard, kaneo (SVG)
public/boards/        wood of the default board
public/data/          openings book, puzzle shards
scripts/              data builders, validators
src/site.config.ts    name, repository URL
src/i18n/             dictionaries, helpers
src/lib/              paths and small utilities
src/styles/           tokens.css, global.css
src/layouts/, src/components/   Astro layout, header, footer
src/ui/               React UI kit
src/storage/          settings, IndexedDB
src/chess/            rules, game tree, notation, PGN, openings (no DOM)
src/engine/           UCI parser, engine, pool, scores, analysis hook
src/board/            Board, promotion picker, pieces, themes, sounds, eval bar, move list
src/review/           classification, accuracy, explanations (no DOM)
src/features/{learn,puzzles,play,review,analysis,settings,home}/
src/content/lessons/  lesson data in both languages
src/pages/            index.astro, [lang]/...
e2e/                  Playwright tests
```

Boundaries: `src/chess`, `src/engine` (except its React hook) and `src/review` never touch the DOM and are unit-tested in Node. `src/board` is presentational: it receives a position and reports moves. Features compose these and own their screens. Features do not import from each other.

## 8. Design tokens

Dark, warm grey, green accent; its own identity, not a copy.

```
--bg: #2b2926;  --surface: #33312d;  --surface-2: #3d3a36;  --border: #4a4742;
--text: #f2f0ec;  --text-dim: #b8b4ad;  --text-faint: #8a867f;
--accent: #86b44f;  --accent-hover: #97c460;  --accent-text: #1c2410;
--danger: #d64541;  --warn: #e8923a;  --info: #4f8fd0;  --ok: #7fb347;
--radius: 8px;  --radius-sm: 5px;
--space-1..6: 4, 8, 12, 16, 24, 32 px
--font: 'Inter Variable', system-ui, sans-serif;  base 16px, line-height 1.5
```

Layout: board on the left (as large as fits the viewport without scrolling, up to 720 px), panel on the right (380 px) from 900 px wide; below that, board on top at full width and the panel underneath. A phone held sideways (at least 560 px wide, at most 480 px high) has them side by side too: the board as tall as the window, the page scrolled past the header, and all that is needed to go on in the panel, which scrolls by itself. Touch targets at least 44 px.

## 9. Data

- **Openings**: `lichess-org/chess-openings` (CC0). A script builds `public/data/openings.json`: named positions and the set of all positions on named lines (the "book").
- **Puzzles**: a script streams `lichess_db_puzzle.csv.zst`, keeps well-rated puzzles (popularity ≥ 80, plays ≥ 500, rating deviation ≤ 90), and writes shards under `public/data/puzzles/`: `mixed/{band}.json` and `{theme}/{band}.json`, bands of 100 rating points from 400 to 2400, plus `index.json` with counts. A puzzle is `[id, fen, movesUci, rating, themes]`. Target: about 40,000 puzzles, under 8 MB. The shards are committed; the script is kept for refreshes.
- Russian names for puzzle themes and opening families are written fresh.

## 10. Testing and delivery

- Unit tests beside the code (`*.test.ts`), run with `npm test`. Logic is written test-first.
- Engine integration tests run the vendored engine in Node (`npm run test:engine`).
- End-to-end tests (`npm run test:e2e`) run against a production build served under a non-root base path.
- `npm run verify` = lint, type check, unit tests, build.
- CI on every push runs verify and the end-to-end tests. A second workflow deploys to GitHub Pages from `main`.
- Commits are small and frequent; one task, one or more commits.

## 11. Russian terms

король, ферзь, ладья, слон, конь, пешка; белые, чёрные; поле, вертикаль, горизонталь, диагональ; ход, взятие, шах, мат, пат, ничья; рокировка (короткая, длинная); взятие на проходе; превращение пешки; дебют, миттельшпиль, эндшпиль; вилка, связка, линейный удар, вскрытое нападение, вскрытый шах, двойной шах, незащищённая фигура, ловля фигуры, жертва, размен, отвлечение, завлечение, уничтожение защиты; мат по последней горизонтали, спёртый мат; проходная пешка; оценка, точность, лучший ход, зевок, ошибка, неточность; задача, рейтинг, подсказка, решение; разбор партии, анализ, урок, уровень; сдаться, взять ход назад, перевернуть доску.

Russian piece letters: Кр, Ф, Л, С, К. Default notation is figurines in both languages.

## 12. Lessons in version 1

**Level 0. The rules**: the board; the rook; the bishop; the queen; the king; the knight; the pawn; capturing; attack and defence; check; checkmate; mate in one; stalemate and draws; castling; en passant; promotion; piece values and fair trades; reading and writing moves; at the board.

**Level 1. First tactics and checkmates**: two-rook mate; king and queen mate; king and rook mate; back-rank mate; first mating patterns; hanging pieces; the fork; the pin; the skewer; discovered attack; double check; removing the defender; the sacrifice; control the centre; develop your pieces; king safety; common opening mistakes; trade when ahead; the passed pawn.

Each lesson has 6 to 10 steps. All positions and solutions are checked by a validator script (legal positions, legal solution moves, mates are mates, collect goals reachable).

## 13. Build order

1. **Foundation**: scaffold, site shell and languages, storage, chess core, engine, board kit.
2. **Features, in parallel**: play; analysis; review; puzzles; lesson player.
3. **Content**: the lessons of section 12 in both languages.
4. **Ship**: home, about, settings, CI and deployment, README in both languages, whole-site review.

Each feature gets its own plan under `docs/superpowers/plans/`.

## 14. Left to the builder

Component internals; exact CSS within the tokens; test structure; wording of interface strings within the terms above; tuning of bot levels and label edge cases, provided the rules in 5.3 and 5.4 hold.

## 15. Calls made without the owner (to confirm)

1. The whole first-version scope in section 2.
2. Public repository under MIT; GitHub Pages hosting.
3. Own review label names instead of chess.com's.
4. Progress saved only in the browser.
5. Synthesised sounds; Kaneo pieces, with an own king, as the default (until the carved ones came).
6. Formal «вы» in Russian.
7. The label `superb` only for the best move and up to 95% before it (first written as any move with `loss ≤ 2`, up to 97%): a queen given for a rook with nine pawns more was called superb. Morphy's 13.Rxd7 in the Opera Game still is.
8. What counts as a sacrifice for `superb` was narrowed after two readers found trades among them (4.h3, and the knight that a pawn takes back): 21 brilliant moves in 151 games instead of 39, the famous ones of Morphy, Réti, Légal, Byrne against Fischer and Rotlewi against Rubinstein still among them.
