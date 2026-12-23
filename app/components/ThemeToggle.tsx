"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark" | "system";

export default function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "light";
    const saved = localStorage.getItem("mahar-theme") as ThemeMode | null;
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "light";
  });

  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  function applyTheme(nextMode: ThemeMode) {
    const dark = nextMode === "dark" ||
      (nextMode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }

  function cycleTheme() {
    const next: ThemeMode = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
    setMode(next);
    localStorage.setItem("mahar-theme", next);
    applyTheme(next);
  }

  const Icon = mode === "dark" ? Moon : mode === "system" ? Monitor : Sun;

  return (
    <button
      type="button"
      className="theme-toggle btn-icon"
      onClick={cycleTheme}
      aria-label={`Theme: ${mode}. Activate to change theme`}
      title={`Theme: ${mode}`}
    >
      <Icon size={17} />
    </button>
  );
}
