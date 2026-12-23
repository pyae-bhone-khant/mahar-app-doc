# PowerPoint Quality Report — Mahar-Complete-User-Guide.pptx

Generated: 2026-12-23 · Endpoint: `GET /api/presentation`

## Structure (29 slides, 16:9 LAYOUT_WIDE 13.333″ × 7.5″)

Cover (navy) · Contents · 5 navy section dividers · overview / step / screenshot / FAQ / info-card / summary slides · closing (navy).

## Visual redesign in this pass

- **Consistent design system**: every content slide uses one header — 0.09″ primary top rule, letter-spaced primary kicker, 27pt navy title, muted subtitle — plus a hairline footer rule with guide name + slide number. Margins unified at 0.7″.
- **Navy reserved for brand moments**: cover, 5 dividers, closing. All content slides are white/light with primary accents only.
- **Step slides rebuilt**: plain "1." text replaced by navy numbered badge circles + text rows; the Android TV step slide now embeds the Android TV download screenshot (previously text-only, lowest-density slide).
- **Image cards refined**: white rounded cards with border and contained screenshots — no gray letterbox bars, captions centered beneath.
- **Contents slide**: category groups now have primary square markers and numbered article lists.
- **Info cards**: phone numbers render on separate lines instead of awkward mid-number wrapping.
- **Burmese stripped safely**: Live TV bullets rewritten in English (Burmese glyphs aren't in Aptos and were being dropped mid-sentence, leaving dangling text like "shows today's programs").

## Overflow / bounds verification

Method: `libreoffice --convert-to pdf` → `pdftoppm` render of all 29 slides + `pdftotext -bbox` coordinate audit + PIL ink analysis.

- Slide count: **29**; embedded media: **15 files** (13 screenshots across slides + reused images).
- Out-of-bounds text/shapes: **none** — max text xMax 924 pt < 960 pt, max yMax 522 pt < 540 pt.
- Ink coverage: **every slide ≥1%** (previously slides 2, 5, 9, 22, 24–28 were at 0.2–0.4% — the sparsest now carry screenshots or denser card layouts).
- Aspect ratios: all images use `contain` sizing inside padded frames — verified in rendered output.
- `assertBox` guard still validates framed elements at generation time.

## Video handling

No video slides — local MP4s have no publicly accessible URL; per spec nothing fake is shown. Videos remain playable on the website.

## Remaining limitations

- Font is Aptos; non-Office viewers fall back per system fonts.
- No hyperlinks to mahar.app pages embedded.
