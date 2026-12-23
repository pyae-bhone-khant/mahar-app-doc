# Mahar.app — Official Website Research

Date: 2026-12-23
Method: fetched and read the publicly rendered pages of https://www.mahar.app/ (homepage, `/releseMovie`, `/maharmusic`, `/live`, `/movie-card/series-1`, `/terms-conditions/`, `/privacy-policy/`).

## Site structure

| URL | Purpose | Verified content |
|---|---|---|
| `/` | Homepage | Hero carousel ("Welcome to Mahar", Watch Now → `/#middle-section`), four service cards, "Our Best Series" grid, FAQ section, download buttons, support footer |
| `/releseMovie` | Movie Release | "Back" link + "Movie Release" heading; grid of ~10 Burmese-titled release cards (ရမ္မက်ကကြိုး, သူစိမ်း, မိဘနှင့် သားသမီး, ဗေဒါ, သူခိုး, သံမဏိသစ္စာဓား, ကျိန်စာသင့်နတ်သုဒ္ဒါ, ဣတ္ထိမဲ့ဂေဟာ, လက်ပံတံခါး, ပွဲရှာမယ်) |
| `/movie-card/series-N` | Series detail | Back link, Burmese title, cast/crew names, synopsis paragraph, **Trailer** and **Watch Now** buttons, "Watch All EP" link → `openwfb.maharmovie.com/<id>`, repeated "Our Best Series" grid |
| `/maharmusic` | Music | "Back" link, "Trending Music" heading, banner carousel (9 banners), "Playing Video" player, song playlist (title + artist, e.g. ဒိုးတူပေါင်ဖက် — ဂေးဂေး), "Listen on Mahar Music" → `open.maharmuzic.com`, "Listen on YouTube" links |
| `/live` | Live TV | "Back" link, "📺 Mahar Live TV Channels", channel **မဟာရုပ်သံလိုင်း** with LIVE badge, description (Myanmar videos/films in HD, daily broadcasts), "ယနေ့အစီအစဉ်များ" (today's schedule) section that loads schedule data |
| `/terms-conditions/` | Terms | "Terms of Use", last updated May 23, 2018, ABC Content Solutions Company Limited; covers Rental Digital Content vs Free Promotional Digital Content, Compatible Devices, geographic restrictions, playback quality, contact info@mahar.app |
| `/privacy-policy/` | Privacy | Updated Feb 8, 2023, ABC Content Solutions Co.,Ltd; log data, cookies, third-party services, children under 13, user data deletion via info@mahar.app |

## Navigation (verified)

- Header: **Movie Release** (`/releseMovie`), **Help Center** → `https://faq.maharmovie.com/`, **Get Application** → `https://open.maharmovie.com/`
- Service cards on homepage:
  - Mahar Movie → `#` (card only; browsing happens via Movie Release / series pages)
  - Mahar Music → `/maharmusic`
  - Mahar Esport → `#` (**dead link — no public destination; excluded from docs**)
  - Mahar TV Channel → `/live`
- Footer: Hotline **9711**, **09422422001**, **09422422009**, Email **contact@mahar.com**, Privacy Policy, Terms and Conditions
- "Our Best Series" cards → `/movie-card/series-1` … `/movie-card/series-10`; "See All" → `/#middle-section`

## Downloads (verified links on homepage)

- Android phone: Google Play `https://play.google.com/store/apps/details?id=com.abccontent.mahartv`
- iPhone: App Store `https://apps.apple.com/mm/app/mahar-mobile/id1437972773`
- Direct download: `https://maharapk.sfo2.cdn.digitaloceanspaces.com/mahar-prod-v4.1.4.apk`
- Android TV: `https://maharapk.sfo2.cdn.digitaloceanspaces.com/mahar-android-TV-v2.0.5.apk`

## Help resources (verified)

- FAQ site: `https://faq.maharmovie.com/` (linked as "Help Center")
- Homepage FAQ (Burmese): what the app is, requirements, what can be watched, where to download
- Streaming handoff: "Watch Now" on series pages opens `openwfb.maharmovie.com` (web player / app handoff)
- Music handoff: "Listen on Mahar Music" opens `open.maharmuzic.com`

## Verified vs. not verifiable

**Verified public features:** homepage hero + service cards, Movie Release catalog, series detail pages with trailer/watch links, Trending Music page with playlist and external listen links, Live TV channel page with schedule section, FAQ, support contacts, app download links, privacy policy, terms.

**Not verifiable publicly:** in-app account registration/login flows, subscription plans and pricing inside the product, payment methods, Esport workflows (homepage card links to `#`), search inside the catalog, download/playback controls inside the web player. These are intentionally excluded from the documentation per the project rules.

## Decisions for the documentation IA

- Document the **website** (mahar.app pages) as the primary subject; app downloads are covered only as "get the app" guidance.
- Exclude: Account Management, Subscription and Payment, login/registration, password reset, payment troubleshooting — none are verifiable public workflows.
- Exclude Mahar Esport as its own section (dead `#` link); mention it only as an advertised homepage card in the overview article.
- Merge thin topics: "Movie Release page" + "series detail pages" live in two Movie articles; Music gets one article; Live TV gets one article.
