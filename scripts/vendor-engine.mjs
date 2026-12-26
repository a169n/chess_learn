// Copies the chess engine from the npm package `stockfish` into public/engine/, unmodified.
// The engine is GPL-3.0 and is shipped exactly as published: see public/engine/README.md.
//
// Usage: node scripts/vendor-engine.mjs
//
// Prints the SHA-256 of every copied file. Running it again must leave `git status` clean.
// After changing the version, update the sums in public/engine/README.md and
// THIRD_PARTY_NOTICES.md.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE = 'stockfish@19.0.2';

// Path inside the package -> file name in public/engine/.
const FILES = {
  'bin/stockfish-19-lite-single.js': 'stockfish-19-lite-single.js',
  'bin/stockfish-19-lite-single.wasm': 'stockfish-19-lite-single.wasm',
  'Copying.txt': 'Copying.txt',
};

const targetDir = fileURLToPath(new URL('../public/engine/', import.meta.url));
const workDir = mkdtempSync(join(tmpdir(), 'vendor-engine-'));

try {
  // Downloads the published tarball (about 160 MB) into the temporary directory.
  execSync(`npm pack ${PACKAGE} --silent`, {
    cwd: workDir,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const tarball = readdirSync(workDir).find((name) => name.endsWith('.tgz'));
  if (!tarball) throw new Error(`npm pack ${PACKAGE} produced no tarball`);

  // Extracts only the files that are needed.
  const members = Object.keys(FILES)
    .map((file) => `package/${file}`)
    .join(' ');
  execSync(`tar -xzf ${tarball} ${members}`, { cwd: workDir, stdio: 'inherit' });

  mkdirSync(targetDir, { recursive: true });
  for (const [from, to] of Object.entries(FILES)) {
    const bytes = readFileSync(join(workDir, 'package', from));
    writeFileSync(join(targetDir, to), bytes);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    console.log(`${sha256}  public/engine/${to}`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
