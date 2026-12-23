# Export Quality Report — PDF & PowerPoint

Generated: 2026-12-23
Artifacts inspected: `Mahar-Complete-User-Guide.pdf` (via `/api/pdf`), `Mahar-Complete-User-Guide.pptx` (via `/api/presentation`)

## Summary

| Metric | PDF | PowerPoint |
|---|---|---|
| Pages / slides | 33 | 32 |
| Format | A4 (595.28 × 841.89 pt) | 16:9 widescreen (LAYOUT_WIDE) |
| Embedded screenshots | 22 | 13 |
| Video tutorial cards | 3 | 3 |
| Table of contents | Yes — page numbers + clickable internal links | Contents slide (5 category cards) |
| Bookmarks / outline | Yes — 5 sections + 12 articles | n/a |
| Headers / footers | Footer on every page except cover, page numbers | Footer + slide numbers on content slides |

## PDF structure

1. Cover page — navy brand band, title, guide stats, generation date
2. Contents — grouped by category, dot-leader rows, real page numbers, `GoTo` link annotations
3.–7. Category divider pages — Getting Started, Mahar Movie, Mahar Music, Mahar Live TV, Help & Support
8.–33. Articles flow continuously within each category; every article starts on its own page
34. (last) Help & support back page — hotline, phones, email, FAQ site, privacy address

## PowerPoint structure

1. Cover (navy) · 2. Contents grid · then per section: divider slide → article slides
- Overview slides (bullets + screenshot or "at a glance" panel)
- Step-by-step slides (Install on Android / iPhone / Android TV, Browse the catalog)
- Screenshot feature slides (release grid, series detail, playlist, listen buttons, playback, Live TV)
- Video tutorial cards placed inline after their parent section
- FAQ cards (2 slides), support info cards, privacy/terms summaries, closing slide

## Included documentation sections

Getting Started (Welcome, Exploring the Website, Getting the Mahar App) · Mahar Movie (Introduction, Exploring Movies and Series) · Mahar Music (Introduction) · Mahar Live TV (Introduction) · Help & Support (FAQ, Contacting Support, Privacy Policy, Terms and Conditions) — all 12 verified articles from `app/content/docs.ts`.

## Media coverage

All 22 manifest screenshots and all 3 videos (`download-mahar.mp4`, `how-to-watch-movies.mp4`, `music-page-tour.mp4`) exist in `public/` and are embedded/represented. No placeholders were needed in this build. Exports pick up new uploads automatically at request time.

## Inspection results

- **Blank / near-empty pages:** none. Sparse-text pages each contain a full-width screenshot + caption (verified via `pdfimages -list`: every content page carries imagery).
- **Orphan headings / captions:** fixed — section heights are estimated before rendering (`estimateSectionHeight`) and image blocks reserve image + caption space, so headings and captions never strand at a page bottom.
- **Page order:** verified — each category divider is immediately followed by its own articles (an earlier build grouped all dividers first; fixed).
- **Ghost pages:** fixed — footer text sits below the bottom margin and previously triggered pdfkit auto-flow onto 50+ throwaway pages; `page.margins.bottom` is lifted during the footer pass.
- **TOC accuracy:** page numbers verified against actual page footers; `GoTo` annotations and PDF outline bookmarks confirmed in the file.
- **PPTX:** every slide inspected via XML — all 32 slides contain meaningful text; 13 slides embed `ppt/media` images with `contain` sizing (no distortion); slide layouts vary (cover, contents, dividers, overview, steps, features, FAQ, info cards, video cards, closing).

## Remaining limitations

- Burmese text (channel name, song/series titles) cannot be encoded by pdfkit's built-in fonts and is stripped in the PDF; it appears correctly on the website and in the PPTX where the font supports it.
- PPTX video slides are informational cards (title, description, filename) — local MP4s are not publicly accessible URLs, so no clickable video links are embedded, per spec.
- Visual (pixel-level) inspection was done via text/object extraction (`pdftotext`, `pdfimages`, slide XML); a quick human eyeball of the rendered files is recommended.
