// @ts-check
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { DEFAULT_LANG, OFFERED_LOCALES } from './src/i18n/config.ts';

/** The pages for visitors: those of a language, without the ones for developers. */
const PAGES = new RegExp(`/(${OFFERED_LOCALES.join('|')})/(?!dev/)`);

// SITE_URL and BASE_PATH keep the build portable to another host or path.
// On GitHub Pages the site is served from /chess_learn/, so build with BASE_PATH=/chess_learn/.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://a169n.github.io',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    react(),
    // Every page in every language, each with links to the others. Left out: the pages for
    // developers, and the root page, which only sends the visitor on to a language.
    sitemap({
      filter: (page) => PAGES.test(page),
      i18n: {
        defaultLocale: DEFAULT_LANG,
        locales: Object.fromEntries(OFFERED_LOCALES.map((lang) => [lang, lang])),
      },
    }),
  ],
  vite: {
    // `astro preview` stops with an error when its port is taken; pass --port to use another.
    // By default it would move to the next free port, and the end-to-end tests would then wait
    // three minutes for a server that is listening somewhere else (see playwright.config.ts).
    preview: { strictPort: true },
    // As old as the browsers the site still looks right in. Without it `(max-width: 899px)` is
    // written as `(width<=899px)`, which an iPhone understands only from iOS 16.4.
    build: { cssTarget: 'safari16' },
  },
});
