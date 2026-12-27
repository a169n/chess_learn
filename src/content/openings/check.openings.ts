// The check for authors of openings, run many times while one is written:
//
//     OPENINGS=italian-game npm run openings:check
//
// Without OPENINGS it checks every opening file. For each it prints the problems (validate.ts and
// engineCheck.ts: these fail the check), then the engine's score of every move of every line. When
// an opening has no problem it writes answers/<id>.json, which belongs into the commit.
//
// What the engine found is kept in node_modules/.cache/openings, so that a second run asks it only
// about what has changed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, test } from 'vitest';
import { Engine } from '@/engine';
import { createNodeTransport } from '@/engine/testing';
import { CATALOGUE, entryOf, sideOfGroup } from './catalogue';
import { engineReport, formatAnswers, formatEngineReport, Rater, type Memory } from './engineCheck';
import { OPENINGS } from './index';
import type { Opening } from './schema';
import { taughtFor } from './taught';
import { playableLines, validateOpening } from './validate';

const files = import.meta.glob<{ opening?: Opening }>(['./data/*.ts', '!./data/*.test.ts']);
const CACHE = fileURLToPath(new URL('../../../node_modules/.cache/openings/', import.meta.url));

const named = (process.env.OPENINGS ?? '').split(/[\s,]+/).filter(Boolean);
const written = CATALOGUE.map(({ id }) => id).filter((id) => files[`./data/${id}.ts`]);
const ids = named.length > 0 ? named : written;

let engine: Promise<Engine> | undefined;
const startEngine = () => (engine ??= Engine.create({ transport: createNodeTransport() }));
afterAll(async () => (await engine)?.terminate());

function remembered(id: string): Memory {
  try {
    return JSON.parse(readFileSync(`${CACHE}${id}.json`, 'utf8')) as Memory;
  } catch {
    return {};
  }
}

/** What an opening with problems fails with: they are printed in their own list. */
function openingProblems(id: string, count: number): Error {
  const error = new Error(`${id}: ${count} ${count === 1 ? 'problem' : 'problems'}, listed above`);
  error.name = 'LessonProblems';
  return error;
}

async function load(id: string): Promise<Opening> {
  const file = files[`./data/${id}.ts`];
  if (!file) throw new Error(`there is no file src/content/openings/data/${id}.ts`);
  const { opening } = await file();
  if (!opening) throw new Error(`data/${id}.ts does not export \`opening\``);
  if (opening.id !== id) throw new Error(`the id in data/${id}.ts is "${opening.id}"`);
  return opening;
}

for (const id of ids) {
  test(`opening ${id}`, async () => {
    const opening = await load(id);
    const entry = entryOf(id);
    const problems = validateOpening(opening);
    console.log(`\n${id}\n${'='.repeat(id.length)}`);
    // Texts and moves first: they come at once, and the engine takes its time.
    for (const problem of problems) console.log(`  PROBLEM  ${problem}`);
    if (!entry) throw openingProblems(id, problems.length);

    console.log('  Asking the engine. The first time this takes some minutes.');
    const rater = new Rater(startEngine, remembered(id));
    const side = sideOfGroup(entry.group);
    const report = await engineReport(
      playableLines(opening),
      side,
      rater,
      taughtFor(side, OPENINGS),
    );
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(`${CACHE}${id}.json`, JSON.stringify(rater.asked));
    for (const problem of report.problems) console.log(`  PROBLEM  ${problem}`);
    console.log(`\n${formatEngineReport(report)}`);

    const count = problems.length + report.problems.length;
    if (count > 0) throw openingProblems(id, count);
    const to = fileURLToPath(new URL(`./answers/${id}.json`, import.meta.url));
    writeFileSync(to, formatAnswers(report.answers));
    console.log(`\n  No problems. Written: src/content/openings/answers/${id}.json`);
  });
}
