import { connection } from "next/server";
import PptxGenJS from "pptxgenjs";
import { categories, docs, maharSupport, type DocArticle } from "../../content/docs";
import { mediaManifest, type MediaSpec } from "../../content/media";
import { getMediaStatus, isUsableImage } from "../../lib/media";
import { maharBrand } from "../../config/brand";

const PRIMARY = maharBrand.primary.replace("#", "");
const PRIMARY_DARK = maharBrand.primaryHover.replace("#", "");
const NAVY = maharBrand.secondary.replace("#", "");
const ACCENT = maharBrand.accent.replace("#", "");
const TEXT = "1F2937";
const MUTED = "6B7280";
const FAINT = "9AA1AD";
const BORDER = "E2E8F0";
const SURFACE = "F8FAFC";
const WHITE = "FFFFFF";

const SLIDE_W = 13.333;
const SLIDE_H = 7.5;

/** Guard: every placed element must stay inside the 16:9 slide bounds. */
function assertBox(x: number, y: number, w: number, h: number, label: string) {
  const eps = 0.01;
  if (x < -eps || y < -eps || x + w > SLIDE_W + eps || y + h > SLIDE_H + eps) {
    throw new Error(`Slide element out of bounds: ${label} at ${x},${y} ${w}x${h}`);
  }
}

function clean(text: string, maxLength = 500): string {
  const cleaned = text
    .replace(/…/g, "...")
    .replace(/[—–]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength - 1)}...` : cleaned;
}

function screenshotsFor(slug: string) {
  const result: { spec: Extract<MediaSpec, { kind: "screenshot" }>; file: string }[] = [];
  for (const item of mediaManifest[slug] || []) {
    if (item.kind !== "screenshot") continue;
    const status = getMediaStatus(item.path);
    if (isUsableImage(status)) result.push({ spec: item, file: status.filePath });
  }
  return result;
}

function findArticle(slug: string): DocArticle {
  const article = docs.find((entry) => entry.slug === slug);
  if (!article) throw new Error(`Unknown article slug: ${slug}`);
  return article;
}

/** Up to `max` compact "Section: first point" bullets for overview slides. */
function summaryBullets(article: DocArticle, max = 4): string[] {
  const bullets: string[] = [];
  for (const section of article.sections) {
    const point = section.list?.items[0] || section.body[0];
    if (!point) continue;
    bullets.push(`${section.title}: ${clean(point, 95)}`);
    if (bullets.length >= max) break;
  }
  return bullets;
}

function sectionSteps(article: DocArticle, sectionId: string): string[] {
  const section = article.sections.find((entry) => entry.id === sectionId);
  return section?.list?.items.map((item) => clean(item, 140)) ?? [];
}

type Ctx = {
  pptx: PptxGenJS;
  slideCount: { value: number };
};

function newSlide(ctx: Ctx, background = WHITE): PptxGenJS.Slide {
  const slide = ctx.pptx.addSlide();
  slide.background = { color: background };
  ctx.slideCount.value += 1;
  return slide;
}

function footer(slide: PptxGenJS.Slide, page: number) {
  slide.addText("Mahar Complete User Guide  ·  www.mahar.app", {
    x: 0.6, y: 7.08, w: 9, h: 0.3, fontFace: "Aptos", fontSize: 9, color: FAINT,
  });
  slide.addText(String(page), { x: 12.3, y: 7.08, w: 0.7, h: 0.3, fontFace: "Aptos", fontSize: 9, color: FAINT, align: "right" });
}

function chrome(slide: PptxGenJS.Slide, kicker: string, title: string, subtitle?: string) {
  slide.addShape("rect", { x: 0, y: 0, w: SLIDE_W, h: 0.1, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addText(kicker.toUpperCase(), { x: 0.7, y: 0.42, w: 11.9, h: 0.3, fontFace: "Aptos", fontSize: 11, color: PRIMARY, bold: true, charSpacing: 2 });
  slide.addText(title, { x: 0.7, y: 0.72, w: 11.9, h: 0.75, fontFace: "Aptos", fontSize: 27, bold: true, color: TEXT });
  if (subtitle) {
    slide.addText(subtitle, { x: 0.7, y: 1.5, w: 11.9, h: 0.4, fontFace: "Aptos", fontSize: 13, color: MUTED, italic: true });
  }
}

function imageFrame(slide: PptxGenJS.Slide, file: string, x: number, y: number, w: number, h: number, caption?: string) {
  assertBox(x, y, w, h + (caption ? 0.4 : 0), "imageFrame");
  slide.addShape("roundRect", { x, y, w, h, rectRadius: 0.08, fill: { color: SURFACE }, line: { color: BORDER, width: 1 } });
  slide.addImage({ path: file, x: x + 0.12, y: y + 0.12, w: w - 0.24, h: h - 0.24, sizing: { type: "contain", w: w - 0.24, h: h - 0.24 } });
  if (caption) {
    slide.addText(caption, { x, y: y + h + 0.06, w, h: 0.3, fontFace: "Aptos", fontSize: 10, color: MUTED, align: "center", italic: true });
  }
}

function coverSlide(ctx: Ctx) {
  const slide = newSlide(ctx, NAVY);
  slide.addShape("rect", { x: 0, y: 4.9, w: SLIDE_W, h: 0.06, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addShape("rect", { x: 0, y: 4.96, w: SLIDE_W, h: 0.04, fill: { color: ACCENT }, line: { color: ACCENT } });
  slide.addText("MAHAR DOCUMENTATION", { x: 0.9, y: 1.15, w: 11.5, h: 0.45, fontFace: "Aptos", fontSize: 15, color: ACCENT, bold: true, charSpacing: 4 });
  slide.addText("Mahar Complete User Guide", { x: 0.9, y: 1.75, w: 11.5, h: 1.3, fontFace: "Aptos", fontSize: 40, bold: true, color: WHITE });
  slide.addText("A complete illustrated guide to exploring and using Mahar at www.mahar.app", { x: 0.9, y: 3.15, w: 10.5, h: 0.7, fontFace: "Aptos", fontSize: 17, color: "CBD5E1" });
  slide.addText(`${docs.length} guides  ·  ${countMedia("screenshot")} screenshots`, { x: 0.9, y: 5.35, w: 11.5, h: 0.4, fontFace: "Aptos", fontSize: 13, color: "94A3B8" });
  slide.addText(`Movies  ·  Music  ·  Live TV  ·  Support      |      Generated ${new Date().toISOString().slice(0, 10)}`, { x: 0.9, y: 6.6, w: 11.5, h: 0.35, fontFace: "Aptos", fontSize: 11, color: "64748B" });
}

function contentsSlide(ctx: Ctx) {
  const slide = newSlide(ctx);
  chrome(slide, "Contents", "What this guide covers");
  // Two columns of category groups — computed heights keep every row on-slide.
  const perColumn = Math.ceil(categories.length / 2);
  categories.forEach((category, index) => {
    const column = index < perColumn ? 0 : 1;
    const row = index % perColumn;
    const x = 0.7 + column * 6.35;
    const y = 1.8 + row * 1.72;
    const articles = docs.filter((article) => article.category === category);
    slide.addText(category.toUpperCase(), { x, y, w: 5.9, h: 0.3, fontFace: "Aptos", fontSize: 11, color: PRIMARY, bold: true, charSpacing: 1.5 });
    slide.addText(
      articles.map((article) => ({ text: article.title, options: { breakLine: true, paraSpaceAfter: 4 } })),
      { x: x + 0.15, y: y + 0.34, w: 5.6, h: 1.3, fontFace: "Aptos", fontSize: 13, color: TEXT, valign: "top" },
    );
    assertBox(x, y, 5.9, 1.72, `contents:${category}`);
  });
  footer(slide, ctx.slideCount.value);
}

function dividerSlide(ctx: Ctx, category: string, index: number) {
  const articles = docs.filter((article) => article.category === category);
  const slide = newSlide(ctx, NAVY);
  slide.addText(String(index).padStart(2, "0"), { x: 0.9, y: 0.8, w: 2.2, h: 1.6, fontFace: "Aptos", fontSize: 72, bold: true, color: PRIMARY_DARK });
  slide.addText("SECTION", { x: 3.1, y: 1.15, w: 5, h: 0.4, fontFace: "Aptos", fontSize: 13, color: ACCENT, bold: true, charSpacing: 4 });
  slide.addText(category, { x: 3.1, y: 1.6, w: 9.3, h: 1.1, fontFace: "Aptos", fontSize: 40, bold: true, color: WHITE });
  slide.addText(
    articles.map((article) => ({ text: article.title, options: { breakLine: true, paraSpaceAfter: 6 } })),
    { x: 3.1, y: 2.95, w: 9.3, h: 3.4, fontFace: "Aptos", fontSize: 15, color: "CBD5E1", valign: "top" },
  );
  slide.addText(`${articles.length} ${articles.length === 1 ? "guide" : "guides"}`, { x: 3.1, y: 6.5, w: 5, h: 0.35, fontFace: "Aptos", fontSize: 12, color: "94A3B8" });
}

function overviewSlide(ctx: Ctx, article: DocArticle, image?: { spec: MediaSpec; file: string }) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, article.title, article.description);
  const bullets = summaryBullets(article, 5);
  slide.addText(
    bullets.map((bullet) => ({ text: bullet, options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 10 } })),
    { x: 0.7, y: 2.15, w: image ? 5.9 : 11.9, h: 4.4, fontFace: "Aptos", fontSize: 14, color: TEXT, valign: "top" },
  );
  if (image) {
    imageFrame(slide, image.file, 7.0, 2.15, 5.65, 4.15, image.spec.title);
  } else {
    slide.addShape("roundRect", { x: 7.0, y: 2.15, w: 5.65, h: 4.15, rectRadius: 0.08, fill: { color: SURFACE }, line: { color: BORDER, width: 1 } });
    slide.addText("AT A GLANCE", { x: 7.35, y: 2.4, w: 5, h: 0.3, fontFace: "Aptos", fontSize: 10, color: PRIMARY, bold: true, charSpacing: 2 });
    slide.addText(
      [
        { text: `Reading time: ${article.readingMinutes} min`, options: { breakLine: true, paraSpaceAfter: 8 } },
        { text: `Last updated: ${article.updatedAt}`, options: { breakLine: true, paraSpaceAfter: 8 } },
        { text: "Status: Verified against mahar.app", options: { breakLine: true, paraSpaceAfter: 8 } },
        { text: `Related: ${article.related.map((slug) => docs.find((d) => d.slug === slug)?.title ?? slug).join(", ")}`, options: { breakLine: true } },
      ],
      { x: 7.35, y: 2.85, w: 5.1, h: 3.2, fontFace: "Aptos", fontSize: 13, color: TEXT, valign: "top" },
    );
  }
  footer(slide, ctx.slideCount.value);
}

function screenshotSlide(ctx: Ctx, article: DocArticle, image: { spec: MediaSpec; file: string }, bullets: string[], side: "left" | "right" = "right") {
  const slide = newSlide(ctx);
  chrome(slide, article.category, image.spec.title, clean(image.spec.description, 160));
  const textX = side === "right" ? 0.7 : 7.1;
  const textW = 5.6;
  const imgX = side === "right" ? 6.9 : 0.7;
  const imgW = 5.75;
  slide.addText(
    bullets.map((bullet) => ({ text: bullet, options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 9 } })),
    { x: textX, y: 2.2, w: textW, h: 4.3, fontFace: "Aptos", fontSize: 13.5, color: TEXT, valign: "top" },
  );
  imageFrame(slide, image.file, imgX, 2.2, imgW, 4.0, image.spec.title);
  footer(slide, ctx.slideCount.value);
}

function stepsSlide(ctx: Ctx, article: DocArticle, title: string, steps: string[], image?: { spec: MediaSpec; file: string }) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, title);
  const stepTexts = steps.map((step, index) => ({
    text: `${index + 1}.  ${step}`,
    options: { breakLine: true, paraSpaceAfter: 12 },
  }));
  slide.addText(stepTexts, {
    x: 0.7, y: 1.95, w: image ? 6.0 : 11.9, h: 4.9, fontFace: "Aptos", fontSize: 15, color: TEXT, valign: "top",
  });
  if (image) {
    imageFrame(slide, image.file, 7.1, 1.95, 5.55, 4.6, image.spec.title);
  }
  footer(slide, ctx.slideCount.value);
}

function faqSlide(ctx: Ctx, pairs: [string, string][], title: string) {
  const slide = newSlide(ctx);
  chrome(slide, "Help & Support", title);
  pairs.forEach(([question, answer], index) => {
    const y = 1.95 + index * 1.62;
    slide.addShape("roundRect", { x: 0.7, y, w: 11.93, h: 1.42, rectRadius: 0.07, fill: { color: index % 2 === 0 ? SURFACE : WHITE }, line: { color: BORDER, width: 1 } });
    slide.addShape("rect", { x: 0.7, y, w: 0.09, h: 1.42, fill: { color: PRIMARY }, line: { color: PRIMARY } });
    slide.addText(`Q  ${question}`, { x: 1.0, y: y + 0.14, w: 11.3, h: 0.4, fontFace: "Aptos", fontSize: 14.5, bold: true, color: TEXT });
    slide.addText(clean(answer, 220), { x: 1.0, y: y + 0.58, w: 11.3, h: 0.75, fontFace: "Aptos", fontSize: 12.5, color: MUTED, valign: "top" });
  });
  footer(slide, ctx.slideCount.value);
}

function infoCardsSlide(ctx: Ctx, title: string, subtitle: string, cards: { label: string; value: string; note?: string }[]) {
  const slide = newSlide(ctx);
  chrome(slide, "Help & Support", title, subtitle);
  const cardW = (11.93 - (cards.length - 1) * 0.3) / cards.length;
  cards.forEach((card, index) => {
    const x = 0.7 + index * (cardW + 0.3);
    slide.addShape("roundRect", { x, y: 2.3, w: cardW, h: 3.5, rectRadius: 0.09, fill: { color: SURFACE }, line: { color: BORDER, width: 1 } });
    slide.addShape("rect", { x, y: 2.3, w: cardW, h: 0.09, fill: { color: PRIMARY }, line: { color: PRIMARY } });
    slide.addText(card.label.toUpperCase(), { x: x + 0.3, y: 2.65, w: cardW - 0.6, h: 0.35, fontFace: "Aptos", fontSize: 10.5, color: PRIMARY, bold: true, charSpacing: 1.5 });
    slide.addText(card.value, { x: x + 0.3, y: 3.1, w: cardW - 0.6, h: 1.9, fontFace: "Aptos", fontSize: 17, bold: true, color: TEXT, valign: "top" });
    if (card.note) {
      slide.addText(card.note, { x: x + 0.3, y: 5.35, w: cardW - 0.6, h: 0.4, fontFace: "Aptos", fontSize: 10.5, color: MUTED });
    }
  });
  footer(slide, ctx.slideCount.value);
}

function bulletsSlide(ctx: Ctx, article: DocArticle, title: string, bullets: string[], image?: { spec: MediaSpec; file: string }) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, title, article.description);
  slide.addText(
    bullets.map((bullet) => ({ text: clean(bullet, 180), options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } })),
    { x: 0.7, y: 2.1, w: image ? 5.9 : 11.9, h: 4.7, fontFace: "Aptos", fontSize: 14.5, color: TEXT, valign: "top" },
  );
  if (image) imageFrame(slide, image.file, 7.0, 2.1, 5.65, 4.3, image.spec.title);
  footer(slide, ctx.slideCount.value);
}

function closingSlide(ctx: Ctx) {
  const slide = newSlide(ctx, NAVY);
  slide.addShape("rect", { x: 0, y: 3.3, w: SLIDE_W, h: 0.05, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addText("Mahar Documentation", { x: 0.8, y: 2.2, w: 11.7, h: 0.9, fontFace: "Aptos", fontSize: 36, bold: true, color: WHITE, align: "center" });
  slide.addText("Official support and verified guidance  ·  www.mahar.app", { x: 0.8, y: 3.55, w: 11.7, h: 0.5, fontFace: "Aptos", fontSize: 17, color: "CBD5E1", align: "center" });
  slide.addText(`Generated ${new Date().toISOString().slice(0, 10)}  ·  All screenshots are genuine captures from mahar.app`, { x: 0.8, y: 6.4, w: 11.7, h: 0.4, fontFace: "Aptos", fontSize: 12, color: "94A3B8", align: "center" });
}

function countMedia(kind: "screenshot" | "video"): number {
  let count = 0;
  for (const items of Object.values(mediaManifest)) {
    for (const item of items) {
      if (item.kind !== kind) continue;
      const status = getMediaStatus(item.path);
      if (kind === "screenshot" ? isUsableImage(status) : status.exists && status.readable) count += 1;
    }
  }
  return count;
}

export async function GET() {
  await connection();

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Mahar Documentation";
  pptx.subject = "Complete illustrated Mahar User Guide";
  pptx.title = "Mahar Complete User Guide";
  pptx.company = "Mahar Documentation";

  const ctx: Ctx = { pptx, slideCount: { value: 0 } };

  coverSlide(ctx);
  contentsSlide(ctx);

  /* Section: Getting Started */
  dividerSlide(ctx, "Getting Started", 1);

  const welcome = findArticle("welcome");
  overviewSlide(ctx, welcome, screenshotsFor("welcome")[0]);

  const navigation = findArticle("website-navigation");
  overviewSlide(ctx, navigation);

  /* Download app — step-by-step per platform */
  const download = findArticle("download-app");
  const downloadShots = screenshotsFor("download-app");
  const shot = (title: string) => downloadShots.find((entry) => entry.spec.title === title);
  const platformsShot = shot("Download options");
  overviewSlide(ctx, download, platformsShot);

  const androidSteps = sectionSteps(download, "android");
  if (androidSteps.length) stepsSlide(ctx, download, "Install on Android", androidSteps, shot("Google Play listing"));
  const iosSteps = sectionSteps(download, "iphone");
  if (iosSteps.length) stepsSlide(ctx, download, "Install on iPhone and iPad", iosSteps, shot("App Store listing"));
  const tvSteps = sectionSteps(download, "android-tv");
  if (tvSteps.length) stepsSlide(ctx, download, "Install on Android TV", tvSteps);

  /* Section: Mahar Movie */
  dividerSlide(ctx, "Mahar Movie", 2);

  const movie = findArticle("movie-overview");
  overviewSlide(ctx, movie, screenshotsFor("movie-overview")[1] ?? screenshotsFor("movie-overview")[0]);

  const movieShots = screenshotsFor("movie-overview");
  const releaseShot = movieShots.find((entry) => entry.spec.filename === "movie-release-grid.png");
  const detailShot = movieShots.find((entry) => entry.spec.filename === "series-detail-page.png");
  if (releaseShot) {
    screenshotSlide(ctx, movie, releaseShot, [
      "Open Movie Release from the top menu to see every current release.",
      "Each card shows a Burmese title and poster image.",
      "Tap any card to open that title's own page.",
    ]);
  }
  if (detailShot) {
    screenshotSlide(ctx, movie, detailShot, [
      "A series page shows the title, cast and crew, and a short story summary.",
      "Trailer plays a preview without leaving the page.",
      "Watch Now opens the official player; Watch All EP lists every episode.",
    ], "left");
  }

  const exploring = findArticle("exploring-movies");
  const exploreShots = screenshotsFor("exploring-movies");
  const browseShot = exploreShots.find((entry) => entry.spec.filename === "release-card-grid.png");
  const playShot = exploreShots.find((entry) => entry.spec.filename === "movie-playback-screen.png");
  const browseSteps = sectionSteps(exploring, "browse-catalog");
  if (browseSteps.length) stepsSlide(ctx, exploring, "Browse the Movie Release catalog", browseSteps, browseShot);
  if (playShot) {
    screenshotSlide(ctx, exploring, playShot, [
      "Press Watch Now on a series page to open the official player.",
      "Trailer gives a quick preview; Watch All EP opens the episode list.",
      "The website is for browsing — full playback happens in the player or the Mahar app.",
    ]);
  }

  /* Section: Mahar Music */
  dividerSlide(ctx, "Mahar Music", 3);

  const music = findArticle("music-overview");
  overviewSlide(ctx, music, screenshotsFor("music-overview")[0]);

  const musicShots = screenshotsFor("music-overview");
  const playlistShot = musicShots.find((entry) => entry.spec.filename === "music-playlist.png");
  const listenShot = musicShots.find((entry) => entry.spec.filename === "music-listen-buttons.png");
  if (playlistShot) {
    screenshotSlide(ctx, music, playlistShot, [
      "The playlist lists trending songs with Burmese titles and artist names.",
      "Tap the Music card on the homepage or open /maharmusic directly.",
      "The banner carousel and video player sit at the top of the page.",
    ], "left");
  }
  if (listenShot) {
    screenshotSlide(ctx, music, listenShot, [
      "Listen on Mahar Music opens the official music app page.",
      "Listen on YouTube opens that song's official video.",
      "Full playback, queues, and downloads happen inside the Mahar app.",
    ]);
  }
  if (!listenShot) {
    bulletsSlide(ctx, music, "How to listen to music", [
      "Listen on Mahar Music opens the official music app page.",
      "Listen on YouTube opens that song's official video.",
      "The /maharmusic page is a preview — full playback happens in the Mahar app.",
    ]);
  }

  /* Section: Mahar Live TV */
  dividerSlide(ctx, "Mahar Live TV", 4);

  const liveTv = findArticle("live-tv");
  overviewSlide(ctx, liveTv, screenshotsFor("live-tv")[0]);
  bulletsSlide(ctx, liveTv, "Today's schedule and watching", [
    "The channel မဟာရုပ်သံလိုင်း broadcasts Myanmar videos and films daily in HD.",
    "ယနေ့အစီအစဉ်များ shows today's programs and loads automatically.",
    "The Live TV page is a channel guide — playback happens in the Mahar app or official player.",
  ]);

  /* Section: Help & Support */
  dividerSlide(ctx, "Help & Support", 5);

  const faq = findArticle("faq");
  const faqPairs = faq.sections.map((section) => [section.title.replace(/\?$/, "?"), section.body.join(" ")] as [string, string]);
  faqSlide(ctx, faqPairs.slice(0, 3), "Frequently asked questions");
  faqSlide(ctx, faqPairs.slice(3), "Frequently asked questions (continued)");

  infoCardsSlide(ctx, "Contacting support", "Official channels verified from mahar.app", [
    { label: "Hotline", value: maharSupport.hotline, note: "Call anytime" },
    { label: "Phone", value: maharSupport.phones.join("  ·  "), note: "Two official lines" },
    { label: "Email", value: maharSupport.email, note: "General support" },
    { label: "FAQ site", value: "faq.maharmovie.com", note: "Self-service help" },
  ]);

  const privacy = findArticle("privacy");
  bulletsSlide(ctx, privacy, "Privacy Policy summary", summaryBullets(privacy, 6));

  const terms = findArticle("terms");
  bulletsSlide(ctx, terms, "Terms and Conditions summary", summaryBullets(terms, 6));

  closingSlide(ctx);

  const buffer = await pptx.write({ outputType: "nodebuffer" });
  return new Response(new Uint8Array(buffer as unknown as ArrayBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'attachment; filename="Mahar-Complete-User-Guide.pptx"',
      "Cache-Control": "no-store",
    },
  });
}
