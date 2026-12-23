"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { categories, docs } from "../content/docs";

export default function DocsSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    Object.fromEntries(categories.map((category) => [category, true]))
  );

  const navigation = (
    <nav aria-label="Documentation" className="docs-sidebar-nav">
      <div className="sidebar-export-link">
        <Link href="/docs/export" className={pathname === "/docs/export" ? "active" : ""}>Export Center</Link>
      </div>
      {categories.map((category) => {
        const articles = docs.filter((doc) => doc.category === category);
        if (!articles.length) return null;
        return (
          <div className="sidebar-group" key={category}>
            <button
              className="sidebar-group-button"
              type="button"
              aria-expanded={expanded[category]}
              onClick={() => setExpanded((value) => ({ ...value, [category]: !value[category] }))}
            >
              <span>{category}</span>
              <ChevronDown size={16} className={expanded[category] ? "rotate-180" : ""} />
            </button>
            {expanded[category] && (
              <div className="sidebar-links">
                {articles.map((article) => {
                  const href = `/docs/${article.slug}`;
                  return (
                    <Link
                      key={article.slug}
                      href={href}
                      className={pathname === href ? "active" : ""}
                      onClick={() => setOpen(false)}
                    >
                      {article.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <button className="mobile-sidebar-button" type="button" aria-label="Open documentation navigation" onClick={() => setOpen(true)}>
        <Menu size={19} /> Documentation
      </button>
      {open && <button className="sidebar-backdrop" type="button" aria-label="Close documentation navigation" onClick={() => setOpen(false)} />}
      <aside className={`docs-sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-mobile-header">
          <span>Documentation</span>
          <button type="button" aria-label="Close documentation navigation" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        {navigation}
      </aside>
    </>
  );
}
