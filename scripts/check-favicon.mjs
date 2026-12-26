/**
 * Vérifie public/favicon.ico (généré par `pnpm assets`) :
 * conteneur ICO valide (reserved=0, type=1, count=3), entrées PNG-encoded
 * 16/32/48 px dans cet ordre, coins transparents, centre opaque.
 *
 * Sortie : 0 si OK, 1 sinon (message d'erreur en anglais).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const icoPath = join(root, 'public', 'favicon.ico');
const expectedSizes = [16, 32, 48];

const fail = (msg) => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

let buf;
try {
  buf = readFileSync(icoPath);
} catch {
  fail('public/favicon.ico not found — run `pnpm assets` first');
}

if (buf.length < 6) fail('ICO file too short: expected at least a 6-byte ICONDIR header');

const reserved = buf.readUInt16LE(0);
const type = buf.readUInt16LE(2);
const count = buf.readUInt16LE(4);
if (reserved !== 0) fail(`invalid ICO header: reserved=${reserved}, expected 0`);
if (type !== 1) fail(`invalid ICO header: type=${type}, expected 1 (icon)`);
if (count !== expectedSizes.length) fail(`invalid ICO header: count=${count}, expected ${expectedSizes.length}`);

if (buf.length < 6 + 16 * count) {
  fail(`ICO file too short: expected at least ${6 + 16 * count} bytes for ${count} directory entries`);
}

for (let i = 0; i < count; i += 1) {
  const e = 6 + i * 16;
  const entry = `entry ${i + 1} (expected ${expectedSizes[i]} px)`;
  const w = buf.readUInt8(e);
  const h = buf.readUInt8(e + 1);
  const planes = buf.readUInt16LE(e + 4);
  const bitCount = buf.readUInt16LE(e + 6);
  const size = buf.readUInt32LE(e + 8);
  const imgOffset = buf.readUInt32LE(e + 12);

  if (w !== expectedSizes[i] || h !== expectedSizes[i]) {
    fail(`${entry}: declared size ${w}x${h}, expected ${expectedSizes[i]}x${expectedSizes[i]}`);
  }
  if (planes !== 1) fail(`${entry}: planes=${planes}, expected 1`);
  if (bitCount !== 32) fail(`${entry}: bitCount=${bitCount}, expected 32`);
  if (imgOffset + size > buf.length) {
    fail(`${entry}: image data out of range (offset ${imgOffset}, size ${size}, file ${buf.length} bytes)`);
  }

  const png = buf.subarray(imgOffset, imgOffset + size);
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!png.subarray(0, 8).equals(PNG_MAGIC)) {
    fail(`${entry}: payload is not a PNG (bad magic bytes) — browsers only accept PNG or BMP inside an ICO`);
  }
  let meta;
  let raw;
  try {
    meta = await sharp(png).metadata();
    raw = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  } catch (err) {
    fail(`${entry}: image is not a decodable PNG (${String(err.message).split('\n')[0]})`);
  }

  if (meta.width !== expectedSizes[i] || meta.height !== expectedSizes[i]) {
    fail(`${entry}: actual dimensions ${meta.width}x${meta.height}, expected ${expectedSizes[i]}x${expectedSizes[i]}`);
  }
  if (raw.info.channels !== 4) {
    fail(`${entry}: PNG has ${raw.info.channels} channels, expected 4 (RGBA) — corners cannot be transparent`);
  }

  const alpha = (x, y) => raw.data[(y * meta.width + x) * 4 + 3];
  const corners = [
    [0, 0, 'top-left'],
    [meta.width - 1, 0, 'top-right'],
    [0, meta.height - 1, 'bottom-left'],
    [meta.width - 1, meta.height - 1, 'bottom-right'],
  ];
  for (const [x, y, name] of corners) {
    if (alpha(x, y) >= 128) fail(`${entry}: ${name} corner is not transparent (alpha=${alpha(x, y)}, expected < 128)`);
  }
  const center = alpha(meta.width >> 1, meta.height >> 1);
  if (center <= 128) fail(`${entry}: center pixel is not opaque (alpha=${center}, expected > 128)`);
}

console.log('✔ public/favicon.ico   16/32/48 px, coins arrondis (alpha)');
