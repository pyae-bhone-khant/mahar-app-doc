# Mahar Complete Media Inventory

Last updated: 2026-12-23

The documentation uses `app/content/media.ts` as the central manifest. Upload a file to the exact path below. Each entry may set `section` to an article section id so the media renders immediately after the step it illustrates; entries without `section` render in a trailing media section. The article detects files at runtime — no rebuild is required after uploading.

Only media for the retained, verified articles is listed. Capture everything from the real mahar.app website or the official app — never mockups or generated images.

Status: ✅ all assets uploaded

## Getting Started

| Article | Media | Exact filename | Upload path | Status | Description |
|---|---|---|---|---|---|
| Welcome | Screenshot | `mahar-homepage.png` | `public/images/docs/getting-started/mahar-homepage.png` | ✅ | Actual mahar.app homepage with hero banner and service cards |
| Exploring the Website | Screenshot | `site-header-menu.png` | `public/images/docs/getting-started/site-header-menu.png` | ✅ | Header menu: Movie Release, Help Center, Get Application |
| Exploring the Website | Screenshot | `homepage-services.png` | `public/images/docs/getting-started/homepage-services.png` | ✅ | Four service cards and Our Best Series section |
| Exploring the Website | Screenshot | `site-footer-support.png` | `public/images/docs/getting-started/site-footer-support.png` | ✅ | Footer with hotline, phones, email, legal links |
| Getting the Mahar App | Screenshot | `supported-platforms.png` | `public/images/docs/getting-started/supported-platforms.png` | ✅ | The four official download buttons (Android, iOS, APK, Android TV) |
| Getting the Mahar App | Screenshot | `android-google-play-listing.png` | `public/images/docs/getting-started/android-google-play-listing.png` | ✅ | Official Mahar Google Play listing |
| Getting the Mahar App | Screenshot | `ios-app-store-listing.png` | `public/images/docs/getting-started/ios-app-store-listing.png` | ✅ | Official Mahar App Store listing |
| Getting the Mahar App | Screenshot | `android-tv-download.png` | `public/images/docs/getting-started/android-tv-download.png` | ✅ | Official Android TV download button/page on mahar.app |
| Getting the Mahar App | Video | `download-mahar.mp4` | `public/videos/docs/getting-started/download-mahar.mp4` | ✅ | Screen recording of choosing and installing Mahar from an official source |

## Mahar Movie

| Article | Media | Exact filename | Upload path | Status | Description |
|---|---|---|---|---|---|
| Introduction to Mahar Movie | Screenshot | `mahar-movie-homepage.png` | `public/images/docs/movie/mahar-movie-homepage.png` | ✅ | The movie section of the mahar.app homepage |
| Introduction to Mahar Movie | Screenshot | `movie-release-grid.png` | `public/images/docs/movie/movie-release-grid.png` | ✅ | The /releseMovie grid of current release cards |
| Introduction to Mahar Movie | Screenshot | `series-detail-page.png` | `public/images/docs/movie/series-detail-page.png` | ✅ | A /movie-card/series page: title, cast, summary, watch buttons |
| Exploring Movies and Series | Screenshot | `release-card-grid.png` | `public/images/docs/movie/release-card-grid.png` | ✅ | Close view of Movie Release cards |
| Exploring Movies and Series | Screenshot | `movie-playback-screen.png` | `public/images/docs/movie/movie-playback-screen.png` | ✅ | Playback interface shown after pressing Watch Now |
| Exploring Movies and Series | Video | `how-to-watch-movies.mp4` | `public/videos/docs/movie/how-to-watch-movies.mp4` | ✅ | Screen recording: select and watch Mahar movie content |

## Mahar Music

| Article | Media | Exact filename | Upload path | Status | Description |
|---|---|---|---|---|---|
| Introduction to Mahar Music | Screenshot | `maharmusic-trending.png` | `public/images/docs/music/maharmusic-trending.png` | ✅ | /maharmusic page: banner carousel and video player |
| Introduction to Mahar Music | Screenshot | `music-playlist.png` | `public/images/docs/music/music-playlist.png` | ✅ | Trending songs playlist with titles and artists |
| Introduction to Mahar Music | Screenshot | `music-listen-buttons.png` | `public/images/docs/music/music-listen-buttons.png` | ✅ | Listen on Mahar Music and Listen on YouTube buttons |
| Introduction to Mahar Music | Video | `music-page-tour.mp4` | `public/videos/docs/music/music-page-tour.mp4` | ✅ | Screen recording of browsing Trending Music and playlist |

## Mahar Live TV

| Article | Media | Exact filename | Upload path | Status | Description |
|---|---|---|---|---|---|
| Introduction to Mahar Live TV | Screenshot | `live-tv-page.png` | `public/images/docs/live-tv/live-tv-page.png` | ✅ | The /live page listing မဟာရုပ်သံလိုင်း with its LIVE badge |
| Introduction to Mahar Live TV | Screenshot | `live-tv-schedule.png` | `public/images/docs/live-tv/live-tv-schedule.png` | ✅ | ယနေ့အစီအစဉ်များ today's schedule section |

## Help & Support

| Article | Media | Exact filename | Upload path | Status | Description |
|---|---|---|---|---|---|
| Frequently Asked Questions | Screenshot | `homepage-faq.png` | `public/images/docs/support/homepage-faq.png` | ✅ | FAQ section on the mahar.app homepage |
| Contacting Support | Screenshot | `support-contact-details.png` | `public/images/docs/support/support-contact-details.png` | ✅ | Hotline, phone numbers, and email on mahar.app |
| Privacy Policy | Screenshot | `mahar-privacy-policy.png` | `public/images/docs/support/mahar-privacy-policy.png` | ✅ | Official privacy policy page |
| Terms and Conditions | Screenshot | `mahar-terms.png` | `public/images/docs/support/mahar-terms.png` | ✅ | Official terms page |

## Placeholder rules

- Missing screenshots display `[SCREENSHOT AWAITING UPLOAD]` with the expected filename and upload path.
- Missing videos display `[VIDEO AWAITING UPLOAD]` with the expected filename and upload path.
- Broken image and video files are never rendered — the component falls back to the placeholder automatically.
- Never present a mockup or generated image as a genuine Mahar screen.
