import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { PageDataSchema, SiteConfigSchema } from '@emenella/site-kit';

/**
 * Content layer — les pages du site sont des fichiers de données JSON validés
 * par le schéma partagé @emenella/site-kit (erreurs lisibles au build).
 *
 * Convention :
 *   src/content/pages/{lang}/{slug}.json  → une page (SEO + liste de blocs)
 *   src/content/site/{lang}.json          → la configuration du site (marque, header, footer)
 *
 * L'identifiant d'une entrée est son chemin relatif : « fr/home », « en/apropos », « fr ».
 */

const pages = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/pages' }),
  schema: PageDataSchema,
});

const site = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/site' }),
  schema: SiteConfigSchema,
});

export const collections = { pages, site };
