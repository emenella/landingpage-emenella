// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // Utilise l'URL de preview Cloudflare en PR, sinon le domaine de production
  site: process.env.CF_PAGES_URL || 'https://emenella.fr',
  // Sessions non utilisés → pas de KV provisioning (AGENTS.md §7.1 : pas de dépendance inutile)
  session: false,
  adapter: cloudflare(),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
