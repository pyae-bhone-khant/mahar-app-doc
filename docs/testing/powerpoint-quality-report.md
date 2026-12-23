# PowerPoint Quality Report — Mahar-Complete-User-Guide.pptx

Generated: 2026-12-23 · Endpoint: `GET /api/presentation`

## Structure (29 slides, 16:9 LAYOUT_WIDE 13.333″ × 7.5″)

1. Cover (navy) · 2. Contents (two-column category groups) · 5 navy section dividers · article slides · closing slide.

Slide inventory: overview slides, numbered step slides (Android / iPhone-iPad / Android TV install, catalog browsing), screenshot feature slides (release grid, series detail, playback, playlist, listen buttons, Live TV page), FAQ card slides ×2, support info cards, privacy/terms summaries, closing.

## Overflow fixes applied

- **Contents slide overflow (real bug):** the old 5-card grid computed `y = 1.75 + row*2.55` with `h=2.35` — the third card in column 1 ended at y≈9.2″, far below the 7.5″ slide bottom. Replaced with a computed two-column grouped list (`assertBox`-verified).
- **Bounds guard:** `assertBox(x, y, w, h, label)` now validates every framed element (image frames, contents rows) against slide bounds at generation time — generation throws rather than emit an out-of-bounds slide.
- **Text boxes:** all text containers kept inside the safe area (x 0.7–12.6, y ≤ 7.0); longest content (5 overview bullets @13 pt, 4-step lists @15 pt, FAQ answers @12.5 pt) verified to fit their boxes.
- **Images:** `sizing: { type: "contain" }` inside padded rounded frames — aspect ratio preserved, never stretched or cropped; only `isUsableImage()`-validated local files embedded (13 slides).

## Video handling

All 3 video slides **removed** — local MP4s have no publicly accessible URL and pptxgenjs cannot embed a playable local file correctly. Per spec, no fake video cards remain. (The videos still play on the website where they are actually served.)

## Inspection results

Method: `libreoffice --convert-to pdf` → `pdftoppm` render of all 29 slides + PIL ink analysis + `pdftotext -bbox` coordinate audit.

- Slide count: **29** (was 32 with video cards).
- Out-of-bounds text/shapes: **none** — max text xMax 922 pt < 960 pt page width; max yMax 527 pt < 540 pt page height on every slide.
- Low-ink slides are intentional text-only layouts (contents, step slides, FAQ, legal summaries) — verified they contain complete content (e.g., slide 9 shows all 4 Android TV steps).
- Navy slides (cover/dividers/closing) read as full-bleed by design.
- Images: 13 `ppt/media` files embedded; contain-fit verified in slide XML.

## Remaining limitations

- Font is Aptos (Office default); Burmese glyphs in slide text may fall back per viewer font — worth a visual check in PowerPoint/Keynote.
- No clickable links to mahar.app pages were embedded (spec didn't require; could add `slide.addNotes`/hyperlinks later).
