# PDF Quality Report — Mahar-Complete-User-Guide.pdf

Generated: 2026-12-23 · Endpoint: `GET /api/pdf`

## Structure (24 pages, A4)

1. **Contents** — page 1 of the document. Compact brand header ("Mahar Documentation · Complete User Guide · www.mahar.app · Updated …"), grouped TOC with verified page numbers + `GoTo` links. The old navy cover page was removed entirely; useful content starts on page 1.
2.–6. Category dividers — each immediately followed by its articles (Getting Started, Mahar Movie, Mahar Music, Mahar Live TV, Help & Support).
7.–23. Articles flow continuously within each category.
24. Terms tail + **Help & support back matter** — the support block now flows inline after the last article instead of forcing a mostly-empty final page.

Bookmarks: PDF outline with 5 section nodes + 12 article children. TOC page numbers verified against rendered footers (pages 1–24).

## Changes in this pass

- **Cover page deleted** — was pure decoration; TOC is now page 1 with a slim brand header carrying title/URL/date.
- **Blue backgrounds removed** — the navy cover band and the navy support-page banner are gone. Pixel scan of all 24 rendered pages: max blue coverage 0.5% (text/heading accents only); content pages are white with brand color reserved for kickers, rules, and links.
- **Support back page eliminated as a standalone** — it now flows after the final article, so the terms tail and support channels share one properly-filled page.
- **Sparse tail fixed** — the terms article's two tiny trailing sections ("Good to know" + "Questions") were merged into one "Good to know and questions" section in `docs.ts`, removing an orphaned ~8-line page.
- Footers (rule + guide name + page number) now appear on **every** page including page 1.

## Pagination behavior (unchanged, verified)

- Articles flow continuously; page breaks only when header + first section can't fit.
- `estimateSectionHeight()` keeps headings with content; image blocks reserve exact aspect-preserved height + caption so neither splits.

## Inspection results (all 24 pages rendered + analyzed)

- Blank pages: **none**.
- Blue blocks: **none** (≤0.5% blue pixels, all text-level).
- Sparse pages remaining are intentional: TOC, 5 divider pages, and figure-dominant screenshot pages — each contains real content (verified via `pdftotext`).
- 22 screenshots embedded (`pdfimages` verified), captions intact, aspect ratios preserved.
- Videos omitted — no publicly accessible URL (per spec).

## Remaining limitations

- Burmese text stripped by pdfkit WinAnsi fonts (channel name, Burmese titles).
- MP4s not faststart-optimized (website playback only; irrelevant to PDF).
