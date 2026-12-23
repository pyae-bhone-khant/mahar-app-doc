# PDF Quality Report — Mahar-Complete-User-Guide.pdf

Generated: 2026-12-23 · Endpoint: `GET /api/pdf`

## Structure (26 pages, A4)

1. Cover — navy brand band, title, guide stats, date
2. Contents — grouped TOC with verified page numbers + `GoTo` internal links
3.–7. Category dividers — Getting Started, Mahar Movie, Mahar Music, Mahar Live TV, Help & Support
8.–25. Articles flow continuously within each category (no forced per-article breaks; a new page starts only when the header + first section no longer fit)
26. Help & support back page — hotline, phones, email, FAQ site, privacy address

Bookmarks: PDF outline with 5 section nodes + 12 article children. TOC page numbers verified against rendered footers.

## Pagination fixes applied

- **Orphan chapter tails eliminated.** Previously each article forced `addPage()`, stranding short final sections ("Stay safe", "Watching", "What to include", "Deleting your data") alone on ~85%-empty pages. Articles now flow continuously; `renderArticle` only breaks when header + first section can't fit.
- **Section keep-together.** `estimateSectionHeight()` pre-measures each section's text and keeps the heading with its content.
- **Caption/image atomicity.** Screenshots reserve exact rendered height (from real pixel dimensions via `app/lib/media.ts`) + caption height, so images never split and captions never orphan.
- **Density tuning.** Max image height 215 pt, caption block 32 pt, tightened paragraph/list spacing → 33 → 26 pages with no page under ~300 characters of text except intentional figure pages.

## Image rendering

- All **22 screenshots embedded** (verified via `pdfimages`: 22 image XObjects + smasks).
- Exact aspect ratio preserved: scale computed from real width/height, drawn with explicit `width`/`height` — no `fit`-box guessing, no distortion, no upscaling beyond bounds.
- Centered on the content column with bold title + muted description caption directly beneath.
- Missing media renders a clean labeled placeholder box (none currently needed — all files exist).

## Video handling

All video references **omitted** — the MP4s have no publicly accessible URL, so per spec no fake video boxes or dead links appear. Cover stats updated accordingly.

## Inspection results (every page)

Method: `pdftoppm` render of all 26 pages + PIL ink-coverage analysis + `pdftotext` per-page extraction.

- Blank pages: **none** (the trailing empty split artifact is not a real page).
- Pages under ~300 chars: **none** after fixes (previously 4 orphan-tail pages).
- Low-ink pages remaining are intentional: cover, 5 divider pages, TOC, and full-width figure pages — each contains a large screenshot + caption.
- Heading orphans: prevented by section height estimation.
- Caption separation: prevented by atomic image+caption reservation.
- Footer page numbers: sequential 2–26, verified.

## Remaining limitations

- Burmese text is stripped by pdfkit's built-in WinAnsi fonts (channel name, Burmese titles) — a Myanmar TTF embed would be needed to restore it.
- Screenshot pages are figure-dominant by design; text density varies intentionally.
