// Builds favicons and the touch icon from the generated brand logo.
// Usage: node scripts/tools/make-favicons.mjs
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SRC = path.join(ROOT, 'assets/brand/wanderly-logo.webp');

const targets = [
  ['favicon-16.png', 16],
  ['favicon-32.png', 32],
  ['favicon-180.png', 180],
  ['apple-touch-icon.png', 180],
];

for (const [name, size] of targets) {
  await sharp(SRC)
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, 'assets', 'brand', name));
  console.log('wrote assets/brand/' + name);
}
