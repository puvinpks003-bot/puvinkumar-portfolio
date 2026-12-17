"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ABOUT_STORY, EXPERIENCES } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function About() {
  const { reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-about-card]", {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      gsap.from("[data-about-line]", {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 1.0,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-about-timeline]",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const careerMilestones = [...EXPERIENCES].reverse();

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative py-24 sm:py-32"
    >
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="01"
          eyebrow="About, Education & Credentials"
          title="Backend depth meets full-lifecycle execution."
          description="4 years 10 months designing Python and Django systems across FinTech, EdTech, CRM workflows, and EV infrastructure."
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Biography + Career Journey Timeline */}
          <div className="space-y-10 lg:col-span-7">
            <div data-about-card className="space-y-5">
              <h3 className="font-display text-2xl leading-snug font-semibold text-ink sm:text-3xl">
                {ABOUT_STORY.headline}
              </h3>
              {ABOUT_STORY.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-base leading-relaxed text-ink-secondary sm:text-lg"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Compact Animated Career Journey Timeline */}
            <div
              data-about-timeline
              className="relative space-y-6 border-t border-line-subtle pt-8"
            >
              <div className="font-mono text-xs tracking-[0.2em] text-ink-muted uppercase">
                Career Trajectory
              </div>
              <div className="relative pl-7">
                <div
                  data-about-line
                  aria-hidden="true"
                  className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-blue-500 via-violet-500 to-line-strong"
                />
                <ol className="space-y-6">
                  {careerMilestones.map((item) => (
                    <li
                      key={item.id}
                      data-about-card
                      className="relative flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border border-accent bg-canvas"
                      />
                      <div>
                        <span className="font-display text-base font-semibold text-ink">
                          {item.company}
                        </span>
                        {item.location && (
                          <span className="ml-1.5 font-mono text-xs text-ink-muted">
                            ({item.location})
                          </span>
                        )}
                        <span className="mx-2 text-ink-faint">—</span>
                        <span className="text-sm text-ink-secondary">{item.role}</span>
                      </div>
                      <span className="font-mono text-xs text-accent-text">
                        {item.period}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Grounded Experience Highlights + Education & Certification */}
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ABOUT_STORY.highlights.map((stat, idx) => (
                <div
                  key={stat.label}
                  data-about-card
                  className="surface-card group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-accent-pill-border"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-90 ${
                      idx % 2 === 0
                        ? "bg-blue-500/15 opacity-50"
                        : "bg-violet-500/15 opacity-50"
                    }`}
                  />
                  <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>

            <div
              data-about-card
              className="surface-card rounded-2xl border border-line bg-surface p-6"
            >
              <p className="font-mono text-xs tracking-[0.2em] text-accent-text uppercase">
                Education &amp; Certification
              </p>
              <div className="mt-4 space-y-4">
                <div className="border-b border-line-subtle pb-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-ink">
                      {ABOUT_STORY.education.degree}
                    </h4>
                    <span className="rounded-md border border-accent-pill-border bg-accent-pill-bg px-2 py-0.5 font-mono text-[11px] text-accent-pill-text">
                      {ABOUT_STORY.education.score}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">
                    {ABOUT_STORY.education.institution}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-ink">
                      {ABOUT_STORY.certification.title}
                    </h4>
                    <span className="font-mono text-xs text-violet-text">
                      {ABOUT_STORY.certification.year}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">
                    Certified by {ABOUT_STORY.certification.issuer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
