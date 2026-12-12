import { z } from 'zod';
import { CtaSchema } from './common.ts';

/**
 * Configuration d'un site (partagée par toutes ses pages) : marque,
 * URL, contact, header / navigation / footer.
 *
 * Convention de fichiers (côté site, Content Collections Astro) :
 *   src/content/site/{lang}.json  — lang = nom du fichier (ex. « fr »)
 */
export const SiteConfigSchema = z.object({
  brand: z.object({
    name: z.string().min(1).describe('Nom de la marque (logo, <title>, copyright).'),
    owner: z.string().min(1).describe('Nom du porteur (footer, pages légales).'),
  }),
  urls: z.object({
    site: z.url().describe("URL absolue du site, ex. 'https://emenella.fr'."),
    ogImage: z.string().startsWith('/').describe('Chemin de l\u2019image sociale dans public/, ex. /og-image.png.'),
    plausibleDomain: z.string().min(1).describe('Domaine analytics Plausible (sans schéma), ex. emenella.fr.'),
  }),
  contact: z.object({
    email: z.email().describe('Adresse e-mail de contact.'),
    discordUrl: z.url().optional().describe('Invite du serveur Discord (CTA de contact).'),
    discordHandle: z.string().optional().describe('Handle Discord (affichage).'),
  }),
  nav: z
    .array(
      z.object({
        href: z.string().min(1).describe('Ancre (#offres) ou lien de page.'),
        label: z.string().min(1).describe('Libellé du lien.'),
      }),
    )
    .min(0)
    .max(6)
    .describe('Navigation du header (liens ancres ou pages).'),
  headerCta: CtaSchema.describe('Bouton d\u2019action du header, ex. « Demander un devis ».'),
  footer: z.object({
    tagline: z.string().min(1).describe('Ligne de positionnement du footer (après le nom du porteur).'),
    links: z
      .array(
        z.object({
          href: z.string().min(1).describe('Ancre ou lien de page.'),
          label: z.string().min(1).describe('Libellé du lien.'),
        }),
      )
      .min(0)
      .max(8)
      .describe('Liens du footer (ancres, pages légales…).'),
  }),
});

export type SiteConfig = z.infer<typeof SiteConfigSchema>;
