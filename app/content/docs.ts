export type DocList = {
  ordered?: boolean;
  items: string[];
};

export type DocSection = {
  id: string
  title: string;
  body: string[];
  list?: DocList;
};

export type DocArticle = {
  slug: string;
  title: string;
  description: string;
  category: string;
  readingMinutes: number;
  updatedAt: string;
  status: "verified" | "limited" | "not-verified";
  sections: DocSection[];
  related: string[];
};

export const maharSupport = {
  hotline: "9711",
  phones: ["09422422001", "09422422009"],
  email: "contact@mahar.com",
  faq: "https://faq.maharmovie.com/",
  privacy: "https://www.mahar.app/privacy-policy/",
  terms: "https://www.mahar.app/terms-conditions/",
};

export const docs: DocArticle[] = [
  {
    slug: "welcome",
    title: "Welcome to Mahar",
    description: "What Mahar is, what you can do on the website, and where to start.",
    category: "Getting Started",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "what-is-mahar", title: "What is Mahar?", body: ["Mahar is a Myanmar entertainment service from ABC Content Solutions. The website at mahar.app is a public guide to its movies, series, music, and live TV.", "Most watching happens in the Mahar app. The website helps you browse titles, preview trailers, and find the official app."] },
      { id: "what-you-can-do", title: "What you can do on the website", body: ["You can browse the movie catalog, open series pages with trailers, explore trending music, watch the live TV channel page, read the FAQ, and download the app."], list: { items: ["Browse movies and series on the Movie Release page", "Open a series page to read the story and watch a trailer", "Explore trending songs and playlists on the Music page", "Check the Live TV channel and today's schedule", "Get the app for your phone, tablet, or TV"] } },
      { id: "good-to-know", title: "Good to know", body: ["The site is free to browse — no sign-up is needed to look around.", "The homepage also shows an Esport card, but it does not link to a public page yet, so there is nothing to document there."] },
    ],
    related: ["website-navigation", "download-app", "movie-overview"],
  },
  {
    slug: "website-navigation",
    title: "Exploring the Website",
    description: "A tour of the mahar.app pages and menus.",
    category: "Getting Started",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "header", title: "The top menu", body: ["The header on every page has three links:", "Movie Release opens the movie catalog. Help Center opens the official FAQ site. Get Application opens the official download page."] },
      { id: "homepage", title: "The homepage", body: ["The homepage greets you with a Welcome to Mahar banner. Below it are four service cards: Mahar Movie, Mahar Music, Mahar Esport, and Mahar TV Channel.", "Further down, Our Best Series shows popular series. Each card opens a series page. The FAQ section answers common questions, and the bottom of the page lists the app download buttons and support contacts."] },
      { id: "footer", title: "The footer", body: [`Every page ends with the support hotline ${maharSupport.hotline}, phone numbers ${maharSupport.phones.join(" and ")}, and email ${maharSupport.email}.`, "The footer also links to the Privacy Policy and Terms and Conditions."] },
      { id: "back-links", title: "Getting back", body: ["Every inner page — Movie Release, Music, Live TV, and each series page — has a Back link at the top that returns you to the homepage."] },
    ],
    related: ["welcome", "movie-overview", "music-overview", "live-tv"],
  },
  {
    slug: "download-app",
    title: "Getting the Mahar App",
    description: "Official download options for phones, tablets, and Android TV.",
    category: "Getting Started",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "options", title: "Choose your device", body: ["The homepage lists four official download buttons. Pick the one that matches your device:"], list: { items: ["Android phone — Google Play Store", "iPhone and iPad — Apple App Store", "Any Android device — direct APK download", "Android TV — dedicated TV app download"] } },
      { id: "android", title: "Android phone", body: ["Install Mahar from the Google Play Store, or download the official APK from the homepage."], list: { ordered: true, items: ["Tap the Google Play button on mahar.app, or open the APK download link.", "For the APK, allow your device to install apps from that source when asked.", "Open Mahar and follow the on-screen prompts."] } },
      { id: "iphone", title: "iPhone and iPad", body: ["Install Mahar from the Apple App Store using the official listing linked on the homepage."], list: { ordered: true, items: ["Tap the App Store button on mahar.app.", "Tap Get, then Install.", "Confirm with Face ID, Touch ID, or your Apple ID if asked.", "Open Mahar from your home screen."] } },
      { id: "android-tv", title: "Android TV", body: ["Android TV uses its own app, downloaded from the official TV link on the homepage."], list: { ordered: true, items: ["Open the Android TV download link on mahar.app.", "Download the APK on the TV or transfer it from your phone.", "Allow installs from unknown sources when the TV asks.", "Open Mahar from the TV's apps list."] } },
      { id: "safety", title: "Stay safe", body: ["Only download from the buttons on mahar.app or the official stores. Files from other websites may be unsafe."] },
    ],
    related: ["welcome", "website-navigation", "contact-support"],
  },
  {
    slug: "movie-overview",
    title: "Introduction to Mahar Movie",
    description: "What the movie section offers and where to find it.",
    category: "Mahar Movie",
    readingMinutes: 2,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "where", title: "Where movies live", body: ["Movies and series on mahar.app are found in two places: the Movie Release page and the series cards around the site.", "Tap Movie Release in the top menu, or scroll to Our Best Series on the homepage."] },
      { id: "release-page", title: "The Movie Release page", body: ["/releseMovie lists current releases as picture cards with Burmese titles, such as ရမ္မက်ကကြိုး, သူစိမ်း, and ဗေဒါ.", "The page is a simple grid — tap a card to open that title."] },
      { id: "series-pages", title: "Series pages", body: ["Each series has its own page at /movie-card/series-N. A series page shows the title, the cast and crew names, a short story summary, and buttons to watch.", "Watch Now opens the official player, and Trailer plays a preview. Watch All EP opens the full episode list."] },
      { id: "in-the-app", title: "Watching in the app", body: ["The website is for browsing. To stream, use the Watch Now button — it hands you to the official player — or open the title in the Mahar app."] },
    ],
    related: ["exploring-movies", "welcome", "download-app"],
  },
  {
    slug: "exploring-movies",
    title: "Exploring Movies and Series",
    description: "Step-by-step guide to browsing the catalog and opening a title.",
    category: "Mahar Movie",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "browse-catalog", title: "Browse the catalog", body: ["Open the Movie Release page from the top menu to see all current releases.", "Scroll through the grid and tap any title card to open its page."], list: { ordered: true, items: ["Tap Movie Release in the header.", "Scroll the grid of release cards.", "Tap a card to open the series page."] } },
      { id: "read-details", title: "Read the details", body: ["A series page shows the Burmese title at the top, followed by cast and crew names and a short summary of the story.", "The same Our Best Series grid appears at the bottom, so you can jump to another popular title without going back."] },
      { id: "watch", title: "Watch or preview", body: ["Two buttons appear under the summary:", "Trailer plays a short preview on the page. Watch Now opens the official streaming player for the title. Watch All EP lists every episode."] },
      { id: "tips", title: "Tips", body: ["If a title looks interesting but has no episode list yet, it may still be promoting — check back later.", "Titles are listed with Burmese names; the cast names help if you know the actors."] },
    ],
    related: ["movie-overview", "music-overview", "live-tv"],
  },
  {
    slug: "music-overview",
    title: "Introduction to Mahar Music",
    description: "The Trending Music page, playlists, and how to listen.",
    category: "Mahar Music",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "music-page", title: "The Music page", body: ["Tap the Mahar Music card on the homepage, or open /maharmusic directly. The page is titled Trending Music.", "A banner carousel sits at the top, followed by a video player showing the current track."] },
      { id: "playlist", title: "The playlist", body: ["Below the player is a playlist of trending songs. Each entry shows the song title in Burmese and the artist name.", "Examples currently listed include ဒိုးတူပေါင်ဖက် by ဂေးဂေး and သူစိမ်း by အောင်မြင့်မြတ်."] },
      { id: "listen", title: "How to listen", body: ["Two buttons appear under the player:", "Listen on Mahar Music opens the official music app page. Listen on YouTube opens that song's official YouTube video."] },
      { id: "in-the-app", title: "In the app", body: ["Full music playback, queues, and downloads happen inside the Mahar app — the website page is a preview and gateway."] },
    ],
    related: ["movie-overview", "live-tv", "welcome"],
  },
  {
    slug: "live-tv",
    title: "Introduction to Mahar Live TV",
    description: "The Live TV channel page, the LIVE badge, and today's schedule.",
    category: "Mahar Live TV",
    readingMinutes: 2,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "tv-page", title: "The Live TV page", body: ["Tap the Mahar TV Channel card on the homepage, or open /live. The page is titled Mahar Live TV Channels.", "It currently lists one channel: မဟာရုပ်သံလိုင်း, marked with a LIVE badge."] },
      { id: "channel-info", title: "About the channel", body: ["The channel description says it broadcasts Myanmar videos and films daily in HD quality."] },
      { id: "schedule", title: "Today's schedule and watching", body: ["A section titled ယနေ့အစီအစဉ်များ (today's programs) sits below the channel info. It loads the day's schedule automatically — if it shows a loading message, check back in a moment.", "The Live TV page is a channel guide. Actual playback happens in the Mahar app or the official player linked from the site."] },
    ],
    related: ["movie-overview", "music-overview", "contact-support"],
  },
  {
    slug: "faq",
    title: "Frequently Asked Questions",
    description: "Quick answers about using the Mahar website.",
    category: "Help & Support",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "browsing", title: "Do I need an account to browse?", body: ["No. Every page on mahar.app — the catalog, series pages, music, and live TV — is open to visitors without signing in."] },
      { id: "watching", title: "Where do I actually watch videos?", body: ["The website is for browsing. Watch Now buttons open the official player, and full playback happens in the Mahar app, which you can download from the homepage."] },
      { id: "downloads", title: "Where can I download the app?", body: ["Use the four official buttons on the homepage: Google Play, App Store, direct APK, and Android TV APK. Avoid APK files from other websites."] },
      { id: "music", title: "Is music on the website or in the app?", body: ["The /maharmusic page shows trending songs and playlists as a preview. Listening happens through the Listen on Mahar Music button or inside the app."] },
      { id: "language", title: "Why are titles in Burmese?", body: ["Mahar is a Myanmar service, so catalog titles, artist names, and channel info appear in Burmese. The website around them is in English."] },
      { id: "more-help", title: "Where is the full FAQ?", body: [`The header's Help Center link opens the official FAQ site at ${maharSupport.faq}.`] },
    ],
    related: ["contact-support", "welcome", "download-app"],
  },
  {
    slug: "contact-support",
    title: "Contacting Support",
    description: "Official Mahar support channels.",
    category: "Help & Support",
    readingMinutes: 2,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "phone", title: "Phone", body: ["Call any of the official Mahar support numbers:"], list: { items: ["Hotline: 9711", "09422422001", "09422422009"] } },
      { id: "email", title: "Email", body: ["Send mail to the appropriate official address:"], list: { items: ["General support: contact@mahar.com", "Privacy and data deletion: info@mahar.app", "Terms questions: info@mahar.app"] } },
      { id: "online", title: "Online help", body: ["Use the self-service channels first:"], list: { items: [`FAQ site: ${maharSupport.faq}`, "Facebook: https://www.facebook.com/maharmobilemovieapp"] } },
      { id: "what-to-include", title: "What to include", body: ["When you contact support, mention the page or title you were using, your device type, and what happened. Never share passwords or full payment card details."] },
    ],
    related: ["faq", "privacy", "terms"],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    description: "Summary of the official Mahar privacy policy.",
    category: "Help & Support",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "policy", title: "The policy", body: ["The Privacy Policy was last updated on February 8, 2023 and is published by ABC Content Solutions Co., Ltd. It is linked from the footer of every page."] },
      { id: "data", title: "What it covers", body: ["The policy explains what information the app collects (including log data like device and IP address), how cookies and third-party services are used, and how your data is protected."] },
      { id: "children", title: "Children", body: ["The service is not directed at children under 13, and the policy states that such data is not knowingly collected."] },
      { id: "deletion", title: "Deleting your data", body: ["You can request deletion of your personal information by emailing info@mahar.app."] },
    ],
    related: ["terms", "contact-support"],
  },
  {
    slug: "terms",
    title: "Terms and Conditions",
    description: "Summary of the official Mahar terms of use.",
    category: "Help & Support",
    readingMinutes: 3,
    updatedAt: "2026-12-23",
    status: "verified",
    sections: [
      { id: "provider", title: "Who provides the service", body: ["The Terms of Use were last updated on May 23, 2018 and are provided by ABC Content Solutions Company Limited."] },
      { id: "content", title: "Digital content", body: ["The terms cover two kinds of content: Rental Digital Content (paid, time-limited) and Free Promotional Digital Content. Each has its own viewing period and device rules."] },
      { id: "restrictions", title: "Good to know", body: ["Content availability varies by location, and the terms say you may not obscure your geographic location.", "Playback quality depends on your device and internet speed; the service may lower resolution to avoid interruptions.", "Downloaded content may be removed automatically after its viewing period ends."] },
      { id: "contact", title: "Questions", body: ["For anything about the terms, email info@mahar.app."] },
    ],
    related: ["privacy", "contact-support"],
  },
];

export const categories = [
  "Getting Started",
  "Mahar Movie",
  "Mahar Music",
  "Mahar Live TV",
  "Help & Support",
];

export function getDoc(slug: string) {
  return docs.find((doc) => doc.slug === slug);
}
