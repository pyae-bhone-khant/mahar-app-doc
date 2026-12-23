import { connection } from "next/server";
import PptxGenJS from "pptxgenjs";
import { categories, docs, maharSupport, type DocArticle } from "../../content/docs";
import { mediaManifest, type MediaSpec } from "../../content/media";
import { embedImage, resolveMedia, type EmbedImage } from "../../lib/media";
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
const LIGHT = "CBD5E1";
const LIGHTER = "94A3B8";
const ON_NAVY = "E2E8F0";

const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const M = 0.7; // consistent outer margin
const CONTENT_W = SLIDE_W - M * 2;
const FOOT_Y = 7.02;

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

type Shot = { spec: Extract<MediaSpec, { kind: "screenshot" }>; embed: EmbedImage };
type Embeds = Map<string, EmbedImage | null>;

function screenshotsFor(slug: string, embeds: Embeds): Shot[] {
  const result: Shot[] = [];
  for (const item of mediaManifest[slug] || []) {
    if (item.kind !== "screenshot") continue;
    const embed = embeds.get(item.path);
    if (embed) result.push({ spec: item, embed });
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
  slide.addShape("line", { x: M, y: 6.82, w: CONTENT_W, h: 0, line: { color: BORDER, width: 0.75 } });
  slide.addText("Mahar Complete User Guide  ·  www.mahar.app", {
    x: M, y: FOOT_Y, w: 9, h: 0.3, fontFace: "Aptos", fontSize: 9, color: FAINT,
  });
  slide.addText(String(page), { x: 12.3, y: FOOT_Y, w: 0.73, h: 0.3, fontFace: "Aptos", fontSize: 9, color: FAINT, align: "right" });
}

/** Shared header for every content slide: accent rule, kicker, title, subtitle. */
function chrome(slide: PptxGenJS.Slide, kicker: string, title: string, subtitle?: string) {
  slide.addShape("rect", { x: 0, y: 0, w: SLIDE_W, h: 0.09, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addText(kicker.toUpperCase(), { x: M, y: 0.42, w: CONTENT_W, h: 0.3, fontFace: "Aptos", fontSize: 11, color: PRIMARY, bold: true, charSpacing: 2.5 });
  slide.addText(title, { x: M, y: 0.74, w: CONTENT_W, h: 0.8, fontFace: "Aptos", fontSize: 27, bold: true, color: NAVY });
  if (subtitle) {
    slide.addText(subtitle, { x: M, y: 1.58, w: CONTENT_W, h: 0.42, fontFace: "Aptos", fontSize: 13, color: MUTED });
  }
}

/** Clean white image card: contained screenshot + centered caption beneath. */
function imageFrame(slide: PptxGenJS.Slide, image: EmbedImage, x: number, y: number, w: number, h: number, caption?: string) {
  assertBox(x, y, w, h + (caption ? 0.42 : 0), "imageFrame");
  slide.addShape("roundRect", { x, y, w, h, rectRadius: 0.1, fill: { color: WHITE }, line: { color: BORDER, width: 1 } });
  slide.addShape("rect", { x, y: y + h - 0.1, w, h: 0.1, fill: { color: SURFACE }, line: { color: SURFACE } });
  // Manual contain-fit: compute the largest aspect-preserving rect inside the
  // padded frame so screenshots are never stretched or cropped.
  const pad = 0.14;
  const availW = w - pad * 2;
  const availH = h - pad * 2;
  const aspect = image.width > 0 && image.height > 0 ? image.width / image.height : availW / availH;
  let iw = availW;
  let ih = availW / aspect;
  if (ih > availH) {
    ih = availH;
    iw = availH * aspect;
  }
  const ix = x + pad + (availW - iw) / 2;
  const iy = y + pad + (availH - ih) / 2;
  assertBox(ix, iy, iw, ih, "imageFrame:image");
  slide.addImage({
    data: `data:${image.mime};base64,${image.data.toString("base64")}`,
    x: ix, y: iy, w: iw, h: ih,
  });
  if (caption) {
    slide.addText(caption, { x: x + 0.2, y: y + h + 0.08, w: w - 0.4, h: 0.32, fontFace: "Aptos", fontSize: 10.5, color: MUTED, align: "center", italic: true });
  }
}

function bullets(
  slide: PptxGenJS.Slide,
  items: string[],
  x: number, y: number, w: number, h: number,
  options?: { size?: number; color?: string; bulletColor?: string; gap?: number },
) {
  const size = options?.size ?? 15;
  slide.addText(
    items.map((item) => ({
      text: clean(item, 220),
      options: { bullet: { code: "25AA", indent: 14 }, color: options?.color ?? TEXT, breakLine: true, paraSpaceAfter: options?.gap ?? 14 },
    })),
    { x, y, w, h, fontFace: "Aptos", fontSize: size, valign: "top" },
  );
}

/* ============================ SLIDES ============================ */

function coverSlide(ctx: Ctx, shotCount: number) {
  const slide = newSlide(ctx, NAVY);
  slide.addShape("rect", { x: 0, y: 5.62, w: SLIDE_W, h: 0.05, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addShape("rect", { x: 0, y: 5.67, w: SLIDE_W, h: 0.03, fill: { color: ACCENT }, line: { color: ACCENT } });
  slide.addText("MAHAR DOCUMENTATION", { x: 0.9, y: 1.3, w: 11.5, h: 0.45, fontFace: "Aptos", fontSize: 15, color: ACCENT, bold: true, charSpacing: 4 });
  slide.addText("Mahar Complete User Guide", { x: 0.9, y: 1.95, w: 11.5, h: 1.35, fontFace: "Aptos", fontSize: 44, bold: true, color: WHITE });
  slide.addText("A complete illustrated guide to exploring and using Mahar at www.mahar.app", { x: 0.9, y: 3.45, w: 10.8, h: 0.75, fontFace: "Aptos", fontSize: 17, color: LIGHT });
  slide.addText(
    [
      { text: `${docs.length} guides`, options: { breakLine: false } },
      { text: "   ·   ", options: { breakLine: false } },
      { text: `${shotCount} screenshots`, options: { breakLine: false } },
      { text: "   ·   ", options: { breakLine: false } },
      { text: `${categories.length} sections`, options: { breakLine: false } },
    ],
    { x: 0.9, y: 6.0, w: 11.5, h: 0.4, fontFace: "Aptos", fontSize: 13.5, color: LIGHTER },
  );
  slide.addText(`Generated ${new Date().toISOString().slice(0, 10)}  ·  Verified against the public mahar.app website`, { x: 0.9, y: 6.85, w: 11.5, h: 0.35, fontFace: "Aptos", fontSize: 11, color: "64748B" });
}

function contentsSlide(ctx: Ctx) {
  const slide = newSlide(ctx);
  chrome(slide, "Contents", "What this guide covers");
  // Two columns of category groups — computed heights keep every row on-slide.
  const perColumn = Math.ceil(categories.length / 2);
  categories.forEach((category, index) => {
    const column = index < perColumn ? 0 : 1;
    const row = index % perColumn;
    const x = M + column * 6.35;
    const y = 2.15 + row * 1.72;
    const articles = docs.filter((article) => article.category === category);
    slide.addShape("rect", { x, y: y - 0.06, w: 0.28, h: 0.28, fill: { color: PRIMARY }, line: { color: PRIMARY } });
    slide.addText(category.toUpperCase(), { x: x + 0.42, y: y - 0.1, w: 5.4, h: 0.36, fontFace: "Aptos", fontSize: 12.5, color: NAVY, bold: true, charSpacing: 1.2 });
    slide.addText(
      articles.map((article, i) => ({
        text: `${i + 1}.  ${article.title}`,
        options: { breakLine: true, paraSpaceAfter: 7 },
      })),
      { x: x + 0.15, y: y + 0.36, w: 5.6, h: 1.3, fontFace: "Aptos", fontSize: 13.5, color: TEXT, valign: "top" },
    );
    assertBox(x, y - 0.1, 5.9, 1.72, `contents:${category}`);
  });
  footer(slide, ctx.slideCount.value);
}

function dividerSlide(ctx: Ctx, category: string, index: number) {
  const articles = docs.filter((article) => article.category === category);
  const slide = newSlide(ctx, NAVY);
  slide.addShape("rect", { x: 0, y: 6.55, w: SLIDE_W, h: 0.05, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addShape("rect", { x: 0, y: 6.6, w: SLIDE_W, h: 0.03, fill: { color: ACCENT }, line: { color: ACCENT } });
  slide.addText(String(index).padStart(2, "0"), { x: 0.9, y: 1.5, w: 3.0, h: 1.9, fontFace: "Aptos", fontSize: 88, bold: true, color: PRIMARY_DARK });
  slide.addText("SECTION", { x: 3.4, y: 1.95, w: 5, h: 0.4, fontFace: "Aptos", fontSize: 13, color: ACCENT, bold: true, charSpacing: 4 });
  slide.addText(category, { x: 3.4, y: 2.4, w: 9.0, h: 1.2, fontFace: "Aptos", fontSize: 42, bold: true, color: WHITE });
  slide.addShape("rect", { x: 3.4, y: 3.75, w: 1.4, h: 0.06, fill: { color: ACCENT }, line: { color: ACCENT } });
  slide.addText(
    articles.map((article) => ({
      text: article.title,
      options: { bullet: { code: "25AA", indent: 16 }, color: ON_NAVY, breakLine: true, paraSpaceAfter: 9 },
    })),
    { x: 3.4, y: 4.1, w: 9.0, h: 2.6, fontFace: "Aptos", fontSize: 16, valign: "top" },
  );
  slide.addText(`${articles.length} ${articles.length === 1 ? "guide" : "guides"} in this section`, { x: 3.4, y: 6.85, w: 5, h: 0.35, fontFace: "Aptos", fontSize: 12, color: LIGHTER });
}

function overviewSlide(ctx: Ctx, article: DocArticle, image?: Shot) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, article.title, article.description);
  bullets(slide, summaryBullets(article, 5), M, 2.25, image ? 5.8 : CONTENT_W, 4.4, { size: 14, gap: 13 });
  if (image) {
    imageFrame(slide, image.embed, 7.0, 2.25, 5.63, 4.3, image.spec.title);
  } else {
    slide.addShape("roundRect", { x: 7.0, y: 2.25, w: 5.63, h: 4.3, rectRadius: 0.1, fill: { color: SURFACE }, line: { color: BORDER, width: 1 } });
    slide.addText("AT A GLANCE", { x: 7.4, y: 2.55, w: 4.8, h: 0.3, fontFace: "Aptos", fontSize: 10.5, color: PRIMARY, bold: true, charSpacing: 2 });
    slide.addText(
      [
        { text: `Reading time: ${article.readingMinutes} min`, options: { breakLine: true, paraSpaceAfter: 10 } },
        { text: `Last updated: ${article.updatedAt}`, options: { breakLine: true, paraSpaceAfter: 10 } },
        { text: "Status: Verified against mahar.app", options: { breakLine: true, paraSpaceAfter: 10 } },
        { text: `Related guides: ${article.related.map((slug) => docs.find((d) => d.slug === slug)?.title ?? slug).join(", ")}`, options: { breakLine: true } },
      ],
      { x: 7.4, y: 3.05, w: 4.9, h: 3.3, fontFace: "Aptos", fontSize: 14, color: TEXT, valign: "top" },
    );
  }
  footer(slide, ctx.slideCount.value);
}

function screenshotSlide(ctx: Ctx, article: DocArticle, image: Shot, points: string[], side: "left" | "right" = "right") {
  const slide = newSlide(ctx);
  chrome(slide, article.category, image.spec.title, clean(image.spec.description, 160));
  const textX = side === "right" ? M : 7.0;
  const textW = 5.55;
  const imgX = side === "right" ? 7.0 : M;
  bullets(slide, points, textX, 2.3, textW, 4.2, { size: 15, gap: 15 });
  imageFrame(slide, image.embed, imgX, 2.3, 5.63, 4.05, image.spec.title);
  footer(slide, ctx.slideCount.value);
}

/** Numbered steps rendered as navy badge + text rows. */
function stepsSlide(ctx: Ctx, article: DocArticle, title: string, steps: string[], image?: Shot) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, title);
  const stepH = Math.min(1.12, 4.75 / Math.max(steps.length, 1));
  const textX = image ? 0.7 : M;
  const textW = image ? 6.0 : CONTENT_W;
  steps.forEach((step, index) => {
    const y = 2.15 + index * stepH;
    slide.addShape("ellipse", { x: textX, y: y + 0.06, w: 0.5, h: 0.5, fill: { color: NAVY }, line: { color: NAVY } });
    slide.addText(String(index + 1), { x: textX, y: y + 0.06, w: 0.5, h: 0.5, fontFace: "Aptos", fontSize: 17, bold: true, color: WHITE, align: "center", valign: "middle" });
    slide.addText(clean(step, 200), {
      x: textX + 0.72, y, w: textW - 0.72, h: stepH - 0.08, fontFace: "Aptos", fontSize: 15.5, color: TEXT, valign: "middle",
    });
  });
  if (image) {
    imageFrame(slide, image.embed, 7.1, 2.15, 5.53, 4.55, image.spec.title);
  }
  footer(slide, ctx.slideCount.value);
}

function faqSlide(ctx: Ctx, pairs: [string, string][], title: string) {
  const slide = newSlide(ctx);
  chrome(slide, "Help & Support", title);
  pairs.forEach(([question, answer], index) => {
    const y = 2.1 + index * 1.58;
    slide.addShape("roundRect", { x: M, y, w: CONTENT_W, h: 1.4, rectRadius: 0.08, fill: { color: index % 2 === 0 ? SURFACE : WHITE }, line: { color: BORDER, width: 1 } });
    slide.addShape("rect", { x: M, y, w: 0.08, h: 1.4, fill: { color: PRIMARY }, line: { color: PRIMARY } });
    slide.addText(`Q  ${question}`, { x: M + 0.35, y: y + 0.16, w: CONTENT_W - 0.7, h: 0.4, fontFace: "Aptos", fontSize: 15, bold: true, color: NAVY });
    slide.addText(clean(answer, 240), { x: M + 0.35, y: y + 0.58, w: CONTENT_W - 0.7, h: 0.75, fontFace: "Aptos", fontSize: 13, color: MUTED, valign: "top" });
  });
  footer(slide, ctx.slideCount.value);
}

function infoCardsSlide(ctx: Ctx, title: string, subtitle: string, cards: { label: string; value: string | string[]; note?: string }[]) {
  const slide = newSlide(ctx);
  chrome(slide, "Help & Support", title, subtitle);
  const gap = 0.35;
  const cardW = (CONTENT_W - (cards.length - 1) * gap) / cards.length;
  cards.forEach((card, index) => {
    const x = M + index * (cardW + gap);
    slide.addShape("roundRect", { x, y: 2.35, w: cardW, h: 3.9, rectRadius: 0.1, fill: { color: SURFACE }, line: { color: BORDER, width: 1 } });
    slide.addShape("rect", { x, y: 2.35, w: cardW, h: 0.1, fill: { color: PRIMARY }, line: { color: PRIMARY } });
    slide.addText(card.label.toUpperCase(), { x: x + 0.32, y: 2.7, w: cardW - 0.64, h: 0.35, fontFace: "Aptos", fontSize: 10.5, color: PRIMARY, bold: true, charSpacing: 1.5 });
    const valueLines = Array.isArray(card.value) ? card.value : [card.value];
    slide.addText(
      valueLines.map((line, i) => ({ text: clean(line, 80), options: { breakLine: i < valueLines.length - 1, paraSpaceAfter: 4 } })),
      { x: x + 0.32, y: 3.15, w: cardW - 0.64, h: 2.1, fontFace: "Aptos", fontSize: 14.5, bold: true, color: NAVY, valign: "top" },
    );
    if (card.note) {
      slide.addText(card.note, { x: x + 0.32, y: 5.75, w: cardW - 0.64, h: 0.4, fontFace: "Aptos", fontSize: 11, color: MUTED });
    }
  });
  footer(slide, ctx.slideCount.value);
}

function bulletsSlide(ctx: Ctx, article: DocArticle, title: string, items: string[], image?: Shot) {
  const slide = newSlide(ctx);
  chrome(slide, article.category, title, article.description);
  bullets(slide, items, M, 2.25, image ? 5.8 : CONTENT_W, 4.3, { size: 15, gap: 14 });
  if (image) imageFrame(slide, image.embed, 7.0, 2.25, 5.63, 4.0, image.spec.title);
  footer(slide, ctx.slideCount.value);
}

function closingSlide(ctx: Ctx) {
  const slide = newSlide(ctx, NAVY);
  slide.addShape("rect", { x: 0, y: 3.32, w: SLIDE_W, h: 0.05, fill: { color: PRIMARY }, line: { color: PRIMARY } });
  slide.addShape("rect", { x: 0, y: 3.37, w: SLIDE_W, h: 0.03, fill: { color: ACCENT }, line: { color: ACCENT } });
  slide.addText("Mahar Documentation", { x: 0.8, y: 2.15, w: 11.7, h: 0.9, fontFace: "Aptos", fontSize: 38, bold: true, color: WHITE, align: "center" });
  slide.addText("Official support and verified guidance  ·  www.mahar.app", { x: 0.8, y: 3.6, w: 11.7, h: 0.5, fontFace: "Aptos", fontSize: 17, color: LIGHT, align: "center" });
  slide.addText(`Generated ${new Date().toISOString().slice(0, 10)}  ·  All screenshots are genuine captures from mahar.app`, { x: 0.8, y: 6.4, w: 11.7, h: 0.4, fontFace: "Aptos", fontSize: 12, color: LIGHTER, align: "center" });
}

export const maxDuration = 60;

export async function GET(request: Request) {
  try {
    return await generate(request);
  } catch (error) {
    console.error("presentation export failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}

async function generate(request: Request) {
  await connection();

  // Resolve every screenshot up front: locally via fs, or over HTTP on
  // serverless deploys where `public/` is not in the function bundle.
  const origin = new URL(request.url).origin;
  const screenshotPaths = [...new Set(
    Object.values(mediaManifest).flat()
      .filter((item) => item.kind === "screenshot")
      .map((item) => item.path),
  )];
  const embeds: Embeds = new Map();
  await Promise.all(screenshotPaths.map(async (urlPath) => {
    const media = await resolveMedia(urlPath, origin);
    embeds.set(urlPath, media ? await embedImage(media) : null);
  }));
  const shotCount = [...embeds.values()].filter(Boolean).length;

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Mahar Documentation";
  pptx.subject = "Complete illustrated Mahar User Guide";
  pptx.title = "Mahar Complete User Guide";
  pptx.company = "Mahar Documentation";

  const ctx: Ctx = { pptx, slideCount: { value: 0 } };

  coverSlide(ctx, shotCount);
  contentsSlide(ctx);

  /* Section: Getting Started */
  dividerSlide(ctx, "Getting Started", 1);

  const welcome = findArticle("welcome");
  overviewSlide(ctx, welcome, screenshotsFor("welcome", embeds)[0]);

  const navigation = findArticle("website-navigation");
  overviewSlide(ctx, navigation);

  /* Download app — step-by-step per platform */
  const download = findArticle("download-app");
  const downloadShots = screenshotsFor("download-app", embeds);
  const shot = (title: string) => downloadShots.find((entry) => entry.spec.title === title);
  const platformsShot = shot("Download options");
  overviewSlide(ctx, download, platformsShot);

  const androidSteps = sectionSteps(download, "android");
  if (androidSteps.length) stepsSlide(ctx, download, "Install on Android", androidSteps, shot("Google Play listing"));
  const iosSteps = sectionSteps(download, "iphone");
  if (iosSteps.length) stepsSlide(ctx, download, "Install on iPhone and iPad", iosSteps, shot("App Store listing"));
  const tvSteps = sectionSteps(download, "android-tv");
  if (tvSteps.length) stepsSlide(ctx, download, "Install on Android TV", tvSteps, shot("Android TV download"));

  /* Section: Mahar Movie */
  dividerSlide(ctx, "Mahar Movie", 2);

  const movie = findArticle("movie-overview");
  overviewSlide(ctx, movie, screenshotsFor("movie-overview", embeds)[1] ?? screenshotsFor("movie-overview", embeds)[0]);

  const movieShots = screenshotsFor("movie-overview", embeds);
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
  const exploreShots = screenshotsFor("exploring-movies", embeds);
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
  overviewSlide(ctx, music, screenshotsFor("music-overview", embeds)[0]);

  const musicShots = screenshotsFor("music-overview", embeds);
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
  const liveTvShots = screenshotsFor("live-tv", embeds);
  overviewSlide(ctx, liveTv, liveTvShots[0]);
  const scheduleShot = liveTvShots.find((entry) => entry.spec.filename === "live-tv-schedule.png");
  bulletsSlide(ctx, liveTv, "Today's schedule and watching", [
    "The channel broadcasts Myanmar videos and films daily in HD.",
    "The today's-programs section loads the day's schedule automatically — if it shows a loading message, check back in a moment.",
    "The Live TV page is a channel guide — playback happens in the Mahar app or official player.",
  ], scheduleShot);

  /* Section: Help & Support */
  dividerSlide(ctx, "Help & Support", 5);

  const faq = findArticle("faq");
  const faqPairs = faq.sections.map((section) => [section.title, section.body.join(" ")] as [string, string]);
  faqSlide(ctx, faqPairs.slice(0, 3), "Frequently asked questions");
  faqSlide(ctx, faqPairs.slice(3), "Frequently asked questions (continued)");

  infoCardsSlide(ctx, "Contacting support", "Official channels verified from mahar.app", [
    { label: "Hotline", value: maharSupport.hotline, note: "Call anytime" },
    { label: "Phone", value: maharSupport.phones, note: "Two official lines" },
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
