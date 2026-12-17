"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Menu, X } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_ITEMS = [
  { label: "About", href: "#about", id: "about" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Process", href: "#process", id: "process" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { scrollTo } = useSmoothScroll();
  const [activeSection, setActiveSection] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const updateActiveFromScroll = () => {
      const sections = NAV_ITEMS.map((item) =>
        document.getElementById(item.id)
      ).filter((el): el is HTMLElement => Boolean(el));

      if (!sections.length) return;

      // Focus line at 38% viewport height tracks pinned sections (such as #projects) accurately
      const focusY = window.innerHeight * 0.38;
      let matched = "";

      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= focusY && rect.bottom >= focusY) {
          matched = sec.id;
          break;
        }
        if (rect.top <= focusY) {
          matched = sec.id;
        }
      }

      setActiveSection(matched);
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateActiveFromScroll();
      });
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    const settleTimer = window.setTimeout(updateActiveFromScroll, 450);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(settleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isHome]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    id: string
  ) => {
    if (!isHome) return;
    e.preventDefault();
    setActiveSection(id);
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-2.5 transition-colors duration-300 sm:px-6 ${
          scrolled
            ? "border-line bg-surface-nav backdrop-blur-md shadow-[var(--theme-nav-shadow)]"
            : "border-line-subtle bg-surface-nav-top backdrop-blur-sm"
        }`}
      >
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-lg py-1 pr-2"
          aria-label="Puvin Kumar S home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent-pill-border bg-gradient-to-br from-blue-600 to-violet-600 font-display text-sm font-bold tracking-tight text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
            PK
          </span>
          <span className="hidden flex-col sm:flex">
            <span className="font-display text-sm font-semibold tracking-tight text-ink">
              {PERSONAL_INFO.name}
            </span>
            <span className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
              Django Specialist
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={isHome ? item.href : `/${item.href}`}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-ink"
                    : "text-ink-muted hover:bg-surface-chip hover:text-ink"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-lg border border-accent-pill-border bg-accent-pill-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <a
            href={PERSONAL_INFO.resumeUrl}
            download={PERSONAL_INFO.resumeFilename}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-accent-pill-border bg-accent-pill-bg px-3.5 py-2 text-xs font-semibold text-accent-pill-text transition-colors hover:border-accent hover:bg-blue-600 hover:text-white sm:text-sm"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-chip text-ink-secondary transition-colors hover:border-line-strong hover:text-ink lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-line bg-surface-overlay p-4 shadow-lg backdrop-blur-md lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={isHome ? item.href : `/${item.href}`}
                    onClick={(e) => {
                      if (isHome) {
                        handleNavClick(e, item.href, item.id);
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium text-ink-secondary transition-colors hover:bg-surface-chip hover:text-ink"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-ink-faint">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
