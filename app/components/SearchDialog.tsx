"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { docs } from "../content/docs";

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return docs.slice(0, 6);
    return docs.filter((doc) => {
      const text = [doc.title, doc.description, doc.category, ...doc.sections.flatMap((section) => [section.title, ...section.body, ...(section.list?.items || [])])]
        .join(" ")
        .toLowerCase();
      return text.includes(normalized);
    });
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((value) => Math.min(value + 1, results.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((value) => Math.max(value - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        onClose();
        router.push(`/docs/${results[active].slug}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, onClose, results, router]);

  function highlight(text: string) {
    const normalized = query.trim();
    if (!normalized) return text;
    const index = text.toLowerCase().indexOf(normalized.toLowerCase());
    if (index < 0) return text;
    return (
      <>
        {text.slice(0, index)}
        <mark>{text.slice(index, index + normalized.length)}</mark>
        {text.slice(index + normalized.length)}
      </>
    );
  }

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search documentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="search-dialog">
        <div className="search-input-row">
          <Search size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            placeholder="Search Mahar documentation"
            aria-label="Search documentation"
          />
          <button type="button" onClick={onClose} aria-label="Close search"><X size={18} /></button>
        </div>
        <div className="search-results" aria-live="polite">
          {!query && <p className="search-label">Popular articles</p>}
          {query && results.length === 0 && <div className="search-empty">No results found for &ldquo;{query}&rdquo;</div>}
          {results.map((doc, index) => (
            <Link
              href={`/docs/${doc.slug}`}
              key={doc.slug}
              className={active === index ? "active" : ""}
              onClick={onClose}
            >
              <span>
                <strong>{highlight(doc.title)}</strong>
                <small>{highlight(doc.description)}</small>
              </span>
              <kbd>↵</kbd>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
