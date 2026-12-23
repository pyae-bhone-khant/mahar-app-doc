import { existsSync, openSync, readSync, closeSync, fstatSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Shared server-side media validation for exports.
 * Results are cached per process — file checks happen once per path.
 */

export type MediaStatus = {
  /** Public URL path, e.g. /images/docs/movie/x.png */
  urlPath: string;
  /** Absolute filesystem path */
  filePath: string;
  exists: boolean;
  readable: boolean;
  /** Detected format family */
  format: "png" | "jpeg" | "gif" | "webp" | "mp4" | "webm" | "unknown" | null;
  width?: number;
  height?: number;
  sizeBytes?: number;
};

const cache = new Map<string, MediaStatus>();

export function publicFilePath(urlPath: string): string {
  return path.join(process.cwd(), "public", urlPath.replace(/^\//, ""));
}

function sniffFormat(header: Buffer): MediaStatus["format"] {
  if (header.length >= 8 && header.readUInt32BE(0) === 0x89504e47) return "png";
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return "jpeg";
  if (header.length >= 6 && header.toString("ascii", 0, 3) === "GIF") return "gif";
  if (header.length >= 12 && header.toString("ascii", 0, 4) === "RIFF" && header.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (header.length >= 12 && header.toString("ascii", 4, 8) === "ftyp") return "mp4";
  if (header.length >= 4 && header.readUInt32BE(0) === 0x1a45dfa3) return "webm";
  return "unknown";
}

function jpegSize(header: Buffer): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 9 < header.length) {
    if (header[offset] !== 0xff) return null;
    const marker = header[offset + 1];
    // SOF markers carry dimensions (exclude DHT/DAC/JPG/RST)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: header.readUInt16BE(offset + 5), width: header.readUInt16BE(offset + 7) };
    }
    offset += 2 + header.readUInt16BE(offset + 2);
  }
  return null;
}

function imageSize(header: Buffer, format: MediaStatus["format"]): { width: number; height: number } | null {
  if (format === "png" && header.length >= 24) {
    return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
  }
  if (format === "gif" && header.length >= 10) {
    return { width: header.readUInt16LE(6), height: header.readUInt16LE(8) };
  }
  if (format === "jpeg") return jpegSize(header);
  if (format === "webp" && header.length >= 30) {
    const type = header.toString("ascii", 12, 16);
    if (type === "VP8X") return { width: 1 + header.readUIntLE(24, 3), height: 1 + header.readUIntLE(27, 3) };
    if (type === "VP8 " && header.length >= 30) return { width: header.readUInt16LE(26) & 0x3fff, height: header.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

/** Validate a public media path once; result is cached for the process lifetime. */
export function getMediaStatus(urlPath: string): MediaStatus {
  const cached = cache.get(urlPath);
  if (cached) return cached;

  const filePath = publicFilePath(urlPath);
  const status: MediaStatus = { urlPath, filePath, exists: false, readable: false, format: null };

  if (existsSync(filePath)) {
    status.exists = true;
    try {
      const fd = openSync(filePath, "r");
      try {
        const header = Buffer.alloc(512 * 1024);
        const bytes = readSync(fd, header, 0, header.length, 0);
        status.format = sniffFormat(header.subarray(0, bytes));
        status.sizeBytes = fstatSync(fd).size;
        status.readable = status.sizeBytes > 0 && status.format !== "unknown";
        if (status.format && status.format !== "mp4" && status.format !== "webm") {
          const size = imageSize(header.subarray(0, bytes), status.format);
          if (size) {
            status.width = size.width;
            status.height = size.height;
          }
        }
      } finally {
        closeSync(fd);
      }
    } catch {
      status.readable = false;
    }
  }

  cache.set(urlPath, status);
  return status;
}

export function isUsableImage(status: MediaStatus): boolean {
  return status.exists && status.readable && ["png", "jpeg", "gif", "webp"].includes(status.format ?? "");
}

export function isUsableVideo(status: MediaStatus): boolean {
  return status.exists && status.readable && ["mp4", "webm"].includes(status.format ?? "");
}

/* ---------- Async resolution for export routes ----------
   On Vercel, `public/` assets are served from the CDN edge and are NOT
   present in the function's filesystem, so fs checks fail there. resolveMedia
   falls back to fetching the file from the deployment's own origin. */

export type ResolvedMedia = MediaStatus & {
  data: Buffer;
  mime: string;
};

const MIME: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

function mimeFor(format: MediaStatus["format"]): string {
  return (format && MIME[format]) || "application/octet-stream";
}

/** Sniff format + dimensions from a buffer (fs- or fetch-sourced). */
export function parseMediaBuffer(data: Buffer): Pick<MediaStatus, "format" | "width" | "height" | "sizeBytes" | "readable"> {
  const result: Pick<MediaStatus, "format" | "width" | "height" | "sizeBytes" | "readable"> = {
    format: null, readable: false, sizeBytes: data.length,
  };
  if (!data.length) return result;
  result.format = sniffFormat(data.subarray(0, Math.min(data.length, 512 * 1024)));
  result.readable = result.format !== "unknown";
  if (result.format === "png" || result.format === "jpeg" || result.format === "gif" || result.format === "webp") {
    const size = imageSize(data.subarray(0, Math.min(data.length, 512 * 1024)), result.format);
    if (size) {
      result.width = size.width;
      result.height = size.height;
    }
  }
  return result;
}

const resolvedCache = new Map<string, Promise<ResolvedMedia | null>>();

/**
 * Resolve a public media path to bytes. Tries the local filesystem first
 * (dev / `next start`), then fetches `${origin}${urlPath}` — which works on
 * Vercel where public assets live on the CDN. Result cached per process.
 */
export function resolveMedia(urlPath: string, origin?: string): Promise<ResolvedMedia | null> {
  const key = `${urlPath}|${origin ?? ""}`;
  let pending = resolvedCache.get(key);
  if (!pending) {
    pending = (async (): Promise<ResolvedMedia | null> => {
      const status = getMediaStatus(urlPath);
      if (status.exists && status.readable && (status.format === "png" || status.format === "jpeg" || status.format === "gif" || status.format === "webp" || status.format === "mp4" || status.format === "webm")) {
        try {
          const data = readFileSync(status.filePath);
          return { ...status, data, mime: mimeFor(status.format) };
        } catch {
          // fall through to HTTP fetch
        }
      }
      if (!origin) return null;
      try {
        const response = await fetch(`${origin}${urlPath}`, { cache: "force-cache" });
        if (!response.ok) return null;
        const data = Buffer.from(await response.arrayBuffer());
        const parsed = parseMediaBuffer(data);
        if (!parsed.readable) return null;
        return {
          urlPath,
          filePath: status.filePath,
          exists: true,
          readable: true,
          format: parsed.format,
          width: parsed.width,
          height: parsed.height,
          sizeBytes: parsed.sizeBytes,
          data,
          mime: mimeFor(parsed.format),
        };
      } catch {
        return null;
      }
    })();
    resolvedCache.set(key, pending);
  }
  return pending;
}

/* ---------- Embed-optimized images ----------
   Serverless response payloads are size-limited, so large PNG screenshots are
   re-encoded to JPEG (quality 82, max 1800px wide) before embedding. Aspect
   ratio is preserved; reported dimensions stay the original ones. */

const EMBED_MAX_WIDTH = 1800;
const EMBED_JPEG_QUALITY = 82;
const JPEG_THRESHOLD_BYTES = 350 * 1024;

export type EmbedImage = {
  data: Buffer;
  mime: "image/jpeg" | "image/png";
  width: number;
  height: number;
};

const embedCache = new Map<string, Promise<EmbedImage | null>>();

export function embedImage(media: ResolvedMedia): Promise<EmbedImage | null> {
  const key = `${media.urlPath}|${media.sizeBytes ?? 0}`;
  let pending = embedCache.get(key);
  if (!pending) {
    pending = (async (): Promise<EmbedImage | null> => {
      const isPng = media.format === "png";
      const needsRecode = isPng && (media.sizeBytes ?? 0) > JPEG_THRESHOLD_BYTES;
      if (!needsRecode) {
        if (media.format !== "png" && media.format !== "jpeg") return null;
        return {
          data: media.data,
          mime: media.format === "png" ? "image/png" : "image/jpeg",
          width: media.width ?? 0,
          height: media.height ?? 0,
        };
      }
      try {
        const sharp = (await import("sharp")).default;
        const out = await sharp(media.data)
          .resize({ width: EMBED_MAX_WIDTH, withoutEnlargement: true })
          .jpeg({ quality: EMBED_JPEG_QUALITY, mozjpeg: true })
          .toBuffer({ resolveWithObject: true });
        return {
          data: out.data,
          mime: "image/jpeg",
          width: media.width ?? out.info.width,
          height: media.height ?? out.info.height,
        };
      } catch {
        // sharp unavailable — embed the original PNG rather than fail.
        return { data: media.data, mime: "image/png", width: media.width ?? 0, height: media.height ?? 0 };
      }
    })();
    embedCache.set(key, pending);
  }
  return pending;
}
