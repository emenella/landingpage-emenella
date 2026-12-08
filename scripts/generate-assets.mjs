/**
 * Génération des assets (AGENTS.md §8.3) — exécuter avec `pnpm assets` :
 *
 * 1. public/emenella.jpg  (3280×4928, 1,4 Mo) → src/assets/erwan.webp (900 px de large, WebP)
 * 2. public/og-image.svg  (source)            → public/og-image.png   (1200×630, Open Graph)
 *
 * Les fichiers générés sont commités : le build de production ne dépend pas de l'étape.
 */
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const [photo, ogSvg, photoOut, ogPng] = [
  join(root, 'assets-source/emenella.jpg'),
  join(root, 'public/og-image.svg'),
  join(root, 'src/assets/erwan.webp'),
  join(root, 'public/og-image.png'),
];

const [meta1, meta2] = await Promise.all([
  sharp(photo).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 82 }).toFile(photoOut).then(
    (info) => info,
  ),
  sharp(ogSvg).resize(1200, 630).png().toFile(ogPng).then((info) => info),
]);

console.log(`✔ src/assets/erwan.webp   ${meta1.width}×${meta1.height} (photo optimisée)`);
console.log(`✔ public/og-image.png     ${meta2.width}×${meta2.height} (Open Graph)`);
