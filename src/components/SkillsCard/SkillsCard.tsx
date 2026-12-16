"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { HERO_SKILLS } from "@/data/skills";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

export function SkillsCard() {
  const { reducedMotion } = useSmoothScroll();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-[#006BFF]/45 bg-[#05122a]/88 p-5 backdrop-blur-xl shadow-[0_0_45px_rgba(0,107,255,0.2)] sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <Zap className="h-5 w-5 text-[#00CFFF]" aria-hidden="true" />
        <h2 className="font-display text-lg font-bold text-white">
          My Skills
        </h2>
      </div>

      <div className="space-y-3.5">
        {HERO_SKILLS.map((skill, idx) => (
          <div key={skill.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-white">{skill.name}</span>
              <span className="font-mono text-xs font-semibold text-white tabular-nums">
                {skill.percentage}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0c1c3a]">
              <motion.div
                initial={reducedMotion ? { width: `${skill.percentage}%` } : { width: 0 }}
                animate={{ width: `${skill.percentage}%` }}
                transition={{
                  duration: 0.9,
                  delay: 0.12 * idx,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`h-full rounded-full bg-gradient-to-r ${skill.gradientClass}`}
                style={{ boxShadow: `0 0 12px ${skill.glowColor}` }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
