"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import SearchDialog from "./SearchDialog";

export default function HomeSearch() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="home-search" type="button" onClick={() => setOpen(true)} aria-label="Search documentation">
        <Search size={20} />
        <span>Search guides, tutorials, and support</span>
        <kbd>Ctrl K</kbd>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}
