"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

export function Preloader() {
  const { reducedMotion } = useSmoothScroll();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadySeen = sessionStorage.getItem("pk_preloader_seen") === "1";
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    const duration = 950;
    const start = performance.now();

    const step = (now: number) => {
      if (alreadySeen || prefersReduced) {
        setProgress(100);
        setVisible(false);
        return;
      }

      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Ease out cubic for smooth natural deceleration near 100
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        sessionStorage.setItem("pk_preloader_seen", "1");
        window.setTimeout(() => setVisible(false), 180);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const dismiss = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("pk_preloader_seen", "1");
    }
    setVisible(false);
  };

  if (reducedMotion && !visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050507] px-6 py-8 sm:px-12 sm:py-10"
          role="status"
          aria-live="polite"
          aria-label={`Loading portfolio: ${progress}%`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-[0.24em] text-zinc-400 uppercase">
              Puvinkumar S · Portfolio
            </span>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-zinc-400 transition-colors hover:border-blue-400/50 hover:text-white"
            >
              Skip
            </button>
          </div>

          <div className="flex flex-col items-center justify-center gap-8">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 blur-xl"
              />
              <svg
                viewBox="0 0 96 96"
                className="relative h-20 w-20"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="6"
                  y="6"
                  width="84"
                  height="84"
                  rx="20"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1.5"
                />
                <motion.path
                  d="M28 66V30H44C50.627 30 55 33.8 55 39.5C55 45.2 50.627 49 44 49H28"
                  stroke="#60A5FA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
                <motion.path
                  d="M52 30V66M52 48L70 30M57 43L71 66"
                  stroke="#A78BFA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
                />
              </svg>
            </div>

            <div className="w-full max-w-xs space-y-2">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-blue-400 to-violet-500 transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-widest text-zinc-400 uppercase">
                <span>Initializing Systems</span>
                <span>Django · Full-Stack</span>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between">
            <span className="font-mono text-xs text-zinc-500">INDIA · 4 YRS 10 MOS EXP</span>
            <span className="font-display text-5xl font-bold tracking-tight text-white tabular-nums sm:text-7xl">
              {String(progress).padStart(3, "0")}
              <span className="ml-1 text-2xl text-blue-400 sm:text-3xl">%</span>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
