"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Download, Menu, X } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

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
      setScrolled(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [isHome]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!isHome) return;
    e.preventDefault();
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-2 transition-all duration-300 sm:px-6 ${
          scrolled || !isHome
            ? "border-blue-400/20 bg-[#060a16]/90 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-lg py-1 pr-2"
          aria-label="Puvinkumar S home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/35 bg-gradient-to-br from-blue-600/30 to-sky-500/20 text-sky-300 shadow-[0_0_16px_rgba(59,130,246,0.28)] transition-transform duration-300 group-hover:scale-105">
            <Box className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-base">
              {PERSONAL_INFO.name}
            </span>
            <span aria-hidden="true" className="hidden text-zinc-600 sm:inline">
              |
            </span>
            <span className="hidden text-xs text-zinc-300 sm:inline">
              Full-Stack Developer
            </span>
          </div>
        </Link>

        {/* Show top section links cleanly once user scrolls below Hero or on case study pages */}
        <nav
          aria-label="Primary"
          className={`hidden items-center gap-1 transition-opacity duration-300 lg:flex ${
            scrolled || !isHome
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={isHome ? item.href : `/${item.href}`}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? "text-white" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-lg border border-blue-400/25 bg-blue-500/12"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={PERSONAL_INFO.resumeUrl}
            download={PERSONAL_INFO.resumeFilename}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-blue-400/35 bg-blue-500/12 px-3.5 py-1.5 text-xs font-semibold text-blue-200 transition-colors hover:border-blue-400/70 hover:bg-blue-500/22 hover:text-white sm:text-sm"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/5 text-zinc-200 transition-colors hover:border-white/25 lg:hidden"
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
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/12 bg-[#070b18]/95 p-4 backdrop-blur-md lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link
                    href={isHome ? item.href : `/${item.href}`}
                    onClick={(e) => {
                      if (isHome) {
                        handleNavClick(e, item.href);
                      } else {
                        setMobileOpen(false);
                      }
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium text-zinc-200 transition-colors hover:bg-white/6 hover:text-white"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-zinc-500">→</span>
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
