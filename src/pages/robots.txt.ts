import type { APIRoute } from 'astro';

/**
 * robots.txt dynamique — AGENTS.md §7.5.
 *
 * Générée à la demande (SSR) pour adapter le comportement selon l'environnement :
 * - Production (emenella.fr) : indexation autorisée + référence à la sitemap.
 * - Previews de PR (workers.dev) : indexation bloquée (pas de contenu dupliqué
 *   chez les moteurs de recherche).
 *
 * Cache : 1 heure (suffisant — le fichier ne change que rarement).
 */

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const isProd =
    url.hostname === 'emenella.fr' || url.hostname.endsWith('.emenella.fr');

  const content = isProd
    ? `# Production — indexation autorisée
User-agent: *
Allow: /

Sitemap: https://emenella.fr/sitemap.xml
`
    : `# Preview — indexation bloquée
User-agent: *
Disallow: /
`;

  return new Response(content, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
