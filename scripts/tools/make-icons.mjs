// Generates Wanderly's raster brand assets without external dependencies.
// Usage: node scripts/tools/make-icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'assets');

/* --------------------------------------------------------------------------
   Minimal PNG encoder (RGBA, 8-bit)
   -------------------------------------------------------------------------- */
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

const crc32 = (buf) => {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
};

const encodePNG = (width, height, rgba) => {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter: none
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

/* --------------------------------------------------------------------------
   Tiny supersampled canvas
   -------------------------------------------------------------------------- */
const canvas = (width, height, scale = 4) => {
  const w = width * scale;
  const h = height * scale;
  const px = new Uint8ClampedArray(w * h * 4);

  const blend = (x, y, [r, g, b, a = 255]) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    const alpha = a / 255;
    px[i] = Math.round(r * alpha + px[i] * (1 - alpha));
    px[i + 1] = Math.round(g * alpha + px[i + 1] * (1 - alpha));
    px[i + 2] = Math.round(b * alpha + px[i + 2] * (1 - alpha));
    px[i + 3] = Math.max(px[i + 3], a);
  };

  return {
    fill(color) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) blend(x, y, color);
    },
    // Filled circle / ring (stroke > 0 makes an annulus).
    circle(cx, cy, radius, color, stroke = 0) {
      const R = radius * scale;
      const inner = stroke ? (radius - stroke / 2) * scale : -1;
      const outer = stroke ? (radius + stroke / 2) * scale : R;
      for (let y = Math.floor(cy * scale - outer) - 1; y <= cy * scale + outer + 1; y++) {
        for (let x = Math.floor(cx * scale - outer) - 1; x <= cx * scale + outer + 1; x++) {
          const d = Math.hypot(x - cx * scale, y - cy * scale);
          if (d <= outer && d >= inner) blend(x, y, color);
        }
      }
    },
    // Strokes a polyline (used for the lens-shaped bezier curves of the logo).
    polyline(points, width, color) {
      const half = (width * scale) / 2;
      for (let i = 0; i < points.length - 1; i++) {
        const [x1, y1] = points[i];
        const [x2, y2] = points[i + 1];
        const minX = Math.max(0, Math.floor((Math.min(x1, x2) - width) * scale));
        const maxX = Math.min(w, Math.ceil((Math.max(x1, x2) + width) * scale));
        const minY = Math.max(0, Math.floor((Math.min(y1, y2) - width) * scale));
        const maxY = Math.min(h, Math.ceil((Math.max(y1, y2) + width) * scale));
        const ax = x1 * scale, ay = y1 * scale, bx = x2 * scale, by = y2 * scale;
        const dx = bx - ax, dy = by - ay;
        const len2 = dx * dx + dy * dy || 1;

        for (let y = minY; y <= maxY; y++) {
          for (let x = minX; x <= maxX; x++) {
            const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
            const d = Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
            if (d <= half) blend(x, y, color);
          }
        }
      }
    },
    // Box-filter downsample back to the requested size.
    toPNG() {
      const out = Buffer.alloc(width * height * 4);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let r = 0, g = 0, b = 0, a = 0;
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              const i = ((y * scale + sy) * w + (x * scale + sx)) * 4;
              r += px[i]; g += px[i + 1]; b += px[i + 2]; a += px[i + 3];
            }
          }
          const n = scale * scale;
          const o = (y * width + x) * 4;
          out[o] = Math.round(r / n);
          out[o + 1] = Math.round(g / n);
          out[o + 2] = Math.round(b / n);
          out[o + 3] = Math.round(a / n);
        }
      }
      return encodePNG(width, height, out);
    },
  };
};

/* --------------------------------------------------------------------------
   Brand geometry
   -------------------------------------------------------------------------- */
const IVORY = [251, 247, 240, 255];
const FOREST = [14, 59, 46, 255];
const TERRA = [198, 93, 59, 255];

const bezier = (p0, p1, p2, steps = 60) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    ];
  });

const drawMark = (c, { cx, cy, radius, stroke, ring, dot, lens }) => {
  c.circle(cx, cy, radius, ring, stroke);
  const top = bezier([cx - radius * 0.66, cy], [cx, cy - radius * 0.78], [cx + radius * 0.66, cy]);
  const bottom = bezier([cx + radius * 0.66, cy], [cx, cy + radius * 0.78], [cx - radius * 0.66, cy]);
  c.polyline(top, lens, ring);
  c.polyline(bottom, lens, ring);
  c.circle(cx, cy, dot, TERRA);
};

fs.mkdirSync(OUT, { recursive: true });

// 180 x 180 touch icon
const icon = canvas(180, 180, 4);
icon.fill(FOREST);
drawMark(icon, { cx: 90, cy: 90, radius: 58, stroke: 5, ring: IVORY, dot: 9, lens: 5 });
fs.writeFileSync(path.join(OUT, 'apple-touch-icon.png'), icon.toPNG());

// 1200 x 630 social card
const og = canvas(1200, 630, 2);
og.fill(IVORY);
drawMark(og, { cx: 600, cy: 262, radius: 108, stroke: 7, ring: FOREST, dot: 17, lens: 7 });
og.polyline([[420, 486], [780, 486]], 2, FOREST);
og.polyline([[560, 520], [640, 520]], 2, TERRA);
fs.writeFileSync(path.join(OUT, 'og-image.png'), og.toPNG());

console.log('assets written: apple-touch-icon.png, og-image.png');
