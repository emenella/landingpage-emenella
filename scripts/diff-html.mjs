#!/usr/bin/env node
// Diff HTML snapshot → build actuel (gate de migration).
// Utilisation : node scripts/diff-html.mjs <snapshot-dir>
// Normalise les espaces insécables (l'intentionnel nbsp → espace dans les
// données) et liste les lignes modifiées (− retirée / + ajoutée).
import { readFileSync } from 'node:fs';

const snapshotDir = process.argv[2] ?? '/tmp/opencode/emenella-snapshot';
const dist = new URL('../dist/client/', import.meta.url).pathname;

const pairs = [
  ['index.html', 'index.html'],
  ['mentions-legales.html', 'mentions-legales/index.html'],
  ['confidentialite.html', 'confidentialite/index.html'],
];

const normalize = (html) =>
  html
    .replaceAll('\u00a0', ' ')
    .replaceAll('&nbsp;', ' ')
    .replace(/></g, '>\n<') // un tag ou un morceau de texte par « ligne »
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .filter((line) => line.length > 0);

/** LCS (tableaux de lignes) → listes des lignes retirées / ajoutées, en ordre. */
function diffLines(before, after) {
  const n = before.length;
  const m = after.length;
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] =
        before[i] === after[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const removed = [];
  const added = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (before[i] === after[j]) {
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      removed.push(before[i]);
      i++;
    } else {
      added.push(after[j]);
      j++;
    }
  }
  while (i < n) removed.push(before[i++]);
  while (j < m) added.push(after[j++]);
  return { removed, added };
}

let status = 0;
for (const [snapFile, distFile] of pairs) {
  let before;
  try {
    before = normalize(readFileSync(`${snapshotDir}/${snapFile}`, 'utf8'));
  } catch {
    console.log(`\n⚠ ${snapFile} : snapshot introuvable, ignoré`);
    continue;
  }
  const after = normalize(readFileSync(`${dist}${distFile}`, 'utf8'));
  const { removed, added } = diffLines(before, after);

  console.log(`\n=== ${snapFile} (${before.length} lignes → ${after.length} lignes) ===`);
  if (added.length === 0 && removed.length === 0) {
    console.log('✓ identique (après normalisation nbsp)');
  } else {
    status = 1;
    console.log(`✗ ${removed.length} ligne(s) retirée(s), ${added.length} ligne(s) ajoutée(s) :`);
    removed.forEach((l) => console.log(`  − ${l.slice(0, 240)}`));
    added.forEach((l) => console.log(`  + ${l.slice(0, 240)}`));
  }
}

process.exit(status);
