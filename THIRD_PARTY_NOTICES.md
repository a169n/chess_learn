# Third-party notices

The own code of Tai Chess (Тай Шахмат) is released under the MIT licence (see [LICENSE](LICENSE)). The site also
ships the third-party works listed here, each under its own licence.

## Opening names: Lichess chess-openings

- **What:** the names and ECO codes of chess openings with the moves that lead to them, from
  [chess-openings](https://github.com/lichess-org/chess-openings), a data set collected and kept
  up by Lichess and its contributors.
- **Files:** `public/data/openings.json`.
- **Origin:** the files `a.tsv` to `e.tsv` of that repository, as they were on its `master` branch
  on 26 December 2026, downloaded and converted by `scripts/build-openings.mjs`.
- **Changes:** the data is stored in another form. Every line of moves is played through; the file
  holds the position each line ends in with its ECO code and name, and a hash of every position on
  every line. The names themselves are unchanged.
- **Licence:** [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), a dedication to the
  public domain.

## Puzzles: Lichess puzzle database

- **What:** chess puzzles with their ratings and themes, from the
  [Lichess puzzle database](https://database.lichess.org/#puzzles), made by Lichess from games
  played there and rated by its players.
- **Files:** everything in `public/data/puzzles/` and in `public/data/day/` (the puzzles of the days).
- **Origin:** <https://database.lichess.org/lichess_db_puzzle.csv.zst> as published on
  1 December 2026, downloaded on 27 December 2026 and converted by `scripts/build-puzzles.mjs`
  and `scripts/build-day.mjs`.
- **Changes:** 1,092 puzzles for the days, and a selection of 32,872 puzzles out of 6,217,718: well-liked, often played ones with a
  rating from 400 to 2399, sorted into files by theme and rating. Of each puzzle the files keep the
  id, the position, the moves, the rating and those of its themes that the site offers; these are
  unchanged.
- **Licence:** [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), a dedication to the
  public domain.

## Chess engine: Stockfish

- **What:** Stockfish 19, the "lite" single-threaded WebAssembly build of
  [Stockfish.js](https://github.com/nmrugg/stockfish.js) (Chess.com, LLC), which is based on
  [Stockfish](https://github.com/official-stockfish/Stockfish) by T. Romstad, M. Costalba,
  J. Kiiski, G. Linscott and other contributors, with a neural network by Chris Bao (sscg13).
- **Files:** `public/engine/stockfish-19-lite-single.js` and
  `public/engine/stockfish-19-lite-single.wasm`.
- **Origin:** the npm package [`stockfish`](https://www.npmjs.com/package/stockfish), version 19.0.2,
  copied by `scripts/vendor-engine.mjs`.
- **Changes:** none. Both files are byte-for-byte copies of the published ones.
- **Licence:** GPL-3.0 (GNU General Public License, version 3). The full text is in
  [`public/engine/Copying.txt`](public/engine/Copying.txt).
- **Source code:** <https://github.com/nmrugg/stockfish.js/tree/v19.0.2> (the source of this exact
  version) and <https://github.com/official-stockfish/Stockfish>.

| File                            | SHA-256                                                            |
| ------------------------------- | ------------------------------------------------------------------ |
| `stockfish-19-lite-single.js`   | `2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c` |
| `stockfish-19-lite-single.wasm` | `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de` |

## Chess pieces: Kaneo

- **What:** the Kaneo chess piece set, drawn by Kadagaden, from the repository
  [chess-pieces](https://github.com/Kadagaden/chess-pieces). It is one of the piece
  sets the learner can choose, and most of another one, "Standard", is adapted from it.
- **Files:** the twelve images in `public/pieces/kaneo/`: `wK.svg`, `wQ.svg`, `wR.svg`, `wB.svg`,
  `wN.svg`, `wP.svg`, `bK.svg`, `bQ.svg`, `bR.svg`, `bB.svg`, `bN.svg` and `bP.svg`.
- **Origin:** the files of the same names in the folder `chess_kaneo` of that repository, as they
  were on its `master` branch on 26 December 2026
  (<https://raw.githubusercontent.com/Kadagaden/chess-pieces/master/chess_kaneo/>).
- **Changes:** none. The files are byte-for-byte copies; their checksums are in
  [`public/pieces/kaneo/README.md`](public/pieces/kaneo/README.md).
- **Adapted:** `public/pieces/standard/`, the set "Standard", holds the queens, rooks,
  bishops, knights and pawns of Kaneo with a changed outline colour. Its two kings are drawn for this
  project and are not part of Kaneo. See
  [`public/pieces/standard/README.md`](public/pieces/standard/README.md).
- **Author:** Kadagaden (<https://github.com/Kadagaden>).
- **Licence:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (Creative Commons
  Attribution 4.0 International).

## Libraries

- **What:** the libraries whose code is part of the scripts of the site: React, react-chessboard and
  what it is built on, chess.js, idb, Lucide, auth-js, Astro and others, under the MIT, BSD, ISC and 0BSD
  licences.
- **Files:** [`public/licenses.txt`](public/licenses.txt) names each with its version and gives its
  licence in full. The site serves it as `licenses.txt`; `scripts/build-licenses.mjs` writes it.
- **Pieces:** "Classic", another piece set the learner can choose, is the one that react-chessboard
  (MIT) brings with it.

## Font: Inter

- **What:** [Inter](https://rsms.me/inter/), the typeface of the site, as the variable font files
  (weights 100 to 900, upright) of the npm package
  [`@fontsource-variable/inter`](https://www.npmjs.com/package/@fontsource-variable/inter),
  version 6.0.0.
- **Files:** the `inter-*.woff2` files that the build copies from that package into the site's
  `_astro/` folder.
- **Changes:** none. The files are copies of the ones in the package, which is Inter split into
  one file per script (Latin, Cyrillic and so on).
- **Copyright:** Copyright 2020 The Inter Project Authors (<https://github.com/rsms/inter>).
- **Licence:** SIL Open Font License, Version 1.1. The full text is in
  [`public/fonts/inter/LICENSE.txt`](public/fonts/inter/LICENSE.txt), which the site serves as
  `fonts/inter/LICENSE.txt`.

## Letters of the name: Geologica

- **What:** [Geologica](https://github.com/googlefonts/geologica), the typeface in whose letters the
  name of the site is drawn.
- **Files:** the outlines of the letters in `src/brand/short-en.svg`, `short-kk-ru.svg`, `long-en.svg`
  and `long-kk-ru.svg`, and with them the name in the sharing pictures `public/og*.png`. The site ships
  no font file of Geologica.
- **Changes:** the letters are outlines, set closer together than the font sets them.
- **Copyright:** Copyright 2020 The Geologica Project Authors
  (<https://github.com/googlefonts/geologica>).
- **Licence:** SIL Open Font License, Version 1.1. The full text is in
  [`public/fonts/geologica/LICENSE.txt`](public/fonts/geologica/LICENSE.txt), which the site serves as
  `fonts/geologica/LICENSE.txt`.

## Tools of the promo film: animation-studio, three.js, Geologica

These are used only to make the film in `docs/promo/` anew. The site does not ship them.

### animation-studio

- **What:** parts of the engine of
  [claude-animation-studio](https://github.com/i-afaqrashid/claude-animation-studio), version 1.1.0:
  the page that draws a film picture by picture, the mixing and mastering of the sound and the check
  that sound and picture meet.
- **Files:** `util.js`, `render.js`, `audio/dsp.js`, `audio/mix.js`, `video/boot.js` and
  `video/gfx.js` in `docs/promo/source/film/engine/`.
- **Changes:** none. The files are byte-for-byte copies; the other files of the engine, its fonts
  among them, are left out.
- **Copyright:** Copyright (c) 2026 Afaq Rashid.
- **Licence:** MIT. The full text is in
  [`docs/promo/source/film/engine/LICENSE`](docs/promo/source/film/engine/LICENSE).

### three.js

- **What:** [three.js](https://threejs.org/), which draws the board of the film in three dimensions.
- **Files:** `docs/promo/source/film/vendor/three.module.min.js`.
- **Origin:** the file `build/three.module.min.js` of the npm package
  [`three`](https://www.npmjs.com/package/three), version 0.170.0.
- **Changes:** none. The file is a byte-for-byte copy.
- **Copyright:** Copyright © 2010-2024 three.js authors.
- **Licence:** MIT. The full text is in
  [`docs/promo/source/film/vendor/LICENSE`](docs/promo/source/film/vendor/LICENSE).

### Geologica, as a font

- **What:** Geologica in weight 800, for the words of the film.
- **Files:** the three `geologica-*.woff2` files in `docs/promo/source/film/fonts/`.
- **Origin:** the npm package
  [`@fontsource/geologica`](https://www.npmjs.com/package/@fontsource/geologica), version 5.3.1.
- **Changes:** none. The files are copies of the ones in the package.
- **Copyright:** Copyright 2020 The Geologica Project Authors
  (<https://github.com/googlefonts/geologica>).
- **Licence:** SIL Open Font License, Version 1.1. The full text is in
  [`docs/promo/source/film/fonts/LICENSE.txt`](docs/promo/source/film/fonts/LICENSE.txt).

Tai, the mark, the icons, the pictures of the ranks, those of the trail (`public/way/`) and the pawn of the sharing pictures are drawn for
this project and are under its own licence.
