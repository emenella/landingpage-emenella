import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

/**
 * Sitemap dynamique — AGENTS.md §7.5.
 *
 * Généérée à la demande par le Worker (SSR) avec l'URL réellement demandée
 * (production, staging, preview de PR) — contrairement à une sitemap statique
 * qui fige la base d'URL au build (d'où les previews qui pointaient vers le
 * mauvais domaine).
 *
 * Source des pages : collection « pages » (src/content/pages/{lang}/{slug}.json)
 * + les pages légales statiques (hors collection). Le 404 et l'API ne sont pas
 * indexables → exclus.
 */

export const prerender = false;

/** id d'une page de données (« fr/home », « fr/apropos », « en/home »…) → URL finale. */
function pageUrl(id: string): string {
  const [lang, slug, ...rest] = id.split('/');
  const path = rest.length > 0 ? [slug, ...rest].join('/') : slug;
  if (lang === 'fr') {
    // Français = langue par défaut, servie à la racine (home → « / », sinon « /{slug} »).
    return path === 'home' ? '/' : `/${path}`;
  }
  return `/${lang}/${path}`;
}

export const GET: APIRoute = async ({ url }) => {
  const entries = await getCollection('pages');

  const urls = [
    ...entries.map((entry) => pageUrl(entry.id)),
    // Pages statiques indexables (hors collection).
    '/mentions-legales',
    '/confidentialite',
  ];

  const base = url.origin.replace(/\/$/, '');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
