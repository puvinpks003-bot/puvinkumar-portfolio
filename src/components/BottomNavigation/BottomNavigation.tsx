"use client";

import {
  Box,
  Briefcase,
  Code2,
  FolderKanban,
  Home,
  Send,
  Star,
} from "lucide-react";
import { BOTTOM_NAV_ITEMS, type BottomNavItem } from "@/data/navigation";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

interface BottomNavigationProps {
  activeSection?: string;
  onCenterCubeClick?: () => void;
}

export function BottomNavigation({
  activeSection = "hero",
  onCenterCubeClick,
}: BottomNavigationProps) {
  const { scrollTo } = useSmoothScroll();

  const renderIcon = (icon: BottomNavItem["icon"], isActive: boolean) => {
    const cls = `h-4 w-4 ${isActive ? "text-[#00CFFF]" : "text-[#AABBD5]"}`;
    switch (icon) {
      case "home":
        return <Home className={cls} aria-hidden="true" />;
      case "projects":
        return <FolderKanban className={cls} aria-hidden="true" />;
      case "experience":
        return <Briefcase className={cls} aria-hidden="true" />;
      case "skills":
        return <Code2 className={cls} aria-hidden="true" />;
      case "testimonials":
        return <Star className={cls} aria-hidden="true" />;
      case "contact":
        return <Send className={cls} aria-hidden="true" />;
      default:
        return <Box className="h-6 w-6 text-[#00CFFF]" aria-hidden="true" />;
    }
  };

  return (
    <div className="relative z-30 mx-auto mt-6 hidden w-full max-w-[1380px] items-center justify-center px-4 lg:flex">
      {/* Left Decorative Cyber Circuit Traces */}
      <svg
        viewBox="0 0 180 48"
        fill="none"
        aria-hidden="true"
        className="h-10 w-36 shrink-0 opacity-75 xl:w-44"
      >
        <path
          d="M0 24 H95 L112 10 H180"
          stroke="#006BFF"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <path
          d="M28 36 H115 L130 24 H180"
          stroke="#00CFFF"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <circle cx="95" cy="24" r="2.5" fill="#00CFFF" />
        <circle cx="115" cy="36" r="2.5" fill="#006BFF" />
      </svg>

      {/* Main Futuristic Bottom Bar */}
      <nav
        aria-label="Primary sections"
        className="relative flex flex-1 max-w-4xl items-center justify-around rounded-2xl border-t border-x border-b border-t-[#00CFFF]/60 border-x-[#006BFF]/35 border-b-[#006BFF]/25 bg-[#05122a]/88 px-6 py-2.5 backdrop-blur-xl shadow-[0_-4px_30px_rgba(0,107,255,0.22)]"
      >
        {BOTTOM_NAV_ITEMS.map((item) => {
          if (item.isCenter) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={onCenterCubeClick ?? (() => scrollTo("#hero"))}
                aria-label="Toggle 3D avatar rotation"
                title="Toggle 3D rotation"
                className="relative -my-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#00CFFF]/80 bg-gradient-to-br from-[#006BFF]/45 to-[#05122a] text-[#00CFFF] shadow-[0_0_28px_rgba(0,207,255,0.55)] transition-transform hover:scale-105"
              >
                {renderIcon(item.icon, true)}
              </button>
            );
          }

          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.href)}
              className="group flex flex-col items-center gap-1 rounded-xl px-3 py-1 transition-colors"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                  isActive
                    ? "border-[#00CFFF]/75 bg-[#006BFF]/25 shadow-[0_0_16px_rgba(0,207,255,0.45)]"
                    : "border-white/12 bg-white/4 group-hover:border-[#006BFF]/50 group-hover:bg-[#006BFF]/15"
                }`}
              >
                {renderIcon(item.icon, isActive)}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  isActive
                    ? "text-[#00CFFF]"
                    : "text-[#AABBD5] group-hover:text-white"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Right Decorative Cyber Circuit Traces */}
      <svg
        viewBox="0 0 180 48"
        fill="none"
        aria-hidden="true"
        className="h-10 w-36 shrink-0 opacity-75 xl:w-44"
      >
        <path
          d="M180 24 H85 L68 10 H0"
          stroke="#006BFF"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <path
          d="M152 36 H65 L50 24 H0"
          stroke="#00CFFF"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <circle cx="85" cy="24" r="2.5" fill="#00CFFF" />
        <circle cx="65" cy="36" r="2.5" fill="#006BFF" />
      </svg>
    </div>
  );
}
