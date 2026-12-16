"use client";

import { motion } from "framer-motion";
import { ArrowRight, Briefcase, Code2, FolderKanban, Rocket } from "lucide-react";
import { HEADER_IDENTITY, HERO_STATS } from "@/data/navigation";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

export function IntroCard() {
  const { scrollTo, reducedMotion } = useSmoothScroll();

  const renderStatIcon = (icon: "briefcase" | "folder" | "rocket") => {
    if (icon === "briefcase") {
      return <Briefcase className="h-5 w-5 text-[#00CFFF]" aria-hidden="true" />;
    }
    if (icon === "folder") {
      return <FolderKanban className="h-5 w-5 text-[#006BFF]" aria-hidden="true" />;
    }
    return <Rocket className="h-5 w-5 text-[#00CFFF]" aria-hidden="true" />;
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl border border-[#006BFF]/45 bg-[#05122a]/88 p-6 backdrop-blur-xl shadow-[0_0_45px_rgba(0,107,255,0.2)] sm:p-7"
    >
      {/* Subtle decorative corner </> */}
      <Code2
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-5 h-14 w-14 text-[#006BFF]/22"
      />

      <div className="relative space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#00CFFF]/35 bg-[#006BFF]/18 px-3.5 py-1 text-xs font-semibold text-white">
          <span>{HEADER_IDENTITY.greeting}</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.3rem)] leading-[1.02] font-extrabold tracking-tight text-white">
            Puvin{" "}
            <span className="block bg-gradient-to-r from-[#60A5FA] via-[#00CFFF] to-[#7548FF] bg-clip-text text-transparent">
              Kumar
            </span>
          </h1>
          <p className="text-base font-semibold text-white sm:text-lg">
            {HEADER_IDENTITY.designation}
          </p>
        </div>

        <p className="max-w-xs text-sm leading-relaxed text-[#AABBD5] sm:text-base">
          {HEADER_IDENTITY.tagline}
        </p>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => scrollTo("#projects")}
            className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#00CFFF]/60 bg-gradient-to-r from-[#006BFF]/85 to-[#00CFFF]/75 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_0_26px_rgba(0,207,255,0.45)] transition-all hover:scale-[1.02] hover:shadow-[0_0_34px_rgba(0,207,255,0.65)]"
          >
            <span>Explore My Work</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Bottom 3 Stats */}
        <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
          {HERO_STATS.map((stat, idx) => (
            <div
              key={stat.id}
              className={`flex flex-col items-center text-center ${
                idx === 1 ? "border-x border-white/10 px-1" : ""
              }`}
            >
              <motion.div
                animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
                transition={
                  reducedMotion
                    ? undefined
                    : { duration: 2.8, repeat: Infinity, delay: idx * 0.3 }
                }
                className="mb-1.5"
              >
                {renderStatIcon(stat.icon)}
              </motion.div>
              <p className="font-display text-xl font-bold text-white">
                {stat.value}
              </p>
              <p className="text-xs text-[#AABBD5]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
