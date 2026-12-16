"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Trophy } from "lucide-react";
import { HERO_ACHIEVEMENTS } from "@/data/skills";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

export function AchievementsCard() {
  const { reducedMotion } = useSmoothScroll();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-[#006BFF]/45 bg-[#05122a]/88 p-5 backdrop-blur-xl shadow-[0_0_45px_rgba(0,107,255,0.2)] sm:p-6"
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />
        <h2 className="font-display text-lg font-bold text-white">
          Achievements
        </h2>
      </div>

      <ul className="space-y-3">
        {HERO_ACHIEVEMENTS.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 text-sm text-[#AABBD5]"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#00CFFF] drop-shadow-[0_0_6px_rgba(0,207,255,0.75)]"
              aria-hidden="true"
            />
            <span className="text-white/95">{item.text}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
