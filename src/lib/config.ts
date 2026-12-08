/**
 * Constantes du site (AGENTS.md §1, §5, §11).
 *
 * Valeurs stables de la marque → codées ici (pas de variable d'environnement :
 * Vite n'expose que les variables `VITE_*` dans `import.meta.env`, et ces valeurs
 * sont compilées dans le HTML statique au build).
 *
 * À brancher avant mise en production (AGENTS.md §11.2) :
 * - DISCORD_URL : invite du serveur de suivi clients (handle « emenella ») — §11.2 (1).
 *   C'est une simple chaîne : remplacer ci-dessous quand le serveur est créé.
 */
export const SITE = {
  name: 'Emenella',
  owner: 'Erwan Menella',
  url: 'https://emenella.fr',
  email: 'contact@emenella.fr',
  // ⚠️ Placeholder — §11.2 (1) : remplacer par l'invite du serveur de suivi clients.
  discordUrl: 'https://discord.gg/emenella',
  discordHandle: 'emenella',
  ogImage: '/og-image.png',
  // Analytics — Plausible, sans cookies, pas de bandeau (AGENTS.md §7.6).
  plausibleDomain: 'emenella.fr',
} as const;
