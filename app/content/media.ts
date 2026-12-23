export type ScreenshotSpec = {
  kind: "screenshot";
  filename: string;
  path: string;
  title: string;
  description: string;
  alt: string;
};

export type VideoSpec = {
  kind: "video";
  filename: string;
  path: string;
  title: string;
  description: string;
  duration?: string;
};

export type MediaSpec = (ScreenshotSpec | VideoSpec) & {
  /** Section id this media illustrates. Rendered directly after that section. */
  section?: string;
};

export const mediaManifest: Record<string, MediaSpec[]> = {
  welcome: [
    { kind: "screenshot", filename: "mahar-homepage.png", path: "/images/docs/getting-started/mahar-homepage.png", title: "Mahar homepage", description: "The actual mahar.app homepage with the hero banner and service cards.", alt: "Mahar official homepage", section: "what-you-can-do" },
  ],
  "website-navigation": [
    { kind: "screenshot", filename: "site-header-menu.png", path: "/images/docs/getting-started/site-header-menu.png", title: "Top menu", description: "The header menu with Movie Release, Help Center, and Get Application.", alt: "Mahar website header menu", section: "header" },
    { kind: "screenshot", filename: "homepage-services.png", path: "/images/docs/getting-started/homepage-services.png", title: "Homepage service cards", description: "The four service cards and Our Best Series section on the homepage.", alt: "Mahar homepage service cards", section: "homepage" },
    { kind: "screenshot", filename: "site-footer-support.png", path: "/images/docs/getting-started/site-footer-support.png", title: "Footer support details", description: "The footer with hotline, phone numbers, email, and legal links.", alt: "Mahar website footer", section: "footer" },
  ],
  "download-app": [
    { kind: "screenshot", filename: "supported-platforms.png", path: "/images/docs/getting-started/supported-platforms.png", title: "Download options", description: "The four official download buttons for Android, iOS, direct APK, and Android TV.", alt: "Mahar download options", section: "options" },
    { kind: "screenshot", filename: "android-google-play-listing.png", path: "/images/docs/getting-started/android-google-play-listing.png", title: "Google Play listing", description: "The official Mahar listing on Google Play.", alt: "Mahar Google Play listing", section: "android" },
    { kind: "screenshot", filename: "ios-app-store-listing.png", path: "/images/docs/getting-started/ios-app-store-listing.png", title: "App Store listing", description: "The official Mahar listing on the Apple App Store.", alt: "Mahar Apple App Store listing", section: "iphone" },
    { kind: "screenshot", filename: "android-tv-download.png", path: "/images/docs/getting-started/android-tv-download.png", title: "Android TV download", description: "The official Android TV download button or page on mahar.app.", alt: "Mahar Android TV download", section: "android-tv" },
    { kind: "video", filename: "download-mahar.mp4", path: "/videos/docs/getting-started/download-mahar.mp4", title: "How to download Mahar", description: "A screen recording of choosing and installing Mahar from an official source." },
  ],
  "movie-overview": [
    { kind: "screenshot", filename: "mahar-movie-homepage.png", path: "/images/docs/movie/mahar-movie-homepage.png", title: "Mahar Movie homepage", description: "The movie section of the mahar.app homepage.", alt: "Mahar Movie homepage", section: "where" },
    { kind: "screenshot", filename: "movie-release-grid.png", path: "/images/docs/movie/movie-release-grid.png", title: "Movie Release page", description: "The /releseMovie grid of current release cards.", alt: "Mahar Movie Release page", section: "release-page" },
    { kind: "screenshot", filename: "series-detail-page.png", path: "/images/docs/movie/series-detail-page.png", title: "Series detail page", description: "A /movie-card/series page showing title, cast, summary, and watch buttons.", alt: "Mahar series detail page", section: "series-pages" },
  ],
  "exploring-movies": [
    { kind: "screenshot", filename: "release-card-grid.png", path: "/images/docs/movie/release-card-grid.png", title: "Release card grid", description: "Close view of the Movie Release cards you tap to open a title.", alt: "Mahar release cards", section: "browse-catalog" },
    { kind: "screenshot", filename: "movie-playback-screen.png", path: "/images/docs/movie/movie-playback-screen.png", title: "Playback screen", description: "The playback interface shown after pressing Watch Now.", alt: "Mahar movie playback", section: "watch" },
    { kind: "video", filename: "how-to-watch-movies.mp4", path: "/videos/docs/movie/how-to-watch-movies.mp4", title: "How to watch movies", description: "A screen recording demonstrating how to select and watch Mahar movie content." },
  ],
  "music-overview": [
    { kind: "screenshot", filename: "maharmusic-trending.png", path: "/images/docs/music/maharmusic-trending.png", title: "Trending Music page", description: "The /maharmusic page with banner carousel and video player.", alt: "Mahar Trending Music page", section: "music-page" },
    { kind: "screenshot", filename: "music-playlist.png", path: "/images/docs/music/music-playlist.png", title: "Music playlist", description: "The trending songs playlist with titles and artists.", alt: "Mahar music playlist", section: "playlist" },
    { kind: "screenshot", filename: "music-listen-buttons.png", path: "/images/docs/music/music-listen-buttons.png", title: "Listen buttons", description: "The Listen on Mahar Music and Listen on YouTube buttons.", alt: "Mahar music listen buttons", section: "listen" },
    { kind: "video", filename: "music-page-tour.mp4", path: "/videos/docs/music/music-page-tour.mp4", title: "Tour of the Music page", description: "A screen recording of browsing Trending Music and the playlist." },
  ],
  "live-tv": [
    { kind: "screenshot", filename: "live-tv-page.png", path: "/images/docs/live-tv/live-tv-page.png", title: "Live TV page", description: "The /live page listing မဟာရုပ်သံလိုင်း with its LIVE badge.", alt: "Mahar Live TV page", section: "tv-page" },
    { kind: "screenshot", filename: "live-tv-schedule.png", path: "/images/docs/live-tv/live-tv-schedule.png", title: "Today's schedule", description: "The ယနေ့အစီအစဉ်များ schedule section on the Live TV page.", alt: "Mahar Live TV schedule", section: "schedule" },
  ],
  faq: [
    { kind: "screenshot", filename: "homepage-faq.png", path: "/images/docs/support/homepage-faq.png", title: "Homepage FAQ", description: "The Frequently Asked Questions section on the mahar.app homepage.", alt: "Mahar homepage FAQ", section: "more-help" },
  ],
  "contact-support": [
    { kind: "screenshot", filename: "support-contact-details.png", path: "/images/docs/support/support-contact-details.png", title: "Support contact details", description: "The hotline, phone numbers, and email shown on mahar.app.", alt: "Mahar support contacts", section: "online" },
  ],
  privacy: [
    { kind: "screenshot", filename: "mahar-privacy-policy.png", path: "/images/docs/support/mahar-privacy-policy.png", title: "Privacy Policy page", description: "The official privacy policy page on mahar.app.", alt: "Mahar Privacy Policy", section: "policy" },
  ],
  terms: [
    { kind: "screenshot", filename: "mahar-terms.png", path: "/images/docs/support/mahar-terms.png", title: "Terms and Conditions page", description: "The official terms page on mahar.app.", alt: "Mahar Terms and Conditions", section: "provider" },
  ],
};
