"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROCESS_STAGES } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function Process() {
  const { reducedMotion } = useSmoothScroll();
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !beamRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beamRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: "left center",
          ease: "none",
          scrollTrigger: {
            trigger: "[data-process-grid]",
            start: "top 75%",
            end: "bottom 70%",
            scrub: 0.6,
          },
        }
      );

      gsap.from("[data-process-stage]", {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-process-grid]",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const currentStage = PROCESS_STAGES[activeStep] ?? PROCESS_STAGES[0];

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative py-24 sm:py-32"
    >
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="05"
          eyebrow="Development Process"
          title="Structured engineering from specification to release."
          description="Every product follows a disciplined seven-stage delivery pipeline—balancing clean architecture with dependable execution."
        />

        {/* Scroll-linked Horizontal Pipeline Track (Desktop) */}
        <div data-process-grid className="relative">
          <div
            aria-hidden="true"
            className="mb-6 hidden h-px w-full bg-line lg:block"
          >
            <div
              ref={beamRef}
              className="h-full w-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400"
            />
          </div>

          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7 lg:gap-2.5">
            {PROCESS_STAGES.map((stage, idx) => {
              const isActive = idx === activeStep;
              return (
                <li key={stage.step} data-process-stage>
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    aria-pressed={isActive}
                    className={`surface-card group flex h-full w-full flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                      isActive
                        ? "border-accent-pill-border bg-surface-elevated"
                        : "border-line bg-surface hover:border-line-strong hover:bg-surface-card-hover"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs ${
                          isActive ? "text-accent-text" : "text-ink-faint"
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full transition-colors ${
                          isActive
                            ? "bg-accent shadow-[0_0_10px_rgba(59,130,246,0.9)]"
                            : "bg-line-strong group-hover:bg-ink-muted"
                        }`}
                      />
                    </div>

                    <div className="mt-5">
                      <h3 className="font-display text-sm font-bold leading-snug text-ink sm:text-base">
                        {stage.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] tracking-wider text-ink-faint uppercase">
                        {idx < PROCESS_STAGES.length - 1 ? "Next →" : "Live"}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Active Stage Detail Inspector */}
          <motion.div
            key={currentStage.step}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="surface-card mt-6 flex flex-col justify-between gap-6 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8"
          >
            <div className="max-w-2xl space-y-2">
              <div className="font-mono text-xs tracking-widest text-accent-text uppercase">
                Stage {currentStage.step} · {currentStage.title}
              </div>
              <p className="text-base leading-relaxed text-ink-secondary">
                {currentStage.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 sm:justify-end">
              {currentStage.deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-line bg-surface-subtle px-3 py-1.5 font-mono text-xs text-ink-secondary"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
