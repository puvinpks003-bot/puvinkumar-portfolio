"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Calendar } from "lucide-react";
import { EXPERIENCES } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const { reducedMotion } = useSmoothScroll();
  const [activeId, setActiveId] = useState(EXPERIENCES[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const activeRole =
    EXPERIENCES.find((exp) => exp.id === activeId) ?? EXPERIENCES[0];

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !railRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        railRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 65%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative py-24 sm:py-32"
    >
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="03"
          eyebrow="Experience Timeline"
          title="4 years 10 months of production Django engineering."
          description="Select any chapter in the timeline to inspect role scope, technical focus, and production stack."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Interactive Timeline Selector */}
          <div className="relative pl-6 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[7px] w-px bg-line"
            />
            <div
              ref={railRef}
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-[7px] w-px bg-gradient-to-b from-blue-500 via-violet-500 to-blue-500"
            />

            <div className="space-y-4" role="tablist" aria-label="Work experience roles">
              {EXPERIENCES.map((exp) => {
                const isSelected = exp.id === activeRole.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(exp.id)}
                    className={`surface-card group relative w-full rounded-2xl border p-5 text-left transition-colors ${
                      isSelected
                        ? "border-accent-pill-border bg-surface-elevated"
                        : "border-line bg-surface hover:border-line-strong hover:bg-surface-card-hover"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute top-7 -left-[23px] h-3 w-3 rounded-full border-2 transition-colors ${
                        isSelected
                          ? "border-accent-text bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.9)]"
                          : "border-ink-faint bg-canvas group-hover:border-ink-muted"
                      }`}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-accent-text">
                        {exp.period}
                      </span>
                      <span className="rounded-full border border-line bg-surface-chip px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                        {exp.status}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-ink">
                      {exp.company}
                      {exp.location ? (
                        <span className="ml-2 font-mono text-xs font-normal text-ink-muted">
                          ({exp.location})
                        </span>
                      ) : null}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">{exp.role}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Role Detail Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.article
                key={activeRole.id}
                role="tabpanel"
                aria-label={`${activeRole.company} — ${activeRole.role}`}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="surface-card relative overflow-hidden rounded-3xl border border-line bg-surface p-7 sm:p-10"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-blue-600/12 blur-[90px]"
                />

                <div className="relative space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line-subtle pb-6">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-accent uppercase">
                        <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{activeRole.role}</span>
                      </div>
                      <h3 className="mt-2 font-display text-3xl font-bold text-ink">
                        {activeRole.company}
                        {activeRole.location ? (
                          <span className="ml-2.5 font-mono text-sm font-normal text-ink-muted">
                            · {activeRole.location}
                          </span>
                        ) : null}
                      </h3>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-chip px-3.5 py-2 font-mono text-xs text-ink-secondary">
                      <Calendar className="h-3.5 w-3.5 text-violet-accent" aria-hidden="true" />
                      <span>{activeRole.period}</span>
                    </div>
                  </div>

                  <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
                    {activeRole.summary}
                  </p>

                  <div className="space-y-3">
                    <h4 className="font-mono text-xs tracking-widest text-ink-muted uppercase">
                      Key Engineering Focus
                    </h4>
                    <ul className="space-y-3">
                      {activeRole.highlights.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary sm:text-base"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <h4 className="mb-3 font-mono text-xs tracking-widest text-ink-muted uppercase">
                      Technologies Applied
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeRole.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-line bg-surface-subtle px-3 py-1.5 font-mono text-xs text-ink-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
