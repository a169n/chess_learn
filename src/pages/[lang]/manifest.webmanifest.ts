// The web app manifest of a language: how a phone or a computer shows the site once it is put on
// the home screen. There is no service worker: the site needs the network as before.
import type { APIRoute } from 'astro';
import { getDict, langStaticPaths } from '@/i18n';
import type { Lang } from '@/i18n/config';
import { BASE, localePath, withBase } from '@/lib/paths';

export const getStaticPaths = langStaticPaths;

export const GET: APIRoute<{ lang: Lang }> = ({ props: { lang } }) => {
  const { brand, home } = getDict(lang);
  const icon = (file: string, size: number, purpose: 'any' | 'maskable') => ({
    src: withBase(`icons/${file}`),
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  });
  const manifest = {
    // One app, whichever language it was installed from.
    id: BASE,
    lang,
    dir: 'ltr',
    name: brand.fullName,
    short_name: brand.name,
    description: home.description,
    start_url: localePath(lang),
    scope: BASE,
    display: 'standalone',
    // --surface, the colour of the header, and --bg of src/styles/tokens.css.
    theme_color: '#33312d',
    background_color: '#2b2926',
    categories: ['education', 'games'],
    icons: [
      icon('icon-192.png', 192, 'any'),
      icon('icon-512.png', 512, 'any'),
      icon('maskable-512.png', 512, 'maskable'),
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
