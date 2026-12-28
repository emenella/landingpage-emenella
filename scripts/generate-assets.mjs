/**
 * Génération des assets (AGENTS.md §8.3) — exécuter avec `pnpm assets` :
 *
 * 1. assets-source/emenella.jpg (3280×4928, 1,4 Mo) → src/assets/erwan.webp (900 px de large, WebP)
 * 2. public/og-image.svg        (source)            → public/og-image.png   (1200×630, Open Graph)
 * 3. assets-source/emenella.jpg (source)            → public/favicon.ico    (carré arrondi, ICO 16/32/48)
 *
 * Les fichiers générés sont commités : le build de production ne dépend pas de l'étape.
 */
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const [photo, ogSvg, photoOut, ogPng, faviconOut] = [
  join(root, 'assets-source/emenella.jpg'),
  join(root, 'public/og-image.svg'),
  join(root, 'src/assets/erwan.webp'),
  join(root, 'public/og-image.png'),
  join(root, 'public/favicon.ico'),
];

const ICO_SIZES = [16, 32, 48];

/**
 * Favicon photo : recadrage 1:1 depuis le haut (calé sur l'aperçu validé :
 * top = H × 30/1352), coins arrondis (rayon = round(size × 0.22), masque SVG
 * composé en « dest-in »), export en conteneur ICO multi-tailles PNG-encoded
 * (écriture manuelle — aucune dépendance ajoutée).
 */
const buildFavicon = async (photoPath) => {
  const { width: W, height: H } = await sharp(photoPath).metadata();
  // Carré centré : côté = min(W, H) ; offset vertical calé sur l'aperçu
  // validé (H × 30/1352), borné pour rester dans l'image si la photo
  // remplacée est carrée ou en paysage.
  const side = Math.min(W, H);
  const left = Math.round((W - side) / 2);
  const top = Math.min(Math.round((H * 30) / 1352), H - side);
  const pngs = await Promise.all(
    ICO_SIZES.map(async (s) => {
      const mask = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">` +
          `<rect width="${s}" height="${s}" rx="${Math.round(s * 0.22)}"/></svg>`,
      );
      return sharp(photoPath)
        .extract({ left, top, width: side, height: side })
        .resize(s, s)
        .composite([{ input: mask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    }),
  );

  const headerSize = 6 + 16 * ICO_SIZES.length;
  const ico = Buffer.alloc(headerSize + pngs.reduce((sum, p) => sum + p.length, 0));
  ico.writeUInt16LE(0, 0); // reserved
  ico.writeUInt16LE(1, 2); // type: icon
  ico.writeUInt16LE(ICO_SIZES.length, 4); // count
  let offset = headerSize;
  pngs.forEach((png, i) => {
    const e = 6 + i * 16;
    ico.writeUInt8(ICO_SIZES[i], e); // width (0 serait 256)
    ico.writeUInt8(ICO_SIZES[i], e + 1); // height
    // e+2 (colors) et e+3 (reserved) restent à 0 (Buffer.alloc)
    ico.writeUInt16LE(1, e + 4); // planes
    ico.writeUInt16LE(32, e + 6); // bit count
    ico.writeUInt32LE(png.length, e + 8);
    ico.writeUInt32LE(offset, e + 12);
    png.copy(ico, offset);
    offset += png.length;
  });
  return ico;
};

const [meta1, meta2, favicon] = await Promise.all([
  sharp(photo).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 82 }).toFile(photoOut).then(
    (info) => info,
  ),
  sharp(ogSvg).resize(1200, 630).png().toFile(ogPng).then((info) => info),
  buildFavicon(photo),
]);

writeFileSync(faviconOut, favicon);

console.log(`✔ src/assets/erwan.webp   ${meta1.width}×${meta1.height} (photo optimisée)`);
console.log(`✔ public/og-image.png     ${meta2.width}×${meta2.height} (Open Graph)`);
console.log('✔ public/favicon.ico       16/32/48 px, coins arrondis (favicon photo)');
