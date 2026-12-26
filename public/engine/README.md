# Chess engine

This directory holds the chess engine that runs in the visitor's browser.

- **Engine:** Stockfish 19, the "lite" single-threaded WebAssembly build of
  [Stockfish.js](https://github.com/nmrugg/stockfish.js).
- **Origin:** the npm package [`stockfish`](https://www.npmjs.com/package/stockfish), version 19.0.2:
  its files `bin/stockfish-19-lite-single.js` and `bin/stockfish-19-lite-single.wasm`.
- **Changes:** none. Both files are byte-for-byte copies of the published ones.
- **Licence:** GPL-3.0 (GNU General Public License, version 3). The full text is in
  [`Copying.txt`](Copying.txt), copied from the same package.
- **Source code:**
  - <https://github.com/nmrugg/stockfish.js/tree/v19.0.2>, the exact version these files were built
    from, with the engine source and the build script;
  - <https://github.com/official-stockfish/Stockfish>, the Stockfish engine it is based on.

## Checksums

| File                            | SHA-256                                                            |
| ------------------------------- | ------------------------------------------------------------------ |
| `stockfish-19-lite-single.js`   | `2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c` |
| `stockfish-19-lite-single.wasm` | `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de` |

## Updating

From the repository root, `node scripts/vendor-engine.mjs` downloads the package, copies the files
here again and prints their checksums. With the version unchanged it must leave `git status` clean.

## The other file here

`package.json` is not part of the engine. Its one setting tells Node.js to read the engine script as
CommonJS, which is how it is written, so that the engine tests can load the very file the site
serves. Browsers never read it.
