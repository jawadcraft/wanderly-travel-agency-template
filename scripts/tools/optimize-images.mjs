// Re-encodes the site's imagery for the web: max 1600px, WebP quality 80.
// Usage: node scripts/tools/optimize-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '../..');
const DIRS = [
  'assets/images/banners',
  'assets/images/cuisine',
  'assets/images/destinations',
  'assets/images/people',
  'assets/images/stays',
  'assets/brand',
];

let before = 0;
let after = 0;
let count = 0;

for (const dir of DIRS) {
  const abs = path.join(ROOT, dir);
  for (const file of fs.readdirSync(abs)) {
    if (!/\.(webp|png|jpe?g)$/.test(file)) continue;

    const p = path.join(abs, file);
    const input = fs.readFileSync(p);
    const meta = await sharp(input).metadata();

    let pipeline = sharp(input).resize({
      width: Math.min(meta.width, 1600),
      height: Math.min(meta.height, 1600),
      fit: 'inside',
      withoutEnlargement: true,
    });

    const out = await (file.endsWith('.webp')
      ? pipeline.webp({ quality: 80, effort: 6 })
      : pipeline.png({ compressionLevel: 9 }))
      .toBuffer();

    if (out.length < input.length) fs.writeFileSync(p, out);
    before += input.length;
    after += Math.min(out.length, input.length);
    count += 1;
  }
}

console.log(`${count} images optimized: ${(before / 1024 / 1024).toFixed(1)} MB -> ${(after / 1024 / 1024).toFixed(1)} MB`);
