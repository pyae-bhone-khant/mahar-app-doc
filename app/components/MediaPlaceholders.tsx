"use client";

import { useEffect, useState } from "react";
import { Camera, Play, ZoomIn, X } from "lucide-react";

type MediaKind = "screenshot" | "video";
type MediaState = "loading" | "ready" | "missing";

function contentTypeMatches(kind: MediaKind, contentType: string | null): boolean {
  if (!contentType) return true; // Some servers omit Content-Type on HEAD; rely on status.
  if (kind === "video") return contentType.startsWith("video/") || contentType.includes("mp4") || contentType.includes("webm");
  return contentType.startsWith("image/");
}

function useMediaAvailable(url: string | undefined, kind: MediaKind): MediaState {
  const [state, setState] = useState<MediaState>(url ? "loading" : "missing");

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    fetch(url, { method: "HEAD" })
      .then((response) => {
        if (cancelled) return;
        setState(response.ok && contentTypeMatches(kind, response.headers.get("content-type")) ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setState("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [url, kind]);

  return state;
}

function AwaitingUpload({ kind, filename, uploadLocation, description }: {
  kind: "screenshot" | "video";
  filename?: string;
  uploadLocation?: string;
  description: string;
}) {
  return (
    <div className="placeholder-canvas">
      {kind === "video" ? (
        <span className="video-icon"><Play size={22} fill="currentColor" /></span>
      ) : (
        <Camera size={28} />
      )}
      <strong>[{kind === "video" ? "VIDEO" : "SCREENSHOT"} AWAITING UPLOAD]</strong>
      <span>{description}</span>
      {filename && <span>Expected filename: {filename}</span>}
      {uploadLocation && <small>Upload location: {uploadLocation}</small>}
    </div>
  );
}

function LoadingCanvas({ kind }: { kind: "screenshot" | "video" }) {
  return (
    <div className="placeholder-canvas" aria-busy="true">
      {kind === "video" ? (
        <span className="video-icon"><Play size={22} fill="currentColor" /></span>
      ) : (
        <Camera size={28} />
      )}
      <span>Loading media…</span>
    </div>
  );
}

type ScreenshotProps = {
  title: string;
  description: string;
  caption?: string;
  alt?: string;
  src?: string;
  filename?: string;
  uploadLocation?: string;
};

export function ScreenshotPlaceholder({
  title,
  description,
  caption,
  alt,
  src,
  filename,
  uploadLocation,
}: ScreenshotProps) {
  const state = useMediaAvailable(src, "screenshot");
  const [zoomed, setZoomed] = useState(false);

  return (
    <>
      <figure className="media-placeholder screenshot-placeholder">
        {state === "ready" && src ? (
          <button type="button" className="image-preview" aria-label={`Zoom ${title}`} onClick={() => setZoomed(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt || title} />
            <span><ZoomIn size={16} /> Zoom</span>
          </button>
        ) : state === "loading" ? (
          <LoadingCanvas kind="screenshot" />
        ) : (
          <AwaitingUpload kind="screenshot" filename={filename} uploadLocation={uploadLocation} description={description} />
        )}
        <figcaption>
          <strong>{title}</strong>
          <p>{description}</p>
          {caption && <small>{caption}</small>}
        </figcaption>
      </figure>
      {zoomed && src && state === "ready" && (
        <div className="zoom-overlay" role="dialog" aria-modal="true" onClick={() => setZoomed(false)}>
          <button type="button" aria-label="Close zoom" onClick={() => setZoomed(false)}><X size={22} /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt || title} />
        </div>
      )}
    </>
  );
}

type VideoProps = {
  title: string;
  description: string;
  url?: string;
  thumbnail?: string;
  duration?: string;
  caption?: string;
  filename?: string;
  uploadLocation?: string;
};

export function VideoTutorial({
  title,
  description,
  url,
  thumbnail,
  duration,
  caption,
}: VideoProps) {
  const state = useMediaAvailable(url, "video");
  const [playbackFailed, setPlaybackFailed] = useState(false);

  // Videos are shown only when genuinely playable — never a dead player or
  // placeholder. While probing we show a neutral loading state.
  if (state === "missing" || playbackFailed) return null;

  return (
    <figure className="media-placeholder video-placeholder">
      {state === "ready" && url ? (
        <video controls playsInline preload="metadata" poster={thumbnail} onError={() => setPlaybackFailed(true)}>
          <source src={url} type="video/mp4" />
        </video>
      ) : (
        <LoadingCanvas kind="video" />
      )}
      <figcaption>
        <strong>{title}</strong>
        {duration && <small className="duration">{duration}</small>}
        <p>{description}</p>
        {caption && <small>{caption}</small>}
      </figcaption>
    </figure>
  );
}
