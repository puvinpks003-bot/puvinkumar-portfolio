"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

gsap.registerPlugin(ScrollTrigger);

export function Footer() {
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-footer-wordmark]", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 88%",
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-white/10 bg-[#050507] pt-16 pb-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-blue-600/10 via-violet-600/5 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-8 pb-12 sm:flex-row sm:items-end">
          <div data-footer-wordmark className="space-y-2">
            <p className="font-mono text-xs tracking-[0.22em] text-blue-400 uppercase">
              {PERSONAL_INFO.title}
            </p>
            <p className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
              {PERSONAL_INFO.name}
            </p>
          </div>

          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl border border-white/12 bg-[#0b0c10] px-4 py-2.5 font-mono text-xs text-zinc-200 transition-colors hover:border-blue-400/50 hover:text-white"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-white/8 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © 2026 {PERSONAL_INFO.name}. Engineered with
            Next.js, TypeScript, Tailwind CSS, GSAP, Framer Motion &amp; Three.js.
          </p>
          <p className="font-mono text-zinc-400">
            {PERSONAL_INFO.location} · {PERSONAL_INFO.experienceLabel} Experience
          </p>
        </div>
      </div>
    </footer>
  );
}
