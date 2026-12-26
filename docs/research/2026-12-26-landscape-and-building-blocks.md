# Research digest: a free RU/EN chess learning site

Date: 2026-12-26. Status: background research for the design conversation. Nothing in this file is a decision.

## How this was produced, and how far to trust it

Seven research passes (competitors, engine, move explanations, hosting and stack, board, content and curriculum, plus an attempt to read chessigma.com directly) and three verification passes that re-checked the most consequential claims against primary sources. A few formulas and package facts were then re-read by hand.

Each fact carries a trust level:

- **[verified]** read in a primary source: a licence file, an official documentation repository, package metadata on the npm registry, or source code.
- **[search]** taken from web search extracts. The page itself could not be opened from the research sandbox. Probably right; check before relying on it.
- **[estimate]** derived or inferred from other facts.

Sites that could not be opened, so everything about them is [search] at best: chessigma.com, chess.com, lichess.org (the website; its source code and API specification on GitHub were readable), Wikibooks, Project Gutenberg, the Google, Chrome and Cloudflare documentation sites, and the Russian news and measurement sites.

This is research, not legal advice.

## 1. What a learner can already get for free

| Site | Free | Limited or paid | Notes |
|---|---|---|---|
| Chessigma | Unlimited game review; puzzles from the Lichess database; Russian interface [search] | "Supercoach", about $14 a month: AI coach chat, a personal daily plan built from your games, a player report, the full opening trainer (5 lines free), bots (2 free), Woodpecker sets (1 free). The free tier shows ads [search; sources disagree on the exact allowances] | Engine runs in the visitor's browser [search] |
| Chess.com | 1 Game Review a day, 3 rated puzzles a day, 1 lesson a day beyond "New to Chess" [search] | Gold about $7, Platinum about $11 (unlimited review), Diamond about $17 a month (coach explanations, Insights) [search] | Blocked in Russia since April 2022 and reported still blocked in November 2026 [search] |
| Lichess | Everything, with no ads [verified] | Nothing | Complete Russian interface [verified]. Review has no explanations in words. Learn covers the rules and first basics. Practice teaching text is English only [verified, search]. Server analysis is capped at 40 a day and 200 a week; in-browser analysis is not capped [verified] |
| Chesskit (open source, AGPL-3.0) | Unlimited in-browser review, play against Stockfish | Nothing | English only, no translation layer [verified] |
| WintrChess (open source, GPL-3.0) | Review with move labels | Nothing | Analysis goes through its own server; partly translated to Russian; asking for maintainers [verified] |
| DecodeChess, Aimchess, Chessiro | Small free allowances | Explanations and coaching are metered | [search] |

What follows from this:

- Unlimited engine review is a commodity. A review-only site gives a learner no reason to choose it.
- What is paywalled or missing elsewhere: explanations in plain words, training built from the learner's own mistakes, a structured course beyond the rules in Russian, and unlimited opening drilling and bots.
- Russian alone does not set a site apart. Lichess has it, and Chessigma reportedly does too.
- Review label names are a legal sensitivity. Chessigma reportedly renamed its labels after a trademark conversation with Chess.com [search; the only source is its own blog]. Chesskit's code uses its own names: Splendid, Perfect, Best, Excellent, Okay, Inaccuracy, Mistake, Blunder, Forced, Opening [verified]. Use own label names and own icons.

## 2. The engine, in the browser

**Which build.** The npm package `stockfish` 19.0.2 (Stockfish 19, GPL-3.0) [verified]. WASM file sizes read from the package: lite single-threaded 1.85 MB (about 1.2 MB gzipped), lite multi-threaded 1.70 MB, full 99 MB, asm.js fallback 3.2 MB. The package README recommends lite single-threaded and confirms it "works on any static host with no special configuration" [verified].

**Headers.** Single-threaded builds need no special HTTP headers. Multi-threaded builds need `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy` [verified]. The `credentialless` value is not supported by Safari or Firefox for Android, so `require-corp` is the portable one [verified]. That setting blocks third-party embeds such as video iframes. GitHub Pages cannot set headers (a service worker can add them: `coi-serviceworker`); Cloudflare can, through a `_headers` file [verified].

**How it is used.** A plain Web Worker that speaks UCI text over `postMessage`. Options include MultiPV, Skill Level, UCI_LimitStrength and UCI_Elo [read by the researcher in the package].

**Speed.** Third-party measurements of the same 1.2 MB network (maiachess.com engineering notes): depth 12 in tens of milliseconds and depth 18 in 0.2 to 0.6 s per position on an iPhone 12; desktop depth 18 in about 1.2 to 1.7 s [verified in part; the desktop figure was corrected by the verification pass]. A whole-game review of about 80 positions therefore takes a few seconds at depth 12 and roughly 10 to 60 s at depth 18, depending on device and the number of workers [estimate]. Benchmark on real devices before fixing defaults.

**Memory.** Each engine instance declares 128 MiB of initial memory. Chesskit caps its worker pool at 2 on iOS, 4 on other phones and 8 on desktop [verified].

**Licence duties.** Serving the WASM file is conveying under GPLv3: ship the licence, give clear directions to the exact corresponding source next to the binary, and keep that source available [verified in the licence text]. Whether the rest of a site's code must also be GPL when the engine is a separate worker speaking UCI is not settled by the licence text. Common practice treats it as a separate program (Chess.com publishes stockfish.js as GPL with its own code separate), but that reading is untested [interpretation]. An open-source site under GPL or AGPL removes the question.

**Strength floor.** Official Stockfish cannot be set below about 1320 Elo: `LowestElo = 1320`, `HighestElo = 3190` [verified in `search.h`]. That is far too strong for a beginner. Lichess's in-browser bots get their weakness from a move-selection layer over a multi-PV search, not from engine settings [read in source; AGPL, so the idea is reusable and the code is not unless the site is AGPL]. Plan: an own move picker that aims at a target loss per level for the low levels, and UCI_Elo from 1320 upward. Maia human-like networks are a possible later download: 11 to 46 MB, copyleft, with reported memory failures on phones [search].

**Review maths.** All [verified] in source unless marked:

- Win% = 50 + 50 × (2 / (1 + exp(−0.00368208 × cp)) − 1), with cp capped at ±1000 (scalachess `eval.scala`).
- Move accuracy = 103.1668100711649 × exp(−0.04354415386753951 × (winBefore − winAfter)) − 3.166924740191411, clamped to 0..100 (lila `AccuracyPercent.scala`).
- Game accuracy = the mean of a volatility-weighted mean and a harmonic mean of the move accuracies; window size = (plies − 1) / 10 clamped to 2..8 (same file).
- Chesskit's labels by Win% loss: more than 20 blunder, more than 10 mistake, more than 5 inaccuracy, more than 2 okay, otherwise excellent (`moveClassification.ts`).
- Lichess marks inaccuracy, mistake and blunder at drops of 0.1, 0.2 and 0.3 on its −1..+1 scale, which is 5, 10 and 15 Win% points [read by the researcher; not re-read].
- Chess.com's published cut-offs in "expected points": 0.02, 0.05, 0.10, 0.20 [search].
- "Only good move" and "sound sacrifice" labels have open implementations in Chesskit (AGPL) and WintrChess (GPL). The ideas can be reimplemented; the code can be copied only into a site with a compatible licence.
- An estimated rating from one game is very noisy. The only open formula found is Chesskit's heuristic on average centipawn loss. Show a rough band or leave it out.

**Cloud evaluations.** The Lichess cloud-eval API is free, sends CORS headers and needs no key, but its specification says "use this endpoint to fetch a few positions here and there" and "only make one request at a time" [verified]. Do not depend on it. Lichess also publishes a CC0 database of Stockfish evaluations [verified].

## 3. Explaining mistakes in words

**A free AI chat for everyone is not possible at zero cost.** Hosted free tiers are capped at tens to about a thousand requests a day for a whole site, and several were cut during 2026 [search]. Chrome's built-in model does not list Russian [search, unconfirmed]. In-browser models through WebLLM need WebGPU and roughly 2 to 4 GB of GPU memory for models that write usable text [verified figures] and are unreliable on phones.

**Language models misstate chess positions.** One 2026 preprint (arXiv 2608.04240) reports a frontier model without tools making incorrect sub-claims 22% of the time, and small open models over 40% [verified in the abstract]. A model should only rephrase facts that the engine and rules have already established.

**Rule-based detection is practical.** The Lichess puzzle tagger (`ornicar/lichess-puzzler`, AGPL-3.0 [verified]) finds more than 40 motifs (fork, pin, skewer, hanging piece, trapped piece, discovered attack, named mates) with short functions over attack maps and the engine's line. Smaller references: `chess_detect` (MIT, Python, Russian and English output) and the npm package `chess-tactics` (GPL-3.0-or-later, version 0.0.14). chess.js provides `attackers()` and `isAttacked()`; working out who wins a capture sequence has to be hand-written.

**Two languages.** Russian sentences need case and gender forms for piece names (оставляет коня / ладью без защиты). Fluent (`@fluent/bundle`, Apache-2.0) or ICU MessageFormat handles this. Lichess's Russian strings are a terminology reference; its Russian files are AGPL, while the English puzzle-theme source is CC0 [verified].

**Strategy.** Stockfish no longer has a hand-written evaluation, so it cannot supply a breakdown such as king safety or pawn structure. Strategic hints need own simple board rules, worded as hints and shown only when the engine also dislikes the move.

**What helps people learn** [search]. In a study of 44,213 Chess.com players (Southwick et al., Psychological Science, 2026; observational), deliberate practice such as reviews, lessons and puzzles showed about 3.6 times the learning efficiency of playing. General learning research supports testing yourself, corrective feedback and meeting the same item again days later. No chess-specific trial of puzzles made from one's own games was found.

**A staged approach.** (1) A verdict, the better move and "find a better move" checked by the engine. (2) Motif sentences, said only when the engine's line confirms them. (3) A mistake bank on the device with spaced repetition (`ts-fsrs`, MIT) plus Lichess puzzles on the motif just missed. (4) Opening-principle hints. (5) Optionally, a language model that rephrases the verified fact sheet, running on the visitor's own key or in their browser.

## 4. The board: a chess.com feel from legal parts

**Not reusable.** Chess.com's piece sets (including Neo), sounds, icons and board images are its own [search: user agreement]. Colours and generic behaviours are not protected [general principle, not legal advice].

**Look-and-feel checklist.** Values come from third-party reproductions; tune by eye.

1. Flat green board: light `#EBECD0`, dark about `#779556` (older classic `#EEEED2` / `#769656`).
2. Coordinates inside the board: rank digits top-left, file letters bottom-right, in the opposite square colour.
3. Last move and selected square: yellow overlay at about 0.5 opacity.
4. Legal moves: a dot `rgba(0,0,0,0.14)` about a third of the square; a ring on capturable pieces.
5. Drag and click-to-move; click moves animate in about 150 to 250 ms.
6. Right-click marks and arrows: red `rgb(235,97,80)`, orange `rgb(255,170,0)`, blue `rgb(82,176,220)`, green `rgb(172,206,89)` at about 0.8 opacity, chosen with Ctrl, Alt and Shift; a left click clears them.
7. Promotion picker on the promotion square, with an auto-queen setting.
8. A distinct sound per event: move, capture, castle, check, promotion, illegal move, game start, game end.
9. Evaluation bar beside the board.
10. A round label badge at the top-right corner of the destination square, with the from and to squares tinted in the label colour.
11. Move list in two columns with figurine notation.

**Pieces.** Kaneo by Kadagaden is described by its author as "inspired by the Neo pieces of chess.com" and is CC BY 4.0 [verified]: credit required, changes and commercial use allowed. Because it deliberately resembles proprietary art, keep the piece set swappable. Fallbacks: RhosGFX (CC0) recoloured, and Cburnett (GPLv2+ according to Lichess) as a classic option. Avoid CC BY-NC-SA sets (Staunty, Tatiana, Maestro) and Kadagaden's "Maestro BW", which derives from one.

**Sounds.** Lichess's default "standard" sounds are listed as non-free [verified]. Use CC0 samples (Kenney Interface Sounds, CC0 confirmed through a mirror) or own recordings.

**Libraries**, as on npm on 2026-12-26 [verified]:

| Package | Version | Licence | Notes |
|---|---|---|---|
| react-chessboard | 5.12.4 | MIT | Needs React 19. Custom square rendering, arrows with modifier-key colours. Version 5 removed premoves and the promotion dialog |
| @lichess-org/chessground | 10.5.0 | GPL-3.0-or-later | The most mature board. Using it puts the whole site under GPL |
| cm-chessboard | 8.15.8 | MIT | No framework needed. Extensions for markers, arrows, promotion dialog, keyboard input |
| chess.js | 1.4.0 | BSD-2-Clause | Rules, SAN, FEN, main-line PGN |
| @mliebelt/pgn-parser | 1.6.0 | Apache-2.0 | PGN with variations, comments and arrow annotations |

Custom work in every stack: promotion picker, evaluation bar, label badges, move list, and Russian screen-reader text.

## 5. Content and curriculum

**Puzzles.** The Lichess puzzle database is CC0 [verified] and holds about 6.2 million puzzles [search]. CSV columns: PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl, OpeningTags, DailyDate [verified]. The FEN is the position before the opponent's move: play the first move, and the solution starts at the second. On a final mate in one, any mating move must be accepted [verified]. Subset it at build time into JSON files per theme and rating band; 30 to 50 thousand puzzles come to roughly 5 to 7 MB [estimate].

**Theme names.** English names and descriptions are CC0; the Russian translation in Lichess is AGPL [verified].

**Openings.** `lichess-org/chess-openings` is CC0 with 3,865 named lines in English only [licence verified; count by the researcher]. Russian names for the roughly 149 opening families have to be written by hand.

**Lichess APIs.** The opening explorer declares OAuth in the API specification, so it needs a logged-in Lichess user. The tablebase needs no authentication and sends CORS headers [verified]. The specification also says every request must carry a User-Agent header, which page scripts cannot set, so browser-direct calls are uncertain until tested.

**Lesson text.** Nothing ready-made can be reused in Russian without a copyleft licence. Lichess Learn and all Lichess Russian strings are AGPL [verified]. Wikibooks and Wikipedia are CC BY-SA [search]. English classics by Capablanca (1921) and Emanuel Lasker (1896) are public domain, but their Russian translations are still protected through the translators [search]. Lessons have to be written fresh in both languages.

**Order of topics.** The Dutch Steps Method, Lichess, Chess.com, ChessKid and Russian school programmes agree on the order [search]: board and pieces, capture and defence, check and mate in one, special rules, piece values, basic mates, then double attack, pin and discovered attack, and only later pawn endings and strategy.

**A possible skeleton.** Level 0 Rules. Level 1 First tactics and mates. Level 2 Improver (pawn endings, deflection, mate in 2 to 3, first openings). Level 3 Intermediate (rook endings, pawn structure, planning, annotated games). A realistic first version is Levels 0 and 1: about 12 units, 40 short lessons and 250 to 350 authored positions.

**Lesson formats that fit plain data.** Piece-movement drills (position, target squares, scripted replies); play a position against the engine with a goal (mate, mate in N, draw in N, reach +N in N moves); puzzle lines; multiple-choice or click-the-square quizzes; annotated games.

**Russian notation.** Кр, Ф, Л, С, К for king, queen, rook, bishop, knight; castling is written 0-0 and 0-0-0. The Russian К (knight) clashes with the Latin K (king), so figurines are the safe default, with a toggle for letters. Lichess offers its Russian users only figurines or Latin letters [verified].

**Glossary seeds.** fork вилка; pin связка; skewer линейный удар; discovered attack вскрытое нападение; double check двойной шах; deflection отвлечение; attraction завлечение; interference перекрытие; zwischenzug промежуточный ход; hanging piece незащищённая фигура; sacrifice жертва; en passant взятие на проходе; castling рокировка; promotion превращение; stalemate пат; zugzwang цугцванг; smothered mate спёртый мат; back-rank mate мат на последней горизонтали; opposition оппозиция.

## 6. Hosting, storage and stack

**A static site with no backend can run at zero cost.**

**Hosts.**

- Cloudflare free plan: 25 MiB per file, 20,000 files, response headers through `_headers` [verified]. Cloudflare's own documentation says Russian internet providers "restrict data transfer to approximately 16 KB per connection", leaving its sites "inaccessible or unusable" for visitors in Russia [verified].
- GitHub Pages: 1 GB site, a soft 100 GB a month, no header control, not to be used to run an online business [verified]. It was reachable from Russia in a November 2026 measurement, but access is reported to be degrading [search].
- Netlify's free plan is credit-based, about 15 GB a month; Vercel Hobby is for non-commercial personal use and unreliable from Russia on custom domains; Firebase allows 10 GB a month [search].
- Suggested: one build deployed to both GitHub Pages and Cloudflare. Keep it portable (configurable base path, everything self-hosted, no third-party requests) and make it work offline after the first load.

**Game import.** Chess.com is blocked in Russia, so importing games from its API will probably fail for visitors there. PGN paste or upload is the baseline. Lichess game export is anonymous and sends CORS headers [verified in the specification].

**Progress.** IndexedDB plus export and import of a file. Safari can delete script-written storage after seven days of browser use without a visit when tracking prevention is on [verified]; installed web apps are reportedly exempt [search]. Accounts would bring Russian and Kazakh data-localisation rules and GDPR [search], so avoid them in a first version.

**Stack options**, versions as on npm on 2026-12-26 [verified]:

- Astro 7.5 with React 19 islands. Lesson pages are plain HTML, which matters because Yandex does not reliably run JavaScript [search]. Built-in locale routing and a sitemap with hreflang.
- Vite 8 with React Router 8 prerendering. One app and simpler shared state, but more JavaScript on text pages.
- SvelteKit 3 or Nuxt 4. Their board components are chessground wrappers under GPL.
- Next.js 16 static export. It loses headers, redirects and middleware in export mode.

**Languages.** `/en/` and `/ru/` prefixes on every page, a static chooser at `/`, hreflang links in the head. Russian needs the plural forms one, few, many, other. Paraglide JS 3 or i18next. Self-host fonts with Cyrillic coverage (Inter, Golos Text, Onest, Manrope, Noto Sans; OFL, available through Fontsource).

**Offline.** `vite-plugin-pwa` 2 can precache the 1.85 MB engine.

**Analytics.** None at launch.

## 7. What the verification pass corrected

- "Every other maintained browser engine needs SharedArrayBuffer" was overstated: the single-threaded `stockfish` builds do not.
- WintrChess analyses through its own server, so it is not an example of purely in-browser review.
- Lichess Learn goes a little beyond the bare rules (protection, combat, check in two, piece value).
- The Lichess `/masters` opening explorer also declares OAuth in the API specification.
- Desktop depth-18 time in the Maia notes is 1.25 to 1.66 s, not 0.76 s.
- "A free learning site fits GitHub Pages' terms" was too quick: Pages may not be used to run an online business, and an account gets one user or organisation site.
- `navigator.storage.persist()` is not silent in Firefox, which shows a prompt.
- Code under CC BY-NC-SA (the abandoned freechess) can be reused non-commercially, but cannot be mixed into GPL code.
- Chesskit's README label list is out of step with its code.

## 8. Still unverified, because the live sites could not be opened

- Chessigma: exact free-plan allowances, prices, interface languages.
- Chess.com: current free limits and prices, the wording of its user agreement.
- Reachability from Russia of GitHub Pages, Netlify, Vercel and Lichess.
- Limits and terms of free language-model tiers.
- Copyright details for Wikibooks, Gutenberg texts and Russian translations.

## 9. Questions only the owner can answer

1. Who is the first learner: someone who does not know the rules, or someone who already plays online?
2. Which Chessigma limit was the problem: coach chat, opening lines, bots, the personal plan, the report, or the ads?
3. Where will most learners be: inside Russia, in Kazakhstan or other CIS countries, or elsewhere? This decides hosting and how much to rely on Chess.com import.
4. May the whole site's source be public under a copyleft licence (GPL or AGPL)? That decides which board library and which existing code can be used.
5. Are written, rule-based explanations enough, or is a chat-style AI coach expected?
6. Is progress saved on one device acceptable for a first version, or must it sync?
7. Who writes and proofreads the Russian lesson text?
8. Does "free" also mean nothing to pay to run the site, including a domain name?
9. Mostly phones or mostly computers?

## Key primary sources

- https://raw.githubusercontent.com/nmrugg/stockfish.js/master/README.md
- https://raw.githubusercontent.com/official-stockfish/Stockfish/master/Copying.txt
- https://raw.githubusercontent.com/official-stockfish/Stockfish/master/src/search.h
- https://raw.githubusercontent.com/lichess-org/scalachess/master/core/src/main/scala/eval.scala
- https://raw.githubusercontent.com/lichess-org/lila/master/modules/analyse/src/main/AccuracyPercent.scala
- https://raw.githubusercontent.com/lichess-org/lila/master/COPYING.md
- https://raw.githubusercontent.com/lichess-org/lila/master/modules/fishnet/src/main/FishnetLimiter.scala
- https://raw.githubusercontent.com/lichess-org/database/master/web/index.html.tpl
- https://raw.githubusercontent.com/lichess-org/chess-openings/master/README.md
- https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/lichess-api.yaml
- https://raw.githubusercontent.com/GuillaumeSD/Chesskit/main/README.md
- https://raw.githubusercontent.com/GuillaumeSD/Chesskit/main/src/lib/engine/helpers/moveClassification.ts
- https://raw.githubusercontent.com/ornicar/lichess-puzzler/master/LICENSE
- https://raw.githubusercontent.com/Kadagaden/chess-pieces/master/README.md
- https://raw.githubusercontent.com/Clariity/react-chessboard/main/docs/G_UpgradeToV5.mdx
- https://raw.githubusercontent.com/cloudflare/cloudflare-docs/production/src/content/docs/pages/platform/limits.mdx
- https://raw.githubusercontent.com/cloudflare/cloudflare-docs/production/src/content/docs/support/troubleshooting/general-troubleshooting/service-disruption.mdx
- https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/github-pages-limits.md
- https://raw.githubusercontent.com/mdn/browser-compat-data/main/http/headers/Cross-Origin-Embedder-Policy.json
- https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md
- https://raw.githubusercontent.com/mlc-ai/web-llm/main/src/config.ts
- https://raw.githubusercontent.com/CSSLab/maia-platform-frontend/master/LOADING.md
- https://arxiv.org/abs/2608.04240
- npm registry entries for `stockfish`, `react-chessboard`, `@lichess-org/chessground`, `cm-chessboard`, `chess.js`, `@mliebelt/pgn-parser`, `astro`, `vite`, `react`, `ts-fsrs`, `@fluent/bundle`, `vite-plugin-pwa`, `@inlang/paraglide-js`
