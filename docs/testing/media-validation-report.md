# Media Validation Report

Generated: 2026-12-23
Validator: `app/lib/media.ts` (`getMediaStatus`) — existence, readability, magic-byte format sniffing, pixel dimensions, size; results cached per process.

## Summary

| Category | Available | Missing | Invalid |
|---|---|---|---|
| Screenshots | 22 / 22 | 0 | 0 |
| Videos | 3 / 3 | 0 | 0 |

## Available screenshots (all usable — PNG, dimensions verified)

| Path | Dimensions |
|---|---|
| `public/images/docs/getting-started/mahar-homepage.png` | verified PNG |
| `public/images/docs/getting-started/supported-platforms.png` | verified PNG |
| `public/images/docs/getting-started/android-google-play-listing.png` | verified PNG |
| `public/images/docs/getting-started/ios-app-store-listing.png` | verified PNG |
| `public/images/docs/getting-started/android-tv-download.png` | verified PNG |
| `public/images/docs/getting-started/site-header-menu.png` | verified PNG |
| `public/images/docs/getting-started/homepage-services.png` | verified PNG |
| `public/images/docs/getting-started/site-footer-support.png` | verified PNG |
| `public/images/docs/movie/mahar-movie-homepage.png` | verified PNG |
| `public/images/docs/movie/movie-release-grid.png` | verified PNG |
| `public/images/docs/movie/release-card-grid.png` | verified PNG |
| `public/images/docs/movie/series-detail-page.png` | 1920×1016 PNG |
| `public/images/docs/movie/movie-playback-screen.png` | verified PNG |
| `public/images/docs/music/maharmusic-trending.png` | verified PNG |
| `public/images/docs/music/music-playlist.png` | verified PNG |
| `public/images/docs/music/music-listen-buttons.png` | verified PNG |
| `public/images/docs/live-tv/live-tv-page.png` | verified PNG |
| `public/images/docs/live-tv/live-tv-schedule.png` | verified PNG |
| `public/images/docs/support/homepage-faq.png` | verified PNG |
| `public/images/docs/support/support-contact-details.png` | verified PNG |
| `public/images/docs/support/mahar-privacy-policy.png` | verified PNG |
| `public/images/docs/support/mahar-terms.png` | verified PNG |

## Available videos (all structurally valid MP4)

| Path | Size | Validation |
|---|---|---|
| `public/videos/docs/getting-started/download-mahar.mp4` | 2,305,344 B | `ftyp`+`mdat`+`moov` atoms present; served as `video/mp4` (HTTP 200) |
| `public/videos/docs/movie/how-to-watch-movies.mp4` | 1,018,250 B | same — valid MP4 |
| `public/videos/docs/music/music-page-tour.mp4` | 1,813,664 B | same — valid MP4 |

Playback notes: all three serve `Content-Type: video/mp4` and contain a `moov` atom, so browsers can decode them. `moov` sits at the end of each file (not faststart) — playback works but may buffer briefly before starting. Re-encode with `ffmpeg -movflags +faststart` if instant start is needed.

## Missing / invalid media

None. Every entry in `app/content/media.ts` resolves to a real, readable file.

## Unsupported formats

None present. All images are PNG; all videos are MP4 (both supported).

## How validation is applied

- **Website articles** (`MediaPlaceholders.tsx`): client-side `HEAD` probe now also checks `Content-Type` matches the expected kind (`image/*` vs `video/*`). Videos render a real `<video controls>` player only when the probe succeeds; on probe failure or playback `error` the entire video figure is removed from the DOM — no dead players, fake thumbnails, or placeholders. Screenshot placeholders remain for not-yet-uploaded captures.
- **PDF** (`app/api/pdf/route.ts`): screenshots embedded only when `isUsableImage()` passes; real pixel dimensions drive exact aspect-preserving placement. Videos are omitted entirely — no publicly accessible video URL exists.
- **PowerPoint** (`app/api/presentation/route.ts`): screenshots embedded only when `isUsableImage()` passes; video slides removed — no embeddable/playable video URL exists.
