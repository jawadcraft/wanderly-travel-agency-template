# Wanderly

[![Download the complete source](https://img.shields.io/badge/Download-Complete_Source_Code-111111?style=flat-square&logo=github)](https://github.com/jawadcraft/wanderly-travel-agency-template/archive/refs/heads/main.zip)
Prefer to browse the code? [Open the repository](https://github.com/jawadcraft/wanderly-travel-agency-template).
> **Full documentation:** [docs.jawadiftikhar.com/docs/wanderly.html](https://docs.jawadiftikhar.com/docs/wanderly.html) - setup, customisation, deployment and connecting real data.

![Wanderly brand mark](assets/brand/wanderly-logo.webp)

A bespoke travel agency website: a quiet-luxury editorial brand for a Lahore travel
studio that pairs human editors with an AI concierge. Founded 2016, Lahore, Pakistan.

Built as a **static multipage site** with plain HTML, CSS and JavaScript, styled with
**Tailwind CSS v4**. No framework, no bundler, no TypeScript.

**Live demo:** https://wanderly.jawadiftikhar.com/
**Download:** https://github.com/jawadcraft/wanderly-travel-agency-template

---

## Stack

| Layer      | Choice                                          |
| ---------- | ----------------------------------------------- |
| Markup     | Hand-written semantic HTML5                     |
| Styling    | Tailwind CSS v4 (compiled) + a custom design system |
| Behaviour  | Vanilla JavaScript, module pattern on `window.Wanderly` |
| Build      | Tailwind CLI only (`@tailwindcss/cli`)           |
| Preview    | Zero-dependency Node static server               |
| Fonts      | Self-hosted Fraunces + Inter (latin, latin-ext)  |
| Images     | Self-hosted in `assets/images/` (banners, destinations, people, stays, cuisine) |

---

## Getting started

```bash
npm install          # installs the Tailwind CLI
npm run build:css    # compiles styles/tailwind.css from the HTML/JS sources
npm run serve        # http://localhost:4173
```

`styles/tailwind.css` is committed, so the site works when opened directly as files -
you only need the build step after adding new Tailwind utility classes to the HTML.

```bash
npm run watch:css    # rebuild on change while editing
npm run check        # QA: links, anchors, ids, alt text, SEO tags, JSON-LD
npm run icons        # regenerate raster brand assets
```

---

## Pages

| File | Purpose |
| ---- | ------- |
| `index.html` | Landing page - hero, method, co-creation slider, planner, travel styles, proof and CTA |
| `destinations.html` | Regional destination collection with filters and a world map |
| `itineraries.html` | Journey collection filtered by travel style |
| `itinerary-detail.html` | Full itinerary template - 12 days in Portugal |
| `experiences.html` | Experience categories, groups/gifting and photo gallery |
| `editors.html` | The editors who plan the trips |
| `about.html` | Studio story, timeline, values, partners, recognition, offices |
| `journal.html` | Journal archive with category filters |
| `journal-post.html` | Long-form essay template |
| `pricing.html` | Tiers, partner perks, comparison table, money FAQ |
| `contact.html` | Inquiry form, direct lines, map |
| `faq.html` | Full FAQ with `FAQPage` structured data |
| `privacy.html` / `terms.html` | Legal pages |
| `404.html` | Not-found page |

Plus `robots.txt` and `sitemap.xml`.

---

## Architecture

```
wanderly-travelAgency/
├── index.html ... 404.html       # one self-contained HTML file per page
├── styles/
│   ├── tailwind.src.css          # Tailwind entry (@source list) - edit this
│   ├── tailwind.css             # compiled output - never edit by hand
│   ├── fonts.css               # self-hosted @font-face rules
│   ├── design-system.css        # tokens: color, type, spacing, radii, shadows, motion
│   ├── global.css              # resets, base elements, shared components
│   └── pages.css               # interior-page patterns (heroes, prose, facts, filters)
├── scripts/
│   ├── core.js                 # utilities, safe DOM rendering, tiny store
│   ├── data.js                 # local mock database for interactive modules
│   ├── modules.js              # feature modules registered on App
│   ├── bootstrap.js            # runs App.init()
│   └── tools/                  # dev-only scripts (serve, check, icons)
├── assets/
│   ├── ASSET-LICENSES.md       # ownership of images, icons and fonts
│   ├── images/                 # banners, destinations, people, stays, cuisine
│   ├── brand/                  # logo, favicons, touch icon, social card
│   └── fonts/                  # Fraunces + Inter woff2
├── robots.txt
├── sitemap.xml
└── package.json
```

### Conventions

- **Tokens first.** Colors, type, space, radii, shadows and easing live in
  `design-system.css`. Components reference tokens, not literals.
- **Semantic state, not class juggling.** Interactive widgets expose `aria-pressed`,
  `aria-selected`, `aria-expanded`, and CSS styles those states
  (`.pill-btn[aria-pressed="true"]`).
- **JS enhances, HTML delivers.** All content exists in the HTML. JavaScript adds
  filtering, carousels and the planner sandbox; with JS off, page content and
  accordion answers stay visible and readable.
- **One module per feature.** Each module is registered on `App` and guards for the
  elements it needs, so a single `modules.js` serves every page.
- **Static head per page.** Each page carries a unique title, description,
  canonical URL, Open Graph/Twitter tags and (where relevant) JSON-LD.

---

## Accessibility

- Skip link on every page, one `<h1>`, landmarks, logical heading order.
- Keyboard support for tabs (arrow keys), the co-creation slider (arrow keys), the
  mobile menu (Escape), and all carousels.
- Visible `:focus-visible` rings; 44px touch targets for primary controls.
- `prefers-reduced-motion` removes non-essential motion (and the custom cursor).
- Decorative SVGs are `aria-hidden`; images have alt text.
- Forms use native validation with labelled fields and `role="status"` feedback.

## SEO

- Unique titles/descriptions, canonical URLs, Open Graph + Twitter cards.
- Structured data: `TravelAgency` (home, contact), `BreadcrumbList` (interior
  pages), `Article` (journal post), `TouristTrip` (itinerary), `FAQPage` (FAQ).
- `robots.txt`, `sitemap.xml`, semantic headings, descriptive internal links.
- Repository metadata (description, topics, homepage) mirrors the template's
  purpose so the project is discoverable as a free travel website template.

## Performance

- Tailwind is compiled ahead of time instead of using the browser CDN.
- Fonts are self-hosted, subset to latin/latin-ext, preloaded, `font-display: swap`.
- Images are self-hosted, below-fold images lazy-load with `decoding="async"`, and
  the hero is `fetchpriority="high"`.
- The custom cursor frame loop stops when idle; animations respect reduced motion.
- Scripts sit at the end of the body; no framework or polyfill payload.

---

## Customising & hiring

This project is a complete front-end you can fork, restyle and ship. If you want it
turned into a real business (bookings, payments, CMS, CRM, email, analytics), or you
want an entirely new website designed and built, get in touch:

- **Hire the developer:** [jawadiftikhar.com#contact](https://www.jawadiftikhar.com#contact)
- **Email:** [hello@jawadiftikhar.com](mailto:hello@jawadiftikhar.com)
- **WhatsApp:** [+92 307 6987496](https://wa.me/923076987496)
- **All projects:** [jawadiftikhar.com/projects](https://www.jawadiftikhar.com/projects)

I build custom websites with full integrations, premium design, and production
deployment - or I can make this template yours.

---

## Deployment notes

- **Live site:** https://wanderly.jawadiftikhar.com/ (custom subdomain on
  Hostinger DNS, served by GitHub Pages from the `main` branch root).
- **Canonical URLs** use the custom domain above. Change them (plus `sitemap.xml`
  and `robots.txt`) when you deploy elsewhere.
- **Forms are front-end demos.** `data-contact` / `data-newsletter` validate and show
  a success message but send nothing. Wire them to your endpoint in `scripts/modules.js`.
- **Placeholder links:** social icons and app-store buttons are marked
  `data-placeholder` / `aria-disabled="true"` until real accounts exist.
- **Legal copy** is a reasonable template for the fictional brand - have a lawyer
  review it before using it for a real business.
- **Assets:** all imagery was created for this project and belongs to Jawad Iftikhar;
  fonts are OFL. See [assets/ASSET-LICENSES.md](assets/ASSET-LICENSES.md) for details.

## Credits

- Design & development by [Jawad Iftikhar](https://www.jawadiftikhar.com).
- Typefaces: [Fraunces](https://fonts.google.com/specimen/Fraunces) and
  [Inter](https://fonts.google.com/specimen/Inter) (SIL Open Font License).
- All imagery created for this project by Jawad Iftikhar (see [assets/ASSET-LICENSES.md](assets/ASSET-LICENSES.md)).
- Wanderly is a fictional brand used for this template.

---

## License and asset ownership

The source code is MIT licensed - see [LICENSES.md](LICENSES.md).

All custom resources - imagery, brand marks, editorial content and other original assets - are the property of Wanderly and are licensed by [Jawad Iftikhar](https://www.jawadiftikhar.com). They are not covered by the MIT license and may not be reused without written permission.
