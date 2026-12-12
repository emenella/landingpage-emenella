#!/usr/bin/env node
/**
 * Export du schéma de données pour le travail avec une IA.
 *
 *   pnpm schema
 *
 * Génère dans docs/schema/ :
 * — page.schema.json : JSON Schema (Zod v4 → z.toJSONSchema) d'un fichier de page
 * — site.schema.json : JSON Schema d'un fichier de configuration de site
 * — blocks.md      : « cookbook » des blocs (description + exemple valide par type)
 *
 * Ces fichiers sont la référence que l'on donne à une IA pour modifier les
 * données (cf. docs/AI-EDITING.md). À régénérer après toute évolution du
 * schéma dans packages/site-kit.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { BLOCK_DOCS, PageDataSchema, SiteConfigSchema } from '@emenella/site-kit';

const root = fileURLToPath(new URL('../', import.meta.url));
const outDir = join(root, 'docs/schema');
mkdirSync(outDir, { recursive: true });

const pageJsonSchema = z.toJSONSchema(PageDataSchema);
const siteJsonSchema = z.toJSONSchema(SiteConfigSchema);
const maxOf = (prop: unknown): number =>
  ((prop as { maxLength?: number } | undefined)?.maxLength ?? 0);
const titleMax = maxOf(pageJsonSchema.properties?.title) || 'n';
const descriptionMax = maxOf(pageJsonSchema.properties?.description) || 'n';

writeFileSync(
  join(outDir, 'page.schema.json'),
  `${JSON.stringify(pageJsonSchema, null, 2)}\n`,
);

writeFileSync(
  join(outDir, 'site.schema.json'),
  `${JSON.stringify(siteJsonSchema, null, 2)}\n`,
);

const lines: string[] = [
  '# Cookbook des blocs',
  '',
  '> Généré automatiquement (`pnpm schema`) depuis le schéma partagé',
  '> `packages/site-kit` — **ne pas éditer à la main** : régénérer plutôt.',
  '',
  'Un fichier de page (`src/content/pages/{lang}/{slug}.json`) est un objet JSON :',
  '',
  '```json',
  '{',
  `  "title": "Titre complet de la page (≤ ${titleMax} caractères)",`,
  `  "description": "Meta description (≤ ${descriptionMax} caractères)",`,
  '  "jsonLd": [ /* optionnel : blocs JSON-LD bruts (schema.org) */ ],',
  '  "blocks": [ /* liste ordonnée de blocs — un par section de la page */ ]',
  '}',
  '```',
  '',
  'Chaque bloc a un `type` (ci-dessous) et des champs propres à ce type.',
  'Les champs marqués « Markdown » acceptent le Markdown léger',
  '(**gras**, [lien](url), `code`, listes) ; le texte simple est accepté.',
  '',
];

for (const doc of BLOCK_DOCS) {
  lines.push(`## \`${doc.type}\` — ${doc.summary}`, '', '```json', JSON.stringify(doc.example, null, 2), '```', '');
}

writeFileSync(join(outDir, 'blocks.md'), `${lines.join('\n')}\n`);

console.log('✓ docs/schema/ généré : page.schema.json, site.schema.json, blocks.md');
