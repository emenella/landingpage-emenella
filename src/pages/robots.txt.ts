import type { APIRoute } from 'astro';

/**
 * robots.txt dynamique — AGENTS.md §7.5.
 *
 * Générée à la demande (SSR) pour adapter le comportement selon l'environnement :
 * - Production (emenella.fr) : indexation autorisée.
 * - Previews de PR / staging (workers.dev) : indexation bloquée.
 *
 * La référence sitemap utilise toujours l'URL réelle de l'environnement
 * (url.origin), donc elle est correcte sur prod, staging et previews de PR.
 *
 * Cache : 1 heure (le contenu ne change que rarement).
 */

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const isProd =
    url.hostname === 'emenella.fr' || url.hostname.endsWith('.emenella.fr');

  const base = url.origin.replace(/\/$/, '');
  const sitemapUrl = `${base}/sitemap.xml`;

  const content = isProd
    ? `# Production — indexation autorisée
User-agent: *
Allow: /

Sitemap: ${sitemapUrl}
`
    : `# Preview / Staging — indexation bloquée
User-agent: SeollaBot
Allow: /

User-agent: *
Disallow: /

Sitemap: ${sitemapUrl}
`;

  return new Response(content, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
