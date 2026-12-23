"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DocArticle } from "../content/docs";

export default function ArticleChrome({ previous, next }: {
  previous?: DocArticle;
  next?: DocArticle;
}) {
  return (
    <>
      {(previous || next) && (
        <nav className="article-pagination no-print" aria-label="Previous and next articles">
          {previous ? (
            <Link href={`/docs/${previous.slug}`} className="previous">
              <ChevronLeft size={18} />
              <span><small>Previous</small><strong>{previous.title}</strong></span>
            </Link>
          ) : <span />}
          {next && (
            <Link href={`/docs/${next.slug}`} className="next">
              <span><small>Next</small><strong>{next.title}</strong></span>
              <ChevronRight size={18} />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
