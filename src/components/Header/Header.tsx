"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Download, Menu, User, X } from "lucide-react";
import { HEADER_IDENTITY } from "@/data/navigation";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { useAvatarContext } from "@/components/providers/AvatarProvider";
import type { AvatarRenderMode } from "@/hooks/useAvatarControls";

const MODE_OPTIONS: { id: AvatarRenderMode; label: string }[] = [
  { id: "avatar", label: "AVATAR" },
  { id: "clay", label: "CLAY" },
  { id: "holo", label: "HOLO" },
  { id: "mesh", label: "MESH" },
];

const MOBILE_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { scrollTo } = useSmoothScroll();
  const { mode, setMode } = useAvatarContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="relative z-40 w-full px-4 pt-4 sm:px-8">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4">
        {/* Left Brand: Glowing Cube + Name | Designation */}
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl py-1 pr-2"
          aria-label="Puvin Kumar home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00CFFF]/45 bg-[#05122a]/90 text-[#00CFFF] shadow-[0_0_22px_rgba(0,107,255,0.4)] transition-transform duration-300 group-hover:scale-105">
            <Box className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
              {HEADER_IDENTITY.name}
            </span>
            <span aria-hidden="true" className="hidden text-[#AABBD5]/40 sm:inline">
              |
            </span>
            <span className="hidden text-sm font-medium text-[#AABBD5] sm:inline">
              {HEADER_IDENTITY.designation}
            </span>
          </div>
        </Link>

        {/* Right Controls: Pill Mode Switcher + Mobile Toggle */}
        <div className="flex items-center gap-3">
          {isHome && (
            <div
              role="group"
              aria-label="3D Avatar rendering modes"
              className="hidden items-center gap-1 rounded-full border border-[#006BFF]/40 bg-[#05122a]/88 p-1.5 backdrop-blur-md shadow-[0_8px_32px_rgba(0,107,255,0.22)] md:inline-flex"
            >
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-xs font-semibold tracking-wider transition-all ${
                      active
                        ? "bg-gradient-to-r from-[#006BFF] to-[#00CFFF] text-white shadow-[0_0_18px_rgba(0,207,255,0.55)]"
                        : "text-[#AABBD5] hover:text-white"
                    }`}
                  >
                    {opt.id === "avatar" && (
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <a
            href={HEADER_IDENTITY.resumeUrl}
            download={HEADER_IDENTITY.resumeFilename}
            className="hidden min-h-[40px] items-center gap-2 rounded-full border border-[#00CFFF]/35 bg-[#05122a]/85 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#00CFFF] hover:bg-[#006BFF]/25 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5 text-[#00CFFF]" aria-hidden="true" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-header-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#006BFF]/40 bg-[#05122a]/90 text-white lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Compact Mode Switcher */}
      {isHome && (
        <div className="mx-auto mt-3 flex max-w-[1380px] justify-center md:hidden">
          <div
            role="group"
            aria-label="3D Avatar rendering modes mobile"
            className="inline-flex items-center gap-1 rounded-full border border-[#006BFF]/40 bg-[#05122a]/88 p-1 backdrop-blur-md"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold tracking-wider transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#006BFF] to-[#00CFFF] text-white"
                      : "text-[#AABBD5]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-header-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-[1380px] rounded-2xl border border-[#006BFF]/40 bg-[#05122a]/95 p-4 backdrop-blur-md lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {MOBILE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={isHome ? item.href : `/${item.href}`}
                    onClick={(e) => {
                      if (isHome) {
                        e.preventDefault();
                        scrollTo(item.href);
                      }
                      setMobileOpen(false);
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2 text-sm font-medium text-white hover:bg-[#006BFF]/20"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[#00CFFF]">→</span>
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href={HEADER_IDENTITY.resumeUrl}
                  download={HEADER_IDENTITY.resumeFilename}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#00CFFF]/40 bg-[#006BFF]/20 text-sm font-semibold text-white"
                >
                  <Download className="h-4 w-4 text-[#00CFFF]" aria-hidden="true" />
                  <span>Download Resume PDF</span>
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
