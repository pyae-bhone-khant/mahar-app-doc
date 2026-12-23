"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import SearchDialog from "./SearchDialog";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

export default function DocsHeader() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const openSearch = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, []);

  return (
    <>
      <header className="docs-header no-print">
        <Link className="brand" href="/" aria-label="Mahar Documentation home">
          <span className="brand-mark">M</span>
          <span>Mahar <b>Docs</b></span>
        </Link>
        <nav className="top-navigation" aria-label="Primary navigation">
          <Link href="/docs/welcome">Documentation</Link>
          <Link href="/docs/export">Export Center</Link>
          <Link href="/docs/contact-support">Support</Link>
          <a href="https://www.mahar.app/" target="_blank" rel="noreferrer">Mahar website</a>
        </nav>
        <button className="header-search" type="button" onClick={() => setSearchOpen(true)}>
          <Search size={17} />
          <span>Search documentation</span>
          <kbd>Ctrl K</kbd>
        </button>
        <ThemeToggle />
      </header>
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </>
  );
}
