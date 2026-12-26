// Every URL to a page or an asset is built here, so that the site also works
// when it is served from a sub-path such as /chess_learn/ on GitHub Pages.
import { isLang, type Lang } from '@/i18n/config';

/**
 * Joins a base path and a path below it with exactly one slash between them.
 * Missing or doubled slashes at the ends of either part are fine, and the result
 * always starts at the site root: `joinBase('chess_learn', '/ru/')` is `/chess_learn/ru/`.
 */
export function joinBase(base: string, path: string): string {
  const head = base.replace(/^\/+|\/+$/g, '');
  const tail = path.replace(/^\/+/, '');
  return (head ? `/${head}/` : '/') + tail;
}

/** The path the site is served from: `/`, or `/chess_learn/` on GitHub Pages. Always ends in `/`. */
export const BASE: string = joinBase(import.meta.env.BASE_URL, '');

/** URL of a file in `public/`: `withBase('engine/x.wasm')`. */
export function withBase(path: string): string {
  return joinBase(BASE, path);
}

/**
 * URL of a page in the given language. `path` is the page path without the language,
 * query or hash; leave it out for the home page. The result always ends in `/`.
 */
export function localePath(lang: Lang, path = ''): string {
  const page = path.replace(/^\/+|\/+$/g, '');
  return withBase(page ? `${lang}/${page}/` : `${lang}/`);
}

/**
 * URL of the same page in another language. `pathname` is the current page as
 * `Astro.url.pathname` or `location.pathname` gives it, base path included.
 * A page outside any language (the root page, the 404 page) leads to that language's home page.
 */
export function switchLang(pathname: string, to: Lang): string {
  const full = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const inSite = full.startsWith(BASE) ? full.slice(BASE.length) : full;
  const [first, ...rest] = inSite.split('/').filter(Boolean);
  return isLang(first) ? localePath(to, rest.join('/')) : localePath(to);
}
