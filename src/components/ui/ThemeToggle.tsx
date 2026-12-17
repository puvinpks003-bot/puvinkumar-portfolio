"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applySchemeToMeta(value: "light" | "dark" | null) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (!meta) return;
  meta.content = value ?? "light dark";
}

export function ThemeToggle() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      const val =
        e.newValue === "light" || e.newValue === "dark" ? e.newValue : null;
      applySchemeToMeta(val);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleToggle = () => {
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="color-scheme"]'
    );
    const systemScheme = getSystemScheme();
    const metaVal = meta?.content;
    const currentRendered =
      metaVal === "light" || metaVal === "dark" ? metaVal : systemScheme;

    const target: "light" | "dark" =
      currentRendered === "dark" ? "light" : "dark";
    const nextOverride = target === systemScheme ? null : target;

    try {
      if (nextOverride) {
        localStorage.setItem(STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage may be disabled; still apply visually for the current page session.
    }

    applySchemeToMeta(nextOverride);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      data-testid="theme-toggle"
      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-chip px-3 text-ink-secondary transition-colors hover:border-accent-pill-border hover:bg-accent-pill-bg hover:text-ink"
    >
      <span className="show-in-dark inline-flex items-center gap-1.5">
        <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
        <span className="visually-hidden">Switch to light theme</span>
        <span className="hidden font-mono text-[11px] font-medium xl:inline">
          Light
        </span>
      </span>
      <span className="show-in-light inline-flex items-center gap-1.5">
        <Moon className="h-4 w-4 text-blue-600" aria-hidden="true" />
        <span className="visually-hidden">Switch to dark theme</span>
        <span className="hidden font-mono text-[11px] font-medium xl:inline">
          Dark
        </span>
      </span>
    </button>
  );
}
