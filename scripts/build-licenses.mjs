// Writes public/licenses.txt: the name, version, licence and full licence text of every npm
// package whose code reaches the browser. Their licences ask for this: whoever passes the code
// on passes its copyright notice on with it. The About page links to the file.
//
// Usage: node scripts/build-licenses.mjs     (after `npm ci`; run it when a dependency changes)
//
// The packages and their versions come from package-lock.json, the texts from node_modules.
// The same lock file always gives the same text. src/features/home/licenses.test.ts fails when
// the committed file no longer matches, and when package.json names a dependency that is in none
// of the lists below.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** Packages whose code is in the scripts of the site, with everything they depend on. */
export const SHIPPED_WITH_DEPENDENCIES = [
  '@supabase/auth-js',
  'chess.js',
  'idb',
  'lucide-react',
  'react',
  'react-chessboard',
  'react-dom',
];

/**
 * Packages that build the site and leave a small piece of themselves in its pages: the script
 * that starts a component. What they depend on stays on the machine that builds.
 */
export const SHIPPED_ALONE = ['astro', '@astrojs/react-renderer'];

/** Dependencies of the project that leave no code in the site, or are credited elsewhere. */
export const NOT_IN_THE_LIST = [
  '@astrojs/react', // its browser part is the package @astrojs/react-renderer
  '@astrojs/sitemap', // runs while the site is built
  '@fontsource-variable/inter', // the font: public/fonts/inter/LICENSE.txt
];

const LICENSE_FILE = /^(licen[cs]e|copying|copyright|notice)/i;
const RULE = '='.repeat(80);

/** Where in the lock file the package `name` is that the package at `from` loads. */
function placeOf(packages, name, from) {
  let folder = from;
  for (;;) {
    const place = `${folder ? `${folder}/` : ''}node_modules/${name}`;
    if (packages[place]) return place;
    if (!folder) throw new Error(`package-lock.json has no package ${name}`);
    const parent = folder.lastIndexOf('/node_modules/');
    folder = parent === -1 ? '' : folder.slice(0, parent);
  }
}

/**
 * The packages that reach the browser, as { name, version, license, place }, ordered by name.
 * `place` is the folder of the package in the project, as the lock file writes it.
 */
export function shippedPackages(lock) {
  const { packages } = lock;
  const found = new Map();

  function add(name, from, withDependencies) {
    const place = placeOf(packages, name, from);
    if (found.has(place)) return;
    const { version, license, dependencies = {} } = packages[place];
    found.set(place, { name, version, license, place });
    if (!withDependencies) return;
    for (const dependency of Object.keys(dependencies)) add(dependency, place, true);
  }

  for (const name of SHIPPED_WITH_DEPENDENCIES) add(name, '', true);
  for (const name of SHIPPED_ALONE) add(name, '', false);
  return [...found.values()].sort((a, b) => (a.place < b.place ? -1 : 1));
}

/** The licence of a package as its authors wrote it: every licence and notice file it has. */
function licenseText(root, { name, place }) {
  const folder = join(root, place);
  const files = readdirSync(folder)
    .filter((file) => LICENSE_FILE.test(file))
    .sort();
  if (files.length === 0) throw new Error(`${name} comes without a licence file`);
  return files
    .map((file) => readFileSync(join(folder, file), 'utf8').replaceAll('\r\n', '\n').trim())
    .join('\n\n');
}

/** The line that names a package in the file. */
export function headingOf({ name, version, license }) {
  return `${name} ${version} (${license})`;
}

/** The text of public/licenses.txt for the project in the folder `root`. */
export function licensesText(root = ROOT) {
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const packages = shippedPackages(lock);
  const parts = [
    [
      'Open-source libraries in Tai Chess',
      '',
      'The scripts of this site contain code from the libraries below. Each is used under its',
      'own licence, which is given in full. This file is written by scripts/build-licenses.mjs.',
      '',
      ...packages.map((each) => `  ${headingOf(each)}`),
    ].join('\n'),
    ...packages.map((each) =>
      [RULE, headingOf(each), RULE, '', licenseText(root, each)].join('\n'),
    ),
  ];
  return `${parts.join('\n\n')}\n`;
}

// Run only when started as a script, not when a test imports it.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const text = licensesText();
  writeFileSync(join(ROOT, 'public/licenses.txt'), text);
  console.log(`public/licenses.txt: ${(text.length / 1024).toFixed(1)} kB`);
}
