# Mahar Documentation — Complete Project Audit

Date: 2026-12-23
Scope: full codebase audit of the Mahar documentation platform (`app/`, `public/`, `docs/`).

## 1. Project overview

- **Stack:** Next.js 16.5.3 (App Router, `cacheComponents` + `partialPrefetching` enabled), React 19, Tailwind CSS 4 (turbopack loader), TypeScript strict.
- **Content model:** all documentation lives in `app/content/docs.ts` as typed `DocArticle[]` (18 articles across 10 categories). Media requirements live in `app/content/media.ts` (`mediaManifest`). This is a deliberate, maintainable choice — no CMS, no MDX.
- **Exports:** `/api/pdf` (pdfkit, real file download with embedded screenshots) and `/api/presentation` (pptxgenjs).
- **Media folders:** `public/images/docs/<area>/` and `public/videos/docs/<area>/` exist for all 9 content areas; currently empty pending genuine uploads.

## 2. Problems found (before redesign)

### Visual / UX
- Header grid was fixed at `250px 1fr 380px 40px` with no responsive collapse of the search field until 820px; top nav hidden on mobile with no replacement.
- Article grid `260px / 760px / 200px` gave a narrower reading column than the ~850px target and the TOC was only 200px.
- Homepage hero search was a plain link to `/docs/welcome` — it did not open search.
- Article body was a single undifferentiated paragraph stream; no lists/steps existed in the content model.
- All media for an article was grouped in one "Media for this article" section at the bottom, disconnected from the steps it illustrated.

### Dark mode (critical)
- `globals.css` contained dozens of hardcoded light-theme colors: sidebar `#fafafa`, group text `#34383d`, links `#687078`, article paragraphs `#454b51`, breadcrumbs `#8a9096`, callout pastel backgrounds/borders, placeholder `#fafafa`/`#f7f8fa`, card `background: white`, status badge pastels, search dialog `background: white`, `kbd` `background: white`, support banner `#202124`, related/pagination cards `background: white`-less but border-only.
- A single `[data-theme="dark"]` override block recolored only ~13 selectors; everything else stayed light — producing light surfaces with light text or invisible borders (the reported "invisible text" issues).
- `color-scheme` was never declared, so scrollbars/form controls rendered light in dark mode.

### Exports
- "PDF" was a print-stylesheet page (`/docs/export/pdf`) relying on `window.print()` — not a real file download, produced no `Mahar-Complete-User-Guide.pdf`, and contained **no images at all**.
- PowerPoint export listed article titles only — **no screenshots embedded**.
- Both export routes were static-prerenderable under `cacheComponents`, which would freeze content and miss newly uploaded media.

### Media pipeline
- Article pages used `existsSync` inside a statically generated page. Because pages are prerendered at build time, screenshots uploaded *after* a build would never appear (and in dev, behavior depended on when the page was compiled).
- Missing media rendered a placeholder, but there was no graceful runtime detection — a 404 image would show a broken-image icon.

### Housekeeping
- Unused Next.js boilerplate SVGs in `public/` (`next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`).
- `app/config/theme.ts` duplicated `app/styles/theme.css` values without being the source of truth for components.
- `docs/audit/` did not exist.

## 3. Root causes

1. **No semantic token layer.** Colors were written per-component as literals; dark mode was an afterthought patch (`[data-theme="dark"]` overrides) rather than a first-class token set.
2. **Build-time media checks in a prerendered page.** `existsSync` in a server component is evaluated at build/prerender time — wrong layer for runtime-uploaded assets.
3. **Print-CSS-as-PDF.** Cheapest path to "a PDF" but cannot produce a named file, a cover, a TOC, or embedded raster images reliably.
4. **Content model too shallow.** `body: string[]` only — no lists, steps, or per-section media anchors, so rich presentation was impossible without restructuring.

## 4. Changes implemented

### Theme system (Phase 3)
- `app/styles/theme.css` is now the single source of truth: light palette on `:root`, full dark palette on `:root[data-theme="dark"]`, `color-scheme` declared for both, and ~60 semantic tokens (surfaces, text tiers, borders, callouts ×4, status badges ×3, placeholders, icon tints, cards, overlays, kbd, export states).
- `app/globals.css` rewritten: **zero hardcoded component colors** — every rule consumes tokens. Dark mode now has correct surfaces, borders, callouts, badges, placeholders, search dialog, and controls.
- Theme toggle still cycles Light → Dark → System, persists to `localStorage`, and the inline script in `app/layout.tsx` applies the theme before paint (no flash).

### Layout & typography (Phase 2)
- Docs grid: `260px` sidebar / `minmax(0, 850px)` article / `210px` TOC; TOC hides below 1120px; single-column mobile layout retained.
- Type scale per spec: hero 40–52px, article title 34–42px, H2 28px (24px mobile), body 17px / 1.7, sidebar 15–16px, breadcrumbs/meta/captions 14px.
- Article content supports ordered/unordered lists (`DocSection.list`) — added to install steps, device list, troubleshooting checks, payment prep, and support contacts.
- Media is anchored to sections via `MediaSpec.section` and renders immediately after the step it illustrates; unassigned media falls back to a trailing section.

### Media system (Phase 4)
- `ScreenshotPlaceholder` / `VideoTutorial` now probe the file with a `HEAD` request at runtime: ready → image/lightbox or HTML5 player (controls, `preload="metadata"`, `playsInline`); missing → elegant `[SCREENSHOT/VIDEO AWAITING UPLOAD]` placeholder with filename + path. Works correctly with prerendered pages and post-build uploads.
- Full inventory in `docs/media-inventory.md`; folder structure already matches the spec.

### Exports (Phase 5)
- `/api/pdf` — real PDF via pdfkit: navy cover, TOC, one page-range per article, status callouts, lists, **screenshots embedded as images** (only files that exist on disk), video references, footers with page numbers, `Content-Disposition: attachment; filename="Mahar-Complete-User-Guide.pdf"`. Non-WinAnsi text (e.g., Burmese channel names) is sanitized for the standard PDF fonts.
- `/api/presentation` — cover, TOC slides, one slide per article with bullets, status, and the article's first available screenshot embedded via `addImage` (`contain` sizing).
- Both handlers call `await connection()` so they always run at request time under `cacheComponents` and see freshly uploaded media; `pdfkit`/`pptxgenjs` are in `serverExternalPackages`.
- `/docs/export` retitled to spec ("Mahar Complete User Guide" — "Explore and download the complete Mahar User Guide in PDF or PowerPoint format."); the old print page was removed.

### Homepage
- Hero search now opens the real search dialog (`HomeSearch` component) instead of navigating away.

## 5. Remaining gaps / recommendations

- **Media assets are all pending.** Every screenshot/video in `docs/media-inventory.md` must be captured from the real product and dropped into `public/`. Until then placeholders (and PDF/PPTX image slots) show correctly but contain no imagery. The PDF/PPTX automatically pick images up once files exist — no code change needed.
- **Burmese text in PDF.** pdfkit's built-in fonts cannot encode Myanmar script; the Live TV channel name is stripped in the PDF. If required, embed a Unicode TTF (e.g., Noto Sans Myanmar) via `doc.font()`.
- **Content depth.** Articles intentionally publish only publicly verified information; several are marked Not Verified/Limited. As genuine app workflows are verified, expand `docs.ts` sections — the list/media-anchor model now supports it.
- **SEO.** Add `metadataBase`, OpenGraph/Twitter cards, `sitemap.ts`, and `robots.ts` when the site is deployed to a stable domain.
- **Accessibility polish.** Consider skip-to-content link and `aria-current` on active sidebar links in a future pass.
