// Static site QA: links, anchors, duplicate ids, images, SEO essentials, JSON-LD.
// Usage: npm run check
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const errors = [];
const warnings = [];

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const pages = Object.fromEntries(files.map((f) => [f, read(f)]));

// Collect ids per page for anchor checks.
const ids = {};
for (const [file, html] of Object.entries(pages)) {
  ids[file] = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

for (const [file, html] of Object.entries(pages)) {
  // Duplicate ids.
  const allIds = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = allIds.filter((id, i) => allIds.indexOf(id) !== i);
  [...new Set(dupes)].forEach((id) => errors.push(`${file}: duplicate id "${id}"`));

  // Links and assets.
  for (const m of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const url = m[2];
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
    if (url.startsWith('#')) {
      if (url.length > 1 && !ids[file].has(url.slice(1))) {
        errors.push(`${file}: anchor "${url}" has no target in the same page`);
      }
      continue;
    }

    const [targetPath, anchor] = url.split('#');
    const target = targetPath.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, target))) {
      errors.push(`${file}: missing file "${target}"`);
    } else if (anchor && target.endsWith('.html') && pages[target] && !ids[target].has(anchor)) {
      errors.push(`${file}: anchor "${url}" has no target in ${target}`);
    }
  }

  // Images need alt text.
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt=/.test(m[0])) errors.push(`${file}: <img> without alt: ${m[0].slice(0, 80)}...`);
  }

  // Placeholder values from a bad template must never ship.
  if (/(content|title)="?undefined/.test(html) || /<title>undefined<\/title>/.test(html)) {
    errors.push(`${file}: contains "undefined" in metadata`);
  }

  // SEO essentials.
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${file}: missing <title>`);
  if (!/<meta[^>]*name="description"[^>]*content="[^"]+"/.test(html)) errors.push(`${file}: missing meta description`);
  if (!/<link rel="canonical" href="[^"]+"/.test(html)) errors.push(`${file}: missing canonical link`);
  if (!/<html lang="[a-z-]+"/.test(html)) errors.push(`${file}: missing lang on <html>`);

  const h1s = [...html.matchAll(/<h1\b/g)].length;
  if (h1s !== 1) errors.push(`${file}: expected exactly one <h1>, found ${h1s}`);

  if (!/class="skip-link"/.test(html)) errors.push(`${file}: missing skip link`);
  if (!/<main id="main">/.test(html)) errors.push(`${file}: missing <main id="main">`);

  // Inline event handlers are a CSP and maintainability smell.
  for (const m of html.matchAll(/\son(click|submit|focus|blur|change|input|load|error)=/g)) {
    errors.push(`${file}: inline event handler "on${m[1]}"`);
  }

  // External links that open a new tab must be rel="noopener".
  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(m[0])) warnings.push(`${file}: target=_blank without rel=noopener`);
  }

  // JSON-LD must be valid JSON.
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      errors.push(`${file}: invalid JSON-LD (${err.message})`);
    }
  }

  // Every page should load the compiled Tailwind stylesheet.
  if (!/href="\.\/styles\/tailwind\.css"/.test(html)) warnings.push(`${file}: does not load styles/tailwind.css`);
}

if (!fs.existsSync(path.join(ROOT, 'styles/tailwind.css'))) {
  errors.push('styles/tailwind.css is missing - run npm run build:css');
}

// sitemap must only list existing pages.
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>https:\/\/wanderly\.co\/([^<]*)<\/loc>/g)) {
  const file = m[1] === '' ? 'index.html' : m[1];
  if (!fs.existsSync(path.join(ROOT, file))) errors.push(`sitemap: "${file}" does not exist`);
}

for (const w of warnings) console.warn('WARN', w);
for (const e of errors) console.error('ERR ', e);
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s), ${files.length} page(s) checked`);
process.exit(errors.length ? 1 : 0);
