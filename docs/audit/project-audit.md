# Mahar Documentation Platform — Project Audit

Date: 2026-12-23
Scope: current codebase vs. the Mahar.app user-guide requirements. (A prior audit exists at `docs/audit/complete-project-audit.md` covering the earlier redesign pass.)

## 1. Structure

- Next.js 16.5.3 App Router, React 19, Tailwind 4, TypeScript strict, `cacheComponents` + `partialPrefetching`.
- Routes: `/` (homepage), `/docs/[[...slug]]` (18 articles), `/docs/export`, `/api/pdf`, `/api/presentation`.
- Content: `app/content/docs.ts` (typed articles), `app/content/media.ts` (media manifest with per-section anchors).
- Theme: `app/styles/theme.css` token system, light/dark/system with pre-paint script — complete and verified.
- Media: runtime `HEAD` probing in `MediaPlaceholders.tsx`; placeholders show filename/path/description; zoom lightbox; HTML5 video.
- Exports: real PDF (pdfkit, embedded screenshots) and PPTX (pptxgenjs, embedded screenshots), both request-time.

## 2. Findings vs. new requirements

### Content / IA (main gap)
- **18 articles, too many, and several document unverifiable features.** Account Management (create-account, logging-in), Subscription and Payment (subscription-overview, payment-troubleshooting), and app-level Troubleshooting articles describe app workflows that cannot be confirmed on the public website — violates Principle 1 and "quality over quantity".
- Several "verified" claims were app-centric (e.g., playback quality, login screens) rather than website workflows.
- Recommended IA (10 articles): Getting Started (welcome, website navigation, get the app), Mahar Movie (intro + exploring), Mahar Music (intro), Mahar Live TV (intro), Help & Support (FAQ, contact, privacy, terms).

### Homepage
- Topic cards link to removed/renamed slugs (`services-overview`, `supported-devices`) — must be updated to the new IA.
- Fourth topic card is Esport → must be replaced (Esport is a dead `#` link on mahar.app).
- FAQ answers mention app-store subscription details — rewrite for website focus.

### Design system
- Mostly compliant: hero 40–52px, article title 34–42px, H2 28px, body 17px/1.7, sidebar 15–16px.
- Article H3 is 20px — below the 22–24px target; bump to 22px.
- Buttons are ad-hoc per component (`.header-search`, `.theme-toggle`, `.home-search`, `.export-options button`, etc.) — no shared button primitive. Add `.btn` variants (primary/secondary/outline/ghost/icon) and apply consistently.

### Theme
- Complete: centralized tokens, both themes, persistence, no-flash. No changes needed beyond verifying new components use tokens.

### Media
- Folder structure has extra areas (`account/`, `subscription/`, `troubleshooting/`, `esport/`) tied to removed articles — prune to `getting-started/`, `movie/`, `music/`, `live-tv/`, `support/` and regenerate `docs/media-inventory.md` for retained articles only.

### Exports
- Mechanism is correct; cover/subtitle copy still says "account, subscription, and troubleshooting" — update wording. Content updates automatically from `docs.ts`.

### Housekeeping
- `app/config/theme.ts` is a thin duplicate of the CSS tokens — keep as the TS-facing map (used for documentation), no action.
- Old boilerplate SVGs already removed.

## 3. Recommended changes (implemented)

1. Rewrite `app/content/docs.ts` → 10 website-focused articles across 5 categories; all content sourced from `docs/research/mahar-official-website-research.md`.
2. Rewrite `app/content/media.ts` + `docs/media-inventory.md` for retained articles only; delete unused media folders.
3. Update `app/page.tsx` links/copy to the new IA; replace Esport card.
4. Bump article H3 to 22px; add shared `.btn` component classes and apply to export actions, pagination-adjacent controls, search close, zoom close, sidebar close.
5. Update export cover/subtitle copy in `/api/pdf` and `/api/presentation`, and the export page description.
6. Keep callout/status mechanism but it will rarely render since retained articles are verified.
