// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // Base d'URL informationnelle (Astro.site). La sitemap est dynamique
  // (src/pages/sitemap.xml.ts) : elle utilise l'URL réellement demandée,
  // donc les previews de PR pointent sur leur propre domaine.
  site: 'https://emenella.fr',
  // Sessions non utilisés → pas de KV provisioning (AGENTS.md §7.1 : pas de dépendance inutile)
  session: false,
  adapter: cloudflare(),
  vite: {
    plugins: [tailwindcss()],
  },
});
