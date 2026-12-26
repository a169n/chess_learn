// @ts-check
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH keep the build portable to another host or path.
// On GitHub Pages the site is served from /chess_learn/, so build with BASE_PATH=/chess_learn/.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://a169n.github.io',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  output: 'static',
  integrations: [react()],
});
