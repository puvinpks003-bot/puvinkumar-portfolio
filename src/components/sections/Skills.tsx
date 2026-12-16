"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SKILL_CATEGORIES, SKILLS } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

type CategoryFilter = (typeof SKILL_CATEGORIES)[number];

export function Skills() {
  const { reducedMotion } = useSmoothScroll();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
  const sectionRef = useRef<HTMLElement>(null);

  const visibleSkills =
    selectedCategory === "All"
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === selectedCategory);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-skills-grid]", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} id="skills" className="relative py-24 sm:py-32">
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="02"
          eyebrow="Technical Stack"
          title="Core technologies & engineering capabilities."
          description="A production-tested toolkit spanning Python backends, relational and document databases, data pipelines, and cloud tooling."
        />

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by domain"
          className="mb-10 flex flex-wrap gap-2"
        >
          {SKILL_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`relative min-h-[42px] rounded-xl border px-4 py-2 font-mono text-xs tracking-wide transition-colors ${
                  active
                    ? "border-blue-400/50 text-white"
                    : "border-white/10 bg-[#0b0c10] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skill-filter-pill"
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-blue-600/25 to-violet-600/25"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {category}
              </button>
            );
          })}
        </div>

        {/* Skills Matrix */}
        <div
          data-skills-grid
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleSkills.map((skill, idx) => (
            <motion.div
              key={skill.name}
              layout={!reducedMotion}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.02, 0.2) }}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0c10] p-5 transition-colors hover:border-blue-400/40 hover:bg-[#0f1119]"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-blue-300">
                  {skill.name}
                </h3>
                <span className="rounded-md border border-white/8 bg-white/4 px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                  {skill.category.split(" ")[0]}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {skill.summary}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
