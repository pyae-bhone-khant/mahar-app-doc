import { connection } from "next/server";
import PDFDocument from "pdfkit";
import { categories, docs, maharSupport, type DocArticle, type DocSection } from "../../content/docs";
import { mediaManifest, type MediaSpec } from "../../content/media";
import { getMediaStatus, isUsableImage, publicFilePath } from "../../lib/media";
import { maharBrand } from "../../config/brand";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 60;
const MARGIN_TOP = 64;
const MARGIN_BOTTOM = 72;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const FOOTER_Y = PAGE_HEIGHT - 46;
const MAX_IMAGE_HEIGHT = 215;
const CAPTION_HEIGHT = 32;

const COLOR = {
  primary: maharBrand.primary,
  navy: maharBrand.secondary,
  accent: maharBrand.accent,
  text: "#1f2937",
  secondary: "#3f4756",
  muted: "#6b7280",
  faint: "#9aa1ad",
  border: "#e2e8f0",
  surface: "#f8fafc",
};

/** PDF standard fonts only support WinAnsi; strip characters they cannot encode. */
function clean(text: string): string {
  return text
    .replace(/…/g, "...")
    .replace(/[—–]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function countScreenshots(): number {
  let count = 0;
  for (const items of Object.values(mediaManifest)) {
    for (const item of items) {
      if (item.kind === "screenshot" && isUsableImage(getMediaStatus(item.path))) count += 1;
    }
  }
  return count;
}

export async function GET() {
  await connection();

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: MARGIN_TOP, bottom: MARGIN_BOTTOM, left: MARGIN_X, right: MARGIN_X },
    bufferPages: true,
    info: {
      Title: "Mahar Complete User Guide",
      Author: "Mahar Documentation",
      Subject: "Illustrated guide to the Mahar website at mahar.app",
      Keywords: "Mahar, mahar.app, user guide, movies, music, live TV",
      Creator: "Mahar Documentation",
    },
  });

  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const pageIndex = () => {
    const range = doc.bufferedPageRange();
    return range.start + range.count - 1;
  };

  const bottomLimit = () => PAGE_HEIGHT - MARGIN_BOTTOM;

  const ensureSpace = (needed: number) => {
    if (doc.y + needed > bottomLimit()) doc.addPage();
  };

  const rule = (y: number = doc.y, color: string = COLOR.border) => {
    doc.moveTo(MARGIN_X, y).lineTo(PAGE_WIDTH - MARGIN_X, y).lineWidth(0.75).strokeColor(color).stroke();
  };

  const paragraph = (text: string, options?: { size?: number; color?: string; font?: string; gap?: number; width?: number; indent?: number; lineGap?: number }) => {
    const indent = options?.indent || 0;
    doc.font(options?.font || "Helvetica")
      .fontSize(options?.size || 9.5)
      .fillColor(options?.color || COLOR.secondary)
      .text(clean(text), doc.x + indent, doc.y, {
        width: (options?.width ?? CONTENT_WIDTH) - indent,
        lineGap: options?.lineGap ?? 2.5,
      });
    doc.y += options?.gap ?? 5;
  };

  /* ---------- Cover ---------- */

  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT).fill("#ffffff");
  doc.rect(0, 0, PAGE_WIDTH, 190).fill(COLOR.navy);
  doc.rect(0, 190, PAGE_WIDTH, 5).fill(COLOR.primary);
  doc.rect(0, 195, PAGE_WIDTH, 3).fill(COLOR.accent);

  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(12).text("MAHAR DOCUMENTATION", MARGIN_X, 250, { characterSpacing: 3 });
  doc.fontSize(34).text("Mahar Complete User Guide", MARGIN_X, 285, { width: CONTENT_WIDTH });
  doc.font("Helvetica").fontSize(13).fillColor("#cbd5e1")
    .text("A complete illustrated guide to exploring and using Mahar at www.mahar.app", MARGIN_X, doc.y + 10, { width: CONTENT_WIDTH - 60 });

  doc.fontSize(10.5).fillColor("#94a3b8").text(
    `${docs.length} guides  ·  ${countScreenshots()} screenshots`,
    MARGIN_X, PAGE_HEIGHT - 150,
  );
  doc.text(`Generated ${new Date().toISOString().slice(0, 10)}`, MARGIN_X, PAGE_HEIGHT - 132);
  doc.font("Helvetica-Bold").fontSize(10).fillColor(COLOR.primary)
    .text("Movies  ·  Music  ·  Live TV  ·  Support", MARGIN_X, PAGE_HEIGHT - 90, { characterSpacing: 1 });

  /* ---------- Table of contents ---------- */

  type TocRow = { page: number; y: number; dest: string };
  const tocRows: TocRow[] = [];
  const destPages = new Map<string, number>();
  const addDest = (name: string) => {
    doc.addNamedDestination(name);
    destPages.set(name, pageIndex());
  };

  doc.addPage();
  doc.font("Helvetica-Bold").fontSize(24).fillColor(COLOR.text).text("Contents", MARGIN_X, doc.y);
  doc.moveDown(0.4);
  rule();
  doc.y += 16;

  doc.font("Helvetica").fontSize(9.5).fillColor(COLOR.muted)
    .text("This guide explains the public Mahar website: browsing movies and series, exploring music, checking Live TV, downloading the app, and getting help. Every screenshot is taken from the real mahar.app.", MARGIN_X, doc.y, { width: CONTENT_WIDTH });
  doc.y += 22;

  for (const category of categories) {
    const articles = docs.filter((article) => article.category === category);
    if (!articles.length) continue;
    ensureSpace(34 + articles.length * 18);
    doc.font("Helvetica-Bold").fontSize(10.5).fillColor(COLOR.primary)
      .text(clean(category.toUpperCase()), MARGIN_X, doc.y, { characterSpacing: 1.5 });
    doc.y += 5;
    for (const article of articles) {
      const dest = `guide-${article.slug}`;
      const y = doc.y;
      doc.font("Helvetica").fontSize(10).fillColor(COLOR.secondary)
        .text(`  ${clean(article.title)}`, MARGIN_X + 8, y, { width: CONTENT_WIDTH - 60 });
      tocRows.push({ page: pageIndex(), y, dest });
      doc.y += 17;
    }
    doc.y += 12;
  }

  /* ---------- Media rendering ---------- */

  const renderScreenshot = (item: Extract<MediaSpec, { kind: "screenshot" }>) => {
    const status = getMediaStatus(item.path);
    if (!isUsableImage(status)) {
      // Clean labeled placeholder for media the owner has not uploaded yet.
      ensureSpace(120);
      const boxY = doc.y;
      doc.roundedRect(MARGIN_X, boxY, CONTENT_WIDTH, 96, 6).fillAndStroke(COLOR.surface, COLOR.border);
      doc.font("Helvetica-Bold").fontSize(9).fillColor(COLOR.faint)
        .text("SCREENSHOT", MARGIN_X + CONTENT_WIDTH / 2, boxY + 14, { width: CONTENT_WIDTH, align: "center", characterSpacing: 1.5 });
      doc.font("Helvetica-Bold").fontSize(10).fillColor(COLOR.secondary)
        .text(clean(item.title), MARGIN_X + CONTENT_WIDTH / 2, boxY + 32, { width: CONTENT_WIDTH - 40, align: "center" });
      doc.font("Courier").fontSize(8).fillColor(COLOR.faint)
        .text(clean(item.filename), MARGIN_X + CONTENT_WIDTH / 2, boxY + 50, { width: CONTENT_WIDTH, align: "center" });
      doc.font("Helvetica").fontSize(8.5).fillColor(COLOR.faint)
        .text("This screenshot will be added in a future update.", MARGIN_X + CONTENT_WIDTH / 2, boxY + 68, { width: CONTENT_WIDTH - 30, align: "center" });
      doc.y = boxY + 112;
      return;
    }

    // Exact rendered size from real image dimensions — never distorted, never split.
    let drawW = CONTENT_WIDTH;
    let drawH = MAX_IMAGE_HEIGHT;
    if (status.width && status.height) {
      const scale = Math.min(CONTENT_WIDTH / status.width, MAX_IMAGE_HEIGHT / status.height);
      drawW = status.width * scale;
      drawH = status.height * scale;
    }
    ensureSpace(drawH + CAPTION_HEIGHT + 14);

    try {
      const drawX = MARGIN_X + (CONTENT_WIDTH - drawW) / 2;
      doc.image(publicFilePath(item.path), drawX, doc.y, { width: drawW, height: drawH });
      doc.y += drawH + 8;
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(COLOR.text)
        .text(clean(item.title), MARGIN_X + CONTENT_WIDTH / 2, doc.y, { width: CONTENT_WIDTH - 40, align: "center" });
      doc.font("Helvetica").fontSize(8).fillColor(COLOR.muted)
        .text(clean(item.description), MARGIN_X + CONTENT_WIDTH / 2, doc.y + 12, { width: CONTENT_WIDTH - 60, align: "center" });
      doc.y += CAPTION_HEIGHT;
    } catch {
      // Unreadable image — skip rather than emit a broken frame.
    }
  };

  const renderMediaForSection = (article: DocArticle, sectionId: string) => {
    for (const item of mediaManifest[article.slug] || []) {
      // Only screenshots are embedded. Videos have no publicly accessible URL,
      // so they are omitted from the PDF entirely rather than shown as dead ends.
      if (item.section !== sectionId || item.kind !== "screenshot") continue;
      renderScreenshot(item);
    }
  };

  const renderTrailingMedia = (article: DocArticle) => {
    for (const item of mediaManifest[article.slug] || []) {
      if (item.section || item.kind !== "screenshot") continue;
      renderScreenshot(item);
    }
  };

  /** Rough height of a section's text so headings never orphan at a page bottom. */
  const estimateSectionHeight = (section: DocSection) => {
    doc.font("Helvetica").fontSize(9.5);
    let height = 30;
    for (const body of section.body) {
      height += doc.heightOfString(clean(body), { width: CONTENT_WIDTH }) + 8;
    }
    if (section.list) {
      for (const item of section.list.items) {
        height += doc.heightOfString(clean(item), { width: CONTENT_WIDTH - 12 }) + 9;
      }
    }
    return height;
  };

  const renderArticle = (article: DocArticle) => {
    // Articles flow continuously. Start a new page only when the header plus
    // the first section cannot fit — this keeps pages densely packed instead
    // of stranding short tails at the bottom of a page.
    const firstSection = article.sections[0];
    const needed = 150 + (firstSection ? Math.min(estimateSectionHeight(firstSection), 340) : 0);
    ensureSpace(needed);
    addDest(`guide-${article.slug}`);
    categoryOutline.get(article.category)?.addItem(clean(article.title));

    doc.font("Helvetica-Bold").fontSize(9).fillColor(COLOR.primary)
      .text(clean(article.category.toUpperCase()), MARGIN_X, doc.y, { characterSpacing: 1.5 });
    doc.y += 10;
    doc.font("Helvetica-Bold").fontSize(21).fillColor(COLOR.text);
    const titleHeight = doc.heightOfString(clean(article.title), { width: CONTENT_WIDTH });
    doc.text(clean(article.title), MARGIN_X, doc.y, { width: CONTENT_WIDTH });
    doc.y += titleHeight + 8;
    doc.font("Helvetica-Oblique").fontSize(10).fillColor(COLOR.muted);
    const descHeight = doc.heightOfString(clean(article.description), { width: CONTENT_WIDTH });
    doc.text(clean(article.description), MARGIN_X, doc.y, { width: CONTENT_WIDTH });
    doc.y += descHeight + 6;
    doc.font("Helvetica").fontSize(8).fillColor(COLOR.faint)
      .text(`${article.readingMinutes} min read  ·  Updated ${article.updatedAt}  ·  Verified against mahar.app`, MARGIN_X, doc.y);
    doc.y += 14;
    rule();
    doc.y += 16;

    for (const section of article.sections) {
      ensureSpace(estimateSectionHeight(section) + 30);
      doc.font("Helvetica-Bold").fontSize(12.5).fillColor(COLOR.navy).text(clean(section.title), MARGIN_X, doc.y, { width: CONTENT_WIDTH });
      doc.y += 7;
      for (const body of section.body) {
        ensureSpace(36);
        paragraph(body, { size: 9.5, gap: 5 });
      }
      if (section.list) {
        section.list.items.forEach((item, index) => {
          ensureSpace(28);
          const marker = section.list?.ordered ? `${index + 1}.` : "•";
          doc.font("Helvetica").fontSize(9.5).fillColor(COLOR.secondary);
          const itemHeight = doc.heightOfString(`${marker}  ${clean(item)}`, { width: CONTENT_WIDTH - 12 });
          doc.text(`${marker}  ${clean(item)}`, MARGIN_X + 12, doc.y, { width: CONTENT_WIDTH - 12, lineGap: 2.5 });
          doc.y += itemHeight + 4;
        });
        doc.y += 4;
      }
      renderMediaForSection(article, section.id);
    }

    renderTrailingMedia(article);
    doc.y += 8;
    rule();
    doc.y += 20;
  };

  /* ---------- Category dividers + outline tree + articles ----------
     Each divider page is immediately followed by its articles so the
     reading order matches the table of contents. */

  const categoryOutline = new Map<string, PDFKit.PDFOutline>();
  for (const category of categories) {
    const articles = docs.filter((article) => article.category === category);
    if (!articles.length) continue;

    doc.addPage();
    addDest(`category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
    categoryOutline.set(category, doc.outline.addItem(clean(category), { expanded: true }));

    doc.rect(0, 0, PAGE_WIDTH, 10).fill(COLOR.primary);
    doc.font("Helvetica-Bold").fontSize(11).fillColor(COLOR.primary)
      .text(clean(category.toUpperCase()), MARGIN_X, 110, { characterSpacing: 2 });
    doc.font("Helvetica-Bold").fontSize(32).fillColor(COLOR.text)
      .text(clean(category), MARGIN_X, 130, { width: CONTENT_WIDTH });
    doc.y = 190;
    doc.moveTo(MARGIN_X, doc.y).lineTo(MARGIN_X + 64, doc.y).lineWidth(3).strokeColor(COLOR.accent).stroke();
    doc.y += 18;
    doc.font("Helvetica").fontSize(10).fillColor(COLOR.muted)
      .text(`${articles.length} ${articles.length === 1 ? "guide" : "guides"} in this section`, MARGIN_X, doc.y);
    doc.y += 26;
    for (const article of articles) {
      doc.font("Helvetica").fontSize(11).fillColor(COLOR.secondary)
        .text(`•  ${clean(article.title)}`, MARGIN_X + 8, doc.y, { width: CONTENT_WIDTH - 20 });
      doc.y += 22;
    }
    doc.y += 34;

    for (const article of articles) {
      renderArticle(article);
    }
  }

  /* ---------- Help & support back page ---------- */

  doc.addPage();
  addDest("guide-support");
  doc.rect(0, 0, PAGE_WIDTH, 150).fill(COLOR.navy);
  doc.rect(0, 150, PAGE_WIDTH, 4).fill(COLOR.primary);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(10).text("HELP & SUPPORT", MARGIN_X, 175, { characterSpacing: 2 });
  doc.fontSize(26).text("Need help?", MARGIN_X, 195, { width: CONTENT_WIDTH });
  doc.font("Helvetica").fontSize(10).fillColor(COLOR.muted)
    .text("Official Mahar support channels, verified from mahar.app.", MARGIN_X, doc.y + 8, { width: CONTENT_WIDTH });
  doc.y += 40;

  const supportRows: [string, string][] = [
    ["Hotline", maharSupport.hotline],
    ["Phone", maharSupport.phones.join("  ·  ")],
    ["Email", maharSupport.email],
    ["FAQ site", maharSupport.faq],
    ["Privacy requests", "info@mahar.app"],
  ];
  for (const [label, value] of supportRows) {
    ensureSpace(34);
    doc.font("Helvetica-Bold").fontSize(9.5).fillColor(COLOR.primary).text(label.toUpperCase(), MARGIN_X, doc.y, { characterSpacing: 1 });
    doc.font("Helvetica").fontSize(11).fillColor(COLOR.text).text(clean(value), MARGIN_X + 120, doc.y - 12, { width: CONTENT_WIDTH - 120 });
    doc.y += 30;
    rule(doc.y - 8);
  }
  doc.y += 10;
  paragraph("This guide covers only features verified on the public mahar.app website. For anything else, use the support channels above.", { size: 9, color: COLOR.muted, gap: 0 });

  /* ---------- Patch TOC: page numbers + internal links ---------- */

  for (const row of tocRows) {
    const target = destPages.get(row.dest);
    if (target == null) continue;
    doc.switchToPage(row.page);
    doc.font("Helvetica").fontSize(10).fillColor(COLOR.muted)
      .text(String(target + 1), PAGE_WIDTH - MARGIN_X - 40, row.y, { width: 40, align: "right" });
    doc.goTo(MARGIN_X, row.y - 2, PAGE_WIDTH - MARGIN_X * 2 - 52, 15, row.dest);
  }

  /* ---------- Footers on every page except the cover ---------- */

  const range = doc.bufferedPageRange();
  for (let i = range.start + 1; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    // Footers sit below the normal bottom margin; lift the limit so pdfkit
    // doesn't auto-flow them onto throwaway pages.
    doc.page.margins.bottom = 0;
    rule(FOOTER_Y);
    doc.font("Helvetica").fontSize(7.5).fillColor(COLOR.faint)
      .text("Mahar Complete User Guide  ·  www.mahar.app", MARGIN_X, FOOTER_Y + 8, { width: CONTENT_WIDTH - 60 });
    doc.text(`${i + 1}`, PAGE_WIDTH - MARGIN_X - 40, FOOTER_Y + 8, { width: 40, align: "right" });
  }

  doc.end();
  const buffer = await done;

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mahar-Complete-User-Guide.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
