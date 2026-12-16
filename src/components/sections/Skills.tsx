"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SKILL_GROUPS } from "@/data/skills";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_TABS = ["All", ...SKILL_GROUPS.map((g) => g.category)] as const;
type TabName = (typeof CATEGORY_TABS)[number];

export function Skills() {
  const { reducedMotion } = useSmoothScroll();
  const [selectedTab, setSelectedTab] = useState<TabName>("All");
  const sectionRef = useRef<HTMLElement>(null);

  const visibleGroups =
    selectedTab === "All"
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.category === selectedTab);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-skills-domain]", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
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
          index="03"
          eyebrow="Technical Stack"
          title="Skills organized across the full engineering stack."
          description="Backend architectures, modern web and mobile interfaces, databases, cloud deployment, and developer tooling."
        />

        {/* Domain Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by engineering category"
          className="mb-10 flex flex-wrap gap-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTab(tab)}
                className={`relative min-h-[42px] rounded-xl border px-4 py-2 font-mono text-xs tracking-wide transition-colors ${
                  active
                    ? "border-[#00CFFF]/60 text-white"
                    : "border-[#006BFF]/25 bg-[#05122a]/70 text-[#AABBD5] hover:border-[#00CFFF]/40 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skill-domain-pill"
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#006BFF]/35 to-[#00CFFF]/25"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {tab}
              </button>
            );
          })}
        </div>

        {/* Organized 6-Domain Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleGroups.map((group) => (
            <motion.article
              key={group.category}
              data-skills-domain
              layout={!reducedMotion}
              className="flex flex-col justify-between rounded-3xl border border-[#006BFF]/30 bg-[#05122a]/75 p-6 backdrop-blur-md transition-colors hover:border-[#00CFFF]/50"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {group.category}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#AABBD5]">
                  {group.description}
                </p>

                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="rounded-xl border border-white/8 bg-[#020817]/75 px-3.5 py-2.5"
                    >
                      <p className="font-mono text-xs font-semibold text-[#00CFFF]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#AABBD5]">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
