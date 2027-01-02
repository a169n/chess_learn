// @vitest-environment node
// public/licenses.txt, which the About page links to, is written by a script and committed.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import {
  headingOf,
  licensesText,
  NOT_IN_THE_LIST,
  SHIPPED_ALONE,
  SHIPPED_WITH_DEPENDENCIES,
  shippedPackages,
} from '../../../scripts/build-licenses.mjs';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const read = (path: string) => readFileSync(root + path, 'utf8');

describe('the packages whose code reaches the browser', () => {
  test('come with what they depend on, each once, ordered by name', () => {
    const lock = {
      packages: {
        'node_modules/astro': { version: '7.0.0', license: 'MIT', dependencies: { zod: '1' } },
        'node_modules/@astrojs/react-renderer': { version: '1.0.0', license: 'MIT' },
        'node_modules/@supabase/auth-js': { version: '2.0.0', license: 'MIT' },
        'node_modules/chess.js': { version: '1.4.0', license: 'BSD-2-Clause' },
        'node_modules/idb': { version: '8.0.4', license: 'ISC' },
        'node_modules/lucide-react': { version: '1.0.0', license: 'ISC' },
        'node_modules/react': { version: '19.0.0', license: 'MIT' },
        'node_modules/react-dom': {
          version: '19.0.0',
          license: 'MIT',
          dependencies: { scheduler: '1' },
        },
        'node_modules/scheduler': { version: '1.0.0', license: 'MIT' },
        'node_modules/react-chessboard': {
          version: '5.0.0',
          license: 'MIT',
          dependencies: { drag: '2', scheduler: '2' },
        },
        'node_modules/drag': { version: '2.0.0', license: 'MIT', dependencies: { scheduler: '1' } },
        'node_modules/react-chessboard/node_modules/scheduler': {
          version: '2.0.0',
          license: 'MIT',
        },
        'node_modules/zod': { version: '1.0.0', license: 'MIT' },
      },
    };
    expect(shippedPackages(lock).map(headingOf)).toEqual([
      '@astrojs/react-renderer 1.0.0 (MIT)',
      '@supabase/auth-js 2.0.0 (MIT)',
      'astro 7.0.0 (MIT)',
      'chess.js 1.4.0 (BSD-2-Clause)',
      'drag 2.0.0 (MIT)',
      'idb 8.0.4 (ISC)',
      'lucide-react 1.0.0 (ISC)',
      'react 19.0.0 (MIT)',
      'react-chessboard 5.0.0 (MIT)',
      'scheduler 2.0.0 (MIT)',
      'react-dom 19.0.0 (MIT)',
      'scheduler 1.0.0 (MIT)',
    ]);
  });

  test('a package the lock file does not have is an error', () => {
    expect(() => shippedPackages({ packages: {} })).toThrow('package-lock.json has no package');
  });

  test('every dependency of the project has been sorted into one of the lists', () => {
    const { dependencies } = JSON.parse(read('package.json')) as {
      dependencies: Record<string, string>;
    };
    const known = [...SHIPPED_WITH_DEPENDENCIES, ...SHIPPED_ALONE, ...NOT_IN_THE_LIST];
    expect(Object.keys(dependencies).filter((name) => !known.includes(name))).toEqual([]);
  });
});

describe('public/licenses.txt', () => {
  const file = read('public/licenses.txt');

  test('names every package of package-lock.json that reaches the browser', () => {
    const packages = shippedPackages(JSON.parse(read('package-lock.json')));
    expect(packages.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['react', 'react-dom', 'scheduler', '@dnd-kit/core', 'tslib']),
    );
    for (const each of packages) {
      expect(file, 'run: node scripts/build-licenses.mjs').toContain(`\n${headingOf(each)}\n`);
    }
  });

  test('is what the script writes', () => {
    expect(file === licensesText(), 'run: node scripts/build-licenses.mjs').toBe(true);
  });

  test('holds the full texts', () => {
    expect(file).toContain('Copyright (c) Meta Platforms, Inc. and affiliates.');
    expect(file).toContain('Permission is hereby granted, free of charge');
    expect(file).toContain('Redistribution and use in source and binary forms');
  });
});
