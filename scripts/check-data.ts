#!/usr/bin/env node
/**
 * Validation des données JSON (site + pages) + exemples du cookbook.
 * pnpm check:data
 */
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOCK_DOCS,
  PageDataSchema,
  SiteConfigSchema,
  validateBlockExamples,
  type Block,
  type PageData,
} from '@emenella/site-kit';
import { NEEDS } from '../src/lib/validation.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

function formatPath(path: readonly PropertyKey[]): string {
  return path.map((s) => (typeof s === 'number' ? `[${s}]` : `.${String(s)}`)).join('').replace(/^\./, '');
}

function zodErrors(label: string, error: { issues: { path: readonly PropertyKey[]; message: string }[] }): string[] {
  return error.issues.map((issue) => `${label} → ${formatPath(issue.path)} : ${issue.message}`);
}

function siteChecks(label: string, page: PageData): string[] {
  const errors: string[] = [];
  for (const [index, block] of page.blocks.entries()) {
    const where = `${label} → blocks[${index}] (${block.type})`;

    if (block.type === 'offers') {
      block.rows.forEach((row, i) => {
        if (!NEEDS.includes(row.need as typeof NEEDS[number])) {
          errors.push(`${where}.rows[${i}].need « ${row.need} » : valeur inconnue (attendu : ${NEEDS.join(', ')})`);
        }
      });
    }

    if (block.type === 'proof' && block.photo) {
      const src = block.photo.src;
      if (!existsSync(join(root, 'public', src))) {
        errors.push(`${where}.photo.src « ${src} » : fichier manquant dans public/`);
      }
    }
  }
  return errors;
}

function validateFile(file: string, schema: typeof PageDataSchema | typeof SiteConfigSchema, siteLevel: boolean): string[] {
  const label = relative(root, file);
  try {
    const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
    const result = schema.safeParse(parsed);
    if (!result.success) return zodErrors(label, result.error);
    const data = result.data as PageData & { blocks?: Block[] };
    return siteLevel && data.blocks ? siteChecks(label, data) : [];
  } catch (error) {
    return [`${label} : JSON illisible — ${(error as Error).message}`];
  }
}

const errors: string[] = [];
const files: string[] = [];

for (const file of globSync(join(root, 'src/content/site/*.json')).sort()) {
  files.push(relative(root, file));
  errors.push(...validateFile(file, SiteConfigSchema, false));
}

for (const file of globSync(join(root, 'src/content/pages/**/*.json')).sort()) {
  files.push(relative(root, file));
  errors.push(...validateFile(file, PageDataSchema, true));
}

for (const error of validateBlockExamples()) {
  errors.push(`site-kit → ${error}`);
}

if (errors.length > 0) {
  console.error(`✗ ${errors.length} erreur(s) :\n`);
  for (const error of errors) console.error(`  ${error}\n`);
  process.exit(1);
}

console.log(files.length > 0
  ? `✓ ${files.length} fichier(s) + ${BLOCK_DOCS.length} exemples`
  : `✓ ${BLOCK_DOCS.length} exemples du cookbook`);
