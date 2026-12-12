import { z } from 'zod';
import { BlockSchema } from './blocks.ts';

/**
 * Données d'une page : référencement + liste ordonnée de blocs de contenu.
 *
 * Convention de fichiers (côté site, Content Collections Astro) :
 *   src/content/pages/{lang}/{slug}.json
 *   — slug = nom du fichier (ex. « home.json » → page d'accueil)
 *   — lang = premier segment du chemin (ex. « fr »)
 */
export const PageDataSchema = z.object({
  title: z
    .string()
    .min(1)
    .max(75)
    .describe('Titre complet de la page (<title> et og:title), marque comprise (60 caractères recommandés).'),
  description: z
    .string()
    .min(1)
    .max(170)
    .describe('Meta description / og:description (une phrase, mots-clés inclus).'),
  jsonLd: z
    .array(z.record(z.string(), z.unknown()))
    .optional()
    .describe('Blocs JSON-LD bruts (schema.org) insérés dans le <head>. Le FAQPage est généré automatiquement par le site depuis le bloc « faq ».'),
  blocks: z
    .array(BlockSchema)
    .min(1)
    .describe('Blocs de contenu, dans l\u2019ordre d\u2019affichage.'),
});

export type PageData = z.infer<typeof PageDataSchema>;
