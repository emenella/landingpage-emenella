#!/usr/bin/env node
/**
 * Export du schéma de données (JSON Schema + cookbook).
 * pnpm schema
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

const maxOf = (prop: unknown): number => (prop as { maxLength?: number } | undefined)?.maxLength ?? 0;
const titleMax = maxOf(pageJsonSchema.properties?.title);
const descMax = maxOf(pageJsonSchema.properties?.description);

writeFileSync(join(outDir, 'page.schema.json'), `${JSON.stringify(pageJsonSchema, null, 2)}\n`);
writeFileSync(join(outDir, 'site.schema.json'), `${JSON.stringify(siteJsonSchema, null, 2)}\n`);

const lines: string[] = [
  '# Cookbook des blocs',
  '',
  '> Généré automatiquement (`pnpm schema`) — **ne pas éditer** : régénérer.',
  '',
  'Un fichier de page est un objet JSON :',
  '',
  '```json',
  '{',
  `  "title": "Titre (≤ ${titleMax} caractères)",`,
  `  "description": "Meta description (≤ ${descMax} caractères)",`,
  '  "jsonLd": [ /* optionnel : blocs schema.org */ ],',
  '  "blocks": [ /* liste ordonnée de blocs */ ]',
  '}',
  '```',
  '',
  'Chaque bloc a un `type` et des champs propres. Le Markdown léger est accepté.',
  '',
];

for (const doc of BLOCK_DOCS) {
  lines.push(`## \`${doc.type}\` — ${doc.summary}`, '', '```json', JSON.stringify(doc.example, null, 2), '```', '');
}

writeFileSync(join(outDir, 'blocks.md'), `${lines.join('\n')}\n`);
console.log('✓ docs/schema/ généré');
