// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
const site = process.env.CF_PAGES_URL || 'https://emenella.fr';
// [sitemap-debug] Visible dans le log GitHub Actions (job "Build")
console.log('[sitemap-debug] CF_PAGES_URL =', JSON.stringify(process.env.CF_PAGES_URL));
console.log('[sitemap-debug] site (base URL sitemap) =', site);

export default defineConfig({
  // Utilise l'URL de preview Cloudflare en PR, sinon le domaine de production
  site,
  // Sessions non utilisés → pas de KV provisioning (AGENTS.md §7.1 : pas de dépendance inutile)
  session: false,
  adapter: cloudflare(),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
