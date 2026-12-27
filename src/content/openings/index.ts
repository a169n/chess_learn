// Every opening that is written, loaded: for the frontmatter of Astro pages and for tests. As with
// the lessons (src/content/lessons/index.ts), nothing that runs in the browser imports this: a page
// hands its component the one opening it shows.
import { CATALOGUE } from './catalogue';
import type { Opening } from './schema';

const files = import.meta.glob<{ opening?: Opening }>(['./data/*.ts', '!./data/*.test.ts'], {
  eager: true,
});

const written = Object.values(files).flatMap((file) => file.opening ?? []);

/** In the order of the catalogue. */
export const OPENINGS: Opening[] = CATALOGUE.flatMap(
  ({ id }) => written.find((opening) => opening.id === id) ?? [],
);
