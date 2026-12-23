import { existsSync, openSync, readSync, closeSync, fstatSync } from "node:fs";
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
