#!/usr/bin/env node
/**
 * Validation rapide des données des pages (sans build complet).
 *
 *   pnpm check:data
 *
 * — src/content/site/{lang}.json         → SiteConfigSchema
 * — src/content/pages/{lang}/{slug}.json → PageDataSchema
 * — cross-checks site : valeurs « need » des offres vs formulaire de devis,
 *   images référencées présentes dans public/
 * — exemples du cookbook (site-kit) re-validés contre BlockSchema
 *
 * Sortie : code 1 + message lisible avec le chemin exact du champ en cas
 * d'erreur. Ce script est la boucle de vérification rapide du travail avec
 * une IA (cf. docs/AI-EDITING.md).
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

/** Chemin de champ Zod lisible par l'humaine : blocks[3].rows[2].need */
function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((segment) => (typeof segment === 'number' ? `[${segment}]` : `.${String(segment)}`))
    .join('')
    .replace(/^\./, '');
}

function zodErrors(
  label: string,
  error: { issues: { path: readonly PropertyKey[]; message: string }[] },
): string[] {
  return error.issues.map((issue) => `${label} → ${formatPath(issue.path)} : ${issue.message}`);
}

/** Cross-checks propres au site (au-delà du schéma partagé). */
function siteChecks(label: string, page: PageData): string[] {
  const errors: string[] = [];
  for (const [index, block] of page.blocks.entries()) {
    const where = `${label} → blocks[${index}] (${block.type})`;

    // « need » d'une offre = valeur exacte du select du formulaire de devis.
    if (block.type === 'offers') {
      block.rows.forEach((row, i) => {
        if (!(NEEDS as readonly string[]).includes(row.need)) {
          errors.push(
            `${where}.rows[${i}].need « ${row.need} » : valeur inconnue du formulaire de devis (valeurs attendues : ${NEEDS.join(', ')})`,
          );
        }
      });
    }

    // Images référencées : le fichier doit exister dans public/.
    const images: { label: string; src: string }[] = [];
    if (block.type === 'proof' && block.photo) images.push({ label: 'photo', src: block.photo.src });
    images.forEach((image) => {
      if (!existsSync(join(root, 'public', image.src))) {
        errors.push(`${where}.${image.label}.src « ${image.src} » : le fichier n'existe pas dans public/`);
      }
    });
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
    return siteLevel && data.blocks ? siteChecks(label, data as PageData) : [];
  } catch (error) {
    return [`${label} : JSON illisible — ${(error as Error).message}`];
  }
}

const errors: string[] = [];
const files: string[] = [];

// Configuration du site (src/content/site/*.json)
for (const file of globSync(join(root, 'src/content/site/*.json')).sort()) {
  files.push(relative(root, file));
  errors.push(...validateFile(file, SiteConfigSchema, false));
}

// Pages (src/content/pages/**/*.json)
for (const file of globSync(join(root, 'src/content/pages/**/*.json')).sort()) {
  files.push(relative(root, file));
  errors.push(...validateFile(file, PageDataSchema, true));
}

// Exemples du cookbook (fixtures du schéma partagé)
for (const error of validateBlockExamples()) {
  errors.push(`docs (site-kit) → ${error}`);
}

if (errors.length > 0) {
  console.error(`✗ ${errors.length} erreur(s) de données :\n`);
  for (const error of errors) console.error(`  ${error}\n`);
  process.exit(1);
}

console.log(
  files.length > 0
    ? `✓ ${files.length} fichier(s) validé(s) + ${BLOCK_DOCS.length} exemples du cookbook`
    : `✓ aucun fichier de données (seuls les ${BLOCK_DOCS.length} exemples du cookbook ont été validés)`,
);
